// checks/15.js — every number lesson 15 quotes. Run: node tools/serving_qa/checks/15.js
// The step-time model and simulator are the page's own code (the /* core:begin */ ... /* core:end */ block); widget via dom_probe.
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '../../../all_lessons/llm_serving/15_disaggregation.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const { M, HW, FABRIC, stepTime, simulate } = new Function(core + '; return { M, HW, FABRIC, stepTime, simulate };')();
const ms = x => (x * 1e3).toFixed(1) + ' ms';

// §1 interference
console.log('§1 decode B64 ctx1000: weights 16 GB + KV', (64 * 1000 * 131072 / 1e9).toFixed(1), 'GB ->', ms(stepTime(0, 64, 64000)),
  '; compute', ms(2 * 8e9 * 64 / (989e12 * 0.5)));
console.log('   + 2048 chunk: FLOPs', (2112 * 16e9 / 1e12).toFixed(1), 'TFLOP ->', ms(stepTime(2048, 64, 64000 + 2048)),
  ' ratio', (stepTime(2048, 64, 66048) / stepTime(0, 64, 64000)).toFixed(1));
console.log('   + 512 chunk ->', ms(stepTime(512, 64, 64512)));
console.log('   decode-only arithmetic 64 x 16 GFLOP =', (64 * 16e9 / 1e12).toFixed(2), 'TFLOP ->', ms(64 * 16e9 / 989e12), 'at dense peak');
console.log('   512-chunk step: compute', ms(2 * 8e9 * 576 / (989e12 * 0.5)), 'vs memory', ms((16e9 + 64512 * 131072) / 3.35e12), '(compute-bound)');
// §3 transfer
const kv70 = 327680 * 2048;
console.log('§3 70B 2048-token cache', (kv70 / 1e6).toFixed(0), 'MB; NVLink', ms(kv70 / 450e9), ' IB', ms(kv70 / 50e9), ' 25Gb/s', ms(kv70 / 3.125e9));
console.log('   prefill 2048 on 70B over 8 H100 at peak', ms(2 * 70e9 * 2048 / (8 * 989e12)), '; IB / prefill', (kv70 / 50e9 / (2 * 70e9 * 2048 / (8 * 989e12))).toFixed(2));
console.log('   V3 MLA 70272 * 2048 =', (70272 * 2048 / 1e6).toFixed(1), 'MB');
console.log('   1000 prompts/s:', (kv70 * 1000 / 1e9).toFixed(0), 'GB/s =', (kv70 * 1000 / 50e9).toFixed(1), 'NICs at 50 GB/s');
console.log('   DistServe example: 1.13 GB x 10 req/s =', (1.13 * 10).toFixed(1), 'GB/s =', (1.13 * 10 * 8).toFixed(0), 'Gb/s');
// §4 rate balance
const meanShort = (200 + 799) / 2, meanLong = (4000 + 7999) / 2, meanPrompt = 0.8 * meanShort + 0.2 * meanLong;
const pfSec = meanPrompt * M.flopTok / (HW.peak * HW.eff);
console.log('§4 mean prompt at 20% long', meanPrompt.toFixed(1), 'tokens; prefill GPU time', ms(pfSec), '; at 20 req/s', (20 * pfSec).toFixed(2), 'prefill GPUs busy');

function show(label, o) {
  const s = simulate(o), f = x => (x * 1e3).toFixed(0);
  const d = x => `ttft ${f(x.ttft50)}/${f(x.ttft99)} worst p99 ${f(x.worst99)} stalled ${(100 * x.stalled).toFixed(0)}% tok/s ${x.tokPerS.toFixed(0)}`;
  console.log(`   ${label.padEnd(22)} co: ${d(s.colo)} | dis: ${d(s.dis)} | prefill load ${(100 * s.prefillLoad).toFixed(0)}%`);
  return s;
}
const base = { n: 300, rate: 20, longShare: 0.2, gpus: 4, prefillGpus: 2, budget: 2048, prefillBudget: 8192, fabric: 'ib', seed: 7 };
const s0 = show('defaults', base);
console.log('   tok/s difference', (100 * (1 - s0.dis.tokPerS / s0.colo.tokPerS)).toFixed(1) + '%');
show('1 prefill GPU', Object.assign({}, base, { prefillGpus: 1 }));
show('3 prefill GPUs', Object.assign({}, base, { prefillGpus: 3 }));
show('0% long', Object.assign({}, base, { longShare: 0 }));
const s512 = show('chunk 512', Object.assign({}, base, { budget: 512 }));
console.log('   chunk 512: largest worst gap of any co-located request', (1e3 * Math.max(...s512.colo.worst)).toFixed(1), 'ms');
show('chunk 8192', Object.assign({}, base, { budget: 8192 }));
show('NVLink', Object.assign({}, base, { fabric: 'nvlink' }));
show('25 Gb/s', Object.assign({}, base, { fabric: 'slow' }));

const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
console.log('widget default readouts:', ['w15-tc', 'w15-td', 'w15-g', 'w15-s', 'w15-x', 'w15-u'].map(id => id.slice(4) + '=' + page.text(id)).join('  '));
