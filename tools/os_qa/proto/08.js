// proto/08.js — lesson 08: two threads add 1 to a shared counter N times each; random preemption every 1..maxRun instructions.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const inc = n => `li r1, ${n}\nloop: ld r0, [0]\naddi r0, 1\nst r0, [0]\naddi r1, -1\njnz r1, loop\nsys 1`;
for (const n of [10, 50, 200]) for (const maxRun of [2, 5, 20, 100]) {
  const finals = [];
  for (let s = 1; s <= 40; s++) finals.push(OSL.run({ procs: [{ src: inc(n) }, { src: inc(n) }], mode: 'protected', preempt: { seed: s, maxRun }, maxTicks: 20 * n + 100 }).mem[0]);
  const lost = finals.map(f => 2 * n - f), mean = lost.reduce((a, b) => a + b, 0) / lost.length;
  console.log('N', n, 'maxRun', maxRun, '| runs with a lost update', finals.filter(f => f < 2 * n).length + '/40', '| mean lost', mean.toFixed(1), '| min final', Math.min(...finals));
}
// the window: a switch is harmful only when it lands after the ld and before the st (2 of 5 instruction boundaries)
console.log('threads share: one process, two register sets; cost to create ~ registers + stack vs a full address space');
