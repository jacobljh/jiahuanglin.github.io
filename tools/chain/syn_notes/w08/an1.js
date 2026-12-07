'use strict';
const fs = require('fs'), path = require('path'); const ROOT = path.resolve(__dirname, '../../../..'), DIR = path.join(ROOT, 'all_lessons/synthetic_vision_new');
const SV = require(path.join(DIR, 'street.js')); const L = require(path.join(DIR, 'l08_blender.js'));
const S = JSON.parse(fs.readFileSync(path.join(__dirname, 'cache/suite.json'), 'utf8'));
const f = 83.1, V0 = 9, hc = 1.4, W = 96, H = 24;
const sum = (a) => a.reduce((x, y) => x + y, 0);
const centroid = (img, u0, u1) => { let s = 0, m = 0; for (const row of img) for (let u = u0; u < u1; u++) { s += row[u]; m += row[u] * (u + 0.5); } return s > 1e-9 ? m / s : null; };
// T01
const sil = (x, z, hx, hz) => { const us = []; for (const xx of [x - hx, x + hx]) for (const zz of [z - hz, z + hz]) us.push(48 + f * xx / zz); return (Math.min(...us) + Math.max(...us)) / 2; };
console.log('T01 truth', sil(2, 10, .15, .15).toFixed(3), sil(-2, 5, .15, .15).toFixed(3));
for (const v of ['default_camera', 'street', 'mirrored']) { const im = S.T01[v].rad; console.log(' ', v, 'right', centroid(im, 48, 96), 'left', centroid(im, 0, 48), 'flux', sum(im.map(sum)).toFixed(2)); }
// T02
const sep = (img) => { const a = centroid(img, 0, 48), b = centroid(img, 48, 96); return [a, b, b - a]; };
const sepTrue = (f_) => { const u = (x, z, h) => { const us = []; for (const xx of [x - h, x + h]) for (const zz of [z - h, z + h]) us.push(48 + f_ * xx / zz); return (Math.min(...us) + Math.max(...us)) / 2; }; return u(1.5, 10, .05) - u(-1.5, 10, .05); };
console.log('T02 true sep', sepTrue(f).toFixed(3), 'default', sep(S.T02.default.rad).map((x) => x && x.toFixed(3)), 'set', sep(S.T02.set.rad).map((x) => x && x.toFixed(3)));
{ const c = (img) => { let s = 0; const cols = []; for (let v = 0; v < img.length; v++) for (let u = 0; u < img[0].length; u++) { } return null; }; }
for (const k of ['portrait_auto', 'portrait_horizontal']) { const im = S.T02[k].rad; const Hh = im.length, Ww = im[0].length; let s1 = 0, m1 = 0, s2 = 0, m2 = 0; for (let v = 0; v < Hh; v++) for (let u = 0; u < Ww; u++) { const x = im[v][u]; if (u < Ww / 2) { s1 += x; m1 += x * (u + .5); } else { s2 += x; m2 += x * (u + .5); } } console.log(' ', k, 'size', Ww, Hh, 'sep', (m2 / s2 - m1 / s1).toFixed(3), 'f_est', ((m2 / s2 - m1 / s1) * 10 / 0.8).toFixed(2)); }
// T03
const col = (img, u) => img.map((r) => r[u]);
console.log('T03 horizon (sum of sky column)', 'default', sum(col(S.T03.default.rad, 48)).toFixed(4), 'set', sum(col(S.T03.set.rad, 48)).toFixed(4));
// T04
console.log('T04 edge', (96 - sum(S.T04.set.rad[12])).toFixed(4), 'truth 40.25');
// T05
const firstGround = (img) => { const c = col(img, 48); let k = 0; while (k < c.length && c[k] > 0.5) k++; return k; };
console.log('T05 first ground row', 'default', firstGround(S.T05.default.rad), 'set', firstGround(S.T05.set.rad));
// T06
for (const k of ['bh15', 'bh10', 'gauss15', 'box10', 'box15']) {
  const e = S.T06[k].esf; const pts = [];                           // esf[k][j]: pixel (34+j) with edge at 40 + k/16: x = pixel centre - edge
  e.forEach((row, kk) => row.forEach((v, j) => pts.push([34 + j + 0.5 - (40 + kk / 16), v])));
  pts.sort((a, b) => a[0] - b[0]);
  let m1 = 0, m2 = 0, tot = 0; for (let i = 1; i < pts.length; i++) { const d = pts[i][1] - pts[i - 1][1], x = (pts[i][0] + pts[i - 1][0]) / 2; if (pts[i][0] - pts[i - 1][0] > 0.2) continue; tot += d; m1 += d * x; m2 += d * x * x; }
  const mu = m1 / tot, sg = Math.sqrt(m2 / tot - mu * mu);
  console.log('T06', k, 'edge on boundary: left pixel', e[0][5].toFixed(4), 'right pixel', e[0][6].toFixed(4), 'sigma', sg.toFixed(4), 'mean', mu.toFixed(3), 'tot', tot.toFixed(3), 'sliver', S.T06[k].sliver ? 'sum ' + sum(S.T06[k].sliver).toFixed(4) + ' peak ' + Math.max(...S.T06[k].sliver).toFixed(4) : '');
}
// T07
const srgbEnc = (x) => x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
for (const k of ['png8_agx', 'png8_standard', 'exr32']) console.log('T07', k, S.T07[k].patches.map((p, i) => [[0.02, 0.05, 0.18, 0.5, 0.95][i], +p[0].toFixed(4), +(p[0] / [0.02, 0.05, 0.18, 0.5, 0.95][i] - 1).toFixed(4)].join(':')).join('  '));
// T08
for (const k of Object.keys(S.T08)) { if (k === 'facts') { console.log('T08 facts', JSON.stringify(S.T08.facts)); continue; } const r = S.T08[k].rad; console.log('T08', k, 'edge px40', r[40].toFixed(4), 'px39', r[39].toFixed(4), 'px41', r[41].toFixed(4), 'sliver px60', r[60].toFixed(4), 'sum', sum(r).toFixed(4), 'sec', S.T08[k].sec); }
