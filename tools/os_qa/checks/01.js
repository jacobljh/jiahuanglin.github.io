// checks/01.js — every number lesson 01 quotes. Run: node tools/os_qa/checks/01.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the two programs exactly as the widget builds them
function progA() {
  return ['li r1, 10', 'li r0, 0', 'st r0, [64]', 'loop: ld r0, [64]', 'add r0, r1', 'st r0, [64]', 'addi r1, -1', 'sys 0', 'jnz r1, loop', 'ld r0, [64]', 'out r0', 'halt'].join('\n');
}
function progB(L, greedy) {
  return ['li r3, 10', 'round: li r0, 9', 'li r2, 48', 'li r1, ' + L, 'fill: st r0, [r2]', 'addi r2, 1', 'addi r1, -1', 'jnz r1, fill', greedy ? 'spin: jmp spin' : 'sys 0', 'addi r3, -1', 'jnz r3, round', 'halt'].join('\n');
}
function run(L, greedy) {
  const R = OSL.run({ procs: [{ name: 'A', src: progA(), base: 64, bound: 64 }, { name: 'B', src: progB(L, greedy), base: 0, bound: 64 }], mode: 'bare', owners: true, maxTicks: 2000 });
  const hit = new Set(R.stats.writes.filter(w => w.pid === 1 && w.own === 0).map(w => w.pa));
  const aTicks = R.trace.filter(e => e.pid === 0).length;
  return { R, answer: R.out.length ? R.out[0].v : null, hit: hit.size, firstHit: hit.size ? Math.min(...hit) : null, aExec: R.procs[0].executed, bExec: R.procs[1].executed, ticks: R.ticks, aShare: aTicks / R.ticks };
}
console.log('instruction set size:', ['li', 'mov', 'ld', 'st', 'add', 'addi', 'sub', 'jz', 'jnz', 'jmp', 'sys', 'halt', 'nop', 'out', 'cli', 'sti', 'xchg', 'faa'].length);
console.log('A program length', OSL.asm(progA()).code.length, 'instructions; B program length', OSL.asm(progB(16, false)).code.length);
console.log('correct answer 1+..+10 =', 55);
[4, 8, 16, 17, 20, 24, 32].forEach(L => {
  const x = run(L, false);
  console.log(`polite L=${L}: answer ${x.answer}  bytes of A overwritten ${x.hit}${x.firstHit !== null ? ' (first ' + x.firstHit + ')' : ''}  A executed ${x.aExec}  B executed ${x.bExec}  ticks ${x.ticks}  A share ${(100 * x.aShare).toFixed(1)}%`);
});
[16, 20].forEach(L => {
  const x = run(L, true);
  console.log(`greedy L=${L}: answer ${x.answer}  A executed ${x.aExec}  B executed ${x.bExec}  of ${x.ticks} ticks  A share ${(100 * x.aShare).toFixed(1)}%  bytes of A overwritten ${x.hit}`);
});
// B's last legal byte: its region is 0..63, its buffer starts at 48
console.log('B buffer 48..48+L-1; last byte inside B for L =', 64 - 48, '; first byte of A is 64');
