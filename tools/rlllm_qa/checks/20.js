// checks/20.js — every number lesson 20 quotes. Run: node tools/rlllm_qa/checks/20.js
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.join(__dirname, '../../../all_lessons/rl_for_llms/20_the_recipe.html');
const SP = [1, 1.5, 2, 3, 4, 6, 8];
const ids = ['w20-st', 'w20-x', 'w20-c', 'w20-l'];
function show(prof, s, tail, sched) {
  const p = loadPage(PAGE); p.set('w20-p', prof); p.set('w20-t', tail); p.set('w20-o', sched); p.set('w20-s', SP.indexOf(s));
  console.log((prof + ' s=' + s + ' ' + tail + ' ' + sched).padEnd(26), ids.map(i => i.slice(4) + '=' + p.text(i)).join('  '));
}
show('kimi', 2, 'keep', 'sync'); show('kimi', 2, 'cut', 'sync'); show('kimi', 2, 'cut', 'async');
show('qwen', 2, 'keep', 'sync'); show('moon', 2, 'keep', 'sync');
// analytic
console.log('Amdahl f=0.87 s=2:', (1 / (0.13 + 0.87 / 2)).toFixed(2), ' ceilings: kimi', (100 / 13).toFixed(2), ' moon', (100 / 16).toFixed(2), ' qwen', (100 / 37).toFixed(2));
console.log('ZeRO 16 B/param x 70B =', (16 * 70e9 / 1e12).toFixed(2), 'TB; optimizer 12 B x 70B =', (12 * 70e9 / 1e9).toFixed(0), 'GB; 8 x 80 GB =', 640, 'GB');
function pref(K, P, G) { return K * (P + G) / (P + K * G); }
console.log('prefix caching K=16: G/P=0.1 ->', pref(16, 1, 0.1).toFixed(2), '  G/P=10 ->', pref(16, 1, 10).toFixed(2));
console.log('PCIe Gen5 x16 64 GB/s vs HBM 3.35 TB/s:', (3350 / 64).toFixed(1), 'x');
console.log('R1 cost 147K GPU-h x $2 =', 147e3 * 2);
console.log('group-mean vs LOO scale (K-1)/K at K=16:', (15 / 16).toFixed(4));
