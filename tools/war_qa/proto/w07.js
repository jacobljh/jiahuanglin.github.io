// w07.js — prototype + self-check numbers for 07_miscalculation. Same formulas as the lesson script.
// Model (re-derived): true chance p that A wins. A's estimate p̂A = p + β + eA; B's estimate of A's chance p̂B = p − β + eB
// (each side over-rates itself by β); eA, eB ~ N(0, σ²), independent. A accepts only x ≥ p̂A − cA; B accepts only x ≤ p̂B + cB.
// No split satisfies both iff p̂A − p̂B > cA + cB = c. The gap G = 2β + eA − eB ~ N(2β, 2σ²), so
// P(war) = P(G > c) = 1 − Φ((c − 2β)/(σ√2)); σ = 0 → war iff 2β > c. Perceived width of the range = c − 2β (on average).
// Noise part = P(war) with β = 0 at the same σ; bias part = the rest.
// Φ by Abramowitz–Stegun 26.2.17 (|error| < 7.5e-8), checked against a seeded Monte Carlo below.
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
function Phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2);
  const q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; }
function pw(c, sig, beta) { if (sig < 1e-9) return 2 * beta > c + 1e-12 ? 1 : 0; return 1 - Phi((c - 2 * beta) / (sig * Math.SQRT2)); }
console.log('== presets (c = 0.2)');
for (const [lab, s, b] of [['看得准', 0.05, 0], ['只有噪声', 0.1, 0], ['各高估 5 个百分点', 0.1, 0.05], ['噪声翻倍', 0.2, 0]]) {
  const t = pw(0.2, s, b), n = pw(0.2, s, 0);
  console.log(`  ${lab} σ=${s} β=${b}: war ${pc(t)} · noise part ${pc(n)} · bias part ${pc(t - n)} · width ${(0.2 - 2 * b).toFixed(2)}`);
}
console.log('  β=.1 σ=.1:', pc(pw(0.2, 0.1, 0.1)), ' β=.05 σ=.1 c=.4:', pc(pw(0.4, 0.1, 0.05)), ' σ=0 β=.11:', pc(pw(0.2, 0, 0.11)), ' σ=0 β=.09:', pc(pw(0.2, 0, 0.09)), ' σ=0 β=.1:', pc(pw(0.2, 0, 0.1)));
console.log('  σ=.1 β=.05 c=.3:', pc(pw(0.3, 0.1, 0.05)), ' σ=.05 β=.05:', pc(pw(0.2, 0.05, 0.05)), ' σ=.05 β=.08:', pc(pw(0.2, 0.05, 0.08)));
// seeded Monte Carlo (LCG + Box–Muller)
let s = 12345; const rnd = () => (s = (1664525 * s + 1013904223) >>> 0) / 4294967296;
const gauss = () => { const u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
for (const [c, sig, b] of [[0.2, 0.1, 0.05], [0.2, 0.1, 0], [0.4, 0.1, 0.05]]) {
  let n = 0; const N = 200000; for (let i = 0; i < N; i++) { const pA = 0.5 + b + sig * gauss(), pB = 0.5 - b + sig * gauss(); if ((pA - c / 2) > (pB + c / 2)) n++; }
  console.log(`  MC c=${c} σ=${sig} β=${b}: ${pc(n / N)} vs formula ${pc(pw(c, sig, b))}`);
}
// Φ sanity
console.log('  Φ(0)=', Phi(0).toFixed(4), ' Φ(1.96)=', Phi(1.96).toFixed(4), ' Φ(1.4142)=', Phi(Math.SQRT2).toFixed(4));
// rationalist answer, illustrative: if both sides pooled their honest estimates (average), the noise in the gap disappears;
// the bias does not if each discounts the other's estimate. Pooled gap = 0 → no war; nothing to compute beyond that.

console.log('\n== self-check');
// Q1: β = 0.1, σ = 0.1, c = 0.2 → exactly 50% (centre of the bell sits on the threshold)
console.log('  Q1:', pc(pw(0.2, 0.1, 0.1)));
// Q2: β = .05, σ = .1: c = .2 → 24.0%; c = .4 → 1.7%
console.log('  Q2:', pc(pw(0.2, 0.1, 0.05)), '→', pc(pw(0.4, 0.1, 0.05)));
// Q3: σ = 0: β = .09 → 0%, β = .11 → 100% (cliff at β = c/2 = 0.10)
console.log('  Q3:', pc(pw(0.2, 0, 0.09)), pc(pw(0.2, 0, 0.11)));
// Q2 ratio check: (c − 2β)/(σ√2)
console.log('  Q2 ratios:', ((0.2 - 0.1) / (0.1 * Math.SQRT2)).toFixed(2), ((0.4 - 0.1) / (0.1 * Math.SQRT2)).toFixed(2), ' σ√2 =', (0.1 * Math.SQRT2).toFixed(3));
