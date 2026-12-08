// proto/09.js — lesson 09: no lock vs exchange spinlock vs ticket lock (fetch-and-add) vs futex-style sleeping lock.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const N = 20;
const body = 'ld r0, [0]\naddi r0, 1\nst r0, [0]';
const prog = {
  none: `li r2, ${N}\nloop: ${body}\naddi r2, -1\njnz r2, loop\nsys 1`,
  // spinlock on [1] with xchg
  spin: `li r2, ${N}\nloop: li r1, 1\nacq: xchg r1, [1]\njnz r1, acq\n${body}\nli r1, 0\nst r1, [1]\naddi r2, -1\njnz r2, loop\nsys 1`,
  // ticket lock: [2] next ticket, [3] now serving
  ticket: `li r2, ${N}\nloop: li r1, 1\nfaa r1, [2]\nwait: ld r3, [3]\nsub r3, r1\njnz r3, wait\n${body}\nld r3, [3]\naddi r3, 1\nst r3, [3]\naddi r2, -1\njnz r2, loop\nsys 1`,
  // futex-style: loop counter in r3; try xchg; if busy, sys 6 sleeps on address 1 only if [1] is still 1; unlock wakes address 1
  futex: `li r3, ${N}\nloop: li r0, 1\nxchg r0, [1]\njz r0, got\nli r1, 1\nli r2, 1\nsys 6\njmp loop\ngot: ${body}\nli r0, 0\nst r0, [1]\nli r2, 1\nsys 7\naddi r3, -1\njnz r3, loop\nsys 1`,
  // sleeping lock WITHOUT the atomic check: sys 2 sleeps unconditionally on channel r3=1 -> a wakeup can be lost
  naive: `li r2, ${N}\nloop: li r0, 1\nxchg r0, [1]\njz r0, got\nli r3, 1\nsys 2\njmp loop\ngot: ${body}\nli r0, 0\nst r0, [1]\nli r3, 1\nsys 3\naddi r2, -1\njnz r2, loop\nsys 1`,
};
for (const k of Object.keys(prog)) for (const q of [5, 20]) {
  const R = OSL.run({ procs: [{ src: prog[k] }, { src: prog[k] }, { src: prog[k] }], mode: 'protected', preempt: { seed: 7, maxRun: q }, maxTicks: 20000 });
  console.log(k.padEnd(6), 'q', q, '| count', R.mem[0], 'of', 3 * N, '| ticks', R.ticks, '| kernel', R.stats.kernel, '| syscalls', R.stats.syscalls, '| done', R.procs.map(p => p.state[0]).join(''), R.stats.deadlock ? 'DEADLOCK (all asleep)' : '');
}
