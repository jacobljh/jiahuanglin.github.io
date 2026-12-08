// checks/09.js — every number lesson 09 quotes. Run: node tools/os_qa/checks/09.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const N = 20, SEEDS = 20;
// the widget's five programs (counter [0]; lock word [1]; ticket next [2], now serving [3]); 'cs' = critical section
const CS = ['cs: ld r0, [0]', 'addi r0, 1', 'st r0, [0]'];
const SRC = {
  none: ['li r3, N', 'loop: ld r0, [0]', 'addi r0, 1', 'st r0, [0]', 'addi r3, -1', 'jnz r3, loop', 'sys 1'],
  spin: ['li r3, N', 'loop: li r1, 1', 'acq: xchg r1, [1]', 'jnz r1, acq'].concat(CS, ['li r1, 0', 'st r1, [1]', 'addi r3, -1', 'jnz r3, loop', 'sys 1']),
  ticket: ['li r3, N', 'loop: li r1, 1', 'faa r1, [2]', 'wait: ld r2, [3]', 'sub r2, r1', 'jnz r2, wait'].concat(CS, ['ld r2, [3]', 'addi r2, 1', 'st r2, [3]', 'addi r3, -1', 'jnz r3, loop', 'sys 1']),
  naive: ['li r2, N', 'loop: li r0, 1', 'xchg r0, [1]', 'jz r0, cs', 'li r3, 1', 'sys 2', 'jmp loop'].concat(CS, ['li r0, 0', 'st r0, [1]', 'li r3, 1', 'sys 3', 'addi r2, -1', 'jnz r2, loop', 'sys 1']),
  futex: ['li r3, N', 'loop: li r0, 1', 'xchg r0, [1]', 'jz r0, cs', 'slow: li r0, 2', 'xchg r0, [1]', 'jz r0, cs', 'li r1, 2', 'li r2, 1', 'sys 6', 'jmp slow'].concat(CS, ['li r0, 0', 'xchg r0, [1]', 'addi r0, -2', 'jnz r0, skip', 'li r2, 1', 'sys 7', 'skip: addi r3, -1', 'jnz r3, loop', 'sys 1']),
};
const MIN = { none: 0, spin: 3, ticket: 5, naive: 3, futex: 3 }; // instructions an uncontended acquire needs
function asm(k, n) { return OSL.asm(SRC[k].join('\n').replace('li r3, N', 'li r3, ' + n).replace('li r2, N', 'li r2, ' + n)); }
function run(k, threads, maxRun, seed, n) {
  const A = asm(k, n === undefined ? N : n), procs = [];
  for (let i = 0; i < threads; i++) procs.push({ name: 'T' + i, code: A.code });
  const R = OSL.run({ procs, mode: 'protected', preempt: { seed, maxRun }, maxTicks: 30000 });
  // classify every user tick: acquire-region ticks beyond the uncontended minimum are spinning
  const lo = A.labels.loop, cs = A.labels.cs === undefined ? lo : A.labels.cs, buf = {}, cls = new Array(R.ticks).fill('idle');
  let spin = 0, acq = [], waitStart = {}, bypass = 0, overtakes = {};
  R.trace.forEach(e => {
    if (e.kind === 'trap' || e.kind === 'switch' || e.kind === 'kill') { cls[e.t] = 'kernel'; return; }
    cls[e.t] = 'work';
    if (k !== 'none' && e.pc >= lo && e.pc < cs) {
      (buf[e.pid] = buf[e.pid] || []).push(e.t);
      if (!(e.pid in overtakes) && (e.op === 'xchg' || e.op === 'faa')) overtakes[e.pid] = 0; // waiting starts at the first atomic attempt
    }
    if (e.pc === cs && k !== 'none') {
      const b = buf[e.pid] || [];
      for (let i = 0; i < b.length - MIN[k]; i++) { cls[b[i]] = 'spin'; spin++; }
      buf[e.pid] = [];
      bypass = Math.max(bypass, overtakes[e.pid] || 0); delete overtakes[e.pid];
      Object.keys(overtakes).forEach(p => overtakes[p]++);
      acq.push(e.pid);
    }
  });
  const sleeper = R.procs.some(p => p.state === 'blocked');
  return { R, count: R.mem[0], ticks: R.ticks, spin, spinPct: 100 * spin / R.ticks, sys: R.stats.syscalls, sysNoExit: R.stats.syscalls - R.procs.filter(p => p.state === 'done').length, sleeper, bypass, acq, cls };
}
function sweep(k, threads, maxRun) {
  const rs = []; for (let s = 1; s <= SEEDS; s++) rs.push(Object.assign({ s }, run(k, threads, maxRun, s)));
  const sorted = rs.slice().sort((a, b) => a.ticks - b.ticks || a.s - b.s), med = sorted[Math.floor((SEEDS - 1) / 2)];
  return { rs, med, wrong: rs.filter(r => r.count !== threads * N).length, sleepers: rs.filter(r => r.sleeper).length, maxBypass: Math.max(...rs.map(r => r.bypass)),
    meanSpin: rs.reduce((a, r) => a + r.spinPct, 0) / SEEDS };
}
const show = (k, T, m) => { const S = sweep(k, T, m), d = S.med; console.log(`${k.padEnd(6)} T${T} maxRun ${String(m).padStart(2)}: median seed ${String(d.s).padStart(2)} count ${d.count}/${T * N} ticks ${d.ticks} spin ${d.spinPct.toFixed(0)}% syscalls(no exit) ${d.sysNoExit} | over ${SEEDS} seeds: wrong ${S.wrong} sleeper-forever ${S.sleepers} max bypass ${S.maxBypass} mean spin ${S.meanSpin.toFixed(0)}%`); return S; };
// the lone counter needs no lock at all: fetch-and-add on the counter itself
(function () {
  const src = 'li r3, ' + N + '\nloop: li r1, 1\nfaa r1, [0]\naddi r3, -1\njnz r3, loop\nsys 1', res = [];
  for (let s = 1; s <= SEEDS; s++) { const R = OSL.run({ procs: [0, 1, 2].map(i => ({ name: 'T' + i, src })), mode: 'protected', preempt: { seed: s, maxRun: 5 }, maxTicks: 30000 }); res.push(R); }
  console.log('faa counter, 3 threads x 20, maxRun 5: counts', [...new Set(res.map(R => R.mem[0]))].join(','), 'in all', SEEDS, 'runs; ticks', [...new Set(res.map(R => R.ticks))].join(','));
})();
console.log('program lengths:', Object.keys(SRC).map(k => k + ' ' + asm(k, N).code.length).join(', '));
for (const k of ['none', 'spin', 'ticket', 'futex', 'naive']) for (const m of [5, 20, 100]) show(k, 3, m);
console.log('--- threads 1..4 at maxRun 5');
for (const k of ['spin', 'ticket', 'futex', 'naive']) for (const T of [1, 2, 4]) show(k, T, 5);
console.log('--- maxRun sweep, 3 threads (widget range 2..100)');
for (const k of ['spin', 'ticket', 'futex', 'naive']) console.log(k.padEnd(6), [2, 5, 10, 20, 30, 50, 100].map(m => { const S = sweep(k, 3, m); return 'm' + m + ': ' + S.med.ticks + 't ' + S.med.spinPct.toFixed(0) + '% sl' + S.sleepers; }).join(' | '));
// the ideal: 3 threads x 20 increments with no lock overhead and no spinning = the none program's tick count
const none1 = run('none', 3, 5, 1);
console.log('unlocked run ticks (3 x 20):', none1.ticks, '; user instructions per unlocked iteration 5, per spin-locked uncontended iteration', 3 + 3 + 2 + 2);
// naive lost wakeup: the widget's rule — show the lower-median (by ticks) run among those with a sleeper; default maxRun 20
const NV = sweep('naive', 3, 20), sl = NV.rs.filter(r => r.sleeper).sort((a, b) => a.ticks - b.ticks || a.s - b.s);
if (sl.length) { const x = sl[Math.floor((sl.length - 1) / 2)]; console.log('naive maxRun 20 runs with a sleeper:', sl.length + '/' + SEEDS, '; median such run seed', x.s, 'count', x.count, 'of 60, sleeping:', x.R.procs.filter(p => p.state === 'blocked').map(p => p.name).join(',')); }
// timing: a widget setting is 20 runs
let t0 = process.hrtime.bigint(); sweep('spin', 4, 100); sweep('ticket', 4, 100);
console.log('timing: two heaviest settings (40 runs) in', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms');
