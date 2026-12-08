// checks/02.js — every number lesson 02 quotes. Run: node tools/os_qa/checks/02.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
// the programs exactly as the widget builds them
// bare mode: lesson 01's absolute-address A (sum at cell 64, must yield, prints with out)
const A_BARE = ['li r1, 10', 'li r0, 0', 'st r0, [64]', 'loop: ld r0, [64]', 'add r0, r1', 'st r0, [64]', 'addi r1, -1', 'sys 0', 'jnz r1, loop', 'ld r0, [64]', 'out r0', 'halt'].join('\n');
// protected mode: base-relative A (sum at its address 0), no yields, prints and exits through system calls
const A_PROT = ['li r1, 10', 'li r0, 0', 'st r0, [0]', 'loop: ld r0, [0]', 'add r0, r1', 'st r0, [0]', 'addi r1, -1', 'jnz r1, loop', 'ld r0, [0]', 'sys 4', 'sys 1'].join('\n');
// B is lesson 01's B; its base is 0, so the same text works in both modes
function progB(kind) {
  const L = kind === 'stray' ? 20 : 16;
  const tail = kind === 'greedy' ? ['spin: jmp spin'] : kind === 'device' ? ['out r0', 'sys 0'] : ['sys 0'];
  return ['li r3, 10', 'round: li r0, 9', 'li r2, 48', 'li r1, ' + L, 'fill: st r0, [r2]', 'addi r2, 1', 'addi r1, -1', 'jnz r1, fill']
    .concat(tail, ['addi r3, -1', 'jnz r3, round', 'halt']).join('\n');
}
function run(mode, kind, q) {
  const R = OSL.run({ procs: [{ name: 'A', src: mode === 'bare' ? A_BARE : A_PROT, base: 64, bound: 64 }, { name: 'B', src: progB(kind), base: 0, bound: 64 }],
    mode, quantum: q, maxTicks: 2000, owners: true });
  const aExec = R.trace.filter(e => e.pid === 0 && e.kind === 'exec');
  const aDone = R.procs[0].state === 'done' ? aExec[aExec.length - 1].t + 1 : null;
  const hit = new Set(R.stats.writes.filter(w => w.pid === 1 && w.own === 0).map(w => w.pa));
  const kill = R.trace.find(e => e.kind === 'kill');
  return { R, aOut: R.out.filter(o => o.pid === 0).map(o => o.v), dev: R.out.map(o => o.v), bState: R.procs[1].state, why: R.procs[1].why,
    kernel: R.stats.kernel, ticks: R.ticks, switches: R.stats.switches, aDone, aShare: aDone ? aExec.length / aDone : null, hit: hit.size, killAt: kill ? kill.t : null };
}
console.log('--- the widget: mode x B behaviour x quantum (maxTicks 2000)');
for (const mode of ['bare', 'protected']) for (const kind of ['stray', 'greedy', 'device']) for (const q of [2, 4, 8, 16, 32]) {
  const x = run(mode, kind, q);
  console.log(`${mode.padEnd(9)} ${kind.padEnd(6)} q=${String(q).padEnd(2)} | A prints ${x.aOut.join(',') || 'nothing'} | device got ${x.dev.join(',') || '-'} | B ${x.bState}${x.why ? ' (' + x.why + ' at tick ' + x.killAt + ')' : ''} | kernel ${x.kernel}/${x.ticks} = ${(100 * x.kernel / x.ticks).toFixed(1)}% | switches ${x.switches} | A done at ${x.aDone} | A share while alive ${x.aShare ? (100 * x.aShare).toFixed(1) + '%' : '-'} | cells of A overwritten ${x.hit}`);
}
console.log('--- steady state with B spinning: one kernel tick per q user ticks -> kernel share 1/(q+1)');
[2, 4, 8, 16, 32].forEach(q => console.log(`  q=${q}: 1/(q+1) = ${(100 / (q + 1)).toFixed(1)}%`));
console.log('A instructions executed (protected):', run('protected', 'greedy', 8).R.procs[0].executed, '; A program length', OSL.asm(A_PROT).code.length);
// the real-world arithmetic: worst case = every timer tick ends in a context switch
console.log('--- timer overhead = HZ x switch cost (worst case: every tick switches)');
for (const hz of [100, 250, 300, 1000]) {
  console.log(`  HZ ${hz}: tick every ${(1000 / hz).toFixed(2)} ms | 6 us switch (1996) -> ${(100 * hz * 6e-6).toFixed(3)}% | 1 us switch -> ${(100 * hz * 1e-6).toFixed(3)}%`);
}
console.log('  toy at q=4 vs HZ 250 with 6 us: ratio', ((1 / 5) / (250 * 6e-6)).toFixed(0), 'x');
// system call vs context switch (1996 lmbench, as OSTEP reports): 4 us and 6 us
console.log('--- 1996: system call ~4 us, context switch ~6 us; at 200 MHz that is', 4e-6 * 200e6, 'and', 6e-6 * 200e6, 'cycles');
// RISC-V privilege encodings and x86-64 numbers quoted
console.log('RISC-V levels: U=0 S=1 (2 reserved) M=3; x86-64 syscall numbers: write=1 getpid=39');
// details quoted in section 5
{ const g = run('bare', 'greedy', 8); console.log('bare greedy: A executed', g.R.procs[0].executed, 'of', g.ticks, 'ticks; remaining ticks', g.ticks - g.R.procs[0].executed); }
{ const s = run('bare', 'stray', 8); console.log('bare stray: cells of A overwritten', [...new Set(s.R.stats.writes.filter(w => w.pid === 1 && w.own === 0).map(w => w.pa))].join(',')); }
console.log('B stray buffer 48..' + (48 + 20 - 1) + ': store number', 64 - 48 + 1, 'names address 64');
