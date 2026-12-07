'use strict';
/* p2_worlds.js — prototype: 12 distinct systems x 5 worlds on N situations each (thresholds: the exam's, and optionally each world's own), rank agreement with the street. */
const path = require('path'), fs = require('fs');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l11_episode.js'));
const T = SV.TABLES;
const SYS = ['aaaa', 'aaba', 'abaa', 'abba', 'baaa', 'baab', 'baba', 'babb', 'bbaa', 'bbab', 'bbba', 'bbbb'];
const MOD = SYS.map((c) => { const m = T.models['swap@' + c]; return { code: c, dim: 110, w: m.w, mu: m.mu, sd: m.sd, thr: m.thrReal }; });
function cellLogit(m, F, c) { const dim = m.dim; let z = m.w[dim]; for (let j = 0; j < dim; j++) z += m.w[j] * (F[c * dim + j] - m.mu[j]) / m.sd[j]; return z; }
const SH = L.shuttle(), POL = L.POLICY;
function decideMany(sit, thrs) {
  const kEnd = L.lastFrame(sit, SH), M = MOD.length, kd = new Array(M).fill(-1), al = MOD.map(() => []);
  let live = M;
  for (let k = 0; k <= kEnd && live > 0; k++) {
    const fm = SV.featureMap(L.frame(sit, k)), nc = fm.nu * fm.nv;
    for (let j = 0; j < M; j++) if (kd[j] < 0) {
      let best = -Infinity; for (let c = 0; c < nc; c++) { const z = cellLogit(MOD[j], fm.F, c); if (z > best) best = z; }
      al[j].push(best > thrs[j]);
      if (L.windowCount(al[j], k, POL.n) >= POL.m) { kd[j] = k; live--; }
    }
  }
  return kd;
}
/* the world's own thresholds: 10% false alarms on the world's pedestrian-free validation frames */
function ownThr(pipe) {
  const val = SV.makeSet(pipe, 800, SV.SEEDS.simVal), neg = val.filter((s) => !s.y);
  return MOD.map((m) => SV.thrAtFPR(neg.map((s) => SV.score(m, s.x).s), SV.EXAM.fa));
}
const WORLDS = { aaaa: L.programWorld('aaaa'), aaba: L.programWorld('aaba'), abba: L.programWorld('abba'), bbba: L.programWorld('bbba'), street: L.streetWorld() };
const N = +process.argv[2] || 300, S0 = 22000000, WANT_OWN = process.argv[3] === 'own';
const out = {};
for (const wn of Object.keys(WORLDS)) {
  const W = WORLDS[wn], t0 = Date.now();
  const thr1 = MOD.map((m) => m.thr), thr2 = (WANT_OWN && wn !== 'street') ? ownThr(W.pipe) : null;
  const col = [MOD.map(() => 0), MOD.map(() => 0)], mg = [MOD.map(() => 0), MOD.map(() => 0)];
  for (let i = 0; i < N; i++) {
    const sit = L.situation(W, S0 + i, SH);
    [thr1, thr2].forEach((thr, v) => { if (!thr) return; const kd = decideMany(sit, thr); kd.forEach((k, j) => { const ep = L.finish(sit, SH, k, [], []); col[v][j] += +ep.collision; mg[v][j] += ep.margin; }); });
    sit.xs = []; sit.rads = [];
  }
  out[wn] = { col: col.map((a) => a.map((x) => x / N)), mg: mg.map((a) => a.map((x) => x / N)), thr2 };
  console.error(wn, ((Date.now() - t0) / 1000).toFixed(0), 's');
}
fs.writeFileSync(path.join(__dirname, 'p2_out_' + N + (WANT_OWN ? '_own' : '') + '.json'), JSON.stringify({ SYS, out }));
