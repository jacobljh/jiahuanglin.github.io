// w14.js — prototype + self-check numbers for 14_counting_war. Same formulas as the lesson script.
// Model (示意): wars with at least xmin = 1,000 battle deaths start at λ per year (Poisson); sizes are Pareto with
// survival function P(size > X) = (xmin/X)^a, a = tail exponent of the SURVIVAL function (if a paper reports the density
// exponent α, p(x) ∝ x^−α, then a = α − 1; FACTS gives no exponent for Clauset 2018, so a is a toy value here).
// Wars ≥ X arrive at rate r = λ (xmin/X)^a → mean wait 1/r; P(no war ≥ X in T years | process unchanged) = exp(−rT);
// years of quiet needed before "unchanged" is rejected at 5%: T95 = ln 20 / r.
// Second panel: seeded sample of 100 wars (LCG seed 42, u = 1 − R(), x = xmin·u^(−1/a)); share of all deaths in the largest.
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
function lcg(seed) { let s = seed >>> 0; return () => (s = (1664525 * s + 1013904223) >>> 0) / 4294967296; }
function w14(lam, a, X, T) { const r = lam * Math.pow(1000 / X, a); return { r, wait: 1 / r, pNone: Math.exp(-r * T), T95: Math.log(20) / r }; }
function sample(a) {
  const R = lcg(42), xs = [];
  for (let i = 0; i < 100; i++) { const u = 1 - R(); xs.push(1000 * Math.pow(u, -1 / a)); }
  const tot = xs.reduce((s, x) => s + x, 0), mx = Math.max(...xs); xs.sort((p, q) => q - p);
  const top10 = xs.slice(0, 10).reduce((s, x) => s + x, 0);
  const sortedAsc = xs.slice().sort((p, q) => p - q); const med = (sortedAsc[49] + sortedAsc[50]) / 2;
  return { share: mx / tot, mx, tot, mean: tot / 100, med, top10: top10 / tot };
}
for (const [lab, a] of [['七十年，世界大战级别', [0.5, 0.5, 1e7, 70]], ['七十年，百万级别', [0.5, 0.5, 1e6, 70]], ['尾巴更肥', [0.5, 0.4, 1e7, 70]], ['尾巴更瘦', [0.5, 0.8, 1e7, 70]], ['init check', [0.5, 0.5, 1e7, 70]]]) {
  const r = w14(...a), s = sample(a[1]);
  console.log(`${lab}: 平均每 ${Math.round(r.wait)} 年 · ${a[3]} 年没有的概率 ${pc(r.pNone)} · 要 ${Math.round(r.T95)} 年 · 最大一场占 ${pc(s.share)} · 前十场占 ${pc(s.top10)} · 样本均值 ${Math.round(s.mean)} 中位 ${Math.round(s.med)} 最大 ${s.mx.toExponential(2)}`);
}
for (const a of [0.3, 0.35, 0.6, 1.0, 1.2]) { const s = sample(a); console.log(`  a=${a}: 最大一场占 ${pc(s.share)}, 最大 ${s.mx.toExponential(2)}, 均值 ${s.mean.toExponential(2)}, 中位 ${Math.round(s.med)}`); }
// Clauset arithmetic from FACTS: 95 interstate wars in 1823–2003 → per year
console.log('95 wars / 181 years =', (95 / 181).toFixed(3), 'per year');
// self-check Q1: λ=.5 a=.5 X=1e6, 100 quiet years
{ const r = w14(0.5, 0.5, 1e6, 100); console.log('Q1: wait', r.wait.toFixed(1), 'P(no in 100y)', pc(r.pNone), 'T95', r.T95.toFixed(0)); }
// self-check Q2: UCDP total organised-violence deaths, two releases (FACTS_engine §00): 2025 release says ~160,000 for 2024,
// 2026 release says ~187,000 for 2024 and 244,600 for 2025.
console.log('Q2 spliced rise', pc(244600 / 160000 - 1), ' same-release rise', pc(244600 / 187000 - 1), ' revision', pc(187000 / 160000 - 1));
// self-check Q3: halving λ (fewer wars overall) — what happens to T95 at X=1e7, a=.5?
{ const r = w14(0.25, 0.5, 1e7, 70); console.log('Q3 λ=.25: wait', r.wait.toFixed(0), 'P70', pc(r.pNone), 'T95', r.T95.toFixed(0)); }
// sanity: Monte Carlo of P(no war ≥ 1e7 in 70y) with seeded LCG
{ const R = lcg(7); let none = 0, N = 20000; for (let k = 0; k < N; k++) { let ok = true; let t = 0; const lam = 0.5; while (true) { t += -Math.log(1 - R()) / lam; if (t > 70) break; const x = 1000 * Math.pow(1 - R(), -1 / 0.5); if (x >= 1e7) { ok = false; break; } } if (ok) none++; } console.log('MC P(no ≥1e7 in 70y)', pc(none / N), 'vs formula', pc(Math.exp(-0.005 * 70))); }
console.log('revision gap', 187000 - 160000, ' pp gap', ((244600/160000 - 244600/187000)*100).toFixed(1));
