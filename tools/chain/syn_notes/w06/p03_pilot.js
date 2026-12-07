'use strict';
// pilot: train the exact-stage program bbba at N=1600 (seed 1) naturally and with a share q of close step-outs, with and without weights; grade on the rare slice, the open slice and the exam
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
console.error('sets built', sec());
function scoreSet(m, set) { return set.map((f) => SV.score(m, f.x).s); }
const seed = +(process.argv[2] || 1), N = 1600;
const arms = (process.argv[3] || 'nat,0.1u,0.1w,0.25u,0.25w,0.5u,0.5w').split(',');
for (const arm of arms) {
  const q = arm === 'nat' ? null : parseFloat(arm), weighted = arm.endsWith('w');
  const mix = L.mixture(pipe, N, q, SV.SEEDS.train + seed * 100000, { seedR: 16100000 + seed * 100000 });
  const t1 = Date.now();
  const m0 = SV.train(mix.frames, { seed, weights: weighted ? mix.weights : undefined });
  const model = { dim: m0.dim, w: Array.from(m0.w, r5), mu: Array.from(m0.mu, r5), sd: Array.from(m0.sd, r5) };
  const tt = ((Date.now() - t1) / 1000).toFixed(1);
  const sT = scoreSet(model, test), sV = scoreSet(model, val), sR = scoreSet(model, evR), sO = scoreSet(model, evO);
  const thr = SV.thrAtFPR(sV.filter((_, i) => !val[i].y), 0.1);
  const ex = SV.exam(test, sT, { thr });
  const byMode = (mode) => { let k = 0, n = 0; test.forEach((s, i) => { if (s.y && s.area >= 6 && s.mode === mode) { n++; if (sT[i] > thr) k++; } }); return 1 - k / n; };
  const sl = {}; L.RULES.forEach((r) => { const a = L.sliceMiss(evR, sR, thr, r); sl[r] = [a.n, +a.miss.toFixed(3)]; });
  const op = L.sliceMiss(evO, sO, thr, 'area6'), op1 = L.sliceMiss(evO, sO, thr, 'frac15');
  const fa0 = sV.filter((s, i) => !val[i].y && s > 0).length / sV.filter((_, i) => !val[i].y).length;
  console.log(JSON.stringify({ arm, seed, nR: mix.nR, ess: +L.ess(mix.weights).toFixed(1), train_s: tt, tot_s: sec(), exam: +ex.miss.toFixed(4), open: +byMode('open').toFixed(4), emerge: +byMode('emerge').toFixed(4), auc: +ex.auc.toFixed(4), R: sl, openClose: [op.n, +op.miss.toFixed(3)], openClose15: [op1.n, +op1.miss.toFixed(3)], thr: +thr.toFixed(3), fa0: +fa0.toFixed(3) }));
}
