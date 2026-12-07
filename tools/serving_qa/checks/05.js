// checks/05.js — every number lesson 05 (attention kernels for serving) quotes.
// Run from the repo root: node tools/serving_qa/checks/05.js
'use strict';
const path = require('path');
const BW = 3.35e12, PEAK = 989e12, SMS = 132, GB = 1e9;
const f = (x, n) => Number(x).toFixed(n);
function line(k, v) { console.log(k.padEnd(58) + ' ' + v); }

console.log('§2 naive vs tiled attention bytes, one 32-head layer, head dim 128, B = 1, 16-bit');
function bytes(T, h, d) { const qkvo = 4 * h * T * d * 2, sp = 2 * (2 * h * T * T * 2); return { qkvo, sp, naive: qkvo + sp, flash: qkvo }; }
let r = bytes(8192, 32, 128);
line('one T x T tensor (h=32, T=8192) GB', f(32 * 8192 * 8192 * 2 / GB, 2));
line('S+P write+read GB', f(r.sp / GB, 2));
line('Q,K,V,O GB', f(r.qkvo / GB, 3));
line('naive total GB', f(r.naive / GB, 2));
line('ratio naive/flash', f(r.naive / r.flash, 1));
line('naive time per layer at 3.35 TB/s, ms', f(r.naive / BW * 1e3, 1));
line('flash time per layer, ms', f(r.flash / BW * 1e3, 3));
r = bytes(256, 32, 128);
line('T=256: naive MB / flash MB / ratio', f(r.naive / 1e6, 1) + ' / ' + f(r.flash / 1e6, 1) + ' / ' + f(r.naive / r.flash, 2));
r = bytes(1024, 32, 128);
line('T=1024 ratio', f(r.naive / r.flash, 1));
line('ratio = 1 + T/d at T = 256 / 1024 / 8192', [256, 1024, 8192].map(T => f(1 + T / 128, 0)).join(' / '));
line('crossover (quadratic bytes = linear bytes) at T = d', 128);

console.log('\n§1 decode attention intensity (FLOP per byte of KV read, 16-bit KV)');
// per cached token per layer: FLOPs = 4 * Hq * hd (QK and PV); bytes = 2 * Hkv * hd * 2
function inten(Hq, Hkv, hd, b) { return (4 * Hq * hd) / (2 * Hkv * hd * b); }
line('Llama-3.1-8B (32 q, 8 kv)', f(inten(32, 8, 128, 2), 1));
line('Llama-3.1-70B (64 q, 8 kv)', f(inten(64, 8, 128, 2), 1));
line('MHA (32 q, 32 kv)', f(inten(32, 32, 128, 2), 1));
line('Llama-3.1-70B FP8 KV', f(inten(64, 8, 128, 1), 1));
// MLA (absorbed): 128 heads, each scores over 576 latent+rope dims and accumulates 512-dim latent values
const mlaF = 128 * (2 * 576 + 2 * 512), mlaB = 576 * 2;
line('DeepSeek-V3 MLA absorbed: FLOP per cached token per layer', mlaF);
line('DeepSeek-V3 MLA: bytes per cached token per layer', mlaB);
line('DeepSeek-V3 MLA intensity', f(mlaF / mlaB, 0));
line('H100 ridge (989e12/3.35e12)', f(PEAK / BW, 0));
// prefill attention intensity: causal FLOPs 2*Hq*hd*T^2 over Q,O (Hq heads) + K,V (Hkv heads) bytes 4*T*hd*(Hq+Hkv)
line('prefill attention intensity at T=4096 (70B shapes, causal)', f(64 * 4096 / (2 * (64 + 8)), 0));
console.log('\n§1 KV sizes (Llama-3.1-70B: 80 layers, 8 KV heads, hd 128, BF16)');
const kv70 = 2 * 80 * 8 * 128 * 2, kv8 = 2 * 32 * 8 * 128 * 2;
line('70B bytes per token', kv70);
line('70B at 8,192 tokens GB / GiB', f(kv70 * 8192 / GB, 2) + ' / ' + f(kv70 * 8192 / 2 ** 30, 2));
line('70B x 1,024 such requests TB', f(kv70 * 8192 * 1024 / 1e12, 2));
line('8B bytes per token', kv8);

console.log('\n§1 weights from config shapes (per-layer formula + embedding and unembedding, vocab 128,256)');
function wbytes(L, D, F, K, hd, V) { const per = 2 * D * (D + 2 * K * hd) + 2 * D * D + 3 * 2 * D * F; return { per, layers: L * per, emb: 2 * V * D * 2, total: L * per + 2 * V * D * 2 }; }
const w70 = wbytes(80, 8192, 28672, 8, 128, 128256), w8 = wbytes(32, 4096, 14336, 8, 128, 128256);
line('70B per layer GB', f(w70.per / GB, 3));
line('70B layers GB / + embeddings GB', f(w70.layers / GB, 1) + ' / ' + f(w70.total / GB, 1));
line('8B layers GB / total GB (params = total/2)', f(w8.layers / GB, 2) + ' / ' + f(w8.total / GB, 2) + ' (' + f(w8.total / 2 / 1e9, 2) + 'B)');
line('70B params (total/2)', f(w70.total / 2 / 1e9, 2) + 'B');

console.log('\n§1 decode step, Llama-3.1-70B at TP = 8, B = 32, T = 4096, one GPU');
const wRank = w70.total / 8, kvRank = 80 * 2 * 1 * 128 * 2 * 4096 * 32;
line('weights per GPU GB', f(wRank / GB, 1));
line('KV bytes per token per GPU (one KV head per layer)', kv70 / 8);
line('KV per GPU GB', f(kvRank / GB, 2));
line('total GB, time ms, steps/s', f((wRank + kvRank) / GB, 1) + ', ' + f((wRank + kvRank) / BW * 1e3, 2) + ', ' + f(BW / (wRank + kvRank), 0));
line('tokens/s per 8-GPU replica', f(32 * BW / (wRank + kvRank), 0));
const kvShare = kvRank / (wRank + kvRank);
line('KV share of bytes', f(100 * kvShare, 0) + '%');

console.log('\n§4 split-K toy: 70B TP=8 one GPU, B = 1, T = 32768');
const kv1 = 80 * 2 * 1 * 128 * 2 * 32768;
line('KV bytes per step GB', f(kv1 / GB, 2));
line('full-bandwidth time ms', f(kv1 / BW * 1e3, 2));
line('one block per (request, KV head): busy SMs', '1 of ' + SMS + ' -> ' + f(kv1 / (BW / SMS) * 1e3, 1) + ' ms');
line('padded batch example useful share (100,400,2000,8000)', f(100 * (100 + 400 + 2000 + 8000) / (4 * 8000), 1) + '%');

console.log('\nWidget readouts (dom_probe)');
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/05_attention_kernels_for_serving.html'));
function show(label) { console.log('  ' + label + ': ' + ['w05-kv', 'w05-wt', 'w05-step', 'w05-int', 'w05-sm', 'w05-att', 'w05-x'].map(id => id.slice(4) + '=' + page.text(id)).join(' | ')); }
show('default');
page.set('w05-m', '70b'); page.set('w05-t', 5); page.set('w05-b', 0); page.set('w05-s', 'none'); show('70B TP8, T 32768, B 1, no split');
page.set('w05-s', 'split'); show('same, split-K');
page.set('w05-b', 5); page.set('w05-t', 2); show('70B TP8, T 4096, B 32, split');
page.set('w05-kvd', 'fp8'); show('same, FP8 KV');
page.set('w05-kvd', 'bf16'); page.set('w05-b', 7); show('70B TP8, T 4096, B 128, split');
page.set('w05-m', '8b'); page.set('w05-b', 5); page.set('w05-t', 3); show('8B, T 8192, B 32, split');
