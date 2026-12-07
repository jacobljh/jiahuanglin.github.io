'use strict';
// pilot 2: pure label shift (pedestrian share of the training frames), and weights to a different target (c-lever)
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
const seed = +(process.argv[2] || 1), N = 1600;
const arms = (process.argv[3] || 'ped0.9,ped0.1,tw0.5>0.25,tw0.1>0.25').split(',');
const p = L.P_R;
function build(arm) {
  const s0 = SV.SEEDS.train + seed * 100000;
  if (arm.startsWith('ped')) {   // pedestrian share s of the frames, unweighted
    const s = parseFloat(arm.slice(3)), nP = Math.round(s * N), frames = [];
    for (let i = 0; i < N - nP; i++) frames.push(L.lean(SV.sample(pipe, s0 + i, { ped: false })));
    for (let i = 0; i < nP; i++) frames.push(L.lean(SV.sample(pipe, s0 + 5000000 + i, { ped: true })));
    return { frames, weights: undefined, nR: frames.filter((f) => f.isR).length, ess: N };
  }
  if (arm.startsWith('tw')) {    // proposal q2, weights to the target world with R share q1
    const [q2, q1] = arm.slice(2).split('>').map(Number), mix = L.mixture(pipe, N, q2, s0, { seedR: 16100000 + seed * 100000 });
    const wR = q1 / q2, wO = (1 - q1) / (1 - q2), w = mix.isR.map((r) => (r ? wR : wO));
    return { frames: mix.frames, weights: w, nR: mix.nR, ess: L.ess(w) };
  }
}
for (const arm of arms) {
  const mix = build(arm), t1 = Date.now();
  const m0 = SV.train(mix.frames, { seed, weights: mix.weights });
  const model = { dim: m0.dim, w: Array.from(m0.w, r5), mu: Array.from(m0.mu, r5), sd: Array.from(m0.sd, r5) };
  const tt = ((Date.now() - t1) / 1000).toFixed(1);
  const sT = scoreSet(model, test), sV = scoreSet(model, val), sR = scoreSet(model, evR), sO = scoreSet(model, evO);
  const thr = SV.thrAtFPR(sV.filter((_, i) => !val[i].y), 0.1);
  const ex = SV.exam(test, sT, { thr });
  const byMode = (mode) => { let k = 0, n = 0; test.forEach((s, i) => { if (s.y && s.area >= 6 && s.mode === mode) { n++; if (sT[i] > thr) k++; } }); return 1 - k / n; };
  const a = L.sliceMiss(evR, sR, thr, 'area6'), op = L.sliceMiss(evO, sO, thr, 'area6');
  const fa0 = sV.filter((s, i) => !val[i].y && s > 0).length / sV.filter((_, i) => !val[i].y).length;
  console.log(JSON.stringify({ arm, seed, nR: mix.nR, ess: +mix.ess.toFixed(1), train_s: tt, tot_s: sec(), exam: +ex.miss.toFixed(4), open: +byMode('open').toFixed(4), emerge: +byMode('emerge').toFixed(4), auc: +ex.auc.toFixed(4), R: +a.miss.toFixed(3), openClose: +op.miss.toFixed(3), thr: +thr.toFixed(3), fa0: +fa0.toFixed(3) }));
}
