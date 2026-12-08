// Independent recheck of lesson 08 (reviewer). Run from repo root: node tools/os_qa/review/08_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
// program and run settings copied from the widget's inline script
const body = n => ['li r1, ' + n, 'loop: ld r0, [0]', 'addi r0, 1', 'st r0, [0]', 'addi r1, -1', 'jnz r1, loop', 'sys 1'].join('\n');
const run = (n, m, s) => { const code = OSL.asm(body(n)).code; return OSL.run({ procs: [{ name: 'T0', code }, { name: 'T1', code }], mode: 'protected', preempt: { seed: s, maxRun: m }, maxTicks: 20 * n + 100 }); };
function sweep(n, m) {
  const runs = []; for (let s = 1; s <= 40; s++) { const R = run(n, m, s); runs.push({ s, R, final: R.mem[0], done: R.procs.every(p => p.state === 'done') }); }
  const lost = runs.map(r => 2 * n - r.final);
  const med = runs.slice().sort((a, b) => a.final - b.final || a.s - b.s)[19]; // lower median by final count, ties smallest seed
  return { runs, med, bad: lost.filter(x => x > 0).length, mean: lost.reduce((a, b) => a + b, 0) / 40, min: Math.min(...runs.map(r => r.final)), max: Math.max(...runs.map(r => r.final)), allDone: runs.every(r => r.done) };
}
function switchStats(R) { // thread changes in the user-instruction stream, and those right after ld (pc1) or addi (pc2)
  const ex = R.trace.filter(e => e.kind === 'exec'); let sw = 0, win = 0;
  for (let i = 0; i + 1 < ex.length; i++) if (ex[i + 1].pid !== ex[i].pid) { sw++; if (ex[i].pc === 1 || ex[i].pc === 2) win++; }
  return { sw, win, statsSwitches: R.stats.switches };
}
function maxErased(R) { // for each store, increments erased = memory value just before the store - value this thread loaded
  let mem = 0; const loaded = {}; let mx = 0;
  R.trace.filter(e => e.kind === 'exec').forEach(e => {
    if (e.pc === 1) loaded[e.pid] = mem;
    if (e.pc === 3) { mx = Math.max(mx, mem - loaded[e.pid]); mem = loaded[e.pid] + 1; }
  });
  return mx;
}
let n2 = 0, bad = 0; // interleavings of two load/add/store sequences
(function rec(a, b, seq) { if (a === 3 && b === 3) { n2++; let m = 0, r = [0, 0]; seq.forEach(([t, k]) => { if (k === 0) r[t] = m; else if (k === 1) r[t]++; else m = r[t]; }); if (m !== 2) bad++; return; }
  if (a < 3) rec(a + 1, b, seq.concat([[0, a]])); if (b < 3) rec(a, b + 1, seq.concat([[1, b]])); })(0, 0, []);
console.log('interleavings', n2, 'lose an update', bad);
for (const [n, m] of [[10, 5], [10, 100], [50, 5], [50, 100], [200, 100], [50, 1], [10, 1], [200, 1]]) {
  const S = sweep(n, m);
  console.log('N' + n, 'maxRun' + m, 'bad', S.bad + '/40', 'mean lost', S.mean.toFixed(2), 'final', S.min + '-' + S.max, 'median seed', S.med.s, 'final', S.med.final, 'allDone', S.allDone,
    'switches', JSON.stringify(switchStats(S.med.R)), 'maxErased(median)', maxErased(S.med.R));
}
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/08_threads_and_the_race.html'));
console.log('page default:', page.text('w08-final'), '|', page.text('w08-lost'), '|', page.text('w08-bad'), '|', page.text('w08-mean'));
page.set('w08-n', 10); page.set('w08-m', 100); console.log('page N10 m100:', page.text('w08-final'), '|', page.text('w08-bad'), '|', page.text('w08-mean'));
