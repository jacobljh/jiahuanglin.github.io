// w01.js — prototype of the lesson-01 widget (pumped A⇌B) and the page arithmetic.
// Model: K = 1 (k_f = k_b = k); pump drives A→B at rate P·A. dB/dt = P·A + k·A − k·B, A = 1 − B.
// Steady: B/A = 1 + P/k = Q/K. Leak (net B→A) flux = k(B − A) = P·A. Upkeep = flux × ln(Q/K) (RT per time).
// Power off: dB/dt = k(1 − 2B) → B − 1/2 decays at rate 2k, t½ = ln2/(2k).
'use strict';
const PL = [0, 1, 3, 9, 30, 99, 300, 999], KL = [0.1, 0.2, 0.3, 0.5, 1, 2, 3, 5, 10];
function ss(P, k) { const B = (P + k) / (P + 2 * k), A = 1 - B, Q = B / A, x = Math.log(Q), flux = k * (B - A); return { B, A, Q, x, flux, up: flux * x, th: Math.LN2 / (2 * k) }; }
for (const [P, k] of [[99, 1], [99, 3], [1, 1], [9, 1], [999, 1], [9, 3], [9, 0.3], [999, 0.1], [99, 0.5]]) {
  const r = ss(P, k);
  console.log(`P=${P} k=${k}: Q/K=${r.Q.toFixed(2)} ln=${r.x.toFixed(2)} flux=${r.flux.toFixed(3)} upkeep=${r.up.toFixed(2)} t½=${r.th.toFixed(3)}`);
}
// after power off, Q/K after n half-lives (P=99,k=1)
{ const r = ss(99, 1); for (const n of [0, 1, 2, 3, 5]) { const B = 0.5 + (r.B - 0.5) * Math.pow(2, -n); console.log(`after ${n} t½: Q/K=${(B / (1 - B)).toFixed(3)}`); } }
// upkeep vs distance curve: power = k·x·tanh(x/2)
for (const x of [1, 2, 4.6, 6.9]) console.log(`x=${x}: power(k=1)=${(x * Math.tanh(x / 2)).toFixed(2)}`);
// ATP: ΔG = RT ln(Q/K); RT at 37 °C
const RT = 8.314e-3 * 310.15; console.log('RT(37C)=', RT.toFixed(3), 'kJ/mol');
console.log('in-cell ΔG −57 → ln(Q/K)=', (-57 / RT).toFixed(2), ' K/Q=', Math.exp(57 / RT).toExponential(2));
console.log('ΔG°′ −30.5 → K=', Math.exp(30.5 / RT).toExponential(2), ' ; ratio in-cell vs standard energy', (57 / 30.5).toFixed(2));
console.log('BMR 1500 kcal/d →', (1500 * 4184 / 86400).toFixed(1), 'W');
// self-check numbers
console.log('SC1: k=1, want Q/K=1000 → P=', 999, ' upkeep', ss(999, 1).up.toFixed(2), ' vs Q/K=100 upkeep', ss(99, 1).up.toFixed(2));
console.log('SC1b: double k at P=99: ', ss(99, 2).Q.toFixed(1), ss(99, 2).up.toFixed(2), '; to hold Q/K=100 at k=2 need P=198 → upkeep', ss(198, 2).up.toFixed(2));
console.log('SC2: k=0.5 t½=', ss(99, 0.5).th.toFixed(3), '; k=2 t½=', ss(99, 2).th.toFixed(3));
// SC2 predicted: k=0.5, P=99 → Q/K and after one half-life
{ const r = ss(99, 0.5); const B = 0.5 + (r.B - 0.5) / 2; console.log('SC2: Q/K', r.Q.toFixed(0), 'after 1 t½ Q/K=', (B / (1 - B)).toFixed(2), 't½', r.th.toFixed(3)); }
