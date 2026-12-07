#!/usr/bin/env node
// checks/02.js — every number lesson 02 (The KV cache) quotes. Run from the repo root.
'use strict';
const path = require('path');
const f = (x, d = 2) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const kv = (L, hkv, d, b = 2) => 2 * L * hkv * d * b;
const M = {
  'Llama-2-7B': { L: 32, h: 32, hkv: 32, d: 128 },
  'Llama-3.1-8B': { L: 32, h: 32, hkv: 8, d: 128 },
  'Llama-3.1-70B': { L: 80, h: 64, hkv: 8, d: 128 },
  'Llama-3.1-405B': { L: 126, h: 128, hkv: 8, d: 128 },
  'Mistral-7B': { L: 32, h: 32, hkv: 8, d: 128 },
};
console.log('§2 bytes per token (BF16)');
for (const k in M) { const m = M[k], b = kv(m.L, m.hkv, m.d); console.log('  ' + k.padEnd(15), b, 'B =', b / 1024, 'KiB  ×8192 =', f(b * 8192 / 1e9), 'GB  ×131072 =', f(b * 131072 / 1e9, 1), 'GB  group h/hkv =', m.h / m.hkv); }
const b70 = kv(80, 8, 128), b8 = kv(32, 8, 128), b27 = kv(32, 32, 128);
console.log('  70B at 8,192: GiB', f(b70 * 8192 / 2 ** 30, 2));
console.log('  Llama-2-7B at 2,048 (GB):', f(b27 * 2048 / 1e9));
console.log('  70B, 2,500-token system prompt (MB):', f(b70 * 2500 / 1e6, 1), ' ×100 (GB):', f(100 * b70 * 2500 / 1e9, 1));

console.log('§1 without a cache: 8B, prompt 1,000, generate 1,000 (weight FLOPs in units of 2N)');
let noCache = 0; for (let j = 1; j <= 1000; j++) noCache += 999 + j;
const withCache = 1000 + 999;
console.log('  no cache:', noCache, ' with cache:', withCache, ' ratio:', f(noCache / withCache, 0));
console.log('  last step without cache, 1,999 tokens on 8B at peak (ms):', f(2 * 8e9 * 1999 / 989e12 * 1e3, 1));

console.log('§4 capacity (6 GB per GPU reserved for activations and runtime: an assumption)');
const cap = (gpus, N) => gpus * 80e9 - 2 * N - gpus * 6e9;
const c8 = cap(1, 8e9), c70x8 = cap(8, 70e9), c70x2 = cap(2, 70e9);
console.log('  8B on 1×H100 budget (GB):', c8 / 1e9, ' tokens:', Math.floor(c8 / b8), ' req at 8k:', Math.floor(c8 / (b8 * 8192)), ' at 1k:', Math.floor(c8 / (b8 * 1024)));
console.log('  70B on 8×H100 budget (GB):', c70x8 / 1e9, ' tokens:', Math.floor(c70x8 / b70), ' req at 8k:', Math.floor(c70x8 / (b70 * 8192)), ' per-GPU bytes/token at TP8:', b70 / 8);
console.log('  70B on 2×H100: before reserve (GB):', (160e9 - 140e9) / 1e9, ' tokens:', Math.floor(20e9 / b70), ' req at 8k:', Math.floor(20e9 / (b70 * 8192)), ' after reserve (GB):', c70x2 / 1e9, ' req at 8k:', Math.floor(c70x2 / (b70 * 8192)));
console.log('  Llama-2-7B on 1×H100 budget (GB):', cap(1, 7e9) / 1e9, ' req at 2k:', Math.floor(cap(1, 7e9) / (b27 * 2048)));

console.log('§5 bytes read per decode step (memory-bound estimate)');
const step = (gpus, N, B, T, b) => (2 * N + B * T * b) / (gpus * 3.35e12);
for (const [lab, g, N, B, T, b] of [['8B B=1 T=8192', 1, 8e9, 1, 8192, b8], ['8B B=54 T=8192', 1, 8e9, 54, 8192, b8], ['70B TP8 B=168 T=8192', 8, 70e9, 168, 8192, b70]]) {
  const t = step(g, N, B, T, b), kvb = B * T * b;
  console.log('  ' + lab.padEnd(22), 'GB read', f((2 * N + kvb) / 1e9, 1), ' KV share', f(100 * kvb / (2 * N + kvb), 0) + '%', ' KV/weights', f(kvb / (2 * N), 1), ' ms', f(t * 1e3), ' tok/s', f(B / t, 0));
}
console.log('  decode attention FLOP/byte = h/h_kv: MHA 1, 8B 4, 70B 8');

const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/02_the_kv_cache.html'));
const ids = ['w02-pt', 'w02-pr', 'w02-tot', 'w02-max', 'w02-fit', 'w02-ms', 'w02-tps', 'w02-sh'];
const show = (l) => console.log('  widget', l, ids.map(i => i.slice(4) + '=' + page.text(i)).join('  '));
console.log('widget');
page.set('w02-d', 'l31-8b'); page.set('w02-ctx', 4); page.set('w02-b', 1); show('8B 8k B=1');
page.set('w02-b', 54); show('8B 8k B=54');
page.set('w02-b', 64); show('8B 8k B=64');
page.set('w02-d', 'l31-70b-tp8'); page.set('w02-b', 168); show('70B TP8 8k B=168');
page.set('w02-d', 'l31-70b-tp2'); page.set('w02-b', 1); show('70B TP2 8k B=1');
page.set('w02-d', 'l2-7b'); page.set('w02-ctx', 2); page.set('w02-b', 32); show('L2-7B 2k B=32');
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
