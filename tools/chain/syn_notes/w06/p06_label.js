'use strict';
// pilot 3: does oversampling the rare case make the label rule (program 'any pixel' vs street '15% of the silhouette') matter?
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
const L = require(path.join(root, 'l06_rare.js'));
const r5 = (x) => +Number(x).toPrecision(5);
const lean = (set) => set.map((f) => ({ x: f.x, y: f.y, area: f.area, full: f.full, mode: f.mode }));
const test = lean(SV.real.test(3000)), val = lean(SV.real.val(1500));
const evR = L.evalSet('R', 1000, 16500000), evO = L.evalSet('open', 1000, 16600000);
function scoreSet(m, set) { return set.map((f) => SV.score(m, f.x).s); }
const seed = +(process.argv[2] || 1), N = 1600;
const arms = (process.argv[3] || '0.25,0.1').split(',');
for (const lab of ['a', 'b']) for (const a of arms) {
  const pipe = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'b', look: 'b', sensor: 'b', label: lab });
  const q = a === 'nat' ? null : +a;
  const mix = L.mixture(pipe, N, q, SV.SEEDS.train + seed * 100000, { seedR: 16100000 + seed * 100000 });
  const m0 = SV.train(mix.frames, { seed });
  const model = { dim: m0.dim, w: Array.from(m0.w, r5), mu: Array.from(m0.mu, r5), sd: Array.from(m0.sd, r5) };
  const sT = scoreSet(model, test), sV = scoreSet(model, val), sR = scoreSet(model, evR), sO = scoreSet(model, evO);
  const thr = SV.thrAtFPR(sV.filter((_, i) => !val[i].y), 0.1);
  const ex = SV.exam(test, sT, { thr });
  const r = L.sliceMiss(evR, sR, thr, 'area6'), op = L.sliceMiss(evO, sO, thr, 'area6');
  const npos = mix.frames.filter((f) => f.y).length, nsliv = mix.frames.filter((f, i) => mix.isR[i] && f.y && f.area < 6).length, nneg = mix.frames.filter((f, i) => mix.isR[i] && !f.y).length;
  console.log(JSON.stringify({ label: lab, q: a, seed, nR: mix.nR, Rpos: mix.frames.filter((f, i) => mix.isR[i] && f.y).length, Rsliver_lt6: nsliv, Rneg: nneg, exam: +ex.miss.toFixed(4), R: +r.miss.toFixed(3), openClose: +op.miss.toFixed(3), thr: +thr.toFixed(3) }));
}
