// checks/03.js — every number lesson 03 quotes. Run: node tools/os_qa/checks/03.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the three processes exactly as the widget builds them
const P = [
  { name: 'calc', src: 'li r1, 12\nli r0, 0\nloop: add r0, r1\naddi r1, -1\njnz r1, loop\nsys 4\nsys 1', base: 0, bound: 32 },
  { name: 'waiter', src: 'li r3, 7\nsys 2\nli r0, 1\nsys 4\nsys 1', base: 32, bound: 32 },
  { name: 'waker', src: 'li r1, 6\nloop: addi r1, -1\njnz r1, loop\nli r3, 7\nsys 3\nsys 1', base: 64, bound: 32 },
];
const CODE = P.map(p => ({ name: p.name, code: OSL.asm(p.src).code, base: p.base, bound: p.bound }));
const run = (q, c, maxTicks) => OSL.run({ procs: CODE, mode: 'protected', quantum: q, switchCost: c, maxTicks: maxTicks || 300 });
// per-tick states rebuilt from the trace, exactly as the widget does
function states(R) {
  const cur = ['ready', 'ready', 'ready'], byT = [], cols = [];
  R.trace.forEach(e => { (byT[e.t] = byT[e.t] || []).push(e); });
  for (let t = 0; t < R.ticks; t++) {
    const es = byT[t] || [], col = cur.slice(); let k = null;
    es.forEach(e => { if (e.kind === 'exec') col[e.pid] = 'running'; else k = e.kind; });
    cols.push({ p: col, k });
    es.forEach(e => {
      if (e.kind !== 'exec') return;
      const ins = CODE[e.pid].code[e.pc];
      if (ins.op !== 'sys') return;
      if (ins.a.v === 1) cur[e.pid] = 'done';
      if (ins.a.v === 2) cur[e.pid] = 'blocked';
      if (ins.a.v === 3) cur.forEach((s, i) => { if (s === 'blocked') cur[i] = 'ready'; });
    });
  }
  return cols;
}
console.log('program lengths:', CODE.map(c => c.name + ' ' + c.code.length).join(', '));
console.log('calc computes 12+11+...+1 =', 12 * 13 / 2);
console.log('--- overhead table: kernel ticks / total (q = quantum, c = switch cost in ticks)');
for (const q of [2, 3, 6, 12, 16]) {
  console.log('  q=' + String(q).padEnd(2), [0, 1, 3, 4].map(c => { const R = run(q, c); return `c${c}: ${R.stats.kernel}/${R.ticks} (${(100 * R.stats.kernel / R.ticks).toFixed(0)}%) user ${R.stats.user} sw ${R.stats.switches}`; }).join(' | '));
}
console.log('outputs at every q 2..16, c 0..4:');
const outs = new Set(), users = new Set();
for (let q = 2; q <= 16; q++) for (let c = 0; c <= 4; c++) { const R = run(q, c); outs.add(R.out.map(o => P[o.pid].name + '=' + o.v).sort().join(' ')); users.add(R.stats.user); }
console.log('  distinct outputs:', [...outs].join(' / '), '| distinct user-tick totals:', [...users].join(','));
// the widget's default setting: q 6, c 1
const R = run(6, 1), S = states(R);
console.log('--- default q=6 c=1: ticks', R.ticks, 'user', R.stats.user, 'kernel', R.stats.kernel, 'switches', R.stats.switches, 'traps', R.stats.traps, 'syscalls', R.stats.syscalls);
let kTrap = 0, kSwitch = 0; R.trace.forEach(e => { if (e.kind === 'trap') kTrap++; if (e.kind === 'switch') kSwitch++; });
console.log('  kernel ticks split: trap ticks', kTrap, '+ switch ticks', kSwitch);
const blocked = S.map((s, t) => s.p[1] === 'blocked' ? t : -1).filter(t => t >= 0);
console.log('  waiter blocked from tick', blocked[0], 'to', blocked[blocked.length - 1], '=', blocked.length, 'ticks; ticks it ran while blocked:', S.filter(s => s.p[1] === 'blocked' && s.p[1] === 'running').length);
const ran = [0, 1, 2].map(i => S.filter(s => s.p[i] === 'running').length);
console.log('  ticks each ran:', ran.join(', '));
// the PCB at the moment the timer first stops calc (prefix run, as the widget's table does)
const first = R.trace.find(e => e.kind === 'trap' && e.why === 'timer');
const pre = run(6, 1, first.t + 1);
console.log('  first timer trap at tick', first.t, '(pid', first.pid + ')', '-> calc pc', pre.procs[0].pc, 'regs', pre.procs[0].regs.join(','), 'executed', pre.procs[0].executed);
console.log('  calc next instruction:', CODE[0].code[pre.procs[0].pc].text);
// timing of the widget's per-tick PCB table: one prefix run per tick at the slowest setting
let t0 = process.hrtime.bigint(); const Rw = run(2, 4); for (let T = 0; T <= Rw.ticks; T++) run(2, 4, T);
console.log('  prefix runs for every tick at q=2 c=4:', Rw.ticks, 'runs in', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
// analytic overhead per quantum when one process runs its whole quantum: (1 + c) / (q + 1 + c)
console.log('--- model (1+c)/(q+1+c):', [[3, 0], [6, 1], [12, 3]].map(([q, c]) => `q${q}c${c} ${(100 * (1 + c) / (q + 1 + c)).toFixed(0)}%`).join(', '));
// real-world: 1996 switch ~6 us (OSTEP/lmbench) against a time slice of Q ms
[1, 4, 10].forEach(Q => console.log(`  6 us switch per ${Q} ms slice: ${(100 * 6e-6 / (Q * 1e-3 + 6e-6)).toFixed(2)}%`));
// lost wakeup: the waker runs before the waiter has gone to sleep (order calc, waker, waiter; q 16)
const lost = OSL.run({ procs: [CODE[0], CODE[2], CODE[1]], mode: 'protected', quantum: 16, switchCost: 0, maxTicks: 300 });
console.log('--- waker first, q=16: outputs', lost.out.map(o => ['calc', 'waker', 'waiter'][o.pid] + '=' + o.v).join(' '), '| waiter state', lost.procs[2].state, '| deadlock flag', lost.stats.deadlock, '| ticks', lost.ticks);
// decomposition: kernel ticks = system calls (1 tick each) + timer interrupts (1 tick each) + c x switches
console.log('--- decomposition kernel = syscalls + timer interrupts + c x switches');
for (const [q, c] of [[2, 0], [3, 0], [6, 1], [12, 3], [16, 0], [2, 4]]) {
  const R = run(q, c); let timer = 0; R.trace.forEach(e => { if (e.kind === 'trap' && e.why === 'timer') timer++; });
  console.log(`  q=${q} c=${c}: syscalls ${R.stats.syscalls} + timer ${timer} + ${c} x ${R.stats.switches} switches = ${R.stats.syscalls + timer + c * R.stats.switches} (kernel ${R.stats.kernel}) of ${R.ticks} = ${(100 * R.stats.kernel / R.ticks).toFixed(0)}%`);
}
// range of the kernel share over the widget's whole grid (q 2..16, c 0..4)
{ let lo = 1, hi = 0, a = '', b = ''; for (let q = 2; q <= 16; q++) for (let c = 0; c <= 4; c++) { const R = run(q, c), s = R.stats.kernel / R.ticks; if (s < lo) { lo = s; a = `q${q}c${c}`; } if (s > hi) { hi = s; b = `q${q}c${c}`; } }
  console.log('--- kernel share over the widget grid: min', (100 * lo).toFixed(0) + '% at', a, '; max', (100 * hi).toFixed(0) + '% at', b); }
// the cursor tick the prose names: slider percentage that lands on tick 7 at q 6 c 1 (85 ticks)
console.log('replay pct 8 -> tick', Math.max(1, Math.round(8 / 100 * run(6, 1).ticks)), '; default pct 30 -> tick', Math.max(1, Math.round(30 / 100 * run(6, 1).ticks)));
