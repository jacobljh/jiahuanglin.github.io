// checks/07.js — every number lesson 07 quotes. Run: node tools/moe_qa/checks/07.js
// Widget settings: 16 experts of rank 2, k = 2, 800 steps x 128 tokens, lr 0.01, model seed 7, train seed 11.
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const BASE = { d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 };
const WORLDS = { even: Object.assign({}, BASE, { zipf: 0.6 }), skewed: Object.assign({}, BASE, { zipf: 1.2 }) };
const ALPHAS = [0.001, 0.01, 0.1, 1], GAMMAS = [0.0003, 0.001, 0.003, 0.01];

// a batch drawn from one topic only (what a single-domain sequence looks like to the router)
function sampleTopic(W, r, T, c) {
  const d = W.d, X = new Float64Array(T * d), Y = new Float64Array(T * d), cs = new Int32Array(T);
  for (let t = 0; t < T; t++) {
    cs[t] = c;
    for (let i = 0; i < d; i++) X[t * d + i] = W.mu[c][i] + W.spread * MOE.gauss(r);
    for (let i = 0; i < d; i++) { let s = 0; for (let j = 0; j < d; j++) s += W.A[c][i * d + j] * (X[t * d + j] - W.mu[c][j]); Y[t * d + i] = s + W.noise * MOE.gauss(r); }
  }
  return { X, Y, c: cs, T };
}
function run(world, gate, method, strength, k) {
  const W = MOE.makeWorld(WORLDS[world]);
  const M = MOE.makeModel({ d: 8, experts: 16, k: k || 2, rank: 2, gate, seed: 7 });
  const R0 = Float64Array.from(M.R);
  const opt = { lr: 0.01, balance: method, alpha: method === 'aux' ? strength : 0, gamma: method === 'bias' ? strength : 0 };
  const t0 = process.hrtime.bigint();
  const R = MOE.train(W, M, opt, 800, 128, 11);
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  let dR = 0; for (let i = 0; i < R0.length; i++) dR += (M.R[i] - R0[i]) ** 2;
  const one = MOE.step(M, sampleTopic(W, MOE.rng(5), 512, 0), { lr: 0, balance: method });
  // spread of the selection score across experts, per token (median over 512 eval tokens)
  const B = MOE.sample(W, MOE.rng(999), 512), gaps = [];
  for (let t = 0; t < 512; t++) {
    const z = [];
    for (let e = 0; e < 16; e++) { let s = 0; for (let j = 0; j < 8; j++) s += M.R[e * 8 + j] * B.X[t * 8 + j]; z.push(gate === 'softmax' ? s : 1 / (1 + Math.exp(-s))); }
    gaps.push(Math.max(...z) - Math.min(...z));
  }
  gaps.sort((a, b) => a - b);
  const bias = Array.from(M.b);
  return { loss: R.evalLoss, max: R.evalMax, dead: R.evalDead, oneTopicMax: one.maxLoad, dR: Math.sqrt(dR), ms,
           scoreRange: gaps[256], biasRange: Math.max(...bias) - Math.min(...bias),
           trainMaxLast200: R.hist.slice(-200).reduce((s, h) => s + h.maxLoad, 0) / 200 };
}
function line(tag, r) {
  return `${tag.padEnd(16)} loss ${r.loss.toFixed(4)}  max load ${r.max.toFixed(2)}  dead ${r.dead}  one-topic max ${r.oneTopicMax.toFixed(2)}` +
    `  train max (last 200) ${r.trainMaxLast200.toFixed(2)}  score range ${r.scoreRange.toFixed(2)}  bias range ${r.biasRange.toFixed(2)}  ${r.ms.toFixed(0)} ms`;
}
let slowest = 0;
for (const world of ['even', 'skewed']) for (const gate of ['sigmoid', 'softmax']) {
  console.log(`\nworld ${world} (zipf ${WORLDS[world].zipf}), ${gate} selection, k = 2:`);
  const all = [['none', 'none', 0]].concat(ALPHAS.map(a => ['aux α=' + a, 'aux', a]), GAMMAS.map(g => ['bias γ=' + g, 'bias', g]));
  for (const [tag, m, s] of all) { const r = run(world, gate, m, s); slowest = Math.max(slowest, r.ms); console.log('  ' + line(tag, r)); }
}
console.log('\nslowest single training:', slowest.toFixed(0), 'ms');

console.log('\nk = 1 with sigmoid gates (even world): router movement |ΔR|');
for (const [tag, m, s] of [['bias γ=0.001', 'bias', 0.001], ['aux α=0.01', 'aux', 0.01]]) {
  const r = run('even', 'sigmoid', m, s, 1);
  console.log(`  ${tag}: |ΔR| ${r.dR.toFixed(4)}  loss ${r.loss.toFixed(4)}  max load ${r.max.toFixed(2)}`);
}
const r2 = run('even', 'sigmoid', 'bias', 0.001, 2);
console.log(`  k = 2, bias γ=0.001: |ΔR| ${r2.dR.toFixed(4)}`);

console.log('\nbias budget: at γ the bias can move at most γ x 800 steps:', GAMMAS.map(g => `γ=${g} -> ${(g * 800).toFixed(2)}`).join(', '));
console.log('MaxVio = max load − 1 (max load is relative to the mean)');
console.log('\npublished (DeepSeek-V3 ablation, validation loss): 1B seq-wise 2.258 / aux-free 2.253 / batch-wise 2.253 -> gap',
  (2.258 - 2.253).toFixed(3), '; 3B 2.085 / 2.080 / 2.080 -> gap', (2.085 - 2.080).toFixed(3));
console.log('loss-free paper perplexity: 1B 9.56 -> 9.50 (', (100 * (9.56 - 9.50) / 9.56).toFixed(1), '% lower), 3B 7.97 -> 7.92 (', (100 * (7.97 - 7.92) / 7.97).toFixed(1), '% lower)');
console.log('DeepSeek-V3 bias schedule: 14.3T tokens at γ=0.001 then 500B at 0 =', (14.3 + 0.5).toFixed(1) + 'T total');
for (const w of ['even', 'skewed']) { const W = MOE.makeWorld(WORLDS[w]); console.log(`topic frequencies, ${w} world: commonest ${(100 * W.freq[0]).toFixed(1)}%, rarest ${(100 * W.freq[15]).toFixed(1)}%`); }
{ // milder world: bias on softmax logits vs sigmoid scores (the "weak on logits" result is skewed-world only)
  const ls3 = run('even', 'softmax', 'bias', 0.003), ls10 = run('even', 'softmax', 'bias', 0.01), ss3 = run('even', 'sigmoid', 'bias', 0.003);
  const ln = run('even', 'softmax', 'none', 0);
  console.log(`milder world, bias: logits γ=0.003 max load ${ls3.max.toFixed(2)} (sigmoid γ=0.003 ${ss3.max.toFixed(2)}), logits γ=0.01 ${ls10.max.toFixed(2)}; logits no balancing ${ln.max.toFixed(2)}`);
}
{ // ratios quoted in the prose (skewed world, sigmoid)
  const a1 = run('skewed', 'sigmoid', 'aux', 0.001), a01 = run('skewed', 'sigmoid', 'aux', 0.1), b = run('skewed', 'sigmoid', 'bias', 0.003);
  console.log('skewed sigmoid: aux α=0.1 loss vs α=0.001:', (100 * (a01.loss / a1.loss - 1)).toFixed(0) + '% worse;',
    ' bias γ=0.003 vs aux α=0.1:', (100 * (1 - b.loss / a01.loss)).toFixed(0) + '% lower;',
    ' bias travel 2.4 / logit spread (softmax, γ=0.003)', (2.4 / run('skewed', 'softmax', 'bias', 0.003).scoreRange).toFixed(2));
}
