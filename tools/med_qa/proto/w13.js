// w13.js — prototype for lesson 13 「攒够几次突变」 (run: node tools/med_qa/proto/w13.js)
// Multistage model, small-rate (power-law) approximation (BIBLE §5 13; Armitage–Doll-type, parameters 示意):
//   a cell must complete k steps, each at a small constant rate u_i per year.
//   P(first k−1 steps done by age t) ≈ (Π_{i<k} u_i)·t^(k−1)/(k−1)!   → incidence I(t) ≈ (Π u_i)·t^(k−1)/(k−1)!
//   Display: I(t) = 100 · M · (t/70)^(k−1), M = Π r_i (r_i = speed multiplier of step i, baseline 1);
//   i.e. the baseline curve of the current k is normalised to 100 at age 70 (relative units, 示意).
//   ratio(a,b) = (a/b)^(k−1); doubling time at age t: t·(2^(1/(k−1)) − 1); M independent of age.
'use strict';
const f = (x, d = 1) => Number(x.toFixed(d));
const out = (k, v) => console.log(k.padEnd(52), JSON.stringify(v));
function kpis(k, mode = 'none', r = 2) {
  const M = mode === 'none' ? 1 : mode === 'one' ? r : Math.pow(r, k);
  return { r7040: f(Math.pow(70 / 40, k - 1)), r8050: f(Math.pow(80 / 50, k - 1)), dbl60: k > 1 ? f(60 * (Math.pow(2, 1 / (k - 1)) - 1)) : '不翻倍', M: f(M, 2),
    I40: f(100 * M * Math.pow(40 / 70, k - 1), 2), I70: f(100 * M, 1), I20: f(100 * M * Math.pow(20 / 70, k - 1), 3), I90: f(100 * M * Math.pow(90 / 70, k - 1), 1) };
}
console.log('== by k (baseline)');
for (const k of [1, 2, 3, 4, 5, 6, 7]) out(`k=${k}`, kpis(k));
console.log('== presets');
out('六步 k6', kpis(6));
out('只要一步 k1', kpis(1));
out('一步加速一倍 k6 one ×2', kpis(6, 'one', 2));
out('每一步都加速一倍 k6 all ×2', kpis(6, 'all', 2));
console.log('== extras');
out('k6 one ×10', kpis(6, 'one', 10));
out('k6 all ×1.5', kpis(6, 'all', 1.5));
out('k7 all ×10 (axis max)', kpis(7, 'all', 10));
// Small-rate check: Erlang (exact sequential) vs power law ratio 70/40 at u = 0.002 and 0.02 (k = 6)
for (const u of [0.002, 0.02]) { const pdf = t => Math.pow(u, 6) * Math.pow(t, 5) * Math.exp(-u * t) / 120; out(`Erlang 70/40 ratio u=${u} vs power law`, [f(pdf(70) / pdf(40), 2), f(Math.pow(70 / 40, 5), 2)]); }
// absolute excess from a ×1.3 step at 40 vs 70 (relative units, k 6)
{ const b40 = 100 * Math.pow(40 / 70, 5), b70 = 100; out('×1.3 one step: excess at 40 / 70 / ratio', [f(0.3 * b40, 2), f(0.3 * b70, 1), f(b70 / b40, 1)]); }
// Knudson analogue: k 2 → 1 for the inherited case (one hit already present): incidence ratio inherited/sporadic at age 5 vs 40 (rate-normalised: I_k1 = u, I_k2 = u^2 t)
{ const u = 0.01; out('one hit inherited: ratio inherited/sporadic = 1/(u t), at t=2, 10 (u .01, 示意)', [f(1 / (u * 2), 0), f(1 / (u * 10), 0)]); }
// 41 years: 1960 → 2001
out('1960 → 2001', 2001 - 1960);
console.log('== self-check');
out('Q1: k4 / k7', [kpis(4), kpis(7)].map(o => [o.r7040, o.dbl60]));
out('Q2: two of six steps ×1.5 → M; all six ×1.5 → M', [f(1.5 * 1.5, 2), f(Math.pow(1.5, 6), 1)]);
// all-steps ×2 equals 2 × baseline at age 2t: check I_all2(35) vs 2·I_base(70)
out('all ×2 at 35 = 2× baseline at 70?', [f(64 * 100 * Math.pow(35 / 70, 5), 1), 200]);
out('all ×2 at 40 vs baseline at 70', [f(64 * 100 * Math.pow(40 / 70, 5), 1), 100]);
