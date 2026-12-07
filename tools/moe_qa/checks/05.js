// checks/05.js — every number lesson 05 quotes. Run: node tools/moe_qa/checks/05.js
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const WORLD = { d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 };
const W = MOE.makeWorld(WORLD);
const EVAL = MOE.sample(W, MOE.rng(999), 2048);   // the same 2,048 tokens MOE.train scores on

// exact binomial coefficient with BigInt
function C(n, k) { let r = 1n; for (let i = 0n; i < BigInt(k); i++) r = r * (BigInt(n) - i) / (i + 1n); return r; }
function fmt(b) { return b.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
function sci(b) { return b < 1000000n ? fmt(b) : Number(b).toExponential(2).replace('e+', 'e'); }

// the widget's run: base (E0 experts of rank R0, top-1) split m ways -> E0*m experts of rank R0/m, top-m
function run(E0, R0, m, seed) {
  const E = E0 * m, rank = R0 / m, k = m;
  const t0 = process.hrtime.bigint();
  const M = MOE.makeModel({ d: 8, experts: E, k: k, rank: rank, seed: seed || 7 });
  const R = MOE.train(W, M, { lr: 0.01, balance: 'aux', alpha: 0.01 }, 800, 128, 11);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  // which expert sets do the eval tokens actually use?
  const st = MOE.step(M, EVAL, { lr: 0, balance: 'aux' }), seen = {};
  for (let t = 0; t < EVAL.T; t++) {
    const s = Array.from(st.sel.slice(t * k, t * k + k)).sort((a, b) => a - b).join(',');
    seen[s] = 1;
  }
  return { E, rank, k, loss: R.evalLoss, max: R.evalMax, dead: R.evalDead, used: Object.keys(seen).length, ms };
}

console.log('combinatorics (DeepSeekMoE example): C(16,2) =', fmt(C(16, 2)), ' C(64,8) =', fmt(C(64, 8)));

const LOSS = {};
for (const [E0, R0, ms] of [[8, 4, [1, 2, 4]], [4, 8, [1, 2, 4, 8]]]) {
  console.log(`\ntoy: base E${E0} rank ${R0} top-1, split m ways (aux 0.01, 800 steps x 128 tokens, model seed 7, train seed 11)`);
  for (const m of ms) {
    const r = run(E0, R0, m); LOSS[E0 + '_' + m] = r.loss;
    const expertW = 2 * 8 * r.rank * r.E, routerW = 8 * r.E, activeExpertW = 2 * 8 * r.rank * r.k;
    console.log(`  m=${m}: E${r.E} rank ${r.rank} k${r.k}  loss ${r.loss.toFixed(4)}  max load ${r.max.toFixed(2)}  dead ${r.dead}` +
      `  combos ${fmt(C(r.E, r.k))}  used on eval ${r.used}  expert weights ${expertW} (+router ${routerW})  active expert weights ${activeExpertW}  ${r.ms.toFixed(0)} ms`);
  }
  console.log(`  m=${R0 * 2}: rank ${R0 / (R0 * 2)} < 1 — not possible`);
}

console.log('\nseed spread for the E8 chain (model seeds 7, 8, 9, 10, 12):');
for (const m of [1, 2, 4]) {
  const ls = [7, 8, 9, 10, 12].map(s => run(8, 4, m, s).loss);
  console.log(`  m=${m}: ${ls.map(x => x.toFixed(4)).join(' ')}  mean ${(ls.reduce((a, b) => a + b) / ls.length).toFixed(4)}`);
}

console.log('\nseed spread for the E8 chain over training seeds (model seed 7; train seeds 11..15):');
for (const m of [1, 2, 4]) {
  const ls = [11, 12, 13, 14, 15].map(ts => {
    const M = MOE.makeModel({ d: 8, experts: 8 * m, k: m, rank: 4 / m, seed: 7 });
    return MOE.train(W, M, { lr: 0.01, balance: 'aux', alpha: 0.01 }, 800, 128, ts).evalLoss;
  });
  console.log(`  m=${m}: ${ls.map(x => x.toFixed(4)).join(' ')}  mean ${(ls.reduce((a, b) => a + b) / ls.length).toFixed(4)}`);
}
console.log('\nseed spread for the E4 chain (model seeds 7, 8, 9, 10, 12): rank-1 experts at top-8 vs rank-2 at top-4');
for (const m of [4, 8]) {
  const ls = [7, 8, 9, 10, 12].map(s => run(4, 8, m, s).loss);
  console.log(`  m=${m}: ${ls.map(x => x.toFixed(4)).join(' ')}  mean ${(ls.reduce((a, b) => a + b) / ls.length).toFixed(4)}`);
}

console.log('\nfrontier combinations C(E,k) (routed experts only):');
[['Mixtral 8x7B', 8, 2], ['DeepSeekMoE 16B', 64, 6], ['gpt-oss-120b', 128, 4], ['Qwen3-235B-A22B', 128, 8], ['GLM-4.5', 160, 8],
 ['DeepSeek-V3', 256, 8], ['Kimi K2', 384, 8], ['Qwen3-Next-80B-A3B', 512, 10]].forEach(([n, E, k]) =>
  console.log(`  ${n}: C(${E},${k}) = ${sci(C(E, k))}`));
console.log('  expert width / model width: Mixtral 14336/4096 =', (14336 / 4096).toFixed(2), ' DeepSeek-V3 & Kimi K2 2048/7168 =', (2048 / 7168).toFixed(3),
  ' GLM-4.5 1536/5120 =', (1536 / 5120).toFixed(2));

console.log('\ncost of granularity, d = 7168, routed expert params and active params held at DeepSeek-V3 values:');
console.log('  (m = 1: 32 experts of width 16384, top-1; m = 8 is DeepSeek-V3\'s 256 x 2048, top-8)');
const d = 7168;
for (const m of [1, 2, 4, 8, 16, 32]) {
  const E = 32 * m, k = m, w = 16384 / m;
  const expert = 3 * d * w, routedTotal = E * expert, active = k * expert, router = E * d;
  console.log(`  m=${m}: E ${E} width ${w} k ${k}  routed params ${(routedTotal / 1e9).toFixed(2)}B  active ${(active / 1e6).toFixed(1)}M` +
    `  router ${(router / 1e6).toFixed(3)}M = ${(100 * router / active).toFixed(2)}% of active expert FLOPs` +
    `  dispatch bytes/token FP8 ${fmt(BigInt(k * d))}  matmuls per layer ${E}  combos ${sci(C(E, k))}  tokens per expert = T*k/E = T/${E / k}`);
}
console.log('  DeepSeek-V3 router vs 9 active experts (8 routed + 1 shared):', (100 * 256 * d / (9 * 3 * d * 2048)).toFixed(2) + '%');
console.log('\ngranularity definitions differ (same model, two numbers):');
[['DeepSeek-V3 / Kimi K2', 7168, 2048], ['GLM-4.5', 5120, 1536]].forEach(([n, dm, de]) =>
  console.log(`  ${n}: Ling 2*d_model/d_expert = ${(2 * dm / de).toFixed(2)}   4*d_model/d_expert (Ling's reading of Krajewski) = ${(4 * dm / de).toFixed(2)}`));
console.log('toy relative drops: E8 m1->m2', (100 * (1 - LOSS['8_2'] / LOSS['8_1'])).toFixed(0) + '% lower', ' E4 m1->m8', (LOSS['4_1'] / LOSS['4_8']).toFixed(2) + 'x lower');
console.log('C(64,8)/C(16,2) =', (Number(C(64, 8)) / Number(C(16, 2)) / 1e6).toFixed(1), 'million');
