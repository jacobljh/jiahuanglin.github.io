// w20.js — prototype of the lesson-20 widget (four clocks) + self-check arithmetic.
// Sweep (lesson 09): g = ceil( ln[(p1/(1−p1))/(p0/(1−p0))] / ln(1+s) ) generations (first generation past p1, as in 09's simulation).
// Clocks: E. coli fastest ≈ 20 min (FACTS 20, a best-case value); germinal-centre B cell ≈ 0.5 day (示意, no FACTS);
// fruit fly ≈ 14 days (示意); human ≈ 26.9 y (Wang et al. 2023).
// Drift add-on: fixation probability of a new mutation u = (1 − e^{−2s}) / (1 − e^{−4Ns}) (Kimura 1962, diploid, Ne = N), neutral 1/(2N);
// a neutral variant that does fix takes ≈ 4N generations (Kimura & Ohta); |s| < ~1/N behaves as nearly neutral (Ohta).
'use strict';
const YR = 365.25;
const clocks = [['细菌', 20 / 60 / 24], ['B 细胞', 0.5], ['果蝇', 14], ['人', 26.9 * YR]];
const sweep = (s, p0, p1) => Math.ceil(Math.log((p1 / (1 - p1)) / (p0 / (1 - p0))) / Math.log(1 + s));
const fmt = d => d < 1 ? (d * 24).toFixed(1) + ' 小时' : d < YR ? d.toFixed(1) + ' 天' : d < 1e4 * YR ? (d / YR).toPrecision(3) + ' 年' : (d / YR / 1e4).toFixed(2) + ' 万年';
const fix = (s, N) => (1 - Math.exp(-2 * s)) / (1 - Math.exp(-4 * N * s));
for (const [s, p0, p1, N] of [[0.01, 0.01, 0.99, 10000], [0.1, 0.01, 0.99, 10000], [0.5, 0.01, 0.99, 10000], [0.01, 0.01, 0.99, 50], [0.001, 1e-4, 0.999, 10000], [0.5, 0.1, 0.5, 10]]) {
  const g = sweep(s, p0, p1);
  console.log(`s=${s} p0=${p0} p1=${p1} N=${N}: ${g} gens → ` + clocks.map(([n, d]) => `${n} ${fmt(g * d)}`).join('; ') + ` | human/bacteria = ${(26.9 * YR / (20 / 1440)).toFixed(0)} | u=${(fix(s, N) * 100).toFixed(2)}% (neutral ${(100 / (2 * N)).toFixed(3)}%) N·s=${(N * s).toFixed(2)} | 4N gens: bacteria ${fmt(4 * N * 20 / 1440)}, human ${fmt(4 * N * 26.9 * YR)}`);
}
console.log('Q1: s=5% 1%→99%:', sweep(0.05, 0.01, 0.99), 'gens; bacteria', fmt(sweep(0.05, 0.01, 0.99) * 20 / 1440), '; human', fmt(sweep(0.05, 0.01, 0.99) * 26.9 * YR));
console.log('Lenski 80,000 gens at 26.9 y =', 80000 * 26.9, 'y');
