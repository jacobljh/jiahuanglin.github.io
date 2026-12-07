'use strict';
/* w04 prototype 7: the estimates from n logs against the hidden truth */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const t0 = Date.now(); const logs = SV.evidence.logs(1000); console.log('logs ms', Date.now() - t0);
const tab = L.skyTable();
for (const n of [10, 30, 100, 300, 1000]) {
  const t1 = Date.now(); const e = L.estimate(logs.slice(0, n), { table: tab });
  console.log('n', n, 'used', e.used, 'lum', e.lum.map((x) => x.toFixed(3)).join('..'), 'G', e.G.map((x) => x.toFixed(3)).join('..'), 'sky', e.sky.map((x) => x.toFixed(2)).join('/'), 'ms', Date.now() - t1);
}
const R = SV.REAL.look, F = (a, e) => a + (1 - a) * Math.sin(e * Math.PI / 180);
console.log('truth lum', R.lum.join('..'), ' G support', (R.ground[0] * F(R.amb[0], R.sunEl[0])).toFixed(3), '..', (R.ground[1] * F(R.amb[1], R.sunEl[1])).toFixed(3));
const e = L.estimate(logs, { table: tab }); const look = L.estimatedLook(e);
console.log('estimated look', JSON.stringify(look));
// the G distribution: quantiles, truth sampled
const q = L.quantile; const Gs = e.Gs;
console.log('G quantiles', [.01, .05, .25, .5, .75, .95, .99].map((p) => q(Gs, p).toFixed(3)).join(' '));
const tr = SV.real.logs(1000), tG = tr.map((f) => f.look.ground * F(f.look.amb, Math.asin(f.look.l[1]) * 180 / Math.PI));
console.log('true G quantiles', [.01, .05, .25, .5, .75, .95, .99].map((p) => q(tG, p).toFixed(3)).join(' '));
