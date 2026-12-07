#!/usr/bin/env node
// checks/01.js — every number lesson 01 (The workload) quotes. Run from the repo root.
'use strict';
const path = require('path');
const f = (x, d = 2) => Number(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const H100 = { peak: 989e12, bw: 3.35e12 }, GB200 = { peak: 2.5e15, bw: 8e12 };
const N70 = 70e9, N8 = 8e9;

console.log('§2 FLOPs');
console.log('  2N for 70B per token (GFLOP):', 2 * N70 / 1e9, ' per 1,000 tokens (TFLOP):', 2 * N70 * 1000 / 1e12);
const L = 80, dAttn = 64 * 128, T = 8192;
const att = 4 * L * T * dAttn;
console.log('  attention term 4·L·T·(h·d_h) at T=8192 (GFLOP):', f(att / 1e9), ' share of 2N:', f(100 * att / (2 * N70), 1) + '%');
console.log('  2N for 8B (GFLOP):', 2 * N8 / 1e9);

console.log('§3 roofline');
console.log('  H100 ridge FLOP/byte:', f(H100.peak / H100.bw, 1), '  GB200 per-GPU ridge:', f(GB200.peak / GB200.bw, 1));

console.log('§4 prefill vs decode, Llama-3.1-70B, one H100 worth of bandwidth');
const tW = 2 * N70 / H100.bw;
console.log('  weights 140 GB read once (ms):', f(tW * 1e3), ' -> batch-1 tok/s:', f(1 / tW, 1));
console.log('  batch-1 compute time (ms):', f(2 * N70 / H100.peak * 1e3, 4), ' compute used %:', f(100 * (2 * N70 / H100.peak) / tW, 2));
console.log('  batch 64 tok/s:', f(64 / tW, 0), '  compute time at 64 (ms):', f(64 * 2 * N70 / H100.peak * 1e3));
console.log('  compute-bound ceiling tok/s = peak/2N:', f(H100.peak / (2 * N70), 0));
const P = 2500, pf = 2 * N70 * P;
console.log('  prefill 2,500 tok: FLOP', pf.toExponential(3), ' at peak (s):', f(pf / H100.peak, 3), ' at assumed 700 TF/s (s):', f(pf / 700e12, 3), ' compute/memory ratio:', f((pf / H100.peak) / tW, 2));
const D = 500;
console.log('  decode 500 tok at batch 1 (s):', f(D * tW, 1), ' decode FLOP', (2 * N70 * D).toExponential(2), ' prefill/decode FLOP ratio:', P / D, ' decode/prefill time ratio:', f(D * tW / (pf / H100.peak), 1), ' vs prefill at assumed 700 TF/s:', f(D * tW / (pf / 700e12), 1));
console.log('  TP=8: per-step weight time (ms):', f(tW / 8 * 1e3), ' batch-1 tok/s:', f(8 / tW, 0));
console.log('  8B: weights 16 GB (ms):', f(2 * N8 / H100.bw * 1e3), ' tok/s:', f(H100.bw / (2 * N8), 0));

console.log('§6 fusion: 4M bf16 elements, 3 unfused kernels vs 1 fused');
const tensorMB = 4e6 * 2 / 1e6;
console.log('  tensor MB:', tensorMB, ' unfused MB:', 6 * tensorMB, ' fused MB:', 2 * tensorMB, ' saved µs:', f((4 * tensorMB * 1e6) / H100.bw * 1e6));

console.log('§7 workloads (toy shapes)');
let tot = 0; for (let t = 1; t <= 30; t++) tot += 2500 + 350 * t;
const useful = 2500 + 350 * 30;
console.log('  agent loop prefill tokens:', tot, ' useful:', useful, ' redundant %:', f(100 * (1 - useful / tot), 1));
const red = (tot - useful) * 2 * N70;
console.log('  redundant PFLOP (70B):', f(red / 1e15, 1), ' H100-seconds at peak:', f(red / H100.peak, 1));
console.log('  self-consistency 32 × 1,500: tokens', 32 * 1500, ' redundant %:', f(100 * (1 - 1500 / (32 * 1500)), 1));
console.log('  96 continuations × 1,500: tokens', 96 * 1500);

// widget readouts at the settings the prose quotes
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/01_the_workload.html'));
const ids = ['w01-ai', 'w01-tm', 'w01-tc', 'w01-b', 'w01-u', 'w01-t'];
function show(label) { console.log('  widget', label, ids.map(i => i.slice(4) + '=' + page.text(i)).join('  ')); }
console.log('widget');
page.set('w01-m', 1); page.set('w01-g', 'h100');
for (const [i, n] of [[0, 1], [6, 64], [8, 256], [9, 512]]) { page.set('w01-n', i); show('70B H100 n=' + n); }
page.set('w01-g', 'gb200'); page.set('w01-n', 0); show('70B GB200 n=1');
page.set('w01-g', 'h100'); page.set('w01-m', 0); page.set('w01-n', 0); show('8B H100 n=1');
if (page.problems.length) { console.log('PROBLEMS', page.problems); process.exit(1); }
