// proto/10.js — lesson 10: (a) deadlock from opposite lock order; (b) Mesa semantics: 'if' vs 'while' around the wait.
// Locks are futex-style (sys 6 wait on address, sys 7 wake), so sleeping threads that nobody wakes show up as deadlock.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const lock = (a, tag) => `${tag}: li r0, 1\nxchg r0, [${a}]\njz r0, ${tag}ok\nli r1, 1\nli r2, ${a}\nsys 6\njmp ${tag}\n${tag}ok: nop`;
const unlock = a => `li r0, 0\nst r0, [${a}]\nli r2, ${a}\nsys 7`;
const worker = (x, y, n) => `li r3, ${n}\ntop: nop\n${lock(x, 'la')}\n${lock(y, 'lb')}\nld r0, [0]\naddi r0, 1\nst r0, [0]\n${unlock(y)}\n${unlock(x)}\naddi r3, -1\njnz r3, top\nsys 1`;
for (const order of ['opposite', 'same']) {
  let dead = 0;
  for (let s = 1; s <= 50; s++) {
    const R = OSL.run({ procs: [{ src: worker(1, 2, 10) }, { src: order === 'same' ? worker(1, 2, 10) : worker(2, 1, 10) }], mode: 'protected', preempt: { seed: s, maxRun: 6 }, maxTicks: 20000 });
    if (R.stats.deadlock) dead++;
  }
  console.log('lock order', order.padEnd(8), '| runs that deadlocked:', dead + '/50');
}
// bounded buffer, 1 producer, 2 consumers; count at [4]; capacity 1; producer makes 12 items, each consumer takes 6
const cons = (rech, n) => `li r3, ${n}\ntop: nop\n${lock(1, 'l1')}\nchk: ld r0, [4]\njnz r0, take\n${unlock(1)}\nli r1, 0\nli r2, 4\nsys 6\n${lock(1, 'l2')}\n${rech ? 'jmp chk' : 'nop'}\ntake: ld r0, [4]\naddi r0, -1\nst r0, [4]\nld r0, [5]\naddi r0, 1\nst r0, [5]\n${unlock(1)}\nli r2, 4\nsys 7\naddi r3, -1\njnz r3, top\nsys 1`;
const prod = n => `li r3, ${n}\ntop: nop\n${lock(1, 'p1')}\nld r0, [4]\njz r0, put\n${unlock(1)}\nli r1, 1\nli r2, 4\nsys 6\njmp top\nput: li r0, 1\nst r0, [4]\n${unlock(1)}\nli r2, 4\nsys 7\naddi r3, -1\njnz r3, top\nsys 1`;
for (const rech of [false, true]) {
  let neg = 0, dead = 0;
  for (let s = 1; s <= 50; s++) {
    // watch for count going below zero
    const R = OSL.run({ procs: [{ src: prod(12) }, { src: cons(rech, 6) }, { src: cons(rech, 6) }], mode: 'protected', preempt: { seed: s, maxRun: 6 }, maxTicks: 30000 });
    if (R.stats.writes.some(w => w.pa === 4 && w.v < 0)) neg++;
    if (R.stats.deadlock) dead++;
  }
  console.log('consumer uses', rech ? 'while' : 'if   ', '| runs where count went negative:', neg + '/50', '| runs stuck asleep:', dead + '/50');
}
