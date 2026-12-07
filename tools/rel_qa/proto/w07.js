// w07.js — prototype for 07_judaism widget 「篱笆：给安息日加多少时间」 + prose / self-check numbers.
// Model (示意): your estimate of sunset has error ε ~ N(0, σ) minutes. You stop m minutes before your estimate.
// You are still working after the true sunset iff ε > m. P(week) = 1 − Φ(m/σ).
// Per year 52P, per 10 years 520P. Margin for ≤1 expected crossing in 10 years: m10 = σ·Φ⁻¹(1 − 1/520).
// Cost of the margin is linear: 52·m minutes per year.
'use strict';
// erfc via Numerical Recipes erfcc (fractional error < 1.2e-7 everywhere) -> good in the far tail too
function erfc(x) {
  const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 +
    t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r;
}
function tail(z) { return 0.5 * erfc(z / Math.SQRT2); } // 1 − Φ(z)
function zFor(p) { let lo = 0, hi = 10; for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (tail(mid) > p) lo = mid; else hi = mid; } return (lo + hi) / 2; }
const Z10 = zFor(1 / 520);
console.log('Φ⁻¹(1 − 1/520) =', Z10.toFixed(4));
function model(sg, m) { const P = tail(m / sg); return { P, yr: 52 * P, dec: 520 * P, m10: sg * Z10, costH: 52 * m / 60 }; }
const fmtP = P => P >= 0.001 ? (P * 100).toFixed(2) + '%' : P >= 1e-6 ? (P * 100).toFixed(4) + '%' : '<0.0001%';
for (const [sg, m] of [[10, 0], [10, 18], [10, 40], [15, 18], [5, 18], [10, 36], [10, 9], [10, 28.9], [2, 18], [10, 15]]) {
  const r = model(sg, m);
  console.log(`σ=${sg} m=${m}: P/wk ${fmtP(r.P)} | /yr ${r.yr.toFixed(3)} | /10yr ${r.dec.toFixed(2)} | m10 ${r.m10.toFixed(1)} | cost ${r.costH.toFixed(1)} h/yr`);
}
for (const sg of [2, 5, 10, 15]) console.log(`m10(σ=${sg}) = ${(sg * Z10).toFixed(1)} min`);
// ratio check: how much does each extra 9 minutes cut P at σ=10?
for (const m of [0, 9, 18, 27, 36]) console.log(`σ=10 m=${m}: P=${fmtP(tail(m / 10))}`);
// self-check numbers
console.log('Q1 σ=10 m=18 -> 36: P', fmtP(tail(1.8)), '->', fmtP(tail(3.6)), 'ratio', (tail(1.8) / tail(3.6)).toFixed(0));
console.log('Q1 cost 18 min/wk:', (52 * 18 / 60).toFixed(1), 'h/yr; 36:', (52 * 36 / 60).toFixed(1), 'h/yr; 40:', (52 * 40 / 60).toFixed(1));
console.log('Q2 σ halves 10->5: m10', (10 * Z10).toFixed(1), '->', (5 * Z10).toFixed(1));
console.log('prose: P(18)/P(40) at σ=10 =', (tail(1.8) / tail(4.0)).toFixed(0), '; cost 18->40 ratio', (40 / 18).toFixed(2));
