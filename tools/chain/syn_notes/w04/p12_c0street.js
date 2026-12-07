'use strict';
/* the psychometric curve of the street-trained detector (real@1600, seed 1) on the street's exam pedestrians: hit rate by CNR */
const path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); require(path.join(dir, 'tables.js')); const L = require(path.join(dir, 'l04_light.js'));
const M = SV.TABLES.models['real@1600'], model = { dim: 110, w: M.w, mu: M.mu, sd: M.sd };
const test = SV.real.test(3000), rows = [];
test.forEach((f) => { if (f.y && f.area >= 6) rows.push({ cnr: L.cnr(f), hit: SV.score(model, f.x).s > M.thrReal, mode: f.mode }); });
rows.sort((a, b) => a.cnr - b.cnr);
const edges = [0, 2, 4, 6, 8, 12, 20, 35, 1e9];
for (let b = 0; b + 1 < edges.length; b++) { const a = rows.filter((r) => r.cnr >= edges[b] && r.cnr < edges[b + 1]); console.log('CNR', edges[b], '-', edges[b + 1], 'n', a.length, 'hit', a.length ? (100 * a.filter((r) => r.hit).length / a.length).toFixed(0) + '%' : '-'); }
console.log('n', rows.length, 'overall miss', (100 * (1 - rows.filter((r) => r.hit).length / rows.length)).toFixed(1));
let c50 = null; for (let i = 0; i + 100 <= rows.length; i++) { const h = rows.slice(i, i + 100).filter((r) => r.hit).length / 100; if (h >= 0.5) { c50 = rows[i + 50].cnr; break; } } console.log('sliding-window 50% point', c50 && c50.toFixed(1));
