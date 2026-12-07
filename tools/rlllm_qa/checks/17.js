// checks/17.js — every number lesson 17 quotes. Run: node tools/rlllm_qa/checks/17.js
// The widget's readouts are read back through dom_probe at the settings the prose quotes; analytic numbers are computed here.
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.join(__dirname, '../../../all_lessons/rl_for_llms/17_the_mismatch.html');
const EPS = [0, 0.001, 0.003, 0.01, 0.02, 0.03, 0.1, 0.3];
const ids = ['w17-kl', 'w17-mean', 'w17-max', 'w17-clip', 'w17-tr', 'w17-bn', 'w17-bt'];
function show(label, e, h, k) {
  const p = loadPage(PAGE);
  p.set('w17-h', h); p.set('w17-k', k); p.set('w17-e', EPS.indexOf(e));
  console.log(label.padEnd(34), ids.map(i => i.slice(4) + '=' + p.text(i)).join('  '));
}
console.log('widget readouts (kl, mean |log r|, max |dp|, outside [0.8,1.28], ratio > 2, grad error recompute, grad error TIS)');
show('default eps 0.02 bf16 dependent', 0.02, 'bf16', 'dep');
show('eps 0.1 bf16 dependent', 0.1, 'bf16', 'dep');
show('eps 0 bf16 dependent (head floor)', 0, 'bf16', 'dep');
show('eps 0 fp32 dependent', 0, 'fp32', 'dep');
show('eps 0.02 fp32 dependent', 0.02, 'fp32', 'dep');
show('eps 0.1 bf16 batch-invariant', 0.1, 'bf16', 'inv');
show('eps 0.3 bf16 dependent', 0.3, 'bf16', 'dep');
// analytic
console.log('BF16 ulp for logits in [8,16):', Math.pow(2, 3 - 7), ' in [16,32):', Math.pow(2, 4 - 7));
console.log('batch-invariant inference time ratio 42/26 =', (42 / 26).toFixed(2), ' naive 55/26 =', (55 / 26).toFixed(2));
console.log('recompute forward 2N vs training step 6N =', (2 / 6).toFixed(3));
const toks = 32768, Vv = 131072;
console.log('logits BF16 GB =', (toks * Vv * 2 / 1e9).toFixed(1), ' FP32 softmax GB =', (toks * Vv * 4 / 1e9).toFixed(1),
  ' 4096-slice MB =', (toks * 4096 * 2 / 1e6).toFixed(0), ' reduction =', Vv / 4096);
console.log('DAPO clip band: ln 0.8 =', Math.log(0.8).toFixed(3), ' ln 1.28 =', Math.log(1.28).toFixed(3), ' ln 2 =', Math.log(2).toFixed(3));
