// checks/19.js — every number lesson 19 quotes. Run: node tools/rlllm_qa/checks/19.js
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.join(__dirname, '../../../all_lessons/rl_for_llms/19_on_policy_distillation.html');
const ids = ['w19-te', 'w19-s', 'w19-o', 'w19-r', 'w19-n', 'w19-b', 'w19-x'];
function show(T, n0) {
  const p = loadPage(PAGE); p.set('w19-w', n0); p.set('w19-t', T);
  console.log(('T=' + T + ' warm=' + n0).padEnd(14), ids.map(i => i.slice(4) + '=' + p.text(i)).join('  '));
}
[4, 8, 12, 16, 20, 24].forEach(T => show(T, 10));
[4, 12, 24].forEach(T => show(T, 100));
// analytic
console.log('binary reward entropy max at p=0.5:', -(0.5 * Math.log2(0.5) * 2), ' at p=0.1:', (-(0.1 * Math.log2(0.1) + 0.9 * Math.log2(0.9))).toFixed(3));
console.log('Qwen3 GPU-hours ratio 17920/1800 =', (17920 / 1800).toFixed(1));
console.log('full logits for 1e9 tokens, V=131072, BF16: TB =', (1e9 * 131072 * 2 / 1e12).toFixed(0));
console.log('top-20 storage: bytes/token =', 20 * (4 + 2), ' GB per 1e9 tokens =', (1e9 * 20 * 6 / 1e9).toFixed(0));
