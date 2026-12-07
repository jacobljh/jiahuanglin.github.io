// checks/06.js — every number lesson 06 (continuous batching) quotes.
// Run from the repo root: node tools/serving_qa/checks/06.js
'use strict';
const path = require('path');
const f = (x, n) => Number(x).toFixed(n);
function line(k, v) { console.log(k.padEnd(60) + ' ' + v); }
// Llama-3.1-8B on one H100 (napkin): weights from config shapes, KV 131,072 B/token, 989 TFLOPS at an assumed 50%, 3.35 TB/s
const W = 32 * (2 * 4096 * (4096 + 2048) + 2 * 4096 * 4096 + 6 * 4096 * 14336) + 2 * 128256 * 4096 * 2;
const N = W / 2, KV = 2 * 32 * 8 * 128 * 2, BW = 3.35e12, PEAK = 989e12, MFU = 0.5, ATT = 4 * 32 * 128 * 32;
function decodeStep(B, c) {
  const flops = B * 2 * N + B * ATT * (c + 1), bytes = W + B * KV * (c + 1);
  return { flops, bytes, tc: flops / (PEAK * MFU) * 1e3, tm: bytes / BW * 1e3, t: Math.max(flops / (PEAK * MFU), bytes / BW) * 1e3 };
}
console.log('§1 decode steps, Llama-3.1-8B, each request at 2,048 tokens of context');
line('weights GB, params B', f(W / 1e9, 2) + ', ' + f(N / 1e9, 2));
[1, 8, 64, 238].forEach(B => { const s = decodeStep(B, 2048); line('B=' + B + ': bytes GB | memory ms | compute ms | tok/s', f(s.bytes / 1e9, 1) + ' | ' + f(s.tm, 2) + ' | ' + f(s.tc, 2) + ' | ' + f(B / s.t * 1e3, 0)); });
const s1 = decodeStep(1, 2048), s64 = decodeStep(64, 2048);
line('B=64 vs B=1: step time ratio, throughput ratio', f(s64.t / s1.t, 2) + ', ' + f((64 / s64.t) / (1 / s1.t), 1));
line('requests that fit at 2,048 tokens: (80 GB - weights) / KV', f((80e9 - W) / (KV * 2048), 0));
line('ridge FLOP/byte', f(PEAK / BW, 0));
const pfF = 2 * N * 8192 + 4 * 32 * 128 * 32 * 8192 * 8193 / 2;
line('next: 8,192-token prefill FLOPs, s at 50%, ratio to B=64 step', (pfF / 1e14).toFixed(2) + 'e14, ' + f(pfF / (PEAK * MFU), 2) + ', ' + f(pfF / (PEAK * MFU) * 1e3 / s64.t, 0));
line('seat service rate at mean output 100: steps per finish at B = 4 / 8 / 16', [4, 8, 16].map(b => f(100 / b, 1)).join(' / '));

console.log('\n§2 static batching example (50, 60, 400, 80)');
const Ts = [50, 60, 400, 80], sum = Ts.reduce((a, b) => a + b), mx = Math.max(...Ts);
line('eta = sum / (B * max)', sum + ' / ' + 4 * mx + ' = ' + f(100 * sum / (4 * mx), 1) + '%');
line('steps with three of four slots idle', (mx - 80) + ' of ' + mx + ' (' + f(100 * (mx - 80) / mx, 0) + '%)');
line('useful output in sequences-worth', f(sum / mx, 2));
line('a request arriving at step 5 waits until step', mx);

console.log('\nWidget readouts (dom_probe)');
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/06_continuous_batching.html'));
const ids = ['w06-ss', 'w06-cs', 'w06-se', 'w06-ce', 'w06-sl', 'w06-cl', 'w06-sw', 'w06-cw', 'w06-x'];
function show(label) { console.log('  ' + label + ': ' + ids.map(id => id.slice(4) + '=' + page.text(id)).join(' | ')); }
show('default (20% long, B 8, gap 12, long 400)');
page.set('w06-pl', 0); show('0% long');
page.set('w06-pl', 5); show('5% long');
page.set('w06-pl', 50); show('50% long');
page.set('w06-pl', 20); page.set('w06-b', 4); show('20% long, B 4');
page.set('w06-b', 16); show('20% long, B 16');
page.set('w06-b', 8); page.set('w06-g', 0); show('20% long, B 8, all arrive at once');
page.set('w06-g', 30); show('20% long, B 8, gap 30');
