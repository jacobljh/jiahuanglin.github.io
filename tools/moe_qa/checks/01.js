// checks/01.js — every number lesson 01 quotes. Run: node tools/moe_qa/checks/01.js
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const WORLD = { d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 };
const W = MOE.makeWorld(WORLD);
function run(E, rank) {
  const M = MOE.makeModel({ d: 8, experts: E, k: 1, rank: rank || 4, seed: 7 });
  return MOE.train(W, M, { lr: 0.01, balance: E > 1 ? 'aux' : 'none', alpha: 0.01 }, 800, 128, 11);
}
console.log('toy sweep (rank 4, k 1, aux 0.01, 800 x 128):');
const L = {};
[1, 2, 4, 8, 16, 32].forEach(E => {
  const R = run(E); L[E] = R.evalLoss;
  const P = 64 * E + 8 * E, A = 64 + 8 * E, F = 2 * 64 + 2 * 8 * E;
  console.log(`  E=${E}: loss ${R.evalLoss.toFixed(4)}  max load ${R.evalMax.toFixed(2)}  dead ${R.evalDead}  params ${P}  active ${A}  flops/token ${F}`);
});
console.log('  dense/E16 ratio', (L[1] / L[16]).toFixed(2), ' dense/E32', (L[1] / L[32]).toFixed(2));
const R8 = run(1, 8);
console.log('dense rank 8 (2x FLOPs):', R8.evalLoss.toFixed(4));
console.log('topic frequencies (Zipf 0.6): most', (W.freq[0] * 100).toFixed(1) + '%', 'least', (W.freq[15] * 100).toFixed(1) + '%');
// analytic: dense block shares (d_ff = 8/3 d SwiGLU)
const d = 4096, att = 4 * d * d, ffn = 3 * d * (8 / 3 * d);
console.log('block: attention', (att / 1e6).toFixed(1) + 'M', 'ffn', (ffn / 1e6).toFixed(1) + 'M', 'ffn share', (ffn / (att + ffn)).toFixed(3));
// frontier ratios (FACTS C15, B11, C17, C19)
[['Mixtral 8x7B', 46.7, 12.9], ['DeepSeek-V3', 671, 37], ['Kimi K2', 1040, 32.6], ['gpt-oss-120b', 116.8, 5.13]].forEach(m =>
  console.log(`${m[0]}: total/active ${(m[1] / m[2]).toFixed(1)}x  active share ${(100 * m[2] / m[1]).toFixed(1)}%  fwd GFLOPs/token ${(2 * m[2]).toFixed(1)} vs dense-same-size ${(2 * m[1]).toFixed(0)}`));
// DeepSeek-V3 expert weights at FP8 vs one 8 x 80 GB node
console.log('DeepSeek-V3 weights FP8 ~', 671, 'GB vs node', 8 * 80, 'GB');
