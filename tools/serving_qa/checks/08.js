// checks/08.js — every number lesson 08 (preemption) quotes.
// Run from the repo root: node tools/serving_qa/checks/08.js
'use strict';
const path = require('path');
const f = (x, n) => Number(x).toFixed(n);
function line(k, v) { console.log(k.padEnd(62) + ' ' + v); }
function wbytes(L, D, F, K, hd) { return L * (2 * D * (D + 2 * K * hd) + 2 * D * D + 6 * D * F) + 2 * 128256 * D * 2; }
const M = {
  '8b': { N: wbytes(32, 4096, 14336, 8, 128) / 2, L: 32, hkv: 8, d: 128, dm: 4096, tp: 1 },
  '70b': { N: wbytes(80, 8192, 28672, 8, 128) / 2, L: 80, hkv: 8, d: 128, dm: 8192, tp: 4 },
};
const PEAK = 989e12, MFU = 0.5, HBM = 3.35e12, PCIE = 50e9, CTX = 2048;
function cost(mk, n, h, batch) {
  const m = M[mk], B = 2 * m.L * m.hkv * m.d * 2 / m.tp;
  const swap = 2 * n * B / PCIE * 1e3;
  const redo = Math.round(n * (1 - h));
  const fl = 2 * m.N / m.tp * redo + 2 * m.L * m.dm / m.tp * (n * n - (n - redo) * (n - redo));
  const tMem = (2 * m.N / m.tp + batch * CTX * B) / HBM;
  const used = batch * (2 * m.N / m.tp + 4 * m.L * m.dm / m.tp * CTX);
  const free = tMem * PEAK * MFU - used;
  const steps = free > 0 ? Math.max(1, Math.ceil(fl / free)) : Infinity;
  return { B, swap, swapBatch: swap * batch / 1e3, redo, fl, stepMs: tMem * 1e3, used, free, steps, restore: steps * tMem * 1e3, alone: fl / (PEAK * MFU) * 1e3 };
}
console.log('§1 blocks for a 6,000-token prompt');
line('at block size 64 (v0.34.0 default) / 16 (2023-v0.32.0)', Math.ceil(6000 / 64) + ' / ' + Math.ceil(6000 / 16));
console.log('\n§3 naive cost model, Llama-3.1-8B on one H100, victim of 4,096 tokens, nothing cached');
let c = cost('8b', 4096, 0, 64);
line('params (from config shapes) B', f(M['8b'].N / 1e9, 2));
line('KV bytes per token', c.B);
line('victim cache MB', f(4096 * c.B / 1e6, 0));
line('swap out and back at 50 GB/s, ms', f(c.swap, 1));
line('recompute FLOPs (TFLOP)', f(c.fl / 1e12, 1));
line('recompute alone at 50% of 989 TFLOPS, ms', f(c.alone, 0));
line('ratio recompute/swap', f(c.alone / c.swap, 1));
console.log('\n§4b the decode step that absorbs recompute (64 requests at 2,048)');
line('decode step ms (memory-bound)', f(c.stepMs, 2));
line('compute used in it (TFLOP) and ms at 50%', f(c.used / 1e12, 2) + ', ' + f(c.used / (PEAK * MFU) * 1e3, 2));
line('idle share of compute', f(100 * c.free / (c.stepMs / 1e3 * PEAK * MFU), 0) + '%');
line('swap cost to a 64-request batch (request-seconds)', f(c.swapBatch, 2));
console.log('\n§5 the honest comparison: 4,096 tokens, 64-request batch, 60% of prefix blocks survive');
c = cost('8b', 4096, 0.6, 64);
line('cache moved by swap, out and back (GB)', f(2 * 4096 * c.B / 1e9, 2));
line('tokens to redo', c.redo);
line('recompute FLOPs (TFLOP)', f(c.fl / 1e12, 1));
line('steps of idle compute, victim waits ms', c.steps + ', ' + f(c.restore, 0));
line('swap stall to every other request ms; total request-seconds', f(c.swap, 1) + '; ' + f(c.swapBatch, 2));
c = cost('8b', 32768, 0, 64);
line('32k victim, nothing survives: recompute PFLOP', f(c.fl / 1e15, 2));
line('32k victim: steps, victim waits s; swap ms; batch req-s', c.steps + ', ' + f(c.restore / 1e3, 2) + '; ' + f(c.swap, 0) + '; ' + f(c.swapBatch, 2));
c = cost('8b', 32768, 0, 8);
line('32k, nothing survives, batch 8: victim waits s vs swap batch req-s', f(c.restore / 1e3, 2) + ' vs ' + f(c.swapBatch, 2));

// the same rebuild under a large budget: all 1,638 tokens in one mixed step (lesson 07's step model)
{
  const m = M['8b'], N = m.N, KVt = 2 * 32 * 8 * 128 * 2, ATT = 4 * 32 * 128 * 32;
  const st = (D, cx, q, p) => Math.max((D * (2 * N + ATT * (cx + 1)) + q * 2 * N + ATT * q * (p + (q + 1) / 2)) / (PEAK * MFU), (2 * N + D * KVt * (cx + 1) + KVt * (p + q)) / HBM) * 1e3;
  const one = st(64, CTX, 1638, 4096 - 1638), dec = st(64, CTX, 0, 0);
  line('budget 8,192: one rebuild step ms; added per neighbour ms; batch req-s', f(one, 1) + '; ' + f(one - dec, 1) + '; ' + f(64 * (one - dec) / 1e3, 2));
}
console.log('\nWidget readouts (dom_probe)');
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/llm_serving/08_preemption.html'));
const ids = ['w08-swap', 'w08-swapb', 'w08-tok', 'w08-rec', 'w08-alone', 'w08-v'];
function show(label) { console.log('  ' + label + ': ' + ids.map(id => id.slice(4) + '=' + page.text(id)).join(' | ')); }
show('default (4096, 60%, 64, 8b)');
page.set('w08-n', 32768); page.set('w08-h', 0); show('32768, 0%, 64');
page.set('w08-b', 8); show('32768, 0%, 8');
page.set('w08-b', 64); page.set('w08-n', 4096); page.set('w08-h', 60); page.set('w08-m', '70b'); show('70B TP4, 4096, 60%, 64');
