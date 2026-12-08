// checks/16.js — every number lesson 16 quotes. Run: node tools/os_qa/checks/16.js
// The coherence model and the access generators are copied verbatim from the page's widget.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');

// ---- a minimal invalidation protocol: a line is owned by one writer, or shared by readers ----
// Every miss on a line someone has touched before counts as a line transfer; the first touch is a cold fill.
function coherence(acc) {
  const S = {}, out = []; let xfer = 0, cold = 0, hits = 0;
  acc.forEach(a => {
    let st = S[a.line], kind;
    if (!st) { st = S[a.line] = { owner: -1, sh: [] }; kind = 'cold'; }
    const mine = st.owner === a.c || st.sh.indexOf(a.c) >= 0;
    if (a.w) {
      const others = (st.owner >= 0 && st.owner !== a.c) || st.sh.some(x => x !== a.c);
      if (!kind) kind = st.owner === a.c ? 'hit' : (others ? 'xfer' : 'hit');
      st.owner = a.c; st.sh = [];
    } else {
      if (!kind) kind = mine ? 'hit' : 'xfer';
      if (!mine) { if (st.owner >= 0) { st.sh.push(st.owner); st.owner = -1; } st.sh.push(a.c); }
    }
    if (kind === 'xfer') xfer++; else if (kind === 'cold') cold++; else hits++;
    out.push({ c: a.c, line: a.line, w: a.w, kind });
  });
  return { xfer, cold, hits, steps: out };
}
// access generators: cores take turns one access at a time (the worst case for sharing)
const ITERS = 1000, CS = 10, HOLD = 10; // counters: 1,000 increments per core; locks: 10 critical sections per core, 10 turns each
function gen(scn, n) {
  const a = [];
  if (scn === 'shared' || scn === 'false' || scn === 'padded') {
    for (let i = 0; i < ITERS; i++) for (let c = 0; c < n; c++) a.push({ c, line: scn === 'padded' ? c : 0, w: true });
    return a;
  }
  // spinlock on line 0 protecting data on line 1; holders in turn
  for (let k = 0; k < CS * n; k++) {
    const h = k % n;
    a.push({ c: h, line: 0, w: true });                       // acquire: the successful exchange
    for (let t = 0; t < HOLD; t++) {
      a.push({ c: h, line: 1, w: true });                     // work on the protected data
      for (let c = 0; c < n; c++) if (c !== h) a.push({ c, line: 0, w: scn === 'xchg' }); // waiters spin
    }
    a.push({ c: h, line: 0, w: true });                       // release
  }
  return a;
}
for (const scn of ['shared', 'false', 'padded']) {
  const row = [1, 2, 4, 8].map(n => { const R = coherence(gen(scn, n)); return n + ' cores: ' + R.xfer + ' transfers (' + (R.xfer / (n * ITERS)).toFixed(3) + '/incr, cold ' + R.cold + ')'; });
  console.log(scn.padEnd(7), row.join(' | '));
}
for (const scn of ['xchg', 'read']) {
  const row = [1, 2, 4, 8].map(n => { const R = coherence(gen(scn, n)); return n + ' cores: ' + R.xfer + ' transfers (' + (R.xfer / (CS * n)).toFixed(1) + ' per critical section)'; });
  console.log(('spin ' + scn).padEnd(10), row.join(' | '));
}
console.log('per critical section formulas at n=4, hold 10: xchg spin (n-1)*hold + ... ; read spin about n+1');
console.log('the 64-byte line holds', 64 / 8, 'eight-byte counters; padding wastes', 64 - 8, 'bytes per counter');

// ---- TLB shootdown arithmetic ----
[2, 4, 8, 64].forEach(n => console.log('shootdown on', n, 'cores interrupts', n - 1, 'others'));

// ---- scheduling on several cores (os_lab.schedule) ----
const jobs = []; for (let i = 0; i < 7; i++) jobs.push({ arrive: i * 3, bursts: [20 + 7 * i, 10, 30 - 2 * i, 10, 25] });
const work = jobs.reduce((s, j) => s + j.bursts.filter((_, k) => k % 2 === 0).reduce((x, y) => x + y, 0), 0);
console.log('7 jobs, total CPU work', work, 'ticks');
function sched(cpus, mig, kind) {
  return OSL.schedule(jobs, { policy: 'rr', quantum: 5, cpus, migrateCost: mig, switchCost: 1, percore: kind !== 'global', steal: kind === 'steal' });
}
const one = sched(1, 5, 'global').makespan;
console.log('1 core makespan', one);
for (const mig of [0, 5]) for (const cpus of [2, 4, 8]) {
  const r = ['global', 'percore', 'steal'].map(k => { const R = sched(cpus, mig, k); return k + ' ' + R.makespan + ' (util ' + (100 * R.util).toFixed(0) + '%, speed-up ' + (one / R.makespan).toFixed(2) + ', overhead ticks ' + R.segs.filter(s => s.id === -1).reduce((x, s) => x + s.t1 - s.t0, 0) + ')'; });
  console.log('cpus', cpus, 'migrate', mig, '|', r.join(' | '));
}
// ---- Amdahl ----
for (const p of [0.5, 0.9, 0.95, 0.99]) console.log('Amdahl p', p, '4/16/64 cores:', [4, 16, 64].map(n => (1 / ((1 - p) + p / n)).toFixed(2)).join(' / '), '| limit', (1 / (1 - p)).toFixed(0));
// timing
let t0 = process.hrtime.bigint();
for (const scn of ['shared', 'false', 'padded', 'xchg', 'read']) for (let n = 1; n <= 8; n++) coherence(gen(scn, n));
for (let n = 1; n <= 8; n++) for (let m = 0; m <= 10; m += 5) ['global', 'percore', 'steal'].forEach(k => sched(n, m, k));
console.log('all coherence runs + 72 schedules:', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
t0 = process.hrtime.bigint(); ['global', 'percore', 'steal'].forEach(k => sched(8, 10, k));
console.log('worst single widget update (8 cores, migrate 10, 3 schedules):', (Number(process.hrtime.bigint() - t0) / 1e6).toFixed(1), 'ms');
// reviewer addition: why stealing loses at 8 cores (migrations counted from the job segments)
for (const k of ['percore', 'steal']) {
  const R = sched(8, 5, k), last = {}; let mig = 0;
  R.segs.filter(s => s.id >= 0).sort((a, b) => a.t0 - b.t0).forEach(s => { if (last[s.id] !== undefined && last[s.id] !== s.cpu) mig++; last[s.id] = s.cpu; });
  console.log('8 cores, migrate 5,', k, ': makespan', R.makespan, '| migrations', mig, '| switches', R.switches);
}
