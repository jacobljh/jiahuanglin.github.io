'use strict';
const fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache/suite.json'), 'utf8'));
const f = 83.1, V0 = 9, hc = 1.4, W = 96, H = 24;
const sum = (a) => a.reduce((x, y) => x + y, 0);
// T09a: foot and head rows of the cylinder r .25, 0..1.7 at z 10
const edges = (c) => { let first = 0; while (first < c.length && c[first] < 1e-9) first++; let last = c.length - 1; while (last >= 0 && c[last] < 1e-9) last--; return { top: first + (1 - c[first]), bottom: last + c[last], height: sum(c) }; };
const topTrue = V0 - f * (1.7 - hc) / 10, botTrue = V0 + f * hc / 10;
console.log('T09a truth top', topTrue.toFixed(3), 'bottom', botTrue.toFixed(3));
for (const k of ['placement_base', 'placement_centre']) console.log(' ', k, JSON.stringify(edges(S.T09[k].col)));
// T09b: shading vs the Street's 8x8
for (const k of ['shading_flat', 'shading_smooth']) {
  const d = S.T09[k].desc, st = L.streetRender(d, 16), row = S.T09[k].row;
  let mx = 0, sm = 0, n = 0; const HW = 2304;
  for (let u = 0; u < 96; u++) { const q = 11 * 96 + u; if (st.id[q] === 0 && st.id[q - 1] === 0 && st.id[q + 1] === 0 && st.id[q - 96] === 0 && st.id[q + 96] === 0 && st.depth[q] > 0) { const e = Math.abs(row[u] - st.rad[q]) / st.rad[q]; mx = Math.max(mx, e); sm += e; n++; } }
  console.log('T09b', k, 'interior px', n, 'max rel err', mx.toFixed(4), 'mean rel err', (sm / n).toFixed(4));
}
// T09c widths
const wExact = (r, z) => f * (Math.tan(Math.asin(r / z)) * 2);
for (const nv of [8, 16, 32, 128]) { const w = sum(S.T09['vertices_' + nv].row); const ex = f * 2 * Math.tan(Math.asin(2 / 15)); console.log('T09c', nv, 'width', w.toFixed(4), 'exact', ex.toFixed(4), 'rel', (w / ex - 1).toFixed(4)); }
// T10
{ const z = S.T10.set.z, m = S.T10.set.mist; let maxG = 0, nG = 0, maxW = 0, nW = 0, maxRangeConf = 0, cornerRatio = 1;
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const zt = z[v][u];
    const rho = (V0 - (v + 0.5)) / f, tp = (u + 0.5 - 48) / f, k = Math.sqrt(1 + tp * tp + rho * rho);
    if (v + 0.5 > V0 + f * hc / 20 + 1) { const zg = f * hc / (v + 0.5 - V0); maxG = Math.max(maxG, Math.abs(zt / zg - 1)); nG++; maxRangeConf = Math.max(maxRangeConf, Math.abs(zt / (zg * k) - 1)); }
    else if (zt < 1e9) { maxW = Math.max(maxW, Math.abs(zt - 20)); nW++; }
  }
  console.log('T10 ground px', nG, 'max |Z/z_law - 1|', maxG.toExponential(2), 'wall px', nW, 'max |Z-20|', maxW.toExponential(2), 'Z taken for range would be off by up to', maxRangeConf.toFixed(4));
  // mist at wall pixels: mist = ((range - start)/depth)^2 clamp
  const st = S.T10.set.mist_start, dp = S.T10.set.mist_depth; let mm = 0, mz = 0, nn = 0;
  for (let v = 0; v < 8; v++) for (let u = 0; u < W; u++) { const zt = z[v][u]; if (!(zt > 19 && zt < 21)) continue; const rho = (V0 - (v + 0.5)) / f, tp = (u + 0.5 - 48) / f, k = Math.sqrt(1 + tp * tp + rho * rho), rng = 20 * k;
    const pred = Math.pow(Math.min(1, Math.max(0, (rng - st) / dp)), 2), predZ = Math.pow(Math.min(1, Math.max(0, (20 - st) / dp)), 2); mm = Math.max(mm, Math.abs(m[v][u] - pred)); mz = Math.max(mz, Math.abs(m[v][u] - predZ)); nn++; }
  console.log('T10 mist start', st, 'depth', dp, S.T10.set.mist_falloff, 'wall px', nn, 'max |mist - quad(range)|', mm.toExponential(2), 'max |mist - quad(depth)|', mz.toFixed(4), 'sky z', z[0][0], 'ground far z', z[10][48]);
}
// T11
{ const areas = (cov) => ({ A: sum(cov.map((r) => sum(r.slice(36, 45)))), B: sum(cov.map((r) => sum(r.slice(56, 65)))), C: sum(cov.map((r) => sum(r.slice(16, 27)))) });
  const hpx = f * (hc / 20 + (3 - hc) / 20);
  const w = [0.3, 0.3, 2.3]; console.log('T11 truth areas', w.map((x) => (x * hpx).toFixed(3)), 'height px', hpx.toFixed(3));
  for (const k of ['holdout_alpha', 'object_index', 'cryptomatte']) console.log(' ', k, JSON.stringify(areas(S.T11[k].cov)));
  console.log('  facts', JSON.stringify(S.T11.facts)); }
console.log('T12', JSON.stringify(S.T12));
console.log('facts', JSON.stringify(S.blender));
