#!/usr/bin/env node
// checks/03.js — every number lesson 03 (Shrinking the cache per token) quotes. Run from the repo root.
'use strict';
const path = require('path');
const f = (x, d = 2) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const kv = (L, hkv, d, b = 2) => 2 * L * hkv * d * b;
const rows = [
  ['Llama-2-7B (MHA)', 32, 32, 32, 128],
  ['Llama-3.1-8B', 32, 32, 8, 128],
  ['Mistral-7B', 32, 32, 8, 128],
  ['Gemma-2-9B (no sliding window)', 42, 16, 8, 256],
  ['Llama-3.1-70B', 80, 64, 8, 128],
  ['Falcon-40B', 60, 128, 8, 64],
  ['Qwen3-235B-A22B', 94, 64, 4, 128],
  ['Falcon-7B (MQA)', 32, 71, 1, 64],
];
console.log('§2-3 table: bytes per token BF16, MHA with the same query heads, factor, decode-attention FLOP/byte');
for (const [n, L, h, hkv, d] of rows) {
  const b = kv(L, hkv, d), mha = kv(L, h, d);
  console.log('  ' + n.padEnd(32), b, 'B =', f(b / 1024, 1), 'KiB  MHA', f(mha / 1024, 0), 'KiB  ×' + f(mha / b, 0), '  FLOP/B', h / hkv, '  FP8', f(b / 2048, 1), 'KiB');
}
console.log('  Falcon-7B head dim = 4544/71 =', 4544 / 71);
// MLA
const mla = 576 * 2 * 61, mhaV3 = 2 * 128 * 128 * 2 * 61;
console.log('§4 MLA DeepSeek-V3: per token', mla, 'B =', f(mla / 1024, 1), 'KiB  ×8192 =', f(mla * 8192 / 1e9), 'GB  ×131072 =', f(mla * 131072 / 1e9, 1), 'GB');
console.log('  same-heads MHA per token', mhaV3, 'B =', f(mhaV3 / 2 ** 20, 2), 'MiB  ratio', f(mhaV3 / mla, 1), ' per-layer 32768/576 =', f(32768 / 576, 1));
console.log('  GQA groups equivalent: 576/(2·128) =', 576 / 256);
const perHead = 2 * 576 + 2 * 512, perTok = perHead * 128, bytes = 576 * 2;
console.log('  MLA absorbed decode: FLOPs per head per cached token', perHead, ' ×128 heads', perTok, ' bytes', bytes, ' FLOP/byte', f(perTok / bytes, 0), ' FP8:', f(perTok / 576, 0));
console.log('§2 MQA paper: 46/3.8 =', f(46 / 3.8, 1), '  beam 203/32 =', f(203 / 32, 1));
console.log('§3 GQA paper: MHA 1.51 s vs GQA-8 0.28 s =', f(1.51 / 0.28, 1), '×; MQA 0.24 s =', f(1.51 / 0.24, 1), '×');
console.log('§3 broadcast: 70B logical K per token per layer if materialised (KiB):', 64 * 128 * 2 / 1024, ' physical', 8 * 128 * 2 / 1024);
console.log('§3 K/V subspace per token per layer: 8×128 =', 8 * 128, ' MQA', 128);
console.log('§6 serving impact');
const b70 = kv(80, 8, 128), m70 = kv(80, 64, 128);
for (const [lab, bud] of [['2×H100 20 GB', 20e9], ['8×H100 452 GB', 452e9]]) {
  console.log('  ' + lab, ' GQA tok', Math.floor(bud / b70), ' MHA tok', Math.floor(bud / m70), ' FP8 GQA tok', Math.floor(bud / (b70 / 2)),
    ' req@8k GQA', Math.floor(bud / (b70 * 8192)), ' MHA', Math.floor(bud / (m70 * 8192)), ' FP8', Math.floor(bud / (b70 / 2 * 8192)),
    ' req@2k GQA', Math.floor(bud / (b70 * 2048)), ' MHA', Math.floor(bud / (m70 * 2048)));
}
console.log('  V3 MLA at 8k in 452 GB:', Math.floor(452e9 / (mla * 8192)));
console.log('§5 FP8 E4M3 max 448, E5M2 max 57344 (from the FP8 formats paper)');

const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/03_shrinking_the_cache.html'));
const ids = ['w03-fl', 'w03-g', 'w03-pt', 'w03-x', 'w03-req', 'w03-ai'];
const show = (l) => console.log('  widget', l.padEnd(26), ids.map(i => i.slice(4) + '=' + page.text(i)).join('  '));
console.log('widget');
page.set('w03-m', 'l70'); page.set('w03-dt', '2');
for (let i = 0; i <= 6; i++) { page.set('w03-k', i); show('70B shape kv idx ' + i); }
page.set('w03-k', 3); page.set('w03-dt', '1'); show('70B GQA-8 FP8');
page.set('w03-dt', '2'); page.set('w03-m', 'f7'); page.set('w03-k', 0); show('Falcon-7B shape kv idx0');
page.set('w03-m', 'v3'); page.set('w03-k', 0); show('DeepSeek-V3 MLA');
page.set('w03-dt', '1'); show('DeepSeek-V3 MLA FP8');
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
