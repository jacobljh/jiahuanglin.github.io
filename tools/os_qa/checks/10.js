// checks/10.js — every number lesson 10 quotes. Run: node tools/os_qa/checks/10.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const SEEDS = 50;
// a sleeping mutex (lesson 9's futex idea, simple form): sleep on the lock word while it is 1; unlock always wakes
const lock = (a, tag) => [`${tag}: li r0, 1`, `xchg r0, [${a}]`, `jz r0, ${tag}ok`, 'li r1, 1', `li r2, ${a}`, 'sys 6', `jmp ${tag}`, `${tag}ok: nop`];
const unlock = a => ['li r0, 0', `st r0, [${a}]`, `li r2, ${a}`, 'sys 7'];
// ---- scenario 1: bounded buffer with one slot. mutex [1]; count [4] (0 empty, 1 full); slot [6]; consumed-sum [5]
// wait = 'spin' (release, retake, recheck: no sleeping), 'if' or 'while' (sleep on the count word, then go on / recheck)
function consumer(wait, n) {
  const w = wait === 'spin' ? unlock(1).concat(['jmp top'])
    : unlock(1).concat(['li r1, 0', 'li r2, 4', 'sys 6'], lock(1, 'l2'), [wait === 'while' ? 'jmp chk' : 'nop', 'jmp take']);
  return [`li r3, ${n}`, 'top: nop'].concat(lock(1, 'l1'), ['chk: ld r0, [4]', 'jnz r0, take', 'empty: nop'], w,
    ['take: ld r0, [4]', 'addi r0, -1', 'st r0, [4]', 'ld r0, [6]', 'ld r1, [5]', 'add r1, r0', 'st r1, [5]'], unlock(1), ['li r2, 4', 'sys 7', 'addi r3, -1', 'jnz r3, top', 'sys 1']).join('\n');
}
function producer(wait, n) {
  const w = wait === 'spin' ? unlock(1).concat(['jmp top']) : unlock(1).concat(['li r1, 1', 'li r2, 4', 'sys 6', 'jmp top']);
  return [`li r3, ${n}`, 'top: nop'].concat(lock(1, 'p1'), ['ld r0, [4]', 'jz r0, put', 'full: nop'], w,
    ['put: st r3, [6]', 'li r0, 1', 'st r0, [4]'], unlock(1), ['li r2, 4', 'sys 7', 'addi r3, -1', 'jnz r3, top', 'sys 1']).join('\n');
}
// ---- scenario 2: two threads, two locks [1] and [2], 3 iterations each
const worker = (x, y, n) => [`li r3, ${n}`, 'top: nop'].concat(lock(x, 'la'), lock(y, 'lb'), ['ld r0, [0]', 'addi r0, 1', 'st r0, [0]'], unlock(y), unlock(x), ['addi r3, -1', 'jnz r3, top', 'sys 1']).join('\n');
const ITEMS = 12, ITER = 3, MAXT = 5000; // correct buffer runs need at most 2,873 ticks at any maxRun 2..30; lock runs 198
function runBuf(wait, maxRun, seed) {
  const P = OSL.asm(producer(wait, ITEMS)), C = OSL.asm(consumer(wait, ITEMS / 2));
  const R = OSL.run({ procs: [{ name: 'producer', code: P.code }, { name: 'consumer 1', code: C.code }, { name: 'consumer 2', code: C.code }], mode: 'protected', preempt: { seed, maxRun }, maxTicks: MAXT });
  const cw = R.stats.writes.filter(w => w.pa === 4), minCount = Math.min(0, ...cw.map(w => w.v));
  const emptyTakes = cw.filter(w => w.v < 0).length;
  // failed checks: times a thread took the lock, looked, and found the buffer empty (consumer) or full (producer)
  let wasted = 0; R.trace.forEach(e => { if (e.kind === 'exec' && e.pc === (e.pid === 0 ? P.labels.full : C.labels.empty)) wasted++; });
  const done = R.procs.every(p => p.state === 'done');
  let puts = 0, takes = 0; R.trace.forEach(e => { if (e.kind !== 'exec') return; if (e.pid === 0 && e.pc === P.labels.put) puts++; if (e.pid > 0 && e.pc === C.labels.take) takes++; });
  return { puts, takes, R, ticks: R.ticks, minCount, emptyTakes, sum: R.mem[5], done, dead: R.stats.deadlock, hitMax: R.ticks >= MAXT, wasted, sys: R.stats.syscalls };
}
function runLocks(order, maxRun, seed) {
  const R = OSL.run({ procs: [{ name: 'thread 1', src: worker(1, 2, ITER) }, { name: 'thread 2', src: order === 'same' ? worker(1, 2, ITER) : worker(2, 1, ITER) }], mode: 'protected', preempt: { seed, maxRun }, maxTicks: MAXT });
  return { R, ticks: R.ticks, dead: R.stats.deadlock, count: R.mem[0] };
}
function median(rs) { // lower median by ticks; a run that never finished (deadlock or tick limit) counts as longest
  const key = r => (r.dead || r.hitMax || (r.done === false)) ? Infinity : r.ticks;
  const s = rs.slice().sort((a, b) => key(a) - key(b) || a.s - b.s); return s[Math.floor((rs.length - 1) / 2)];
}
console.log('sum of item numbers 12..1 =', ITEMS * (ITEMS + 1) / 2);
for (const wait of ['spin', 'if', 'while']) for (const m of [2, 6, 15, 30]) {
  const rs = []; for (let s = 1; s <= SEEDS; s++) rs.push(Object.assign({ s }, runBuf(wait, m, s)));
  const md = median(rs), neg = rs.filter(r => r.minCount < 0).length;
  console.log(`buffer ${wait.padEnd(5)} maxRun ${String(m).padStart(2)}: count<0 in ${neg}/${SEEDS}; wrong item sum ${rs.filter(r => r.sum !== 78).length}; unfinished ${rs.filter(r => !r.done).length} (deadlock ${rs.filter(r => r.dead).length}, tick limit ${rs.filter(r => r.hitMax).length}); empty takes total ${rs.reduce((a, r) => a + r.emptyTakes, 0)} | median seed ${md.s}: ticks ${md.ticks} put ${md.puts} taken ${md.takes} min count ${md.minCount} sum ${md.sum} failed checks ${md.wasted} syscalls ${md.sys}`);
}
for (const order of ['opposite', 'same']) {
  const line = [];
  for (const m of [2, 6, 15, 30]) {
    const rs = []; for (let s = 1; s <= SEEDS; s++) rs.push(Object.assign({ s }, runLocks(order, m, s)));
    const md = median(rs);
    line.push(`maxRun ${m}: deadlocked ${rs.filter(r => r.dead).length}/${SEEDS} (median seed ${md.s}${md.dead ? ' deadlocked' : ', ' + md.ticks + ' ticks'})`);
  }
  console.log('two locks', order.padEnd(8), line.join(' | '));
}
// claims checked over every setting the widget offers (maxRun 2..30, 50 seeds each)
{ let whileOk = true, deadStates = new Set(), deadRuns = 0, sameDead = 0;
  for (let m = 2; m <= 30; m++) for (let s = 1; s <= SEEDS; s++) {
    const w = runBuf('while', m, s); if (w.minCount < 0 || w.puts !== 12 || w.takes !== 12 || !w.done) whileOk = false;
    const d = runLocks('opposite', m, s); if (d.dead) { deadRuns++; deadStates.add(d.R.mem[1] + ',' + d.R.mem[2] + ' t1 waits [' + d.R.procs[0].regs[2] + '] t2 waits [' + d.R.procs[1].regs[2] + ']'); }
    if (runLocks('same', m, s).dead) sameDead++;
  }
  console.log('while, every maxRun 2..30 x 50 seeds: all runs end 12 put / 12 taken, count never < 0:', whileOk);
  console.log('opposite order, every maxRun 2..30: deadlocked runs', deadRuns, 'of', 29 * SEEDS, '; distinct final states:', [...deadStates].join(' | '), '; same order deadlocks:', sameDead);
}
// with 10 iterations (the architect's setting) the opposite order deadlocks almost always
{ let d = 0; for (let s = 1; s <= SEEDS; s++) d += OSL.run({ procs: [{ src: worker(1, 2, 10) }, { src: worker(2, 1, 10) }], mode: 'protected', preempt: { seed: s, maxRun: 6 }, maxTicks: MAXT }).stats.deadlock ? 1 : 0; console.log('opposite order, 10 iterations, maxRun 6: deadlocked', d + '/' + SEEDS); }
// the deadlocked state of the median deadlocked run at the default maxRun 6: who holds what, who waits for what
{ const rs = []; for (let s = 1; s <= SEEDS; s++) rs.push(Object.assign({ s }, runLocks('opposite', 6, s))); const dl = rs.filter(r => r.dead), x = dl[Math.floor((dl.length - 1) / 2)];
  console.log('a deadlocked run (lower-median seed among deadlocked, by seed order):', x.s, 'final regs r2 (lock waited on):', x.R.procs.map(p => p.name + ' waits on lock at [' + p.regs[2] + ']').join('; '), '; mem[1], mem[2] =', x.R.mem[1], x.R.mem[2]); }
// Lu et al.: deadlock share
console.log('Lu et al.: deadlock bugs', 31, 'of', 105, '=', (100 * 31 / 105).toFixed(0) + '%');
// timing of one widget setting (50 runs) at the slowest combinations
for (const [w, m] of [['if', 2], ['spin', 2], ['while', 30]]) { const t0 = process.hrtime.bigint(); for (let s = 1; s <= SEEDS; s++) runBuf(w, m, s); console.log('timing buffer', w, 'maxRun', m, ':', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0), 'ms for 50 runs'); }
