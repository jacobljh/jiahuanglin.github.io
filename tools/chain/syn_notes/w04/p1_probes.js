'use strict';
/* w04 prototype 1: what do the probe pixels (top row = sky, bottom rows = road, wall band) show, read through SV.evidence.linear, and how do they relate to the hidden look? */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js'));
require(path.join(dir, 'evidence.js'));
const W = 96, H = 24, HW = W * H;
const n = +process.argv[2] || 300;
const ev = SV.evidence.logs(n), tr = SV.real.logs(n);
let same = 0; for (let i = 0; i < n; i++) { let ok = true; for (let k = 0; k < ev[i].x.length; k += 97) if (ev[i].x[k] !== tr[i].x[k]) { ok = false; break; } if (ok) same++; }
console.log('evidence frames identical to real.logs frames:', same, '/', n);
const med = (a) => { const b = Array.from(a).sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : 0.5 * (b[m - 1] + b[m]); };
function rowMed(L, c, v0, v1) { const out = []; for (let v = v0; v < v1; v++) for (let u = 0; u < W; u++) out.push(L[c * HW + v * W + u]); return med(out); }
const rows = [];
for (let i = 0; i < n; i++) {
  const L = SV.evidence.linear(ev[i]), t = tr[i].look;
  const sky = [0, 1, 2].map((c) => rowMed(L, c, 0, 1)), road = [0, 1, 2].map((c) => rowMed(L, c, 20, 24)), wall = [0, 1, 2].map((c) => rowMed(L, c, 4, 7));
  const el = Math.asin(t.l[1]), az = Math.atan2(t.l[0], -t.l[2]);
  const F = t.amb + (1 - t.amb) * Math.sin(el);
  rows.push({ i, gain: ev[i].gain, sky, road, wall, lum: t.lum, amb: t.amb, el: el * 180 / Math.PI, az: az * 180 / Math.PI, g: t.ground, F, skyH: t.skyH, skyZ: t.skyZ });
}
// the sky colour at row 0 is skyH*(1-e)+skyZ*e with e the average of clamp(6*rho) over the two sub-rays
const f = SV.CAM.f, V0 = SV.CAM.V0;
const e0 = 0.5 * (Math.min(1, 6 * (V0 - 0.25) / f) + Math.min(1, 6 * (V0 - 0.75) / f));
console.log('e0 (row 0 sky blend) =', e0.toFixed(4));
let errSky = [], errRoad = [];
for (const r of rows) {
  const truthSky = [0, 1, 2].map((c) => r.lum * (r.skyH[c] * (1 - e0) + r.skyZ[c] * e0));
  const truthRoad = r.lum * r.g * r.F;
  r.skyErr = [0, 1, 2].map((c) => r.sky[c] / truthSky[c]); r.roadErr = r.road.map((v) => v / truthRoad);
  errSky.push(r.skyErr[1]); errRoad.push(r.roadErr[1]);
}
const q = (a, p) => { const b = a.slice().sort((x, y) => x - y); return b[Math.min(b.length - 1, Math.floor(p * b.length))]; };
console.log('sky G / truth: q05 %s q25 %s q50 %s q75 %s q95 %s', ...[.05, .25, .5, .75, .95].map((p) => q(errSky, p).toFixed(3)));
console.log('road G / truth: q05 %s q25 %s q50 %s q75 %s q95 %s', ...[.05, .25, .5, .75, .95].map((p) => q(errRoad, p).toFixed(3)));
console.log('gain quantiles', [.0, .1, .5, .9, 1].map((p) => q(rows.map((r) => r.gain), Math.min(.999, p)).toFixed(2)).join(' '));
console.log('lum range seen (truth):', Math.min(...rows.map((r) => r.lum)).toFixed(3), Math.max(...rows.map((r) => r.lum)).toFixed(3));
for (const r of rows.slice(0, 12)) console.log(r.i, 'gain', r.gain.toFixed(2), 'lum', r.lum.toFixed(2), 'skyErr', r.skyErr.map((x) => x.toFixed(2)).join(','), 'roadErr', r.roadErr.map((x) => x.toFixed(2)).join(','), 'sky', r.sky.map((x) => x.toFixed(3)).join(','));
