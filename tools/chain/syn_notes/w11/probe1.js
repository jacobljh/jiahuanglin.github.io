'use strict';
/* probe 1: the regime. node probe1.js '{"n":200,"det":"bbba","world":"program"}' */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); require(path.join(root, 'l06_data.js'));
const L = require(path.join(root, 'l11_episode.js'));
const spec = JSON.parse(process.argv[2] || '{}');
const N = spec.n || 200, seed0 = spec.seed0 || 21000000;
function modelOf(id) {
  if (id.startsWith('l06:')) { const m = SV.L06.models[id.slice(4)]; return { dim: 110, w: m.w, mu: m.mu, sd: m.sd, thr: m.thr }; }
  const m = SV.TABLES.models['swap@' + id]; return { dim: 110, w: m.w, mu: m.mu, sd: m.sd, thr: m.thrReal };
}
const world = spec.world === 'street' ? L.streetWorld() : L.programWorld(spec.pipe || 'bbba');
const sh = L.shuttle(spec);
const dets = (spec.det || 'bbba').split(',');
const t0 = Date.now();
const seeds = []; for (let i = 0; i < N; i++) seeds.push(seed0 + i);
const res = {};
dets.forEach((d) => { res[d] = []; });
for (const sd of seeds) {
  const sit = L.situation(world, sd, sh);
  for (const d of dets) {
    const M = modelOf(d), pol = { thr: spec.thr !== undefined ? spec.thr : M.thr, m: spec.m || 2, n: spec.nwin || 3 };
    const ep = L.episode(world, M, pol, sd, { sit, sh });
    const c = L.branch(ep, 'coast');
    res[d].push({ z0: ep.z0, bin: L.binOf(ep.z0), det: ep.kDecide >= 0, kd: ep.kDecide, col: ep.collision, vi: ep.vImpact, mar: ep.margin, colC: c.collision, vC: c.vImpact, out: ep.outcome });
  }
}
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const out = { spec: { v0: sh.v0, a: sh.a, tau: sh.tau, dStop: +L.dStop(sh).toFixed(2), world: spec.world || 'program', pipe: spec.pipe || 'bbba' }, N, sec: (Date.now() - t0) / 1000 };
for (const d of dets) {
  const r = res[d], rows = [0, 1, 2, 3].map((b) => { const x = r.filter((e) => e.bin === b); return x.length ? { n: x.length, brake: +mean(x.map((e) => +e.col)).toFixed(3), coast: +mean(x.map((e) => +e.colC)).toFixed(3), det: +mean(x.map((e) => +e.det)).toFixed(3), mar: +mean(x.map((e) => e.mar)).toFixed(2), kd: +mean(x.filter((e) => e.det).map((e) => e.kd)).toFixed(2) } : null; });
  out[d] = { all: { brake: +mean(r.map((e) => +e.col)).toFixed(3), coast: +mean(r.map((e) => +e.colC)).toFixed(3), det: +mean(r.map((e) => +e.det)).toFixed(3), mar: +mean(r.map((e) => e.mar)).toFixed(2) }, rows };
}
console.log(JSON.stringify(out));
