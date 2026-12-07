'use strict';
/* w04 prototype 9: the cross-look matrix.  Train on N frames of one point-like look, grade on each of four looks (threshold: 10% false alarms on that look's own pedestrian-free frames). */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const N = +process.argv[2] || 800;
const base = SV.clone(SV.SIM0.look);
const mk = (o) => Object.assign(SV.clone(base), o);
const LOOKS = {
  noon: mk({ sunEl: [55, 55], sunAz: [0, 0], amb: [0.45, 0.45], lum: [1, 1] }),
  low: mk({ sunEl: [15, 15], sunAz: [90, 90], amb: [0.3, 0.3], lum: [0.7, 0.7] }),
  against: mk({ sunEl: [30, 30], sunAz: [150, 150], amb: [0.3, 0.3], lum: [0.8, 0.8] }),
  dim: mk({ sunEl: [55, 55], sunAz: [0, 0], amb: [0.45, 0.45], lum: [0.15, 0.15] })
};
const names = Object.keys(LOOKS);
const set = (name, n, seed0) => SV.makeSet(L.program(LOOKS[name]), n, seed0);
const tests = {}, vals = {};
for (const nm of names) { tests[nm] = set(nm, 1500, SV.SEEDS.simTest); vals[nm] = set(nm, 800, SV.SEEDS.simVal); }
function grade(model, nm) {
  const sv = SV.scoreSet(model, vals[nm]), st = SV.scoreSet(model, tests[nm]);
  const thr = SV.thrAtFPR(sv.filter((_, i) => !vals[nm][i].y), 0.1);
  return SV.exam(tests[nm], st, { thr }).miss;
}
const t0 = Date.now();
console.log('train \\ test  ' + names.join('  '));
for (const tr of names) {
  const m = SV.train(set(tr, N, SV.SEEDS.train + 100000), { seed: 1 });
  console.log(tr.padEnd(10), names.map((te) => (100 * grade(m, te)).toFixed(1).padStart(6)).join('  '), ' sec', ((Date.now() - t0) / 1000).toFixed(0));
}
// the mixed detector: N/4 frames of each look
const mix = []; names.forEach((nm, k) => set(nm, N / 4, SV.SEEDS.train + 100000 + k * 50000).forEach((f) => mix.push(f)));
const mm = SV.train(mix, { seed: 1 });
console.log('mixed'.padEnd(10), names.map((te) => (100 * grade(mm, te)).toFixed(1).padStart(6)).join('  '), ' sec', ((Date.now() - t0) / 1000).toFixed(0));
