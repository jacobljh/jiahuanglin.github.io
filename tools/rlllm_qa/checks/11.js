// checks/11.js — every number lesson 11 quotes (analytic gradient flow + the widget's toy pool, read back from the page).
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const F = z => 2 * z + Math.exp(z) - Math.exp(-z);
const logit = p => Math.log(p / (1 - p));
console.log('§1 steps to reach p = 0.5 at eta 0.1 (exact, (F(0) - F(z0)) / eta):');
for (const p0 of [0.1, 0.01, 0.001]) console.log(`  p0 ${p0}: ${((F(0) - F(logit(p0))) / 0.1).toFixed(0)}   (1/(eta p0) = ${(1 / (0.1 * p0)).toFixed(0)})`);
console.log('§1 first non-empty group per step, G = 16: p0 0.01 ->', (1 - Math.pow(0.99, 16)).toFixed(3), '; p0 0.001 ->', (1 - Math.pow(0.999, 16)).toFixed(3));
// numerical cross-check of the closed form: Euler integration of dz/dt = eta p(1-p)
let z = logit(0.01), t = 0; const sg = x => 1 / (1 + Math.exp(-x));
while (z < 0) { const p = sg(z); z += 0.1 * p * (1 - p) * 0.01; t += 0.01; }
console.log('  Euler check p0 0.01:', t.toFixed(0), 'steps');
const page = loadPage(path.join(__dirname, '../../../all_lessons/rl_for_llms/11_the_starting_point.html'), { console: { log() {}, warn() {}, error() {} } });
const rd = () => ['w11-p0', 'w11-p1', 'w11-c', 'w11-u', 'w11-m'].map(id => page.text(id)).join(' | ');
const set = (q, tt, cs) => { page.el('w11-cs').value = String(cs); page.set('w11-t', tt); page.set('w11-q', q); return rd(); };
console.log('widget p0 | p after | ceiling | past 0.5 | median steps');
console.log('  q 0%,   2000, base      :', set(0, 2000, 0));
console.log('  q 0%,   2000, cold start:', set(0, 2000, 1));
console.log('  q 100%, 2000, base      :', set(100, 2000, 0));
console.log('  q 100%, 2000, cold start:', set(100, 2000, 1));
console.log('  q 50%,  500,  base      :', set(50, 500, 0));
console.log('§5 DeepSeek-R1 AIME 2024: distilled 32B 72.6 vs RL-from-base 47.0; R1-Zero 15.6 -> 77.9 (quoted, not computed)');
if (page.problems.length) { console.log('PAGE PROBLEMS', page.problems); process.exit(1); }
