// proto/03.js — lesson 03: three processes, timer, a sleeper woken by another; process states per tick; switch cost.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const P = [
  { name: 'calc', src: 'li r1, 12\nli r0, 0\nloop: add r0, r1\naddi r1, -1\njnz r1, loop\nsys 4\nsys 1', base: 0, bound: 32 },
  { name: 'waiter', src: 'li r3, 7\nsys 2\nli r0, 1\nsys 4\nsys 1', base: 32, bound: 32 },
  { name: 'waker', src: 'li r1, 6\nloop: addi r1, -1\njnz r1, loop\nli r3, 7\nsys 3\nsys 1', base: 64, bound: 32 },
];
for (const q of [3, 6, 12]) for (const c of [0, 1, 3]) {
  const R = OSL.run({ procs: P, mode: 'protected', quantum: q, switchCost: c, maxTicks: 300 });
  console.log('q', q, 'switchCost', c, '| ticks', R.ticks, 'user', R.stats.user, 'kernel', R.stats.kernel, '(' + (100 * R.stats.kernel / R.ticks).toFixed(0) + '%)', 'switches', R.stats.switches, '| out', R.out.map(o => P[o.pid].name + '=' + o.v).join(' '));
}
// states over time (for the widget's scrubber): rebuild from the trace
const R = OSL.run({ procs: P, mode: 'protected', quantum: 6, switchCost: 1, maxTicks: 300 });
console.log('first 30 trace entries:', R.trace.slice(0, 30).map(e => (e.pid < 0 ? 'K' : P[e.pid].name[0]) + (e.kind === 'exec' ? '' : ':' + e.kind)).join(' '));
