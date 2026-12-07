'use strict';
// pilot: the learning curve of the rare slice: natural frequency, N = 400 ... 11200, one seed
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
const L = require(path.join(root, 'l06_rare.js'));
const r5 = (x) => +Number(x).toPrecision(5);
const pipe = L.program();
const t00 = Date.now(); const sec = () => ((Date.now() - t00) / 1000).toFixed(1);
const lean = (set) => set.map((f) => ({ x: f.x, y: f.y, area: f.area, full: f.full, mode: f.mode }));
const test = lean(SV.real.test(3000)), val = lean(SV.real.val(1500));
const evR = L.evalSet('R', 1000, 16500000), evO = L.evalSet('open', 1000, 16600000);
function scoreSet(m, set) { return set.map((f) => SV.score(m, f.x).s); }
const Ns = (process.argv[3] || '400,800,3200,6400,11200').split(',').map(Number), seed = +(process.argv[2] || 1);
for (const N of Ns) {
  const frames = SV.makeSet(pipe, N, SV.SEEDS.train + seed * 100000).map(L.lean2 || ((f) => ({ x: f.x, cov: f.cov, y: f.y, area: f.area, full: f.full, mode: f.mode, isR: L.isR(f.scene) })));
  const nR = frames.filter((f) => f.isR).length;
  const t1 = Date.now();
  const m0 = SV.train(frames, { seed });
  const model = { dim: m0.dim, w: Array.from(m0.w, r5), mu: Array.from(m0.mu, r5), sd: Array.from(m0.sd, r5) };
  const tt = ((Date.now() - t1) / 1000).toFixed(1);
  const sT = scoreSet(model, test), sV = scoreSet(model, val), sR = scoreSet(model, evR), sO = scoreSet(model, evO);
  const thr = SV.thrAtFPR(sV.filter((_, i) => !val[i].y), 0.1);
  const ex = SV.exam(test, sT, { thr });
  const byMode = (mode) => { let k = 0, n = 0; test.forEach((s, i) => { if (s.y && s.area >= 6 && s.mode === mode) { n++; if (sT[i] > thr) k++; } }); return 1 - k / n; };
  const a = L.sliceMiss(evR, sR, thr, 'area6'), op = L.sliceMiss(evO, sO, thr, 'area6');
  console.log(JSON.stringify({ N, seed, nR, train_s: tt, tot_s: sec(), exam: +ex.miss.toFixed(4), open: +byMode('open').toFixed(4), emerge: +byMode('emerge').toFixed(4), R: +a.miss.toFixed(3), openClose: +op.miss.toFixed(3) }));
}
