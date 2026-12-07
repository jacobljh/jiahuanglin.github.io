// checks/06.js — every number lesson 06 quotes. Run: node tools/moe_qa/checks/06.js
const MOE = require('../../../all_lessons/moe/moe_lab.js');

// ---------- the accountant (the widget's formulas) ----------
// Each routed expert (SwiGLU, P = 3·d·w weights) spends a fraction c of itself on a common component.
// "no shared": E routed experts of width w, top-k. Every expert carries its own copy of the common part.
// "shared":    the common part moves into S always-on shared experts of width w; routed experts shrink to (1-c)·w.
// Assumption: shared experts come in whole routed-expert widths (as in DeepSeek-V3), so the shared layout holds
// E·(1-c)·P specialised + one common part (c·P) + (S - c)·P of extra shared capacity, and the accounting charges it all.
function account(o) {
  const P = 3 * o.d * o.w, E = o.E, k = o.k, S = o.S, c = o.c;
  const noShared = { params: E * P, spec: E * (1 - c) * P, common: c * P, dup: (E - 1) * c * P,
                     flops: 2 * k * P, fSpec: 2 * k * (1 - c) * P, fCommon: 2 * c * P, fDup: 2 * (k - 1) * c * P };
  const shared = { params: E * (1 - c) * P + S * P, spec: E * (1 - c) * P, shared: S * P,
                   flops: 2 * k * (1 - c) * P + 2 * S * P, fSpec: 2 * k * (1 - c) * P, fShared: 2 * S * P };
  return { P, noShared, shared, saved: noShared.params - shared.params, added: shared.flops - noShared.flops,
           beParams: S / E, beFlops: S / k };
}
const pct = (a, b) => (100 * a / b).toFixed(1) + '%';
const A = account({ d: 7168, w: 2048, E: 256, k: 8, S: 1, c: 0.10 });
console.log('accountant at defaults (d 7168, w 2048, E 256, k 8, S 1, c 0.10):');
console.log('  P per expert', (A.P / 1e6).toFixed(2) + 'M');
console.log('  no shared: params', (A.noShared.params / 1e9).toFixed(2) + 'B', 'of which duplicate copies', (A.noShared.dup / 1e9).toFixed(2) + 'B', pct(A.noShared.dup, A.noShared.params));
console.log('  shared:    params', (A.shared.params / 1e9).toFixed(2) + 'B');
console.log('  params saved per layer', (A.saved / 1e6).toFixed(0) + 'M', pct(A.saved, A.noShared.params), ' = (E·c − S)·P =', (256 * 0.1 - 1).toFixed(1), 'experts');
console.log('  FLOPs/token: no shared', (A.noShared.flops / 1e6).toFixed(0) + 'M', 'shared', (A.shared.flops / 1e6).toFixed(0) + 'M', 'added', pct(A.added, A.noShared.flops), ' = 2(S − k·c)·P');
console.log('  duplicate compute per token without shared: (k−1)·c =', (7 * 0.1).toFixed(1), 'experts\' worth =', pct(A.noShared.fDup, A.noShared.flops));
console.log('  break-even c: params S/E =', pct(1, 256), ' FLOPs S/k =', pct(1, 8));
for (const c of [0.05, 0.125, 0.2, 0.3]) { const a = account({ d: 7168, w: 2048, E: 256, k: 8, S: 1, c }); console.log(`  c=${c}: params saved ${pct(a.saved, a.noShared.params)}  FLOPs added ${pct(a.added, a.noShared.flops)}`); }

console.log('\nbreak-even c = S/k for published layouts:');
[['DeepSeekMoE 16B', 2, 6], ['DeepSeek-V2', 2, 6], ['DeepSeek-V3', 1, 8], ['Kimi K2', 1, 8], ['GLM-4.5', 1, 8], ['Qwen3-Next-80B-A3B', 1, 10], ['Llama 4 Maverick', 1, 1]]
  .forEach(([n, S, k]) => console.log(`  ${n}: ${S} shared, top-${k} routed -> S/k = ${pct(S, k)}`));
console.log('  OLMoE ablation (1 shared + 3 routed of 31): S/k = 1/3 =', pct(1, 3));
{ // a shared expert sized to exactly the common part (width c·w) would win on both lines at any c > 0, k >= 2
  const P = 3 * 7168 * 2048, E = 256, k = 8, c = 0.1;
  console.log('  shared expert of width c·w (c = 0.1): saved', ((E * P - (E * (1 - c) * P + c * P)) / 1e9).toFixed(2) + 'B = (E−1)·c·P,',
    'FLOPs added', pct(2 * k * (1 - c) * P + 2 * c * P - 2 * k * P, 2 * k * P), '= −(k−1)·c/k');
}

console.log('\nwhat the shared expert costs in real models (one shared expert per MoE layer, SwiGLU 3·d·w):');
[['DeepSeek-V3', 58, 7168, 2048, 671e9, 37e9], ['Kimi K2', 60, 7168, 2048, 1040e9, 32.6e9], ['GLM-4.5', 89, 5120, 1536, 355e9, 32e9]].forEach(([n, L, d, w, tot, act]) => {
  const p = L * 3 * d * w;
  console.log(`  ${n}: ${L} layers x ${(3 * d * w / 1e6).toFixed(2)}M = ${(p / 1e9).toFixed(2)}B = ${pct(p, tot)} of total, ${pct(p, act)} of active`);
});
console.log('  DeepSeek-V3 shared share of a token\'s expert compute: 1 of 9 =', pct(1, 9));
console.log('  DeepSeek decode: 144 GPUs x 2 routed =', 144 * 2, '= 256 +', 144 * 2 - 256, 'redundant');

// ---------- the toy ----------
const WS = { d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3, shared: 0.5 };
const W = MOE.makeWorld(WS);
const COMMON = W.common.map(v => v * WS.shared * WS.atomsPerTopic);   // the common part every topic map contains
const nrm = a => Math.sqrt(a.reduce((s, v) => s + v * v, 0));
const cos = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * b[i]; return s / (nrm(a) * nrm(b)); };
console.log('\ntoy world with a common component (shared 0.5), 800 steps x 128, aux 0.01, train seed 11:');
const cfgs = [
  ['16 routed, rank 2, top-2 (no shared)', { experts: 16, k: 2, rank: 2, shared: 0 }],
  ['1 shared + 15 routed, top-1 (same params and FLOPs)', { experts: 15, k: 1, rank: 2, shared: 1 }],
  ['1 shared + 16 routed, top-2 (shared added on top)', { experts: 16, k: 2, rank: 2, shared: 1 }],
  ['16 routed, top-3 (same added FLOPs, routed)', { experts: 16, k: 3, rank: 2, shared: 0 }],
];
const means = {};
for (const [name, cfg] of cfgs) {
  const ls = [];
  for (const seed of [7, 8, 9]) {
    const M = MOE.makeModel(Object.assign({ d: 8, seed }, cfg));
    const R = MOE.train(W, M, { lr: 0.01, balance: 'aux', alpha: 0.01 }, 800, 128, 11);
    let extra = '';
    if (cfg.shared) { const Sm = MOE.lowrank(M.sU[0], M.sV[0], 8, cfg.rank); extra = `  shared map: cos with common ${cos(Sm, COMMON).toFixed(2)}, norm ratio ${(nrm(Sm) / nrm(COMMON)).toFixed(2)}`; }
    ls.push(R.evalLoss);
    console.log(`  ${name} seed ${seed}: ${R.evalLoss.toFixed(4)}${extra}`);
  }
  means[name] = ls.reduce((a, b) => a + b) / ls.length;
  console.log(`    mean ${means[name].toFixed(4)}`);
}
// why: the common map acts on x − μ_c; applied to the raw token it also maps the topic centre
let centreErr = 0;
for (let c = 0; c < W.C; c++) { let s = 0; for (let i = 0; i < 8; i++) { let t = 0; for (let j = 0; j < 8; j++) t += COMMON[i * 8 + j] * W.mu[c][j]; s += t * t; } centreErr += W.freq[c] * 0.5 * s; }
const signal = 0.5 * W.spread * W.spread * COMMON.reduce((s, v) => s + v * v, 0);
console.log('  loss the common part is worth (0.5·spread²·|C|²):', signal.toFixed(3));
console.log('  extra loss if a shared expert applied C to the raw token (0.5·E|C·μ_c|²):', centreErr.toFixed(2), ' ratio', (centreErr / signal).toFixed(1) + 'x');
// rank of the 16 topic centres
const rows = W.mu.map(m => Array.from(m)); let rank = 0; const basis = [];
for (const r of rows) { const v = r.slice(); for (const b of basis) { const p = v.reduce((s, x, i) => s + x * b[i], 0); for (let i = 0; i < 8; i++) v[i] -= p * b[i]; } const n = nrm(v); if (n > 1e-6) { basis.push(v.map(x => x / n)); rank++; } }
console.log('  rank of the 16 topic centres in d = 8:', rank);
