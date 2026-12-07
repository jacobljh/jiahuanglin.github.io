#!/usr/bin/env node
// checks/02.js — lesson 02: the closed-form noise of REINFORCE in the "only the last token matters" toy,
// a brute-force Monte Carlo of the same toy (independent of the page), and the widget's readouts.
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const ROOT = path.resolve(__dirname, '../../..');
const V = 4;
const ratio = (T, K, p) => ((1 - p) / p + (T - 1) * (V - 1) ** 2 / (V * V * p * (1 - p) ** 2)) / K;
console.log('closed form, p = 0.5, K = 8: bracket = 1 + 4.5(T-1)');
for (const T of [1, 16, 64, 1024]) {
  const n = ratio(T, 8, 0.5);
  console.log(`  T=${T}: noise/signal ${n.toFixed(4)}  share ${(100 * n / (1 + n)).toFixed(2)}%  answers for noise=signal ${Math.ceil(n * 8)}`);
}
console.log('  T=32768: answers per prompt for noise=signal', (ratio(32768, 1, 0.5)).toFixed(1));
const fill = 4.5 * 63 / 8; console.log('  default reasoning-token part / signal (length):', Math.sqrt(fill).toFixed(2), '(prose: about six times)');
console.log('  P(no success) K=8 p=0.05:', (0.95 ** 8).toFixed(4));
const gn = 0.05 * 0.95 * Math.sqrt(4 / 3);
console.log('  p=0.05 K=8, one success: along =', (1 / (8 * 0.05)).toFixed(2), ' reasoning push length =', (Math.sqrt(63 * 0.75) / 8 / gn).toFixed(1));
// brute force: full vector estimate, compare E|g - grad|^2 / |grad|^2 against closed form
function mulberry(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function brute(T, K, p, n, seed) {
  const u = mulberry(seed), pa = [p, (1 - p) / 3, (1 - p) / 3, (1 - p) / 3], unif = [0.25, 0.25, 0.25, 0.25];
  const g = pa.map((v, j) => p * ((j === 0) - v)); const g2 = g.reduce((s, v) => s + v * v, 0);
  let acc = 0;
  for (let e = 0; e < n; e++) {
    const est = new Float64Array(T * V);
    for (let k = 0; k < K; k++) {
      const toks = [];
      for (let t = 0; t < T - 1; t++) toks.push(Math.floor(u() * 4));
      const r = u(); const ans = r < p ? 0 : 1 + Math.floor((r - p) / ((1 - p) / 3)) % 3; const R = ans === 0 ? 1 : 0;
      if (!R) continue;
      for (let t = 0; t < T - 1; t++) for (let j = 0; j < V; j++) est[t * V + j] += ((toks[t] === j) - unif[j]) / K;
      for (let j = 0; j < V; j++) est[(T - 1) * V + j] += ((ans === j) - pa[j]) / K;
    }
    let d = 0; for (let t = 0; t < T - 1; t++) for (let j = 0; j < V; j++) d += est[t * V + j] ** 2;
    for (let j = 0; j < V; j++) d += (est[(T - 1) * V + j] - g[j]) ** 2;
    acc += d / g2;
  }
  return acc / n;
}
console.log('brute-force Monte Carlo (20000 estimates) vs closed form');
for (const [T, K, p] of [[1, 8, 0.5], [16, 8, 0.5], [64, 8, 0.5], [16, 4, 0.2]]) console.log(`  T=${T} K=${K} p=${p}: MC ${brute(T, K, p, 20000, 3).toFixed(3)}  formula ${ratio(T, K, p).toFixed(3)}`);
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/02_the_sequence_policy_gradient.html'), { console: { log() {}, warn() {}, error() {} } });
const show = (t, k, p) => { page.set('w02-t', t); page.set('w02-k', k); page.set('w02-p', p); return ['w02-n', 'w02-s', 'w02-z', 'w02-a', 'w02-m'].map(id => id.slice(4) + '=' + page.text(id)).join('  '); };
console.log('widget (T idx: 1,4,16,64,256,1024,4096; K idx: 1..64)');
console.log('  default T=64 K=8 p=0.5:', show(3, 3, 0.5));
console.log('  T=64 K=8 p=0.05:      ', show(3, 3, 0.05));
console.log('  T=1 K=8 p=0.5:        ', show(0, 3, 0.5));
console.log('  T=1024 K=8 p=0.5:     ', show(5, 3, 0.5));
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
