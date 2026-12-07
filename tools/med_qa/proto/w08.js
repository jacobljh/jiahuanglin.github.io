// w08 — 看得见万分之一吗 (lesson 08). node tools/med_qa/proto/w08.js
// P(≥1) = 1 − (1−p)^n; rule-of-three bound 3/n; n for 95% = ln 0.05 / ln(1−p) (rounded up);
// 20 seeded trials: count ~ Binomial(n, p) by inversion (np < 30) or rounded normal (np ≥ 30); LCG s = imul(s,1664525)+1013904223.
// Market: drug-caused = N·p, background = N·bg, signal = drug / √background ("一冒头就显眼" when bg = 0).
'use strict';
const f = (x, d = 1) => Number(x.toFixed(d));
function lcg(s) { s = s >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function binom(r, n, p) {
  const m = n * p;
  if (m < 30) { let u = r(), k = 0, pk = Math.pow(1 - p, n), c = pk; while (u > c && k < n) { pk *= (n - k) / (k + 1) * p / (1 - p); k++; c += pk; } return k; }
  let a = 0; while (a === 0) a = r(); const b = r(); const z = Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b);
  return Math.max(0, Math.round(m + z * Math.sqrt(m * (1 - p))));
}
function trials(seed, n, p) { const r = lcg(seed * 7919 + 13), out = []; for (let i = 0; i < 20; i++) out.push(binom(r, n, p)); return out; }
function calc(p, n) { const pAny = 1 - Math.pow(1 - p, n); return { pAny, pNone: 1 - pAny, bound: 3 / n, need: Math.ceil(Math.log(0.05) / Math.log(1 - p)) }; }
const show = (p, n) => { const c = calc(p, n); console.log(`p 1/${Math.round(1 / p)} n ${n}:`.padEnd(24), `P(≥1) ${f(c.pAny * 100)}%  P(0) ${f(c.pNone * 100)}%  bound 1/${Math.round(1 / c.bound)}  need95 ${c.need}`); };
for (const [p, n] of [[1e-4, 5000], [1e-4, 1000], [1e-4, 30000], [1e-4, 100000], [1e-3, 3000], [1e-3, 5000], [1e-2, 5000], [1e-5, 5000], [1e-4, 1200], [1 / 500, 1500]]) show(p, n);
for (const seed of [1, 2, 3, 4, 5]) { const t = trials(seed, 5000, 1e-4); console.log('seed', seed, 'n5000 p1e-4:', t.join(' '), ' zero-trials', t.filter(x => x === 0).length); }
for (const seed of [1, 2]) { const t = trials(seed, 30000, 1e-4); console.log('seed', seed, 'n30000:', t.join(' '), ' zero', t.filter(x => x === 0).length); }
{ const t = trials(1, 100000, 1e-2); console.log('np=1000 normal path:', t.slice(0, 6).join(' ')); }
// expected zero-trials out of 20 averaged over seeds 1..500
{ let z = 0; for (let s = 1; s <= 500; s++) z += trials(s, 5000, 1e-4).filter(x => x === 0).length; console.log('mean zero-trials /20 (500 seeds):', f(z / 500, 2), ' expected', f(20 * calc(1e-4, 5000).pNone, 2)); }
const market = (N, p, bg) => { const ex = N * p, b = N * bg; return { ex, b, z: b > 0 ? ex / Math.sqrt(b) : Infinity }; };
for (const [N, p, bg] of [[1e6, 1e-4, 0], [1e6, 1e-4, 1e-4], [1e6, 1e-4, 1e-3], [1e5, 1e-4, 1e-3], [1e7, 1e-4, 1e-3], [1e5, 1e-4, 1e-4], [3e5, 1e-4, 1e-3]]) { const m = market(N, p, bg); console.log(`N ${N} p ${p} bg ${bg}:`.padEnd(32), `drug ${m.ex}  bg ${m.b}  signal ${isFinite(m.z) ? f(m.z) : '∞'}`); }
console.log('self-check Q1: n1200 → bound 1/', 1200 / 3, '; P(≥1 | 1/10000) =', f((1 - Math.pow(1 - 1e-4, 1200)) * 100) + '%');
console.log('ln 0.05 =', f(Math.log(0.05), 3));
console.log('Vioxx APPROVe abs diff per 100 py:', f(1.50 - 0.78, 2), '  ratio', f(1.50 / 0.78, 2));
