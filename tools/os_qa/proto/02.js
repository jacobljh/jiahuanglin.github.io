// proto/02.js — lesson 02: the same two programs in protected mode; timer quantum; syscall/timer overhead.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// A sums 1..10 in its own memory (addresses relative to its base); B misbehaves in one of three ways.
const A = 'li r1, 10\nli r0, 0\nst r0, [0]\nloop: ld r0, [0]\nadd r0, r1\nst r0, [0]\naddi r1, -1\njnz r1, loop\nld r0, [0]\nsys 4\nsys 1';
const B = {
  stray: 'li r0, 9\nli r2, 48\nli r1, 20\nfill: st r0, [r2]\naddi r2, 1\naddi r1, -1\njnz r1, fill\nsys 1',
  greedy: 'spin: jmp spin',
  device: 'li r0, 7\nout r0\nsys 1',
};
for (const mode of ['bare', 'protected']) for (const k of Object.keys(B)) for (const q of [4, 16]) {
  // bare: A at 64 must use absolute addresses; we model bare by giving both base 0 (no relocation) to show the collision
  const R = OSL.run({ procs: [{ name: 'A', src: A, base: 64, bound: 64 }, { name: 'B', src: B[k], base: 0, bound: 64 }], mode, quantum: q, maxTicks: 400, owners: true });
  const a = R.out.filter(o => o.pid === 0).map(o => o.v);
  console.log(mode.padEnd(9), k.padEnd(6), 'q', q, '| A out', a.join(',') || '-', '| B', R.procs[1].state, R.procs[1].why || '', '| kernel ticks', R.stats.kernel, 'of', R.ticks, '| switches', R.stats.switches);
}
// overhead of the timer: per-switch cost c (OSTEP/lmbench 1996: ~6 us context switch, ~4 us system call) at HZ values
for (const hz of [100, 250, 300, 1000]) for (const c of [6, 0.6]) console.log('HZ', hz, 'switch', c, 'us -> overhead', (100 * c * 1e-6 * hz).toFixed(3) + '%');
