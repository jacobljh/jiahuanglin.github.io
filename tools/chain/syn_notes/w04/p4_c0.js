'use strict';
/* w04 prototype 4: the CNR at which the program's own detector (abba, seed 1) finds half of its own pedestrians, and the share of unrecoverable pedestrians by width */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); require(path.join(dir, 'tables.js')); const L = require(path.join(dir, 'l04_light.js'));
const M = SV.TABLES.models['swap@abba'], model = { dim: 110, w: M.w, mu: M.mu, sd: M.sd }, thr = M.thrOwn;
const pipe = L.program(L.scaleLook(SV.REAL.look, 1));
const rows = [];
const t0 = Date.now();
for (let i = 0; i < 1500; i++) {
  const f = L.relight(pipe, SV.SEEDS.simTest + i, SV.SEEDS.simTest + i, SV.SEEDS.simTest + i);
  if (f.y && f.area >= 6) rows.push({ cnr: L.cnr(f), hit: SV.score(model, f.x).s > thr, area: f.area });
}
console.log('n ped', rows.length, 'own miss', (100 * (1 - rows.filter((r) => r.hit).length / rows.length)).toFixed(1), 'ms', Date.now() - t0);
rows.sort((a, b) => a.cnr - b.cnr);
const nb = 8; for (let b = 0; b < nb; b++) { const a = rows.slice(Math.floor(b * rows.length / nb), Math.floor((b + 1) * rows.length / nb)); console.log('CNR', a[0].cnr.toFixed(1), '-', a[a.length - 1].cnr.toFixed(1), 'hit', (100 * a.filter((r) => r.hit).length / a.length).toFixed(0) + '%', 'mean area', (a.reduce((x, r) => x + r.area, 0) / a.length).toFixed(0)); }
// the CNR where a running hit rate (window of 40 pedestrians) crosses one half
let c0 = null; for (let i = 0; i + 40 <= rows.length; i++) { const h = rows.slice(i, i + 40).filter((r) => r.hit).length / 40; if (h >= 0.5) { c0 = rows[i + 20].cnr; break; } }
console.log('c0 (running hit rate reaches 50%) =', c0 && c0.toFixed(1));
