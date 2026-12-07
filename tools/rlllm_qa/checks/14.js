// checks/14.js — every number lesson 14 quotes. Run: node tools/rlllm_qa/checks/14.js
'use strict';
const path = require('path');
const HBM_BW = 3.35e12, PEAK = 989e12, HBM = 80e9;
const f = (x, d) => x.toFixed(d === undefined ? 1 : d);
// KV bytes per token = 2 * layers * kv_heads * head_dim * 2 (BF16)
const kv = (L, h, d) => 2 * L * h * d * 2;
const m = { 'Llama-3-8B': kv(32, 8, 128), 'Llama-3-70B': kv(80, 8, 128), 'Qwen2.5-7B': kv(28, 4, 128) };
for (const k in m) console.log(`KV/token ${k}: ${m[k]} B = ${m[k] / 1024} KiB`);
console.log('MHA counterfactual: 8B (32 KV heads)', kv(32, 32, 128) / 1024, 'KiB; 70B (64 KV heads)', kv(80, 64, 128) / 1048576, 'MiB; ratios', kv(32, 32, 128) / m['Llama-3-8B'], kv(80, 64, 128) / m['Llama-3-70B']);
const big = 256 * 8192 * m['Llama-3-70B'];
console.log('256 x 8192 x 70B KV:', f(big / 1e9, 0), 'GB =', f(big / 2 ** 30, 0), 'GiB');
// decode step on one H100, Llama-3-8B (8.03e9 params)
const W = 8.03e9 * 2, kv8 = m['Llama-3-8B'];
const step = (b, ctx) => (W + b * ctx * kv8) / HBM_BW;
console.log('weights', f(W / 1e9, 2), 'GB; floor step', f(step(0, 0) * 1e3, 2), 'ms -> batch-1 tok/s', f(1 / step(1, 0), 0));
const s128 = step(128, 2048);
console.log('batch 128 @ 2048 ctx: KV', f(128 * 2048 * kv8 / 1e9, 2), 'GB; step', f(s128 * 1e3, 2), 'ms; tok/s', f(128 / s128, 0),
  '; compute', f(2 * 8.03e9 * 128 / PEAK * 1e3, 2), 'ms; ratio', f(s128 / (2 * 8.03e9 * 128 / PEAK), 1));
console.log('ridge FLOP/byte', f(PEAK / HBM_BW, 0));
const free = 60e9; // 80 GB - 16 GB weights - ~4 GB activations/workspace
console.log('KV token capacity in 60 GB:', Math.floor(free / kv8), '; seqs at 2048:', Math.floor(free / (2048 * kv8)), '; at 8192:', Math.floor(free / (8192 * kv8)));
// prefix sharing
function share(K, P, C) { const no = K * (P + C), yes = P + K * C; return [no, yes, no / yes]; }
let r = share(16, 1024, 4096); console.log('prefix K16 P1024 C4096:', r[0], r[1], 'saving', f(100 * (1 - r[1] / r[0]), 1) + '%');
r = share(16, 8192, 1024); console.log('prefix K16 P8192 C1024:', r[0], r[1], f(r[2], 1) + 'x');
// training memory
console.log('16 B/param: 8B', 8 * 16, 'GB; 70B states', 70 * 16 / 1000, 'TB; 70B optimizer only', 70 * 12, 'GB; 7B', 7 * 16, 'GB (L44 said 126 at 18 B)');
console.log('70B colocated: states 1120 + ref 140 + rollout 140 =', 1120 + 140 + 140, 'GB vs 640; GPUs for states alone', 1120 / 80);
console.log('L44 example: trainer 7B on 4 GPUs', 16 * 7 / 4, 'GB/GPU; rollout KV 256x4096x131072 =', f(256 * 4096 * 131072 / 2 ** 30, 0), 'GiB, per GPU of 3:', f(256 * 4096 * 131072 / 3 / 1e9, 1), 'GB');
// activations (Korthikanti), Llama-3-8B-shaped: s 8192, b 1, h 4096, a 32, 32 layers, bytes
const s = 8192, h = 4096, a = 32, Lr = 32;
const full = s * h * (34 + 5 * a * s / h), sel = s * h * 34, ck = 2 * s * h;
console.log('activations per sequence: no recompute', f(full * Lr / 1e9, 0), 'GB; attention recompute', f(sel * Lr / 1e9, 1), 'GB; full checkpoint (inputs)', f(ck * Lr / 1e9, 2), 'GB');
// max of K log-normal (extreme value approx)
const sig = c => Math.sqrt(Math.log(1 + c * c));
const mx = (K, c) => Math.exp(sig(c) * Math.sqrt(2 * Math.log(K)) - sig(c) * sig(c) / 2);
console.log('max-of-K table (multiples of the mean):');
[4, 16, 64, 256].forEach(K => console.log(`  K=${K}: c0.5 ${f(mx(K, .5))}  c1 ${f(mx(K, 1))}  c2 ${f(mx(K, 2))}`));
[0.5, 1, 2].forEach(c => console.log(`  K 16->32 at c=${c}: +${f(100 * (mx(32, c) / mx(16, c) - 1), 0)}%`));
console.log('  c 1->2 at K=16: x' + f(mx(16, 2) / mx(16, 1), 2), '; K 16->8 at c=1:', f(100 * (mx(8, 1) / mx(16, 1) - 1), 0) + '%; cap c 1->0.5 at K16:', f(100 * (mx(16, .5) / mx(16, 1) - 1), 0) + '%');
// share of tokens held by the longest 5% of answers
function Phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2); const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
[0.5, 1, 2].forEach(c => console.log(`  longest 5% hold ${f(100 * (1 - Phi(1.6449 - sig(c))), 0)}% of tokens at c=${c}`));
// widget
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const pg = loadPage(path.resolve(__dirname, '../../../all_lessons/rl_for_llms/14_rollout_cost.html'));
const ids = ['w14-t', 'w14-t90', 'w14-tail', 'w14-occ', 'w14-tps', 'w14-pre'];
const show = tag => console.log(tag, ids.map(id => id + '=' + pg.text(id)).join('  '));
show('widget default (c 1.0, mean 2000, K 16, no cap, no partial):');
pg.set('w14-c', 0.5); show('c 0.5:'); pg.set('w14-c', 2.0); show('c 2.0:'); pg.set('w14-c', 1.0);
pg.set('w14-cap', '8192'); show('cap 8192:'); pg.set('w14-cap', '0');
pg.check('w14-part', true); show('partial rollouts:'); pg.check('w14-part', false);
pg.set('w14-k', 4); show('K 64 (512 sequences):'); pg.set('w14-mu', 4000); show('K 64, mean 4000 (preemptions):'); pg.set('w14-mu', 2000); pg.set('w14-k', 2);
