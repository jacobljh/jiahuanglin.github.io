// Independent recheck of lesson 03 (reviewer). Run from repo root: node tools/os_qa/review/03_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// copied from the widget's inline script
const P = [
  { name: 'calc', src: 'li r1, 12\nli r0, 0\nloop: add r0, r1\naddi r1, -1\njnz r1, loop\nsys 4\nsys 1', base: 0, bound: 32 },
  { name: 'waiter', src: 'li r3, 7\nsys 2\nli r0, 1\nsys 4\nsys 1', base: 32, bound: 32 },
  { name: 'waker', src: 'li r1, 6\nloop: addi r1, -1\njnz r1, loop\nli r3, 7\nsys 3\nsys 1', base: 64, bound: 32 }
];
const CODE = P.map(p => ({ name: p.name, code: OSL.asm(p.src).code, base: p.base, bound: p.bound }));
const run = (q, c, T, procs) => OSL.run({ procs: procs || CODE, mode: 'protected', quantum: q, switchCost: c, maxTicks: T || 300 });

// sweep every setting
let minS = 1, maxS = 0, minAt, maxAt, allSame = true;
const outs = new Set(), users = new Set(), perProc = new Set();
for (let q = 2; q <= 16; q++) for (let c = 0; c <= 4; c++) {
  const R = run(q, c);
  const s = R.stats.kernel / R.ticks;
  if (s < minS) { minS = s; minAt = [q, c, R.stats.kernel, R.ticks]; }
  if (s > maxS) { maxS = s; maxAt = [q, c, R.stats.kernel, R.ticks]; }
  outs.add(R.out.map(o => P[o.pid].name + '=' + o.v).join(','));
  users.add(R.stats.user);
  perProc.add(R.procs.map(p => p.executed).join('/'));
  const timers = R.trace.filter(e => e.kind === 'trap' && e.why === 'timer').length;
  const sysTraps = R.trace.filter(e => e.kind === 'trap' && /^sys/.test(e.why)).length;
  if (R.stats.kernel !== sysTraps + timers + c * R.stats.switches) allSame = false;
}
console.log('outputs over all settings:', [...outs], '| user ticks:', [...users], '| per process:', [...perProc]);
console.log('kernel = syscalls + timers + c*switches at every setting:', allSame);
console.log('min share', (100 * minS).toFixed(1) + '%', minAt, '| max share', (100 * maxS).toFixed(1) + '%', maxAt);

// the table rows
for (const [q, c] of [[2, 0], [3, 0], [6, 1], [12, 3], [16, 0], [2, 4]]) {
  const R = run(q, c);
  const timers = R.trace.filter(e => e.kind === 'trap' && e.why === 'timer').length;
  console.log(`q ${q} c ${c}: syscalls ${R.stats.syscalls} timers ${timers} switches ${R.stats.switches} kernel ${R.stats.kernel} of ${R.ticks} = ${(100 * R.stats.kernel / R.ticks).toFixed(1)}% | model (1+c)/(q+1+c) = ${(100 * (1 + c) / (q + 1 + c)).toFixed(1)}%`);
}

// section 1: first timer interrupt at q 6
{
  const R = run(6, 1);
  const first = R.trace.find(e => e.kind === 'trap' && e.why === 'timer');
  const calcBefore = R.trace.filter(e => e.pid === 0 && e.kind === 'exec' && e.t < first.t).length;
  const at = run(6, 1, first.t + 1);
  console.log('first timer trap at tick', first.t, '; calc instructions before it', calcBefore, '; calc pc', at.procs[0].pc, 'regs', at.procs[0].regs.join(','), '; run length', at.ticks);
}
// waiter blocked interval at q6 c1 (independent: from the trace, sys 2 exec tick and the waker's sys 3 exec tick)
{
  const R = run(6, 1);
  const sl = R.trace.find(e => e.pid === 1 && e.kind === 'exec' && CODE[1].code[e.pc].op === 'sys' && CODE[1].code[e.pc].a.v === 2);
  const wk = R.trace.find(e => e.pid === 2 && e.kind === 'exec' && CODE[2].code[e.pc].op === 'sys' && CODE[2].code[e.pc].a.v === 3);
  const nextRun = R.trace.find(e => e.pid === 1 && e.kind === 'exec' && e.t > sl.t);
  console.log('waiter sys 2 executed at tick', sl.t, '(trap tick', sl.t + 1, '); waker sys 3 at tick', wk.t, '(trap', wk.t + 1, '); waiter next runs at', nextRun.t);
  console.log('  ticks strictly between the sleep syscall and the wake syscall:', wk.t - sl.t - 1, '; from sleep-trap end to wake-trap end:', (wk.t + 1) - (sl.t + 1));
}
// lost wakeup: waker before waiter
for (const order of [['calc', 'waker', 'waiter'], ['waker', 'waiter', 'calc'], ['waker', 'calc', 'waiter']]) for (const c of [0, 1]) {
  const procs = order.map(n => CODE.find(x => x.name === n));
  const R = run(16, c, 300, procs);
  console.log('order', order.join(','), 'q16 c', c, '->', R.out.map(o => procs[o.pid].name + '=' + o.v).join(',') || 'nothing', '| states', R.procs.map(p => p.name + ':' + p.state).join(' '), '| deadlock flag', R.stats.deadlock);
}
// real-world ratio
for (const ms of [1, 4, 10]) console.log('6 us over', ms, 'ms =', (100 * 6e-3 / ms).toFixed(2) + '%');

// DOM probe
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/03_the_process.html'));
page.set('w03-q', 6); page.set('w03-c', 1); page.set('w03-t', 8);
console.log('DOM q6 c1 replay 8%:', page.text('w03-t-v'), '| kernel', page.text('w03-kern'), '| user', page.text('w03-user'), '| calc', page.text('w03-s0'), '| waiter', page.text('w03-s1'));
for (const [q, c] of [[3, 0], [12, 3], [16, 0], [2, 4]]) { page.set('w03-q', q); page.set('w03-c', c); console.log(`DOM q${q} c${c}: kernel`, page.text('w03-kern'), '| switches', page.text('w03-sw')); }
