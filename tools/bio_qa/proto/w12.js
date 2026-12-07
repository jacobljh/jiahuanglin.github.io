// w12.js — prototype of the lesson-12 widget (Eigen quasispecies, single peak, no back mutation) + self-check arithmetic.
// Master replicates σ× faster than every mutant; a copy is error-free with prob Q = q^L, q = 1 − μ.
// Steady state (re-derived): dx/dt = σQx − φx, φ = σx + (1 − x) ⇒ x* = (σQ − 1)/(σ − 1) if σQ > 1, else 0.
// Threshold σQ = 1 ⇒ L_max = −ln σ / ln(1 − μ) ≈ ln σ / μ.
'use strict';
const Q = (mu, L) => Math.exp(L * Math.log1p(-mu));
const master = (sig, mu, L) => Math.max(0, (sig * Q(mu, L) - 1) / (sig - 1));
const Lmax = (sig, mu) => -Math.log(sig) / Math.log1p(-mu);
// discrete-generation check: next x' = σQx / (σx + 1 − x)
function iterate(sig, mu, L, g = 20000) { let x = 1; for (let i = 0; i < g; i++) x = sig * Q(mu, L) * x / (sig * x + 1 - x); return x; }
const cases = [['1% 的错误率', 10, 0.01, 100], ['再长一点就崩', 10, 0.01, 300], ['病毒式', 10, 1e-4, 1e4], ['基因组式', 10, 1e-9, 3e9], ['L=230', 10, 0.01, 230], ['L=200', 10, 0.01, 200]];
for (const [n, s, mu, L] of cases) console.log(`${n} σ=${s} μ=${mu} L=${L}: master ${(master(s, mu, L) * 100).toFixed(1)}% (iter ${(iterate(s, mu, L) * 100).toFixed(1)}%), error-free copies ${(Q(mu, L) * 100).toPrecision(3)}%, L_max exact ${Lmax(s, mu).toPrecision(4)} approx ${(Math.log(s) / mu).toPrecision(4)}`);
for (const s of [2, 10, 100, 1000]) console.log(`σ=${s}: L_max at μ=1% = ${Lmax(s, 0.01).toFixed(1)} (approx ${(Math.log(s) / 0.01).toFixed(1)}); at μ=0.001 = ${Lmax(s, 0.001).toFixed(0)}`);
// self-check
console.log('Q1: μ=0.5%, σ=10 → L_max', Lmax(10, 0.005).toFixed(1), '; μ=0.1% →', Lmax(10, 0.001).toFixed(1));
console.log('Q2: to make L_max 10× via σ alone: ln σ\' = 10·ln 10 → σ\' = 10^10; via μ: μ/10 → L_max', Lmax(10, 0.001).toFixed(0), 'vs', Lmax(10, 0.01).toFixed(0));
console.log('Q2b: σ 10→100 L_max', Lmax(100, 0.01).toFixed(0), '; σ 10→1000', Lmax(1000, 0.01).toFixed(0));
console.log('L=100 μ=1% σ=10 master at L=100 vs L=150 vs 200:', [100, 150, 200, 229].map(L => (master(10, 0.01, L) * 100).toFixed(1)).join(' / '));
// μ needed for the human-genome preset to work: σQ>1 ⇒ μ < ln σ / L
console.log('genome preset: μ needed < ln10/3e9 =', (Math.log(10) / 3e9).toExponential(2), '; effective L needed < ', (Lmax(10, 1e-9)).toExponential(2));
