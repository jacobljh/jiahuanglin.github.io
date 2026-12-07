// w06.js — prototype of the lesson-06 fluctuation test (Luria–Delbrück) + self-check arithmetic.
// C cultures, each N0 = 1000 sensitive cells grown g generations. Hypothesis A (mutation first): in generation t,
// new mutants ~ Poisson(μ·N0·2^t); resistant R ← 2R + new. Hypothesis B (induced on contact): R ~ Poisson(mean of this batch's A counts)
// — the classic comparison: same average, is the spread Poisson (var ≈ mean)? E[R_A] = g·μ·N0·2^(g−1) is printed for reference only
// (the A distribution is so skewed that a batch mean is usually well below E, unless a batch holds an early jackpot). Seeded LCG; Poisson: Knuth (λ ≤ 50), normal approx above.
'use strict';
const MU = [1e-9, 2e-9, 5e-9, 1e-8, 2e-8, 5e-8, 1e-7];
function mk(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 0.5) / 4294967296; }; }
function pois(l, r) { if (l <= 0) return 0; if (l > 50) { const z = Math.sqrt(-2 * Math.log(r())) * Math.cos(6.283185307 * r()); return Math.max(0, Math.round(l + Math.sqrt(l) * z)); } const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
function stats(a) { const m = a.reduce((x, y) => x + y, 0) / a.length; const v = a.reduce((x, y) => x + (y - m) ** 2, 0) / (a.length - 1); return { m, v, vm: m > 0 ? v / m : 0, zeros: a.filter(x => x === 0).length, max: Math.max(...a) }; }
function sim(C, g, mu, seed) {
  const r = mk(seed), N0 = 1000, A = [], B = [];
  for (let c = 0; c < C; c++) { let R = 0; for (let t = 0; t < g; t++) R = 2 * R + pois(mu * N0 * Math.pow(2, t), r); A.push(R); }
  const E = g * mu * N0 * Math.pow(2, g - 1);
  const sa = stats(A);
  for (let c = 0; c < C; c++) B.push(pois(sa.m, r));
  return { A, B, E, sa, sb: stats(B), events: mu * N0 * (Math.pow(2, g) - 1) };
}
const show = (lab, C, g, mu, seed) => { const x = sim(C, g, mu, seed); console.log(`${lab} C=${C} g=${g} μ=${mu} seed=${seed} | E=${x.E.toFixed(1)} events/culture=${x.events.toFixed(2)} final cells=${(1000 * 2 ** g).toExponential(2)} | A mean ${x.sa.m.toFixed(1)} var/mean ${x.sa.vm.toFixed(1)} zeros ${x.sa.zeros} max ${x.sa.max} | B mean ${x.sb.m.toFixed(1)} var/mean ${x.sb.vm.toFixed(2)} zeros ${x.sb.zeros} max ${x.sb.max}\n   A=${x.A.join(',')}`); };
for (const seed of [1, 2, 3, 4, 5]) show('default', 20, 20, 5e-9, seed);
show('C=50', 50, 20, 5e-9, 1);
show('μ=1e-7', 20, 20, 1e-7, 1);
show('μ=1e-9', 20, 20, 1e-9, 1);
show('g=14', 20, 14, 5e-9, 1);
show('g=22', 20, 22, 1e-7, 1);
// self-check / prose arithmetic
console.log('per division errors: 6.2e9 × 1e-9 =', 6.2e9 * 1e-9, '; per generation new mutations: 6.2e9 × 1.2e-8 =', (6.2e9 * 1.2e-8).toFixed(0), '(diploid ~6.2e9 per Genome ref.)');
console.log('E[R] formula check default:', 20 * 5e-9 * 1000 * 2 ** 19);
console.log('mutation in generation 0 vs 19 contributes clones of size', 2 ** 19, 'vs', 1);
console.log('Q: one mutant in gen 10 of 20 → clone 2^(20-1-10) =', 2 ** 9, '; P(no mutation in a culture) = exp(-events) default', Math.exp(-(5e-9 * 1000 * (2 ** 20 - 1))).toFixed(4), '→ expected zero-cultures of 20:', (20 * Math.exp(-(5e-9 * 1000 * (2 ** 20 - 1)))).toFixed(2));
console.log('Q: μ=1e-9 events', (1e-9 * 1000 * (2 ** 20 - 1)).toFixed(3), 'P0', Math.exp(-(1e-9 * 1000 * (2 ** 20 - 1))).toFixed(3), 'zeros of 20 expected', (20 * Math.exp(-(1e-9 * 1000 * (2 ** 20 - 1)))).toFixed(1));
console.log('Q1: 2^10 =', 2 ** 10, ', 2^3 =', 2 ** 3, ', ratio', 2 ** 10 / 2 ** 3);
console.log('Q2: P0 = e^-1.05 =', Math.exp(-1.05).toFixed(3), '→', (20 * Math.exp(-1.05)).toFixed(1), 'of 20; induced mean 6.5 → 20·e^-6.5 =', (20 * Math.exp(-6.5)).toFixed(3));
