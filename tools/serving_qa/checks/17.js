// checks/17.js — every number lesson 17 (Many models, one engine) quotes.
// Run from the repo root: node tools/serving_qa/checks/17.js
'use strict';
const path = require('path');
const f = (x, d) => Number(x).toFixed(d === undefined ? 2 : d);
const MB = 1e6, GB = 1e9;
function shape(name) {
  // [layers, hidden, kvHeads*headDim, ffn]
  return {
    'llama31-70b': { L: 80, d: 8192, kv: 8 * 128, ffn: 28672, N: 70e9 },
    'llama31-8b': { L: 32, d: 4096, kv: 8 * 128, ffn: 14336, N: 8e9 },
    'llama1-7b': { L: 32, d: 4096, kv: 32 * 128, ffn: 11008, N: 7e9 },
    'mistral-7b': { L: 32, d: 4096, kv: 8 * 128, ffn: 14336, N: 7e9 },
  }[name];
}
// LoRA parameters for one d_in x d_out matrix: r * (d_in + d_out)
function loraParams(m, r, targets) {
  const q = r * (m.d + m.d), k = r * (m.d + m.kv), v = k, o = r * (m.d + m.d);
  let per = q + k + v + o;
  if (targets === 'all') per += 2 * r * (m.d + m.ffn) + r * (m.ffn + m.d);
  return per * m.L;
}
console.log('== 1 · N full copies');
const m70 = shape('llama31-70b');
console.log('70B BF16 weights GB', f(m70.N * 2 / GB, 0));
console.log('10 copies TB', f(10 * m70.N * 2 / 1e12, 1), '; H100s per copy (80 GB each)', Math.ceil(m70.N * 2 / 80e9), '-> 10 copies need', 10 * Math.ceil(m70.N * 2 / 80e9), 'GPUs; KV room per copy GB', f(2 * 80 - 140, 0));
console.log('== 2 · adapter size');
const p = loraParams(m70, 16, 'qkvo');
console.log('70B r16 QKVO per layer params', p / 80, 'total params', p, '=', f(p / 1e6, 1), 'M; BF16 MB', f(p * 2 / MB, 1));
console.log('  if K,V were full width (old lesson):', f(4 * 2 * 8192 * 16 * 80 * 2 / MB, 1), 'MB');
console.log('  share of base weights %', f(p * 2 / (m70.N * 2) * 100, 3));
const pall = loraParams(m70, 16, 'all');
console.log('70B r16 all-linear params M', f(pall / 1e6, 1), 'MB', f(pall * 2 / MB, 0));
console.log('70B r64 all-linear MB', f(loraParams(m70, 64, 'all') * 2 / MB, 0));
console.log('adapters (r16 QKVO, 70B) in 30 GB:', Math.floor(30 * GB / (p * 2)), '; 1000 adapters GB', f(1000 * p * 2 / GB, 0));
const p8 = loraParams(shape('llama31-8b'), 16, 'qkvo');
console.log('8B r16 QKVO MB', f(p8 * 2 / MB, 1));
console.log('LLaMA-1 7B (MHA) r16 QKVO MB', f(loraParams(shape('llama1-7b'), 16, 'qkvo') * 2 / MB, 1));
console.log('Mistral 7B (GQA) r8 QKVO MB', f(loraParams(shape('mistral-7b'), 8, 'qkvo') * 2 / MB, 1), ' (old lesson, full-width K/V:', f(4 * 2 * 4096 * 8 * 32 * 2 / MB, 1), 'MB)');
console.log('== 3 · FLOPs of the delta');
console.log('Q proj delta/base FLOPs %', f(16 * (8192 + 8192) / (8192 * 8192) * 100, 2));
console.log('whole model delta/base FLOPs %', f(p / m70.N * 100, 3));
console.log('== 3 · bytes per decode step (70B, r16 QKVO, batch 64)');
const ad = p * 2;
console.log('per-row gather 64 x adapter GB', f(64 * ad / GB, 2), '=', f(64 * ad / (m70.N * 2) * 100, 1), '% of base read');
console.log('segmented k=4 MB', f(4 * ad / MB, 0), '=', f(4 * ad / (m70.N * 2) * 100, 2), '%');
console.log('segmented k=64 GB', f(64 * ad / GB, 2));
console.log('launches per step, loop over k adapters: 2*k per matrix * 4 * 80 ->', '2k*320 = ', 640, '* k ; fused: ', 2 * 4 * 80);
console.log('== 4 · swapping');
console.log('PCIe Gen5 64 GB/s: 131 MB adapter ms', f(ad / 64e9 * 1e3, 2));
console.log('70B weights-only decode step at TP=4 (4 x 3.35 TB/s) ms', f(m70.N * 2 / (4 * 3.35e12) * 1e3, 1));
// widget at the settings the prose quotes
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/17_many_models_one_engine.html'));
function show(label) {
  console.log(label, '| adapter bytes/step:', page.text('w17-ab'), '| vs base:', page.text('w17-ov'), '| launches:', page.text('w17-ln'), '| HBM shared:', page.text('w17-hs'), '| HBM merged copies:', page.text('w17-hm'));
}
console.log('== widget');
page.set('w17-b', 64); page.set('w17-r', 1); page.set('w17-t', 'qkvo');
page.set('w17-mode', 'sgmv'); page.set('w17-k', 4); show('k=4 B=64 r16 QKVO SGMV');
page.set('w17-mode', 'bgmv'); show('k=4 B=64 r16 QKVO per-row');
page.set('w17-mode', 'loop'); show('k=4 B=64 r16 QKVO loop');
page.set('w17-mode', 'sgmv'); page.set('w17-k', 32); show('k=32 B=64 SGMV');
page.set('w17-k', 4); page.set('w17-r', 3); page.set('w17-t', 'all'); show('k=4 B=64 r64 all SGMV');
page.set('w17-mode', 'bgmv'); show('k=4 B=64 r64 all per-row');
