// w00.js — prototype + self-check numbers for 00_orientation (谈不成的三个漏洞). Same formulas as the lesson script.
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const KS = [2, 3, 5, 11, Infinity];
function gaps(p, c, sig, D, k) {
  const cA = c / 2, cB = c / 2, d = 0.9;
  let pi = 0;
  if (sig > 0) { const lo = cB * (1 - sig), hi = cB * (1 + sig); let t = clamp((hi - cA) / 2, lo, hi); t = Math.min(t, 1 - p); pi = clamp((t - lo) / (hi - lo), 0, 1); }
  const pc = d * Math.min(D, p) > (1 - d) * (1 - p + cA) + 1e-12 ? 1 : 0;
  let pd = 0; if (isFinite(k)) { pd = 1; for (let j = 0; j < k; j++) { const g = j / (k - 1); if (g >= p - cA - 1e-12 && g <= p + cB + 1e-12) { pd = 0; break; } } }
  return [pi, pc, pd, 1 - (1 - pi) * (1 - pc) * (1 - pd)];
}
function share(c, sig, D, k) { const N = 1000, acc = [0, 0, 0, 0]; for (let i = 0; i < N; i++) { const p = 0.05 + 0.9 * (i + 0.5) / N; gaps(p, c, sig, D, k).forEach((x, j) => acc[j] += x); } return acc.map(x => x / N); }
const pc = x => (x * 100).toFixed(1) + '%';
for (const [lab, a] of [['都关 c=.2', [0.2, 0, 0, Infinity]], ['都关 c=.5', [0.5, 0, 0, Infinity]], ['都关 c=.02', [0.02, 0, 0, Infinity]], ['看不清 σ=1', [0.2, 1, 0, Infinity]], ['看不清 σ=.5', [0.2, 0.5, 0, Infinity]], ['信不过 Δ=.08', [0.2, 0, 0.08, Infinity]], ['信不过 Δ=.05', [0.2, 0, 0.05, Infinity]], ['分不开 k=2', [0.2, 0, 0, 2]], ['分不开 k=2 c=.4', [0.4, 0, 0, 2]], ['全开 σ1 Δ.08 k2', [0.2, 1, 0.08, 2]], ['看不清 σ=1, c=.4', [0.4, 1, 0, Infinity]]]) {
  const r = share(...a); console.log(lab, '看不清', pc(r[0]), '信不过', pc(r[1]), '分不开', pc(r[2]), '合计', pc(r[3]));
}
// self-check Q1: 区间 width; Q2 check thresholds
console.log('Δ* at p=.5, c=.2 (cA=.1):', ((1 - 0.9) / 0.9 * (1 - 0.5 + 0.1)).toFixed(4));
console.log('Δ* at p=.2:', ((1 - 0.9) / 0.9 * (1 - 0.2 + 0.1)).toFixed(4), ' p=.9:', ((1 - 0.9) / 0.9 * (1 - 0.9 + 0.1)).toFixed(4));
