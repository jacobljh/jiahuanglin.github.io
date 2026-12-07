'use strict';
/* p1_bench.js — prototype: the 16 systems in 5 worlds on a few situations; timing, step-out depths, collision rates, and an equality check of the shared-feature scorer against SV.score. */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l11_episode.js'));
const T = SV.TABLES;
const CODES = []; 'ab'.split('').forEach((a) => 'ab'.split('').forEach((b) => 'ab'.split('').forEach((c) => 'ab'.split('').forEach((d) => CODES.push(a + b + c + d)))));
const MODELS = CODES.map((c) => { const m = T.models['swap@' + c]; return { code: c, dim: 110, w: m.w, mu: m.mu, sd: m.sd, thr: m.thrReal }; });
function cellLogit(m, F, c) { const dim = m.dim; let z = m.w[dim]; for (let j = 0; j < dim; j++) z += m.w[j] * (F[c * dim + j] - m.mu[j]) / m.sd[j]; return z; }
const SH = L.shuttle(), POL = L.POLICY;
function decideMany(sit, models) {
  const kEnd = L.lastFrame(sit, SH), M = models.length, kd = new Array(M).fill(-1), al = models.map(() => []);
  let live = M;
  for (let k = 0; k <= kEnd && live > 0; k++) {
    const fm = SV.featureMap(L.frame(sit, k)), nc = fm.nu * fm.nv;
    for (let j = 0; j < M; j++) if (kd[j] < 0) {
      let best = -Infinity; for (let c = 0; c < nc; c++) { const z = cellLogit(models[j], fm.F, c); if (z > best) best = z; }
      al[j].push(best > models[j].thr);
      if (L.windowCount(al[j], k, POL.n) >= POL.m) { kd[j] = k; live--; }
    }
  }
  return kd;
}
const WORLDS = { aaaa: L.programWorld('aaaa'), aaba: L.programWorld('aaba'), abba: L.programWorld('abba'), bbba: L.programWorld('bbba'), street: L.streetWorld() };
const N = +process.argv[2] || 30, S0 = 22000000;
for (const wn of Object.keys(WORLDS)) {
  const W = WORLDS[wn], t0 = Date.now(), col = MODELS.map(() => 0), zs = [], mg = MODELS.map(() => 0), nev = [];
  for (let i = 0; i < N; i++) {
    const sit = L.situation(W, S0 + i, SH); zs.push(sit.z0);
    const kd = decideMany(sit, MODELS);
    kd.forEach((k, j) => { const ep = L.finish(sit, SH, k, [], []); col[j] += +ep.collision; mg[j] += ep.margin; });
    sit.xs = []; sit.rads = [];
  }
  zs.sort((a, b) => a - b);
  console.log(wn, 'sec/situation', ((Date.now() - t0) / 1000 / N).toFixed(3), 'z0 min/med/max', zs[0].toFixed(1), zs[N >> 1].toFixed(1), zs[N - 1].toFixed(1));
  console.log('  collision %', CODES.map((c, j) => c + ':' + Math.round(100 * col[j] / N)).join(' '));
}
// equality check against the engine on 3 situations
{
  const W = WORLDS.street; let bad = 0;
  for (let i = 0; i < 3; i++) {
    const sit = L.situation(W, S0 + i, SH), kd = decideMany(sit, MODELS);
    MODELS.forEach((m, j) => { const ep = L.episode(W, m, { thr: m.thr, m: POL.m, n: POL.n }, S0 + i, { sit: sit, sh: SH }); if (ep.kDecide !== kd[j]) { bad++; console.log('MISMATCH', i, m.code, ep.kDecide, kd[j]); } });
  }
  console.log('engine equality mismatches:', bad);
}
