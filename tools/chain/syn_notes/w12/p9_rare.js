'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); require(path.join(root, 'l12_data.js')); const L = require(path.join(root, 'l12_proof.js'));
const st = L.pool('street', 'S'), ev = L.evaluator('bbba'), M = st.M;
function P90(scale, n, R, seed0) { let ok = 0; let mean = 0; for (let r = 0; r < R; r++) { const rng = SV.rng(seed0 + r), rate = []; for (let j = 0; j < M; j++) { const q = st.rate[j] * scale; let k = 0; for (let i = 0; i < n; i++) if (rng() < q) k++; rate.push(k / n); } const rho = L.spearman(ev.col, rate); mean += rho; if (rho > 0.9) ok++; } return [mean / R, ok / R]; }
for (const scale of [1, 0.1]) { console.log('scale', scale); for (const n of (scale === 1 ? [320, 480, 640] : [3200, 4000, 4800, 5600, 6400, 8000])) { const t0 = Date.now(), v = P90(scale, n, 400, 23000000); console.log(' n', n, 'mean', v[0].toFixed(3), 'p90', v[1].toFixed(3), 'ms', Date.now() - t0); } }
// n* search for scale 1 on a 20-step grid with the parametric model and with the pool bootstrap
let first = null; for (let n = 20; n <= 1000; n += 20) { const v = L.validate(st, ev, n, 400); if (v.p90 >= 0.9 && first === null) { first = n; console.log('bootstrap n* (step 20)', n, v.p90.toFixed(3)); } }
