#!/usr/bin/env node
// checks/04.js — lesson 04: the PPO clip table, Schulman's KL-estimator table (exact, by quadrature),
// the closed-form KL-regularised optima (forward KL: π* ∝ ref·exp(R/β); reverse KL: π = β·ref/(λ − R)),
// and the widget's readouts (PPO reuse sweep and KL treatments).
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const ROOT = path.resolve(__dirname, '../../..');
console.log('PPO clip table, eps = 0.2');
for (const rho of [0.7, 1.0, 1.4]) for (const A of [1, -1]) {
  const s1 = rho * A, s2 = Math.min(1.2, Math.max(0.8, rho)) * A, m = Math.min(s1, s2);
  const flows = !((A > 0 && rho > 1.2) || (A < 0 && rho < 0.8));
  console.log(`  rho ${rho.toFixed(1)} A ${A > 0 ? '+1' : '-1'}: s1 ${s1.toFixed(2)} s2 ${s2.toFixed(2)} min ${m.toFixed(2)} -> ${flows ? 'gradient flows' : 'gradient zero'}`);
}
console.log('Schulman table, exact (q = N(0,1), p = N(mu,1), x ~ q, r = p/q): bias/true, std/true');
function stats(mu) {
  const N = 400000, lo = -12, hi = 12, h = (hi - lo) / N, m = [0, 0, 0], s = [0, 0, 0];
  for (let i = 0; i <= N; i++) {
    const x = lo + i * h, w = Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI) * h * ((i === 0 || i === N) ? 0.5 : 1);
    const lr = mu * x - mu * mu / 2, r = Math.exp(lr), k = [-lr, 0.5 * lr * lr, (r - 1) - lr];
    for (let j = 0; j < 3; j++) { m[j] += w * k[j]; s[j] += w * k[j] * k[j]; }
  }
  const tr = mu * mu / 2; return [0, 1, 2].map(j => [(m[j] - tr) / tr, Math.sqrt(s[j] - m[j] * m[j]) / tr]);
}
for (const mu of [0.1, 1]) { const st = stats(mu); console.log(`  KL ${mu * mu / 2}: ` + ['k1', 'k2', 'k3'].map((n, j) => `${n} ${st[j][0].toFixed(4)} · ${st[j][1].toFixed(3)}`).join(' | ')); }
console.log('  (the note reports, from samples: 0.005 -> k1 0/20, k2 0.002/1.42, k3 0/1.42; 0.5 -> k1 0/2, k2 0.25/1.73, k3 0/1.7)');
// closed forms on the five-answer problem
const Q = [0.1, 0.3, 0.9, 0.4, 0.2], REF = [0.10, 0.35, 0.05, 0.40, 0.10];
const kl = (p, q) => p.reduce((s, v, i) => s + (v > 1e-300 ? v * Math.log(v / q[i]) : 0), 0), sc = p => p.reduce((s, v, i) => s + v * Q[i], 0);
const pstar = b => { const z = REF.map((r, i) => r * Math.exp(Q[i] / b)), Z = z.reduce((a, c) => a + c, 0); return z.map(v => v / Z); };
const prev = b => { let lo = 0.9 + 1e-12, hi = 0.9 + 100; for (let it = 0; it < 200; it++) { const l = (lo + hi) / 2, s = REF.reduce((a, r, i) => a + b * r / (l - Q[i]), 0); if (s > 1) lo = l; else hi = l; } const l = (lo + hi) / 2; return REF.map((r, i) => b * r / (l - Q[i])); };
console.log('closed-form optima: forward-KL target pi* vs reverse-KL (k3-as-loss) stationary point');
for (const b of [0.03, 0.2, 1]) { const a = pstar(b), r = prev(b); console.log(`  beta ${b}: pi* KL ${kl(a, REF).toFixed(3)} R ${sc(a).toFixed(3)} P(C) ${a[2].toFixed(3)} | reverse KL ${kl(r, REF).toFixed(3)} R ${sc(r).toFixed(3)} P(C) ${r[2].toFixed(3)}`); }
console.log('  ratio of drift at beta 0.2:', (kl(prev(0.2), REF) / kl(pstar(0.2), REF)).toFixed(2));
console.log('  gap in KL (k3 loss − intended): beta 0.2', (kl(prev(0.2), REF) - kl(pstar(0.2), REF)).toFixed(2), ' beta 1', (kl(prev(1), REF) - kl(pstar(1), REF)).toFixed(3));
console.log('  KL coefficients quoted: 0.001 (R1) to 0.04 (DeepSeekMath); InstructGPT 0.02 in the reward');
const page = loadPage(path.join(ROOT, 'all_lessons/rl_for_llms/04_staying_close.html'), { console: { log() {}, warn() {}, error() {} } });
const ids = ['w04-f0', 'w04-f1', 'w04-kl', 'w04-cf', 'w04-ki', 'w04-k3', 'w04-sd'];
const show = () => ids.map(id => id.slice(4) + '=' + page.text(id)).join('  ');
console.log('widget, PPO sweep at eps 0.2 (E idx: 1,2,4,8,16,32), beta 0.2');
page.set('w04-eps', 0.2); page.set('w04-beta', 3);
for (let e = 0; e < 6; e++) { page.set('w04-e', e); console.log(`  E idx ${e}: ` + show()); }
console.log('widget, KL treatments (beta idx: 0.03,0.05,0.1,0.2,0.3,0.5,1)');
for (const bi of [0, 3, 6]) { page.set('w04-beta', bi); console.log(`  beta idx ${bi}: ki=${page.text('w04-ki')} k3=${page.text('w04-k3')} sd=${page.text('w04-sd')}`); }
// k2-as-loss and k1-in-reward coincide, and k1-as-loss equals no KL: read the page's own trainers through its context is not exposed, so recompute
function softmax(z) { const m = Math.max(...z), e = z.map(v => Math.exp(v - m)), s = e.reduce((a, b) => a + b, 0); return e.map(v => v / s); }
function train(beta, mode) {
  let th = REF.map(Math.log);
  for (let t = 0; t < 3000; t++) {
    const p = softmax(th); let w = Q.slice(); if (mode === 'k1r') w = w.map((q, i) => q - beta * Math.log(p[i] / REF[i]));
    const pw = p.reduce((s, v, i) => s + v * w[i], 0), g = p.map((v, j) => v * (w[j] - pw));
    let c = null; if (mode === 'k1l') c = [1, 1, 1, 1, 1]; if (mode === 'k2l') c = p.map((v, i) => Math.log(v / REF[i])); if (mode === 'k3l') c = p.map((v, i) => 1 - REF[i] / v);
    if (c) { const pc = p.reduce((s, v, i) => s + v * c[i], 0); for (let j = 0; j < 5; j++) g[j] -= beta * p[j] * (c[j] - pc); }
    for (let j = 0; j < 5; j++) th[j] += 2 * g[j];
  }
  return softmax(th);
}
for (const mode of ['none', 'k1l', 'k1r', 'k2l', 'k3l']) { const p = train(0.2, mode); console.log(`  beta 0.2 ${mode}: KL ${kl(p, REF).toFixed(3)} R ${sc(p).toFixed(3)} P(C) ${p[2].toFixed(3)}`); }
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
