// Independent recheck of lesson 09 (reviewer). Run from repo root: node tools/os_qa/review/09_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const N = 20, CS = ['cs: ld r0, [0]', 'addi r0, 1', 'st r0, [0]'];
// programs copied from the widget's inline script (N substituted)
const SRC = {
  none: ['li r3, N', 'loop: ld r0, [0]', 'addi r0, 1', 'st r0, [0]', 'addi r3, -1', 'jnz r3, loop', 'sys 1'],
  spin: ['li r3, N', 'loop: li r1, 1', 'acq: xchg r1, [1]', 'jnz r1, acq'].concat(CS, ['li r1, 0', 'st r1, [1]', 'addi r3, -1', 'jnz r3, loop', 'sys 1']),
  ticket: ['li r3, N', 'loop: li r1, 1', 'faa r1, [2]', 'wait: ld r2, [3]', 'sub r2, r1', 'jnz r2, wait'].concat(CS, ['ld r2, [3]', 'addi r2, 1', 'st r2, [3]', 'addi r3, -1', 'jnz r3, loop', 'sys 1']),
  naive: ['li r2, N', 'loop: li r0, 1', 'xchg r0, [1]', 'jz r0, cs', 'li r3, 1', 'sys 2', 'jmp loop'].concat(CS, ['li r0, 0', 'st r0, [1]', 'li r3, 1', 'sys 3', 'addi r2, -1', 'jnz r2, loop', 'sys 1']),
  futex: ['li r3, N', 'loop: li r0, 1', 'xchg r0, [1]', 'jz r0, cs', 'slow: li r0, 2', 'xchg r0, [1]', 'jz r0, cs', 'li r1, 2', 'li r2, 1', 'sys 6', 'jmp slow'].concat(CS, ['li r0, 0', 'xchg r0, [1]', 'addi r0, -2', 'jnz r0, skip', 'li r2, 1', 'sys 7', 'skip: addi r3, -1', 'jnz r3, loop', 'sys 1']),
  faa: ['li r3, N', 'loop: li r1, 1', 'faa r1, [0]', 'addi r3, -1', 'jnz r3, loop', 'sys 1'],
};
// uncontended acquire length, counted by hand from the programs above
const MIN = { none: 0, faa: 0, spin: 3 /* li xchg jnz */, ticket: 5 /* li faa ld sub jnz */, naive: 3 /* li xchg jz */, futex: 3 /* li xchg jz */ };
function run(k, T, m, seed) {
  const A = OSL.asm(SRC[k].join('\n').replace(/, N$/m, ', ' + N));
  const R = OSL.run({ procs: Array.from({ length: T }, (_, i) => ({ name: 'T' + i, code: A.code })), mode: 'protected', preempt: { seed, maxRun: m }, maxTicks: 30000 });
  const lo = A.labels.loop, cs = A.labels.cs;
  let spin = 0, bypass = 0; const tries = {}, waitingSince = {};
  R.trace.forEach(e => {
    if (e.kind !== 'exec' || cs === undefined) return;
    if (e.pc >= lo && e.pc < cs) { tries[e.pid] = (tries[e.pid] || 0) + 1; if (!(e.pid in waitingSince) && (e.op === 'xchg' || e.op === 'faa')) waitingSince[e.pid] = 0; }
    if (e.pc === cs) {
      spin += Math.max(0, (tries[e.pid] || 0) - MIN[k]); tries[e.pid] = 0;
      bypass = Math.max(bypass, waitingSince[e.pid] || 0); delete waitingSince[e.pid];
      for (const p in waitingSince) waitingSince[p]++;
    }
  });
  const done = R.procs.filter(p => p.state === 'done').length;
  return { s: seed, count: R.mem[0], ticks: R.ticks, spin, sys: R.stats.syscalls - done, sleeper: R.procs.some(p => p.state === 'blocked'), bypass };
}
function sweep(k, T, m) {
  const rs = []; for (let s = 1; s <= 20; s++) rs.push(run(k, T, m, s));
  const med = rs.slice().sort((a, b) => a.ticks - b.ticks || a.s - b.s)[9]; // pre-registered: lower median by total ticks
  return { rs, med, correct: rs.filter(r => r.count === T * N).length, sleepers: rs.filter(r => r.sleeper).length, bypass: Math.max(...rs.map(r => r.bypass)) };
}
const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
console.log('one thread ticks: none', run('none', 1, 5, 1).ticks, 'spin', run('spin', 1, 5, 1).ticks, '; futex syscalls', run('futex', 1, 5, 1).sys, 'naive syscalls', run('naive', 1, 5, 1).sys);
{ const S = sweep('faa', 3, 5); console.log('faa counter 3x20 maxRun5: correct', S.correct, 'ticks', [...new Set(S.rs.map(r => r.ticks))]); }
for (const k of ['none', 'spin', 'ticket', 'naive', 'futex']) for (const m of [5, 100]) {
  const S = sweep(k, 3, m), r = S.med;
  console.log(k.padEnd(6), 'maxRun', String(m).padEnd(3), 'correct', S.correct, 'sleepers', S.sleepers, '| lower-median seed', r.s, 'ticks', r.ticks, 'spin', pct(r.spin, r.ticks), 'sys', r.sys, 'count', r.count, '| worst bypass', S.bypass);
}
// naive: what does the widget's alternative selection (median among sleeper runs) give, vs the pre-registered one
for (const m of [5, 10, 20]) {
  const S = sweep('naive', 3, m), sl = S.rs.filter(r => r.sleeper).sort((a, b) => a.ticks - b.ticks || a.s - b.s);
  console.log('naive maxRun', m, 'sleeper runs', sl.length, sl.map(r => 's' + r.s + ':' + r.ticks + 't,count ' + r.count).join(' '));
}
// sweeps over every slider value (3 threads): correctness, sleepers, spin share range, ticket bypass
const agg = { spinWrong: 0, futexSleep: 0, ticketBypass: 0, naiveMaxSleep: [0, 0], spinShare: [1, 0], futexWrong: 0 };
for (let m = 2; m <= 100; m++) {
  const sp = sweep('spin', 3, m), tk = sweep('ticket', 3, m), fx = sweep('futex', 3, m), nv = sweep('naive', 3, m);
  agg.spinWrong += 20 - sp.correct; agg.futexWrong += 20 - fx.correct; agg.futexSleep += fx.sleepers; agg.ticketBypass = Math.max(agg.ticketBypass, tk.bypass);
  if (nv.sleepers > agg.naiveMaxSleep[0]) agg.naiveMaxSleep = [nv.sleepers, m];
  const sh = sp.med.spin / sp.med.ticks; agg.spinShare = [Math.min(agg.spinShare[0], sh), Math.max(agg.spinShare[1], sh)];
}
console.log('sweep maxRun 2..100, 3 threads:', JSON.stringify(agg));
for (const T of [2, 4]) { let fs = 0, fw = 0; for (let m = 2; m <= 100; m++) { const fx = sweep('futex', T, m); fs += fx.sleepers; fw += 20 - fx.correct; } console.log('futex', T, 'threads: sleepers', fs, 'wrong', fw); }
for (const T of [2, 4]) { let mx = [0, 0]; for (let m = 2; m <= 100; m++) { const S = sweep('naive', T, m); if (S.sleepers > mx[0]) mx = [S.sleepers, m]; } console.log('naive', T, 'threads: most runs with a sleeper forever', mx[0], 'of 20 at maxRun', mx[1]); }
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/09_locks_and_atomics.html'));
const show = l => console.log('page', l, ['w09-c', 'w09-ticks', 'w09-spin', 'w09-sys', 'w09-dead', 'w09-by'].map(id => page.text(id)).join(' | '));
page.set('w09-m', 5); show('spin m5');
page.set('w09-m', 100); show('spin m100');
page.set('w09-k', 'ticket'); show('ticket m100');
page.set('w09-k', 'futex'); show('futex m100');
page.set('w09-m', 5); page.set('w09-k', 'naive'); show('naive m5');
page.set('w09-m', 20); show('naive m20');
page.set('w09-t', 1); page.set('w09-k', 'futex'); show('futex 1 thread');
