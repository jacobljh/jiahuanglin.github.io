// checks/08.js — every number lesson 08 quotes. Run: node tools/moe_qa/checks/08.js
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const f1 = (x) => x.toFixed(1), f2 = (x) => x.toFixed(2);

// ---- 1. the frontier table (total, active in billions; routed experts E, routed top-k) — same list as the widget
const MODELS = [
  ['Mixtral 8x7B', 46.7, 12.9, 8, 2],
  ['DeepSeek-V2', 236, 21, 160, 6],
  ['DeepSeek-V3', 671, 37, 256, 8],
  ['Qwen3-235B-A22B', 235, 22, 128, 8],
  ['Llama 4 Maverick', 400, 17, 128, 1],
  ['Kimi K2', 1040, 32.6, 384, 8],
  ['gpt-oss-120b', 116.8, 5.13, 128, 4],
  ['GLM-4.5', 355, 32, 160, 8],
  ['GLM-4.5-Air', 106, 12, 128, 8],
  ['Qwen3-Next-80B-A3B', 80, 3, 512, 10],
  ['MiniMax-M2', 230, 10, 256, 8],
  ['OLMoE-1B-7B', 6.9, 1.3, 64, 8],
];
console.log('frontier table: total/active, activation ratio %, routed sparsity E/k, k/E %, fwd GFLOPs/token, FP8 GB, BF16 GB');
MODELS.forEach(([n, N, Na, E, k]) => console.log(`  ${n}: ratio ${f2(100 * Na / N)}%  total/active ${f1(N / Na)}x  E/k ${f1(E / k)}  k/E ${f2(100 * k / E)}%  fwdGF ${f1(2 * Na)}  FP8 ${Math.round(N)} GB  BF16 ${Math.round(2 * N)} GB  80GB-GPUs FP8 ${Math.ceil(N / 80)} BF16 ${Math.ceil(2 * N / 80)}`));

// ---- 2. the toy (lesson 01's sweep, same settings): stored/used ratio vs loss, gain per doubling
const W = MOE.makeWorld({ d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 });
let prev = null;
console.log('toy (rank 4, k 1, aux 0.01, 800 x 128, model seed 7, train seed 11):');
[1, 2, 4, 8, 16, 32].forEach(E => {
  const M = MOE.makeModel({ d: 8, experts: E, k: 1, rank: 4, seed: 7 });
  const R = MOE.train(W, M, { lr: 0.01, balance: E > 1 ? 'aux' : 'none', alpha: 0.01 }, 800, 128, 11);
  const stored = 72 * E, used = 64 + 8 * E;
  console.log(`  E=${E}: stored ${stored} active ${used}  loss ${R.evalLoss.toFixed(4)}  active share ${f1(100 * used / stored)}%  ${prev ? 'drop vs previous ' + f1(100 * (1 - R.evalLoss / prev)) + '%' : ''}`);
  prev = R.evalLoss;
});

// ---- 3. quoted ratios from the papers, recomputed
console.log('Kimi K2 sparsity law: sparsity 48 = 384/8 =', 384 / 8, '; FLOPs saved vs 8/16/32: 1.69x 1.39x 1.15x (quoted)');
console.log('Ling-mini-beta: active share', f2(100 * 0.85 / 17.5) + '%', '; matched dense 6.1B = ', f1(6.1 / 0.85) + 'x its active params');
console.log('Clark cutoffs (quoted): S-BASE 937B, RL-R 85B, HASH 83B');

// ---- 4. the widget's default hypothetical model and the memory arithmetic
function bill(N, Na) {
  return { ratio: 100 * Na / N, bf16: 2 * N, fp8: N, mxfp4: N * 4.25 / 8, gpusBf16: Math.ceil(2 * N / 80), gpusFp8: Math.ceil(N / 80),
    fwd: 2 * Na, train: 6 * Na, adam: 16 * N, gpusAdam: Math.ceil(16 * N / 80) };
}
[[1000, 32], [2000, 40], [671, 37], [116.8, 5.13]].forEach(([N, Na]) => {
  const b = bill(N, Na);
  console.log(`hypothetical ${N}B/${Na}B: ratio ${f2(b.ratio)}%  BF16 ${Math.round(b.bf16)} GB (${b.gpusBf16} GPUs)  FP8 ${Math.round(b.fp8)} GB (${b.gpusFp8} GPUs)  MXFP4 ${f1(b.mxfp4)} GB  fwd ${f1(b.fwd)} GFLOPs  train ${f1(b.train)} GFLOPs  16 B/param ${Math.round(b.adam)} GB (${b.gpusAdam} GPUs)`);
});
// dense model with the same FLOPs as DeepSeek-V3 vs dense model with the same memory
console.log('V3: dense of equal FLOPs = 37B (74 GB BF16); dense of equal memory = 671B at', 2 * 671, 'fwd GFLOPs');
// memory per node
console.log('one node 8 x 80 GB =', 8 * 80, 'GB');
// Llama 4 Maverick: routed sparsity vs activation ratio
console.log('Maverick: k/E', f2(100 / 128) + '%', 'vs activation ratio', f2(100 * 17 / 400) + '%');
// trend
console.log('Mixtral ratio', f1(100 * 12.9 / 46.7) + '%', '-> Kimi K2', f1(100 * 32.6 / 1040) + '%');
// the widget's default setting (slider values from the 1-1.5-2-3-5-7 grid): 1000B total, 30B active
(function () { const b = bill(1000, 30);
  console.log(`widget default 1000B/30B: ratio ${f2(b.ratio)}%  total/active ${f1(1000 / 30)}x  BF16 ${b.bf16} GB (${b.gpusBf16} GPUs)  FP8 ${b.fp8} GB (${b.gpusFp8} GPUs)  fwd ${b.fwd} GFLOPs  16 B/param ${b.adam} GB (${b.gpusAdam} GPUs)`); })();
// DeepSeek-V3 routed expert parameters (58 MoE layers x 256 x SwiGLU 3*d*de)
console.log('V3 routed expert params', (58 * 256 * 3 * 7168 * 2048 / 1e9).toFixed(1) + 'B', ' shared', (58 * 3 * 7168 * 2048 / 1e9).toFixed(2) + 'B');
console.log('gpt-oss-120b at 4.25 bits if every weight were MXFP4:', (116.8 * 4.25 / 8).toFixed(1), 'GB');
