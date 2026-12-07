// w09.js — prototype of the lesson-09 widget model and the self-check arithmetic (same formulas as the page).
// Model: two types; per generation each individual leaves w·λ(N) offspring, w_A = 1, w_B = 1 + s;
// crowding λ(N) = R0 / (1 + (R0 − 1)·N/K) (Beverton–Holt), so N → K and births at equilibrium = K·R0.
// Frequency: p' = p(1+s)/(1+ps) whatever λ is; odds grow by (1+s) per generation.
'use strict';
const S_LIST = [0, 0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const P_LIST = [0.0001, 0.001, 0.01, 0.05, 0.1];
function sim(s, p0, R0, K = 10000, N0 = 100, cap = 20000) {
  let nB = N0 * p0, nA = N0 - nB, g = 0, g50 = -1, g99 = -1, hitK = -1;
  while (g < cap) {
    const p = nB / (nA + nB);
    if (g50 < 0 && p >= 0.5) g50 = g;
    if (p >= 0.99) { g99 = g; break; }
    const N = nA + nB, lam = R0 / (1 + (R0 - 1) * N / K);
    nA *= lam; nB *= (1 + s) * lam; g++;
    if (hitK < 0 && nA + nB >= 0.95 * K) hitK = g;
  }
  return { g50, g99, hitK, dp: p0 * s * (1 - p0) / (1 + s * p0) * 100 };
}
const sweep = (s, p0, p1) => Math.log((p1 / (1 - p1)) / (p0 / (1 - p0))) / Math.log(1 + s);
for (const s of S_LIST.slice(1)) { const x = sim(s, 0.01, 2); console.log(`s=${s}: sim g50=${x.g50} g99=${x.g99} (formula ${Math.ceil(sweep(s, 0.01, 0.5))}/${Math.ceil(sweep(s, 0.01, 0.99))}); hits 95% K at gen ${x.hitK}; Δp first gen ${x.dp.toPrecision(3)} pp`); }
for (const R0 of [1.2, 2, 4]) { const x = sim(0.01, 0.01, R0); console.log(`R0=${R0}: g99=${x.g99}, reaches 95% of K at gen ${x.hitK}, culled per gen at equilibrium ${((1 - 1 / R0) * 100).toFixed(0)}%`); }
const g = sim(0.01, 0.01, 2).g99;
console.log(`time for ${g} gens: E. coli 20 min → ${(g * 20 / 60 / 24).toFixed(1)} days; LTEE 6.64/day → ${(g / 6.64).toFixed(0)} days; human 26.9 y → ${(g * 26.9).toFixed(0)} years`);
// self-check arithmetic
console.log('Q1: s=5%, 1%→99%:', sweep(0.05, 0.01, 0.99).toFixed(1), 'gens →', (Math.ceil(sweep(0.05, 0.01, 0.99)) / 6.64).toFixed(1), 'days at 6.64 gens/day');
console.log('Q3: R = h²S = 0.25 × 8 =', 0.25 * 8);
console.log('Lenski 80,000 gens × 26.9 y =', 80000 * 26.9, 'years');
console.log('Haldane-type check (our haploid model): 2%→95% at s=0.5 takes', sweep(0.5, 0.02, 0.95).toFixed(1), 'gens');
