// checks/13.js — every number lesson 13 quotes. Run: node tools/rlllm_qa/checks/13.js
'use strict';
const path = require('path');
const G = 8;
// Seer's measured shares of a synchronous step: rollout / training / weight update (%)
const PRESETS = { moonlight: [84, 14, 2], qwen72: [63, 31, 6], k2: [87, 10, 3] };
function colo(p, s) { return p[0] + p[1] + p[2] + s; }
function splitSync(p, g) { return p[0] * G / g + p[1] * G / (G - g) + p[2]; }
function splitOver(p, g) { return Math.max(p[0] * G / g, p[1] * G / (G - g)) + p[2]; }
function busy(p, step) { return (p[0] + p[1]) / step; }
console.log('placement model, G = 8, linear scaling, step of colocated loop = 100 units (+ switch cost)');
for (const k in PRESETS) {
  const p = PRESETS[k];
  let bs = 1, bo = 1;
  for (let g = 1; g < G; g++) { if (splitSync(p, g) < splitSync(p, bs)) bs = g; if (splitOver(p, g) < splitOver(p, bo)) bo = g; }
  const cont = G * Math.sqrt(p[0]) / (Math.sqrt(p[0]) + Math.sqrt(p[1]));
  console.log(`  ${k}: colocated ${colo(p, 0)}  best split-sync g=${bs} -> ${splitSync(p, bs).toFixed(1)} (busy ${(100 * busy(p, splitSync(p, bs))).toFixed(0)}%)` +
    `  best split-overlap g=${bo} -> ${splitOver(p, bo).toFixed(1)}  continuous optimum g*=${cont.toFixed(2)}  bound (sqrtR+sqrtT)^2+u=${(Math.pow(Math.sqrt(p[0]) + Math.sqrt(p[1]), 2) + p[2]).toFixed(1)}`);
  const row = []; for (let g = 1; g < G; g++) row.push(`g${g}:${splitSync(p, g).toFixed(0)}/${splitOver(p, g).toFixed(0)}`);
  console.log('    sync/overlap by g: ' + row.join(' '));
  console.log(`    switch cost at which best overlapped split beats colocated: > ${(splitOver(p, bo) - 100).toFixed(1)}`);
}
// widget defaults: g=5, moonlight, switch 5
const p = PRESETS.moonlight;
console.log('widget default (moonlight, g=5, switch 5): colo', colo(p, 5), 'sync', splitSync(p, 5).toFixed(1), 'overlap', splitOver(p, 5).toFixed(1),
  'busy colo', (100 * busy(p, colo(p, 5))).toFixed(0) + '%', 'busy sync', (100 * busy(p, splitSync(p, 5))).toFixed(0) + '%');
// degenerate groups
const deg = (q, K) => Math.pow(q, K) + Math.pow(1 - q, K);
console.log('degenerate group prob K=16: p=0.5', deg(0.5, 16).toExponential(1), ' p=0.9', deg(0.9, 16).toFixed(3), ' p=0.95', deg(0.95, 16).toFixed(3));
// weight-sync arithmetic
console.log('Kimi K2: 1.04e12 params x 2 B =', (1.04e12 * 2 / 1e12).toFixed(2), 'TB; in 30 s =', (1.04e12 * 2 / 30 / 1e9).toFixed(0), 'GB/s');
const w70 = 70e9 * 2;
console.log('70B BF16 weights', w70 / 1e9, 'GB; over one 50 GB/s NIC', (w70 / 50e9).toFixed(1), 's; over 8 NICs', (w70 / 8 / 50e9).toFixed(2), 's; over NVLink 450 GB/s', (w70 / 450e9).toFixed(2), 's');
console.log('70B FP8 copy', 70, 'GB; 8B BF16', 16, 'GB over one NIC', (16e9 / 50e9).toFixed(2), 's');
// training memory
console.log('16 B/param: 8B', 16 * 8, 'GB; 70B', 16 * 70 / 1000, 'TB vs 8x80 =', 8 * 80, 'GB');
// widget readouts at the default and the settings the prose quotes
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/rl_for_llms/13_the_system.html'));
const show = () => ['w13-c', 'w13-y', 'w13-o', 'w13-b', 'w13-u', 'w13-bo'].map(id => id + '=' + pg.text(id)).join('  ');
console.log('widget default:', show());
pg.set('w13-w', 'qwen72'); pg.set('w13-g', 5); pg.set('w13-s', 10);
console.log('widget qwen72 g=5 switch 10:', show());
pg.set('w13-w', 'moonlight'); pg.set('w13-g', 6); pg.set('w13-s', 0);
console.log('widget moonlight g=6 switch 0:', show());
