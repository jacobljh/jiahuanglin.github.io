'use strict';
// merge: the recorded Blender output (cache/) -> the object SV.L08 (l08_data.js).  Integrated into build_l08.js at the end.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); require(path.join(DIR, 'tables.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const W8 = __dirname, CACHE = path.join(W8, 'cache'), JOBS = path.join(W8, 'jobs'), HW = SV.CAM.W * SV.CAM.H, Wd = SV.CAM.W, Hd = SV.CAM.H;
const rd = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const rn = (a, nd) => Array.isArray(a) ? a.map((x) => rn(x, nd)) : +(+a).toFixed(nd === undefined ? 5 : nd);
const cols = (img) => { const o = new Array(Wd).fill(0); img.forEach((r) => r.forEach((v, u) => { o[u] += v; })); return o; };
const rowMean = (img, v0, v1) => { const W = img[0].length, n = v1 - v0, o = new Array(W).fill(0); for (let v = v0; v < v1; v++) for (let u = 0; u < W; u++) o[u] += img[v][u] / n; return o; };
const col = (img, u) => img.map((r) => r[u]);
const f32b64 = (arr) => { const b = Buffer.alloc(4 * arr.length); arr.forEach((v, i) => b.writeFloatLE(v, 4 * i)); return b.toString('base64'); };
const win = (img, u0, u1) => img.map((r) => r.slice(u0, u1));

function reduceSuite(S) {
  const o = {};
  o.axes = {}; ['default_camera', 'street', 'mirrored'].forEach((v) => { o.axes[v] = { red: rn(cols(S.T01[v].red), 4), green: rn(cols(S.T01[v].green), 4) }; });
  o.lens = {}; ['default', 'set', 'portrait_auto', 'portrait_horizontal'].forEach((v) => { const hz = S.T02[v].red.length === 24 ? 9 : 48; o.lens[v] = { red: rn(rowMean(S.T02[v].red, hz - 6, hz - 1), 5), green: rn(rowMean(S.T02[v].green, hz - 6, hz - 1), 5) }; });
  o.shift = { default: rn(col(S.T03.default.rad, 48), 5), set: rn(col(S.T03.set.rad, 48), 5) };
  o.rows = { default: rn(col(S.T05.default.rad, 48), 5), set: rn(col(S.T05.set.rad, 48), 5) };
  o.centre = { set: rn(S.T04.set.rad[12], 5) };
  o.filter = {}; Object.keys(S.T06).forEach((k) => { o.filter[k] = { esf: rn(S.T06[k].esf, 5) }; if (S.T06[k].sliver) o.filter[k].sliver = rn(S.T06[k].sliver, 5); });
  o.output = {}; Object.keys(S.T07).forEach((k) => { o.output[k] = rn(S.T07[k].patches, 6); });
  o.sampler = {}; Object.keys(S.T08).forEach((k) => { if (k === 'facts') { o.sampler.facts = S.T08.facts; return; } const r = S.T08[k].rad; o.sampler[k] = { w40: rn(r.slice(36, 45), 5), w20: rn(r.slice(16, 25), 5), sec: +S.T08[k].sec.toFixed(4) }; });
  o.shapes = {}; Object.keys(S.T09).forEach((k) => { const v = S.T09[k]; o.shapes[k] = k.startsWith('placement') ? { col: rn(v.col, 5) } : k.startsWith('shading') ? { row: rn(v.row, 5), desc: v.desc } : { row: rn(v.row, 5) }; });
  const T10 = S.T10.set; o.depth = { z: f32b64(T10.z.flat()), mist: f32b64(T10.mist.flat()), mist_start: T10.mist_start, mist_depth: T10.mist_depth, mist_falloff: T10.mist_falloff };
  o.mask = {}; ['holdout_alpha', 'object_index', 'cryptomatte'].forEach((k) => { const c = S.T11[k].cov; o.mask[k] = { A: rn(win(c, 36, 45), 4), B: rn(win(c, 56, 65), 4), C: rn(win(c, 16, 27), 4) }; });
  o.units = { metre: S.T12.metre, centimetre: S.T12.centimetre };
  o.facts = { blender: S.blender, crypto: S.T11.facts, version: S.blender_version, sampler: S.T08.facts };
  return o;
}
module.exports = { reduceSuite };
if (require.main === module) {
  const S = rd(path.join(CACHE, 'suite.json')), suite = reduceSuite(S), m = L.measure(suite);
  console.log(JSON.stringify(suite).length, 'bytes of suite data');
  L.CLAUSES.forEach((c) => { const x = m[c.id]; console.log(c.id.padEnd(8), 'default', x.d === null ? 'null' : x.d.toPrecision(4), 'set', x.s === null ? 'null' : x.s.toPrecision(4), 'tol', x.tol, x.unit, L.fails(x) ? 'FAILS' : 'holds'); });
  console.log('axes', JSON.stringify({ mir: m.axes.mirrored, seen: m.axes.seen, tg: m.axes.truthGreen, tr: m.axes.truthRed }));
  console.log('lens', JSON.stringify({ fD: m.lens.fDefault, fS: m.lens.fSet, pa: m.lens.portraitAuto, ph: m.lens.portraitHorizontal }));
  console.log('shift', JSON.stringify(m.shift)); console.log('rows', JSON.stringify(m.rows)); console.log('centre', JSON.stringify(m.centre));
  console.log('filter', JSON.stringify(m.filter)); console.log('output', JSON.stringify(m.output)); console.log('sampler', JSON.stringify(m.sampler));
  console.log('shapes', JSON.stringify(m.shapes)); console.log('depth', JSON.stringify(m.depth)); console.log('mask', JSON.stringify(m.mask)); console.log('units', JSON.stringify(m.units));
}
