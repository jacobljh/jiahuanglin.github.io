// checks/08.js — every number lesson 08 quotes. Run: node tools/os_qa/checks/08.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the widget's thread body: pc 0 li, 1 ld, 2 addi, 3 st, 4 addi, 5 jnz, 6 sys 1
const inc = n => ['li r1, ' + n, 'loop: ld r0, [0]', 'addi r0, 1', 'st r0, [0]', 'addi r1, -1', 'jnz r1, loop', 'sys 1'].join('\n');
const SEEDS = 40;
function run(n, maxRun, seed) {
  return OSL.run({ procs: [{ name: 'T0', src: inc(n) }, { name: 'T1', src: inc(n) }], mode: 'protected', preempt: { seed, maxRun }, maxTicks: 20 * n + 100 });
}
function sweep(n, maxRun) {
  const rs = []; for (let s = 1; s <= SEEDS; s++) { const R = run(n, maxRun, s); rs.push({ s, final: R.mem[0], R }); }
  const lost = rs.map(x => 2 * n - x.final), bad = lost.filter(l => l > 0).length;
  const sorted = rs.slice().sort((a, b) => a.final - b.final || a.s - b.s), med = sorted[Math.floor((SEEDS - 1) / 2)];
  return { bad, mean: lost.reduce((a, b) => a + b, 0) / SEEDS, min: sorted[0].final, max: sorted[SEEDS - 1].final, med };
}
// harmful switch analysis on one run: a switch away from a thread whose last instruction was ld (pc 1) or addi r0 (pc 2)
function windows(R) {
  const ex = R.trace.filter(e => e.kind === 'exec');
  let sw = 0, inWin = 0, harmful = 0;
  for (let i = 0; i + 1 < ex.length; i++) {
    if (ex[i + 1].pid === ex[i].pid) continue;
    sw++;
    if (ex[i].pc === 1 || ex[i].pc === 2) {
      inWin++;
      // harmful if the other thread stores before this thread's next store
      for (let k = i + 1; k < ex.length; k++) { if (ex[k].pid === ex[i].pid && ex[k].pc === 3) break; if (ex[k].pid !== ex[i].pid && ex[k].pc === 3) { harmful++; break; } }
    }
  }
  return { sw, inWin, harmful };
}
console.log('program length', OSL.asm(inc(10)).code.length, 'instructions; loop body 5; window = after ld or after addi: 2 of 5 boundaries');
// 1. exhaustive: two threads, one increment each (ld, addi, st), all interleavings
let total = 0, lostOne = 0;
(function rec(a, b, seq) {
  if (a === 3 && b === 3) {
    total++; let mem = 0; const reg = [0, 0], pc = [0, 0];
    for (const t of seq) { if (pc[t] === 0) reg[t] = mem; else if (pc[t] === 1) reg[t]++; else mem = reg[t]; pc[t]++; }
    if (mem === 1) lostOne++; return;
  }
  if (a < 3) rec(a + 1, b, seq.concat(0)); if (b < 3) rec(a, b + 1, seq.concat(1));
})(0, 0, []);
console.log('interleavings of two 3-instruction increments:', total, '; ending at 1 (one update lost):', lostOne, '; correct (2):', total - lostOne);
// 2. the sweep the page tabulates
for (const n of [10, 50, 200]) for (const m of [1, 5, 20, 100]) {
  const S = sweep(n, m);
  console.log(`N ${n} maxRun ${m}: runs losing updates ${S.bad}/${SEEDS}  mean lost ${S.mean.toFixed(1)}  final min ${S.min} max ${S.max}  lower-median run: seed ${S.med.s} final ${S.med.final} (lost ${2 * n - S.med.final})`);
}
// 3. the default widget setting, N 50 maxRun 5: its median run in detail
const D = sweep(50, 5), W = windows(D.med.R);
console.log('default N 50 maxRun 5: median seed', D.med.s, 'final', D.med.final, 'of 100; switches', W.sw, 'in the window', W.inWin, 'harmful', W.harmful, '; share of switches in the window', (100 * W.inWin / W.sw).toFixed(0) + '%');
// 4. coarse preemption: N 10, maxRun 100
const C = sweep(10, 100);
console.log('N 10 maxRun 100: correct runs', SEEDS - C.bad, 'of', SEEDS);
// 5. one stale store can undo many increments: largest single loss in the default median run
[[50, 5], [50, 100]].forEach(([n, m]) => {
  const S = sweep(n, m), st = S.med.R.stats.writes.map(w => w.v); let big = 0;
  for (let i = 1; i < st.length; i++) big = Math.max(big, st[i - 1] - st[i] + 1);
  console.log('N', n, 'maxRun', m, 'median run: largest number of increments undone by one stale store:', big);
});
// 6. disabling interrupts from user mode: cli is privileged
const K = OSL.run({ procs: [{ name: 'T0', src: 'cli\nld r0, [0]\naddi r0, 1\nst r0, [0]\nsti\nsys 1' }], mode: 'protected', maxTicks: 50 });
console.log('user thread executing cli:', K.procs[0].state, '-', K.procs[0].why);
// 7. Lu et al. as OSTEP tabulates
console.log('Lu et al. 2008: non-deadlock', 14 + 13 + 41 + 6, 'deadlock', 9 + 4 + 16 + 2, 'total', 14 + 13 + 41 + 6 + 9 + 4 + 16 + 2);
// timing: one widget setting = 40 runs; the worst is N 200
let t0 = process.hrtime.bigint(); sweep(200, 1); sweep(200, 100);
console.log('timing: two N=200 settings (80 runs) in', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms');
