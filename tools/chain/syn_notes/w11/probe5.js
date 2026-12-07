'use strict';
/* probe 5: the operating point. Score sequences of bbba on stratified step-outs and on pedestrian-free approaches; thresholds at several per-frame false-alarm rates; policies m-of-n.
 * node probe5.js '{"per":100,"nfree":300,"v0":7}' */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l11_episode.js'));
const spec = JSON.parse(process.argv[2] || '{}'), per = spec.per || 100, nfree = spec.nfree || 300, sh = L.shuttle(spec);
const world = L.programWorld('bbba'), T = SV.TABLES, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const mk = T.models['swap@' + (spec.det || 'bbba')], model = { dim: 110, w: mk.w, mu: mk.mu, sd: mk.sd };
const t0 = Date.now();
const val = SV.real.val(1500), negS = val.filter((s) => !s.y).map((s) => SV.score(model, s.x).s);
const FAs = [0.01, 0.03, 0.1, 0.3], thrs = FAs.map((fa) => SV.thrAtFPR(negS, fa));
const pb = [0.059, 0.206, 0.39, 0.345], POL = [[1, 1], [2, 3], [3, 5]];
const eps = [];
for (let b = 0; b < 4; b++) for (const sd of L.seedsInBin(world, b, per, 22000000 + b * 100000)) {
  const sit = L.situation(world, sd, sh), ep = L.episode(world, model, { thr: 1e9 }, sd, { sit, sh, full: true });
  eps.push({ b, sit: { z0: sit.z0, x0: sit.x0, u: sit.u, r: sit.r }, scores: ep.scores, area: ep.scores.map((_, k) => L.areaAt(sit, k)) }); sit.xs = []; sit.rads = [];
}
const free = [];
for (let i = 0; i < nfree; i++) { const d = L.drive(world, model, { thr: 1e9 }, 26000000 + i, { sh, full: true }); free.push(d.scores); d.sit.xs = []; d.sit.rads = []; }
const rows = [];
for (let f = 0; f < FAs.length; f++) for (const [m, n] of POL) {
  const pol = { thr: thrs[f], m, n }, per = [[], [], [], []], fb = [];
  for (const e of eps) {
    const sitLike = { z0: e.sit.z0, x0: e.sit.x0, u: e.sit.u, r: e.sit.r };
    const al = e.scores.map((s) => s > pol.thr), kd = L.decide(al, m, n), td = kd < 0 ? Infinity : kd * 0.1;
    const o = L.outcome(sitLike, td + sh.tau, sh);
    per[e.b].push({ col: +o.collision, mar: kd < 0 ? -L.dStop(sh) : L.marginAt(sitLike, td, sh), det: +(kd >= 0), early: kd >= 0 && e.area[kd] < 6 ? 1 : 0 });
  }
  let nFalse = 0, secs = 0; for (const s of free) { const al = s.map((x) => x > pol.thr), kd = L.decide(al, m, n); if (kd >= 0) { nFalse++; secs += (kd + 1) * 0.1; } else secs += s.length * 0.1; }
  const w = (f2) => per.reduce((s, r, b) => s + pb[b] * mean(r.map(f2)), 0);
  rows.push({ FA: FAs[f], thr: +thrs[f].toFixed(3), m, n, col: +w((e) => e.col).toFixed(3), det: +w((e) => e.det).toFixed(3), mar: +w((e) => e.mar).toFixed(2), early: +w((e) => e.early).toFixed(3),
    byBin: per.map((r) => +mean(r.map((e) => e.col)).toFixed(2)).join('/'), pFalseApproach: +(nFalse / free.length).toFixed(3), falsePerMin: +(nFalse / secs * 60).toFixed(1) });
}
rows.forEach((r) => console.log(JSON.stringify(r)));
// consecutive misses: frames in which the pedestrian counts (area >= 6): miss indicator at thr(10%)
const thr = thrs[2]; let n11 = 0, n10 = 0, n01 = 0, n00 = 0, miss = 0, tot = 0;
for (const e of eps) for (let k = 0; k < e.scores.length; k++) if (e.area[k] >= 6) { tot++; const m1 = e.scores[k] <= thr; miss += m1; if (k + 1 < e.scores.length && e.area[k + 1] >= 6) { const m2 = e.scores[k + 1] <= thr; if (m1 && m2) n11++; else if (m1 && !m2) n10++; else if (!m1 && m2) n01++; else n00++; } }
console.log(JSON.stringify({ frames: tot, missRate: +(miss / tot).toFixed(3), pMissNextGivenMiss: +(n11 / (n11 + n10)).toFixed(3), pMissNextGivenHit: +(n01 / (n01 + n00)).toFixed(3), sec: (Date.now() - t0) / 1000 }));
