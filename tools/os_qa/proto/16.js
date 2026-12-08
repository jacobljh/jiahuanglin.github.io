// proto/16.js — lesson 16: a minimal invalidation protocol (a line is owned by one writer or shared by readers);
// count line transfers for a shared counter, false sharing, and padded per-core counters. Then Amdahl.
function sim(cores, iters, layout) {
  // layout: 'shared' (all cores add to one word), 'false' (each core its own word, same 64-byte line), 'padded' (own line)
  const owner = {}, readers = {}; let transfers = 0;
  for (let i = 0; i < iters; i++) for (let c = 0; c < cores; c++) {
    const line = layout === 'padded' ? c : 0;
    if (owner[line] !== c) { if (owner[line] !== undefined || (readers[line] && readers[line].size)) transfers++; owner[line] = c; readers[line] = new Set(); }
  }
  return transfers;
}
for (const L of ['shared', 'false', 'padded']) console.log(L.padEnd(6), '4 cores x 1000 increments: line transfers', sim(4, 1000, L));
for (const p of [0.5, 0.9, 0.95, 0.99]) console.log('parallel fraction', p, 'speedup on 4/16/64 cores', [4, 16, 64].map(n => (1 / ((1 - p) + p / n)).toFixed(2)).join(' / '), '| limit', (1 / (1 - p)).toFixed(0));
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const jobs = []; for (let i = 0; i < 7; i++) jobs.push({ arrive: i * 3, bursts: [20 + 7 * i, 10, 30 - 2 * i, 10, 25] });
for (const cpus of [1, 2, 4]) for (const mig of [0, 5]) { const R = OSL.schedule(jobs, { policy: 'rr', quantum: 5, cpus, migrateCost: mig, switchCost: 1 }); console.log('cpus', cpus, 'migrate cost', mig, '| makespan', R.makespan, '| util', (100 * R.util).toFixed(0) + '%', '| migration/switch ticks', R.segs.filter(x => x.id === -1).length); }
for (const [pc, st] of [[false, false], [true, false], [true, true]]) for (const cpus of [2, 4]) {
  const R = OSL.schedule(jobs, { policy: 'rr', quantum: 5, cpus, migrateCost: 5, switchCost: 1, percore: pc, steal: st });
  console.log((pc ? (st ? 'per-core + steal' : 'per-core       ') : 'global queue   '), 'cpus', cpus, '| makespan', R.makespan, '| util', (100 * R.util).toFixed(0) + '%', '| overhead ticks', R.segs.filter(x => x.id === -1).length);
}
