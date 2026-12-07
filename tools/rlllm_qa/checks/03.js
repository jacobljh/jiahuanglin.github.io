#!/usr/bin/env node
// checks/03.js — lesson 03: baseline identities, the worked K = 4 table, the std weights, degenerate groups,
// an independent Monte Carlo of the five estimators on lesson 02's toy, and the widget's readouts.
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const ROOT = path.resolve(__dirname, '../../..');
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const std = a => { const m = mean(a); return Math.sqrt(mean(a.map(v => (v - m) ** 2))); };
console.log('worked K = 4 table (population std)');
for (const r of [[1, 0, 1, 0], [1, 0, 0, 0], [1, 1, 1, 1]]) {
  const m = mean(r), s = std(r);
  const grpo = r.map(v => s > 0 ? (v - m) / s : 0), rloo = r.map((v, i) => v - (r.reduce((a, b) => a + b, 0) - v) / 3);
  console.log(`  ${r}: mean ${m} std ${s.toFixed(3)} r-mean ${r.map(v => (v - m).toFixed(2))} GRPO ${grpo.map(v => v.toFixed(3))} RLOO ${rloo.map(v => v.toFixed(3))}`);
}
console.log('(K-1)/K for K = 4, 8, 16:', [4, 8, 16].map(K => ((K - 1) / K).toFixed(4)).join(', '));
console.log('degenerate group p^K + (1-p)^K, K=4 p=0.9:', (0.9 ** 4 + 0.1 ** 4).toFixed(4));
console.log('std weight in the large-K limit, p=0.05 vs 0.5: sqrt(0.25/(0.05*0.95)) =', Math.sqrt(0.25 / (0.05 * 0.95)).toFixed(3));
console.log('noise multiplier E[(R-b)^2]: p vs p(1-p): ratio at p=0.5', (0.5 / 0.25).toFixed(1), ' p=0.9', (0.9 / 0.09).toFixed(1), ' p=0.1', (0.1 / 0.09).toFixed(2));
// independent Monte Carlo of lesson 02's toy (T=64, V=4) for each estimator: rel noise and bias
function mulberry(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function mc(est, K, p, c, n, seed) {
  const T = 64, V = 4, u = mulberry(seed), pa = [p, (1 - p) / 3, (1 - p) / 3, (1 - p) / 3];
  const g = pa.map((v, j) => p * ((j === 0) - v)), g2 = g.reduce((s, v) => s + v * v, 0);
  let sumAlong = 0, sumSq = 0; const all = [];
  for (let e = 0; e < n; e++) {
    const ans = [], toks = [];
    for (let k = 0; k < K; k++) { const r = u(); ans.push(r < p ? 0 : 1 + Math.min(2, Math.floor((r - p) / ((1 - p) / 3)))); const tk = []; for (let t = 0; t < T - 1; t++) tk.push(Math.floor(u() * 4)); toks.push(tk); }
    const R = ans.map(a => c + (a === 0 ? 1 : 0)), m = R.filter(x => x === c + 1).length;
    const A = R.map((r, i) => {
      if (est === 'none') return r; if (est === 'value') return r - (c + p);
      const others = (R.reduce((a, b) => a + b, 0) - r) / (K - 1); if (est === 'rloo') return r - others;
      const mu = mean(R), sd = std(R); if (est === 'mean') return r - mu; return sd < 1e-12 ? 0 : (r - mu) / sd;
    });
    const est_ = new Float64Array(T * V);
    for (let k = 0; k < K; k++) { for (let t = 0; t < T - 1; t++) for (let j = 0; j < V; j++) est_[t * V + j] += A[k] * ((toks[k][t] === j) - 0.25) / K; for (let j = 0; j < V; j++) est_[(T - 1) * V + j] += A[k] * ((ans[k] === j) - pa[j]) / K; }
    const along = g.reduce((s, v, j) => s + v * est_[(T - 1) * V + j], 0) / g2; sumAlong += along;
    let sq = 0; for (let i = 0; i < T * V; i++) sq += est_[i] ** 2; sumSq += sq;
  }
  const b = sumAlong / n, sig2 = b * b * g2; return { bias: b, rel: (sumSq / n - sig2) / sig2 };
}
console.log('independent Monte Carlo (6000 groups) — rel noise, bias');
for (const [K, p, c] of [[8, 0.5, 0], [8, 0.5, 2], [8, 0.9, 0], [8, 0.1, 0], [2, 0.5, 0]]) console.log(`  K=${K} p=${p} c=${c}: ` + ['none', 'value', 'rloo', 'mean', 'std'].map(e => { const r = mc(e, K, p, c, 6000, 11); return `${e} ${r.rel.toFixed(1)} ×${r.bias.toFixed(3)}`; }).join(' | '));
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/03_baselines_and_groups.html'), { console: { log() {}, warn() {}, error() {} } });
const show = (k, p, c) => { page.set('w03-k', k); page.set('w03-p', p); page.set('w03-c', c); return ['w03-n0', 'w03-n1', 'w03-n2', 'w03-n4', 'w03-b', 'w03-w', 'w03-z'].map(id => id.slice(4) + '=' + page.text(id)).join('  '); };
console.log('widget exact (K idx: 2,4,8,16,32,64)');
console.log('  K=8 p=0.5 c=0: ', show(2, 0.5, 0));
console.log('  K=8 p=0.5 c=2: ', show(2, 0.5, 2));
console.log('  K=8 p=0.9 c=0: ', show(2, 0.9, 0));
console.log('  K=8 p=0.1 c=0: ', show(2, 0.1, 0));
console.log('  K=8 p=0.05:    ', show(2, 0.05, 0));
console.log('  K=64 p=0.05:   ', show(5, 0.05, 0));
console.log('  K=64 p=0.5:    ', show(5, 0.5, 0));
console.log('  K=2 p=0.5:     ', show(0, 0.5, 0));
for (const pp of [0.1, 0.3, 0.9]) console.log('  K=2 p=' + pp + ':       ', show(0, pp, 0), '(RLOO ≈ 2 × ideal; worse than none below p = 0.5)');
console.log('  K=4 p=0.9:     ', show(1, 0.9, 0));
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
// exact values to two decimals (same closed form as the page, re-implemented here)
function exact(est, K, p, c, T, V) {
  const P = []; let cc = 1; for (let m = 0; m <= K; m++) { P.push(cc * p ** m * (1 - p) ** (K - m)); cc = cc * (K - m) / (m + 1); }
  const rho = (1 - p) / (V - 1), uu = (1 - p) ** 2 * V / (V - 1), vv = p * p + (1 - rho) ** 2 + (V - 2) * rho * rho, Ev = -p / (1 - p);
  let mu = 0, S = 0;
  for (let m = 0; m <= K; m++) {
    const f = m / K, sd = Math.sqrt(f * (1 - f));
    const a = est === 'none' ? [c + 1, c] : est === 'value' ? [1 - p, -p] : est === 'rloo' ? [1 - (m - 1) / (K - 1), -m / (K - 1)] : est === 'mean' ? [1 - f, -f] : sd < 1e-12 ? [0, 0] : [(1 - f) / sd, -f / sd];
    const [as, af] = a, nf = K - m;
    mu += P[m] * (m * as + af * nf * Ev) / K;
    S += P[m] * ((m * m * as * as * uu + 2 * m * as * af * nf * Ev * uu + af * af * (nf * vv + nf * (nf - 1) * Ev * Ev * uu)) / (K * K) + (T - 1) * (1 - 1 / V) * (m * as * as + nf * af * af) / (K * K));
  }
  return { bias: mu / p, rel: (S - mu * mu * uu) / (mu * mu * uu) };
}
console.log('exact, two decimals: K=64 p=0.5 value', exact('value', 64, 0.5, 0, 64, 4).rel.toFixed(2), 'rloo', exact('rloo', 64, 0.5, 0, 64, 4).rel.toFixed(2),
  '| K=8 rloo/value', (exact('rloo', 8, 0.5, 0, 64, 4).rel / exact('value', 8, 0.5, 0, 64, 4).rel).toFixed(3), '| sqrt(17.84) =', Math.sqrt(exact('value', 8, 0.5, 0, 64, 4).rel).toFixed(2));
