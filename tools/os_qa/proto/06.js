// proto/06.js — lesson 06 widget models: fault curves by policy, Belady's anomaly, thrashing curve.
const OSL = require('../../../all_lessons/operating_systems/os_lab.js');
const POL = ['opt', 'lru', 'clock', 'fifo', 'random'];
const bel = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5];
console.log('Belady string, frames 1..6:');
POL.forEach(p => console.log('  ' + p.padEnd(6), [1, 2, 3, 4, 5, 6].map(f => OSL.replace(bel, f, p).faults).join(' ')));
for (const [name, o] of [['phases', { pages: 16, length: 240, wss: 4, phaseLen: 60, pLocal: 0.9, seed: 6 }], ['loop', { pattern: 'loop', length: 240, wss: 5 }]]) {
  const refs = OSL.refString(o);
  console.log(name + ' (' + refs.length + ' refs, distinct ' + new Set(refs).size + '): first 24 = ' + refs.slice(0, 24).join(' '));
  POL.forEach(p => console.log('  ' + p.padEnd(6), [1, 2, 3, 4, 5, 6, 7, 8].map(f => OSL.replace(refs, f, p).faults).join(' ')));
}
console.log('thrashing (8 frames, wss 2, fault 40, io every 20 for 40):');
console.log('  ' + [1, 2, 3, 4, 5, 6, 7, 8].map(n => OSL.multiprog({ n, frames: 8, wss: 2, pLocal: 0.99, faultCost: 40, phaseLen: 400, ioEvery: 20, ioCost: 40, seed: 1, horizon: 8000 }).util.toFixed(2)).join(' '));
let t0 = process.hrtime.bigint();
for (let n = 1; n <= 8; n++) OSL.multiprog({ n, frames: 8, wss: 2, pLocal: 0.99, faultCost: 40, phaseLen: 400, ioEvery: 20, ioCost: 40, seed: 1, horizon: 8000 });
console.log('  sweep time', Number(process.hrtime.bigint() - t0) / 1e6, 'ms');
