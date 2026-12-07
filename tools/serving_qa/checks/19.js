// checks/19.js — every number lesson 19 (Capstone) quotes.
// Run from the repo root: node tools/serving_qa/checks/19.js
'use strict';
const path = require('path');
const f = (x, d) => Number(x).toFixed(d === undefined ? 2 : d);
console.log('== 3 · kernel-stack numbers');
console.log('naive attention score bytes 8*T^2 at T=8192 MiB', f(8 * 8192 * 8192 / 2 ** 20, 0));
console.log('fragmentation: reserve 4 x 32768 vs used 800+1500+3000+5500:', f((1 - 10800 / (4 * 32768)) * 100, 1), '%');
console.log('DeepSeek-V3 KV/token B', 576 * 2 * 61, '; TP all-reduces per step 70B', 2 * 80);
console.log('old vLLM capture list count (max 512):', [1, 2, 4].concat(Array.from({ length: 31 }, (_, i) => 8 + 8 * i)).concat(Array.from({ length: 17 }, (_, i) => 256 + 16 * i)).length);
// v0.34.0 Model Runner V2 decode grid (same rule as lesson 11 / checks/11.js)
function grid(limit) { const g = []; let size = 1; while (size < limit) { g.push(size); const st = 1 << Math.max(0, Math.floor(Math.log2(Math.max(1, 0.65 * Math.pow(size, 2 / 3))))); size = (Math.floor(size / st) + 1) * st; } g.push(limit); return g; }
const G = grid(512); let worst = 0; for (let B = 1; B <= 512; B++) { const p = G.find(x => x >= B); worst = Math.max(worst, (p - B) / B); }
console.log('MRV2 decode grid sizes up to 512:', G.length, '; worst padded share %', f(100 * worst, 0));
console.log('== 4 · DeepSeek fleet anchor');
console.log('$ per M output tokens', f(87072 / 168e3, 3), '; GPUs avg', f(226.75 * 8, 0));
console.log('node split from per-node rates: prefill', f(608e9 / 86400 / 73.7e3, 1), 'decode', f(168e9 / 86400 / 14.8e3, 1), '(avg 226.75)');
console.log('token-passes per output token at h=0 and 0.5:', 1 + 10, 1 + 10 * 0.5, '; asymptotic cost ratio', f(6 / 11, 3), '-> $', f(0.864 * 6 / 11, 2));
// widget
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/19_capstone.html'));
const ids = ['w19-bmax', 'w19-itl', 'w19-bd', 'w19-tps', 'w19-cost', 'w19-ttft'];
function read(label) { console.log(label.padEnd(40), ids.map(i => i.slice(4) + '=' + page.text(i)).join(' | ')); }
function idx(B) { return Math.round(Math.log2(B)); }
console.log('== widget (70B, FP8/FP8, 4 x H100, 50%, h=0 unless noted)');
for (const B of [1, 32, 64, 256]) { page.set('w19-b', idx(B)); read('B=' + B); }
page.set('w19-h', 50); page.set('w19-b', idx(64)); read('h=50% B=64'); page.set('w19-b', idx(256)); read('h=50% B=256');
page.set('w19-h', 0); page.set('w19-w', 'bf16'); page.set('w19-k', 'bf16'); page.set('w19-b', idx(64)); read('BF16/BF16 TP4 B=64');
page.set('w19-t', '2'); read('BF16/BF16 TP2 B=64');
page.set('w19-t', '1'); page.set('w19-g', 'gb200'); page.set('w19-w', 'nvfp4'); page.set('w19-k', 'fp8'); read('GB200 NVFP4 TP1 B=64');
// per-GPU memory at default
page.set('w19-g', 'h100'); page.set('w19-t', '4'); page.set('w19-w', 'fp8'); page.set('w19-k', 'fp8'); page.set('w19-b', idx(32));
const P = 2000, O = 200, Wg = 70e9 / 4, pool = 0.9 * 80e9 - Wg;
console.log('default: weights/GPU GB', f(Wg / 1e9, 1), 'pool GB', f(pool / 1e9, 1), 'Bmax', Math.floor(pool / (327680 * 0.5 / 4) / (P + O)));
console.log('memory-bound step at B=32 ms', f((Wg + 32 * (P + O / 2) * 327680 * 0.5 / 4) / (3.35e12 * 0.5) * 1e3, 2), '; compute ms', f(2 * 70e9 / 4 * (32 + 32 * P / O) / (1979e12 * 0.5) * 1e3, 2));
