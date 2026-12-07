// w03.js — prototype of the lesson-03 widget (快还是省) and the page/self-check arithmetic.
// Respirer R: yield Y_R = 30 ATP/glucose (FACTS: 约 30), max uptake V_R = 1. Fermenter F: Y_F = 2, V_F = r.
// u_i = V_i·S/(Ks+S), dN_i/dt = c·Y_i·u_i·N_i, dS/dt = −Σ u_i N_i; c = 0.01, Ks = 1, N0 = 0.5 each.
// Exact final state (shared pot): with τ = ∫ c·S/(Ks+S) dt, N_F = N_F0·e^{2rτ}, N_R = N_R0·e^{30τ};
// sugar used = N_F0(e^{2rτ}−1)/(2c) + N_R0(e^{30τ}−1)/(30c) = S0 → solve τ*. Independent of Ks.
// Own patches: each lineage gets S0/2 → ΔN_i = c·Y_i·S0/2.
'use strict';
const YR = 30, YF = 2, c = 0.01, N0 = 0.5;
function shared(r, S0) {
  const used = t => N0 * (Math.exp(YF * r * t) - 1) / (YF * c) + N0 * (Math.exp(YR * t) - 1) / (YR * c);
  let lo = 0, hi = 1; while (used(hi) < S0) hi *= 2;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (used(m) < S0) lo = m; else hi = m; }
  const NF = N0 * Math.exp(YF * r * lo), NR = N0 * Math.exp(YR * lo);
  return { share: NF / (NF + NR), bio: NF + NR - 2 * N0 };
}
function own(r, S0) { const dF = c * YF * S0 / 2, dR = c * YR * S0 / 2; return { share: (N0 + dF) / (2 * N0 + dF + dR), bio: dF + dR }; }
// Euler cross-check (spec style)
function euler(r, S0) {
  const Ks = 1, dt = 0.002; let NF = N0, NR = N0, S = S0, t = 0;
  while (S > 1e-6 * S0 && t < 400) { const f = S / (Ks + S), uF = r * f, uR = f; let dS = (uF * NF + uR * NR) * dt; const sc = dS > S ? S / dS : 1; NF += c * YF * uF * NF * dt * sc; NR += c * YR * uR * NR * dt * sc; S -= dS * sc; t += dt; }
  return { share: NF / (NF + NR), bio: NF + NR - 2 * N0, t };
}
for (const r of [1, 8, 10, 15, 16, 24, 40]) { const a = shared(r, 100), e = euler(r, 100), o = own(r, 100); console.log(`r=${r}: shared share=${(a.share * 100).toFixed(1)}% bio=${a.bio.toFixed(2)} (euler ${(e.share * 100).toFixed(1)}%, ${e.bio.toFixed(2)}, t=${e.t.toFixed(1)}) | own share=${(o.share * 100).toFixed(1)}% bio=${o.bio.toFixed(2)}`); }
console.log('all-respirer reference biomass =', c * YR * 100);
for (const S0 of [10, 30, 100, 300, 1000]) { const a = shared(24, S0); console.log(`S0=${S0} r=24 shared: share ${(a.share * 100).toFixed(1)}% bio ${a.bio.toFixed(2)} ref ${(c * YR * S0).toFixed(0)}`); }
// page arithmetic
console.log('efficiency standard: 30×30.5/2880 =', (30 * 30.5 / 2880 * 100).toFixed(1), '%; with in-cell 57: ', (30 * 57 / 2880 * 100).toFixed(1), '%');
console.log('fermentation vs respiration ATP per glucose: 2/30 = 1/', 30 / 2);
console.log('coupling example: +20 kJ reaction + ATP hydrolysis (−30.5 std / −57 cell) →', 20 - 30.5, 20 - 57);
console.log('ATP 2880/57 if perfect =', (2880 / 57).toFixed(0), ' ; 2880/30.5 =', (2880 / 30.5).toFixed(0));
// self-check: own patches as S0 grows
for (const S0 of [10, 100, 1000]) console.log(`own S0=${S0}: share ${(own(24, S0).share * 100).toFixed(1)}% (limit 2/32 = ${(2 / 32 * 100).toFixed(2)}%)`);
console.log('SC1 r=10 shared:', (shared(10, 100).share * 100).toFixed(1) + '%');
