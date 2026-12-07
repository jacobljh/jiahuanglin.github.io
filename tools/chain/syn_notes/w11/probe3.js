'use strict';
/* probe 3: many detectors on the same stratified situations. node probe3.js '{"per":100,"v0":7}' */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); require(path.join(root, 'l06_data.js'));
const L = require(path.join(root, 'l11_episode.js'));
const spec = JSON.parse(process.argv[2] || '{}'), per = spec.per || 100, sh = L.shuttle(spec);
if (spec.dynU) L.STREET_DYN.u = spec.dynU;
const world = spec.world === 'street' ? L.streetWorld() : L.programWorld('bbba');
const T = SV.TABLES, mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const ids = (spec.det || 'aaaa,aaba,abaa,abba,baaa,baba,bbaa,bbba,l06:q10u,l06:q25u,l06:q50u').split(',');
function modelOf(id) {
  if (id.startsWith('l06:')) { const m = SV.L06.models[id.slice(4)]; return { dim: 110, w: m.w, mu: m.mu, sd: m.sd, thr: m.thr }; }
  const m = T.models['swap@' + id]; return { dim: 110, w: m.w, mu: m.mu, sd: m.sd, thr: m.thrReal };
}
const models = ids.map(modelOf);
const pb = spec.pb || [0.059, 0.206, 0.39, 0.345];
const t0 = Date.now(), res = ids.map(() => [[], [], [], []]);
const BINS = spec.bins || [0, 1, 2, 3];
for (const b of BINS) {
  const seeds = L.seedsInBin(world, b, per, 22000000 + b * 100000);
  for (const sd of seeds) {
    const sit = L.situation(world, sd, sh);
    ids.forEach((id, j) => {
      const ep = L.episode(world, models[j], { thr: models[j].thr, m: spec.m || 2, n: spec.nwin || 3 }, sd, { sit, sh });
      res[j][b].push({ col: +ep.collision, det: +(ep.kDecide >= 0), mar: ep.margin, kd: ep.kDecide, vi: ep.vImpact, early: ep.kDecide >= 0 && L.areaAt(sit, ep.kDecide) < 6 ? 1 : 0, coast: +L.branch(ep, 'coast').collision });
    });
    sit.xs = []; sit.rads = [];
  }
}
const w = (rows, f) => rows.reduce((s, r, b) => s + pb[b] * mean(r.map(f)), 0);
const out = ids.map((id, j) => {
  const m = id.startsWith('l06:') ? null : T.swap[id];
  const r = res[j];
  return { id, exam: m ? +(100 * mean(m.realMiss)).toFixed(1) : null, col: +w(r, (e) => e.col).toFixed(3), det: +w(r, (e) => e.det).toFixed(3), mar: +w(r, (e) => e.mar).toFixed(2), vi: +w(r, (e) => e.vi).toFixed(2), early: +w(r, (e) => e.early).toFixed(3),
    byBin: r.map((x) => [+mean(x.map((e) => e.col)).toFixed(2), +mean(x.map((e) => e.mar)).toFixed(1), +mean(x.filter((e) => e.kd >= 0).map((e) => e.kd)).toFixed(1)].join('/')).join('  ') };
});
out.forEach((o) => console.log(JSON.stringify(o)));
const sdv = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
for (const b of BINS) for (let j = 1; j < ids.length; j++) {
  const A = res[0][b], B = res[j][b], n = A.length;
  for (const f of ['col', 'mar']) {
    const d = A.map((e, i) => B[i][f] - e[f]), se1 = sdv(d) / Math.sqrt(n), se0 = Math.sqrt(sdv(A.map((e) => e[f])) ** 2 / n + sdv(B.map((e) => e[f])) ** 2 / n);
    console.log('pair', ids[0], ids[j], 'bin', b, f, 'diff', mean(d).toFixed(3), 'se_crn', se1.toFixed(3), 'se_indep', se0.toFixed(3), 'k', (se0 * se0 / (se1 * se1)).toFixed(2));
  }
}
console.log('coast', w(res[0], (e) => e.coast).toFixed(3), 'sec', (Date.now() - t0) / 1000);
