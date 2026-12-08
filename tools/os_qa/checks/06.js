// checks/06.js — every number lesson 06 quotes. Run: node tools/os_qa/checks/06.js
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const POL = ['opt', 'lru', 'clock', 'fifo', 'random'];
// 1. AMAT with the textbook's assumptions (OSTEP ch. 22): T_M = 100 ns, T_D = 10 ms
const TM = 100e-9, TD = 10e-3, amat = p => TM + p * TD;
[0.1, 0.01, 0.001, 1e-4, 1e-6].forEach(p => console.log('AMAT at miss rate', p, '=', (amat(p) * 1e6).toFixed(4), 'us  (', (amat(p) / TM).toFixed(1), 'x memory )'));
console.log('miss rate for AMAT within 10% of memory:', (0.1 * TM / TD).toExponential(1));
console.log('one miss costs', TD / TM, 'memory accesses');
// with raw flash reads (OSTEP ch. 44): 25 us (SLC) .. 75 us (TLC)
[25e-6, 75e-6].forEach(t => console.log('backing read', t * 1e6, 'us -> miss rate for 10% slowdown', (0.1 * TM / t).toExponential(1), '; one miss =', (t / TM).toFixed(0), 'memory accesses'));
// 2. Belady's string
const bel = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
console.log('Belady string faults, frames 3 and 4:');
POL.forEach(p => console.log('  ' + p.padEnd(6), OSL.replace(bel, 3, p).faults, OSL.replace(bel, 4, p).faults));
console.log('  cold misses (distinct pages):', new Set(bel).size);
// FIFO trace with 3 and 4 frames for the hand-trace table
[3, 4].forEach(f => console.log('  FIFO', f, 'frames:', OSL.replace(bel, f, 'fifo').steps.map(s => s.hit ? 'h' : 'M').join('')));
[3, 4].forEach(f => console.log('  LRU ', f, 'frames:', OSL.replace(bel, f, 'lru').steps.map(s => s.hit ? 'h' : 'M').join('')));
// 3. the widget's two toy workloads (exact settings)
const WL = {
  phases: OSL.refString({ pages: 16, length: 240, wss: 4, phaseLen: 60, pLocal: 0.9, seed: 6 }),
  loop: OSL.refString({ pattern: 'loop', length: 240, wss: 5 }),
};
for (const k of Object.keys(WL)) {
  const refs = WL[k];
  console.log(k, '(', refs.length, 'references,', new Set(refs).size, 'distinct pages )');
  POL.forEach(p => console.log('  ' + p.padEnd(6), [1, 2, 3, 4, 5, 6, 7, 8].map(f => OSL.replace(refs, f, p, 3).faults).join(' ')));
}
const lru4 = OSL.replace(WL.phases, 4, 'lru').faults, opt4 = OSL.replace(WL.phases, 4, 'opt').faults;
console.log('phases, 4 frames: LRU', lru4, 'OPT', opt4, 'LRU/OPT', (lru4 / opt4).toFixed(2), 'LRU miss rate', (100 * lru4 / 240).toFixed(1) + '%', 'AMAT us', (amat(lru4 / 240) * 1e6).toFixed(0));
const lru8 = OSL.replace(WL.phases, 8, 'lru').faults;
console.log('phases, 8 frames: LRU', lru8, 'miss rate', (100 * lru8 / 240).toFixed(1) + '%');
console.log('phases, 2 -> 4 frames LRU:', OSL.replace(WL.phases, 2, 'lru').faults, '->', lru4, '; 4 -> 8:', lru4, '->', lru8);
// 4. thrashing: N processes on 8 frames, working set about 2 pages each
const TH = n => OSL.multiprog({ n, frames: 8, wss: 2, pLocal: 0.99, faultCost: 40, phaseLen: 400, ioEvery: 20, ioCost: 40, seed: 1, horizon: 8000 });
console.log('thrashing utilisation N=1..8:', [1, 2, 3, 4, 5, 6, 7, 8].map(n => TH(n).util.toFixed(2)).join(' '));
console.log('fault rate N=1..8:', [1, 2, 3, 4, 5, 6, 7, 8].map(n => (100 * TH(n).faultRate).toFixed(1) + '%').join(' '));
console.log('paging-disk busy N=1..8:', [1, 2, 3, 4, 5, 6, 7, 8].map(n => (100 * TH(n).diskBusy).toFixed(0) + '%').join(' '));
console.log('N=1 utilisation if no faults: 20/(20+40) =', (20 / 60).toFixed(2));
