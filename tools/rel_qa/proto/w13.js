// w13.js — prototype for 13_daoism_folk widget 「数一数『信教的人』」.
// Real marginals (CGSS 2018, via Pew 2023 "Measuring Religion in China"): identify with a religion 10%;
// visited relatives' graves past year 75%; temple/shrine for wealth or luck 24%; care about auspicious days 62%.
// Joint distribution unknown -> one-factor Gaussian model (示意): item j yes iff √ρ·z + √(1−ρ)·e_j > Φ⁻¹(1−m_j).
// Exact integration over z on an 801-point grid (z in [−8, 8]), no random numbers.
'use strict';
function erfc(x) { const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r; }
function Phi(x) { return 1 - 0.5 * erfc(x / Math.SQRT2); }
function invPhi(p) { let lo = -9, hi = 9; for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const P3 = [0.75, 0.24, 0.62];
function dist(rho) { // returns P(K = 0..3)
  const t = P3.map(m => invPhi(1 - m)), a = Math.sqrt(rho), b = Math.sqrt(Math.max(1e-9, 1 - rho));
  const out = [0, 0, 0, 0]; let ws = 0;
  for (let i = 0; i <= 800; i++) { const z = -8 + 16 * i / 800, w = Math.exp(-z * z / 2);
    let dp = [1, 0, 0, 0];
    for (const tj of t) { const p = 1 - Phi((tj - a * z) / b); const nd = [0, 0, 0, 0]; for (let j = 0; j < 4; j++) { if (!dp[j]) continue; nd[j] += dp[j] * (1 - p); if (j < 3) nd[j + 1] += dp[j] * p; } dp = nd; }
    for (let j = 0; j < 4; j++) out[j] += w * dp[j]; ws += w; }
  return out.map(v => v / ws);
}
const pc = x => (x * 100).toFixed(1) + '%';
for (const rho of [0, 0.3, 0.4, 0.6, 0.9]) { const d = dist(rho); const any = 1 - d[0], two = d[2] + d[3], all = d[3];
  console.log(`ρ=${rho}: ≥1 ${pc(any)} (×${(any / 0.1).toFixed(1)}) | ≥2 ${pc(two)} (×${(two / 0.1).toFixed(1)}) | all3 ${pc(all)} (×${(all / 0.1).toFixed(1)}) | E[K]=${(d[1] + 2 * d[2] + 3 * d[3]).toFixed(3)}`); }
// model-free (Fréchet-type) bounds from the marginals alone
const S = P3.reduce((a, b) => a + b, 0);
console.log('sum of marginals', S.toFixed(2), '| ≥1 in [', pc(Math.max(...P3)), ',', pc(Math.min(1, S)), '] | all3 in [', pc(Math.max(0, S - 2)), ',', pc(Math.min(...P3)), '] | ≥2 in [', pc(Math.max(0, (S - 1) / 2)), ',', pc(Math.min(1, S / 2)), ']');
// Tight model-free bounds for "≥2 of 3" (derived by hand, checked here):
// max: everyone in the set does exactly 2 → b = S/2 = 0.805; pair masses x(AB)=b−0.62, y(AC)=b−0.24, z(BC)=b−0.75 must be ≥ 0.
{ const b = S / 2, x = b - 0.62, y = b - 0.24, z = b - 0.75; console.log('max ≥2 =', pc(b), 'pairs AB/AC/BC', x.toFixed(3), y.toFixed(3), z.toFixed(3), x >= 0 && y >= 0 && z >= 0 ? 'feasible' : 'INFEASIBLE'); }
// min: nobody does 0, all-three takes t = min marginal (0.24, temple), b = S − 1 − t = 0.37; then P2 = b − t all on pair A–C,
// singles A = 0.75 − 0.24 − P2, singles C = 0.62 − 0.24 − P2, singles B = 0; P1 = sum of singles must equal 1 − b.
{ const t = 0.24, b = S - 1 - t, P2 = b - t, sA = 0.75 - t - P2, sC = 0.62 - t - P2; console.log('min ≥2 =', pc(b), 'P2', P2.toFixed(3), 'singles A/C', sA.toFixed(3), sC.toFixed(3), 'P1', (sA + sC).toFixed(3), 'vs 1−b', (1 - b).toFixed(3)); }
// self-check numbers
console.log('Q1: ≥1 at least', pc(0.75), '; all three at most', pc(0.24));
console.log('Q2: ρ 0 → 0.9: ≥1', pc(1 - dist(0)[0]), '→', pc(1 - dist(0.9)[0]), '; all3', pc(dist(0)[3]), '→', pc(dist(0.9)[3]));
