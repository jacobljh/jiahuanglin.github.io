// checks/18.js — every number lesson 18 (Fewer bits) quotes.
// Run from the repo root: node tools/serving_qa/checks/18.js
'use strict';
const path = require('path');
const f = (x, d) => Number(x).toFixed(d === undefined ? 2 : d);
console.log('== 1 · bytes per decode step, Llama-3.1-70B, batch 64, 4096 ctx');
const KVB = 327680, B = 64, T = 4096, P = 70e9;
const kv = B * T * KVB;
console.log('KV BF16 GB', f(kv / 1e9, 1), '; weights BF16 GB', f(P * 2 / 1e9, 0), '; total GB', f((kv + P * 2) / 1e9, 0));
console.log('H100 ridge BF16 FLOP/B', f(989e12 / 3.35e12, 1));
const bitsTbl = { bf16: 16, fp8: 8, int4g: 4 + 16 / 128, mxfp4: 4 + 8 / 32, nvfp4: 4 + 8 / 16 };
for (const k in bitsTbl) console.log(' bits', k, bitsTbl[k], '-> 70B GB', f(P * bitsTbl[k] / 8 / 1e9, 1), '; DeepSeek-V3 671B GB', f(671e9 * bitsTbl[k] / 8 / 1e9, 1));
console.log('4-bit 70B on one 80 GB H100 leaves GB', f(80 - P * bitsTbl.int4g / 8 / 1e9, 1));
console.log('== 3 · weight-only ridge on H100: B* =', f(bitsTbl.int4g / 8 * 989e12 / (2 * 3.35e12), 1), '; ideal speedup small batch', f(16 / bitsTbl.int4g, 2));
console.log('== 5 · GB200 per GPU: 186 GB, 8 TB/s; dense BF16/FP8/FP4 PFLOPS 2.5/5/10');
console.log('DeepSeek-V3 GB200 GPUs needed FP8', Math.ceil(671 / 186), 'NVFP4', Math.ceil(671 * 4.5 / 8 / 186));
console.log('NVFP4 vs FP16 x', f(16 / 4.5, 2), 'vs FP8 x', f(8 / 4.5, 2), '; bytes cut by FP4 vs BF16 x', f(16 / 4.5, 2));
console.log('== 6 · byte budget table');
const rows = [['BF16/BF16', 16, 2], ['FP8/FP8', 8, 1], ['INT4g/FP8', bitsTbl.int4g, 1], ['NVFP4/FP8', 4.5, 1]];
const totals = rows.map(r => { const w = P * r[1] / 8, k = B * T * KVB / 2 * r[2]; console.log(r[0], 'weights', f(w / 1e9, 1), 'KV', f(k / 1e9, 1), 'total', f((w + k) / 1e9, 1)); return w + k; });
console.log('ratio row1/row3', f(totals[0] / totals[2], 2));
// widget at the settings the prose quotes
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/18_fewer_bits.html'));
function read(label) { console.log(label, '| bits', page.text('w18-bits'), '| 70B', page.text('w18-gb'), '| err', page.text('w18-err'), '| speedup', page.text('w18-sp'), '| ridge', page.text('w18-ridge'), '| ', page.text('w18-reg')); }
console.log('== widget: errors at outlier 12 and 1');
for (const o of [12, 1]) {
  page.set('w18-o', o);
  const out = [];
  for (const fm of ['bf16', 'fp8', 'int8', 'int4', 'int4g', 'mxfp4', 'nvfp4']) { page.set('w18-f', fm); out.push(fm + ' ' + page.text('w18-err')); }
  console.log('outlier', o, ':', out.join(' | '));
}
page.set('w18-o', 12);
console.log('== widget: speed');
page.set('w18-h', 'h100'); page.set('w18-d', 0); page.set('w18-f', 'int4g');
page.set('w18-b', 0); read('INT4g H100 B=1');
page.set('w18-b', 7); read('INT4g H100 B=128');
page.set('w18-b', 10); read('INT4g H100 B=1024');
page.set('w18-f', 'fp8'); page.set('w18-b', 0); read('FP8 H100 B=1'); page.set('w18-b', 10); read('FP8 H100 B=1024');
page.set('w18-f', 'int4g'); page.set('w18-b', 0); page.set('w18-d', 50); read('INT4g H100 B=1 dq50');
page.set('w18-d', 100); read('INT4g H100 B=1 dq100');
page.set('w18-d', 0); page.set('w18-h', 'gb200'); page.set('w18-f', 'nvfp4'); page.set('w18-b', 0); read('NVFP4 GB200 B=1'); page.set('w18-b', 10); read('NVFP4 GB200 B=1024');
page.set('w18-f', 'mxfp4'); page.set('w18-h', 'h100'); page.set('w18-b', 0); read('MXFP4 H100 B=1');
