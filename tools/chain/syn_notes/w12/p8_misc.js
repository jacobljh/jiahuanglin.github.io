'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); require(path.join(root, 'l12_data.js')); const L = require(path.join(root, 'l12_proof.js'));
const LL = require(path.join(root, 'l11_episode.js'));
const SYS = SV.L12.systems, M = SYS.length, T = SV.TABLES;
const st = L.pool('street', 'S'), P = SV.L12.pbin;
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
// 1. interval widths for the natural system bbba
const jb = SYS.indexOf('bbba'), p = st.rate[jb];
console.log('street p(bbba)', p.toFixed(4), 'bbba-world', L.pool('bbba', 'S').rate[jb].toFixed(4));
for (const n of [25, 100, 400, 1600, 6400]) {
  const hw = [], pw = [];
  for (let r = 0; r < 400; r++) { const rng = SV.rng(22800000 + r); let k = 0; for (let i = 0; i < n; i++) k += st.bits[jb][Math.floor(rng() * st.n)]; const lo = L.cpLower(k, n, 0.025), hi = L.cpUpper(k, n, 0.025); hw.push((hi - lo) / 2); }
  console.log('n', n, 'mean CP half-width pts', (100 * mean(hw)).toFixed(2), 'formula', (100 * 1.96 * Math.sqrt(p * (1 - p) / n)).toFixed(2));
}
for (const d of [0.05, 0.02, 0.01]) console.log('delta', d, 'n needed', (1.96 ** 2 * p * (1 - p) / d ** 2).toFixed(0));
// 2. strata
const ps = L.stratumRates(L.pool('bbba', 'S'), 0).length;
const pr = [0, 1, 2, 3].map((h) => L.stratumRates(L.pool('bbba', 'S'), h)[jb]), ph = [0, 1, 2, 3].map((h) => L.stratumRates(st, h)[jb]);
console.log('program p_h', pr.map((x) => (100 * x).toFixed(1)).join(' '), 'street p_h', ph.map((x) => (100 * x).toFixed(1)).join(' '), 'P', P.join(' '));
const pt = P.reduce((a, x, h) => a + x * ph[h], 0);
console.log('street overall (P-weighted)', pt.toFixed(4), 'shares of collisions', P.map((x, h) => (100 * x * ph[h] / pt).toFixed(1)).join(' '));
for (const lam of [0.1, 0.2, 0.3]) { const w = L.alloc(P, pr, lam); console.log('lam', lam, 'w', w.map((x) => x.toFixed(3)).join(' '), 'var ratio SRS/aimed', (L.varSRS(P, ph) / L.varAlloc(P, ph, w)).toFixed(2), 'yield', (100 * w.reduce((a, x, h) => a + x * ph[h], 0)).toFixed(1)); }
console.log('SRS', L.varSRS(P, ph).toFixed(4), 'prop', L.varProp(P, ph).toFixed(4), 'neyman true', L.varNeyman(P, ph).toFixed(4));
// simulate designs at n=400
function simDesign(w, n, R) { const est = []; const byBin = [0, 1, 2, 3].map((h) => { const ix = []; for (let i = 0; i < st.n; i++) if (st.bin[i] === h) ix.push(i); return ix; });
  for (let r = 0; r < R; r++) { const rng = SV.rng(22900000 + r); let e = 0; for (let h = 0; h < 4; h++) { const nh = Math.max(1, Math.round(n * w[h])); let k = 0; for (let i = 0; i < nh; i++) k += st.bits[jb][byBin[h][Math.floor(rng() * byBin[h].length)]]; e += P[h] * k / nh; } est.push(e); } return sd(est); }
const n = 400; console.log('sim sd (points) SRS-theory', (100 * Math.sqrt(L.varSRS(P, ph) / n)).toFixed(2), ' proportional sim', (100 * simDesign(P, n, 4000)).toFixed(2), 'theory', (100 * Math.sqrt(L.varProp(P, ph) / n)).toFixed(2), ' aimed(0.2) sim', (100 * simDesign(L.alloc(P, pr, 0.2), n, 4000)).toFixed(2), 'theory', (100 * Math.sqrt(L.varAlloc(P, ph, L.alloc(P, pr, 0.2)) / n)).toFixed(2));
// 3. thinned street: n*
function thin(pool, keep, seed) { const rng = SV.rng(seed); const out = Object.assign({}, pool); out.bits = pool.bits.map((b) => { const t = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) if (b[i] && rng() < keep) t[i] = 1; return t; }); out.rate = out.bits.map((b) => b.reduce((s, x) => s + x, 0) / b.length); out.id = 'streetThin'; return out; }
const th = thin(st, 0.1, 22950000), ev = L.evaluator('bbba');
console.log('thinned rates', th.rate.map((x) => (100 * x).toFixed(2)).join(' '), ' rho(bbba, thin)', L.spearman(ev.col, th.rate).toFixed(3));
for (const n of [800, 1600, 3200, 5000, 6400, 10000]) { const t0 = Date.now(), v = L.validate(th, ev, n, 400); console.log('thin n', n, 'mean', v.mean.toFixed(2), 'p90', v.p90.toFixed(2), 'ms', Date.now() - t0); }
