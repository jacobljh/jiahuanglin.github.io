// checks/03.js — every number lesson 03 quotes. Run: node tools/moe_qa/checks/03.js
// Widget settings: E 16, k 1, rank 4, softmax gate, 800 steps x 128 tokens, lr 0.01, model seed 7, data seed 11.
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const ALPHAS = [0, 1e-4, 1e-3, 1e-2, 1e-1, 1, 10];           // slider positions 0..6 (0 = no balancing)
function world(topics) { return MOE.makeWorld({ d: 8, topics, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 }); }
// mean top-1 gate (softmax probability of the chosen expert) on the eval tokens, as the widget computes it
function top1(M, W) {
  const B = MOE.sample(W, MOE.rng(999), 2048); let s = 0;
  for (let t = 0; t < 2048; t++) {
    let m = -1e300; const z = [];
    for (let e = 0; e < 16; e++) { let v = 0; for (let j = 0; j < 8; j++) v += M.R[e * 8 + j] * B.X[t * 8 + j]; z.push(v); if (v > m) m = v; }
    let den = 0; z.forEach(v => { den += Math.exp(v - m); }); s += 1 / den;
  }
  return s / 2048;
}
function run(topics, alpha, extra, mseed, dseed) {
  const W = world(topics);
  const M = MOE.makeModel({ d: 8, experts: 16, k: 1, rank: 4, seed: mseed || 7 });
  const opt = Object.assign({ lr: 0.01, balance: alpha > 0 ? 'aux' : 'none', alpha }, extra || {});
  const R = MOE.train(W, M, opt, 800, 128, dseed || 11);
  const ev = MOE.step(M, MOE.sample(W, MOE.rng(999), 2048), { lr: 0 });   // same batch MOE.train evaluates on
  const batchMax = R.hist.slice(-200).reduce((a, h) => a + h.maxLoad, 0) / 200;
  return { R, M, W, ev, batchMax, top1: top1(M, W) };
}

console.log('topic frequencies (Zipf 0.6), commonest topic share:');
[4, 8, 16].forEach(c => console.log(`  ${c} topics: ${(100 * world(c).freq[0]).toFixed(1)}%  -> load if it had one expert to itself: ${(16 * world(c).freq[0]).toFixed(2)}`));

console.log('\nalpha sweep (eval on 2,048 tokens): loss / max load / dead / utilisation 1/max / N.sum f.P / mean per-batch max (last 200 steps)');
const T0 = process.hrtime.bigint();
let slowest = 0;
[4, 8, 16].forEach(topics => {
  ALPHAS.forEach(a => {
    const t0 = process.hrtime.bigint();
    const x = run(topics, a);
    slowest = Math.max(slowest, Number(process.hrtime.bigint() - t0) / 1e6);
    if (Math.abs(x.ev.loss - x.R.evalLoss) > 1e-12) throw new Error('eval mismatch');
    console.log(`  topics ${String(topics).padStart(2)}  alpha ${String(a).padEnd(6)}: loss ${x.ev.loss.toFixed(4)}  max ${x.ev.maxLoad.toFixed(2)}  dead ${String(x.ev.dead).padStart(2)}  util ${(100 / x.ev.maxLoad).toFixed(0)}%  NfP ${x.ev.aux.toFixed(2)}  top-1 gate ${x.top1.toFixed(3)}  batch max ${x.batchMax.toFixed(2)}`);
  });
});
console.log('slowest single widget training (ms):', slowest.toFixed(0), ' whole sweep (s):', (Number(process.hrtime.bigint() - T0) / 1e9).toFixed(1));

console.log('\nseed spread (model seeds 7,8,9 x data seeds 11,12), alpha 0 vs 0.01: loss range, max-load range, dead range');
[4, 8, 16].forEach(topics => [0, 0.01].forEach(a => {
  const L = [], X = [], D = [];
  [7, 8, 9].forEach(ms => [11, 12].forEach(ds => { const x = run(topics, a, null, ms, ds); L.push(x.ev.loss); X.push(x.ev.maxLoad); D.push(x.ev.dead); }));
  const f = (v, n) => Math.min(...v).toFixed(n) + '–' + Math.max(...v).toFixed(n);
  console.log(`  topics ${String(topics).padStart(2)} alpha ${String(a).padEnd(4)}: loss ${f(L, 4)}  max ${f(X, 1)}  dead ${Math.min(...D)}–${Math.max(...D)}`);
}));

console.log('\nz-loss (topics 16, alpha 0.01): mean (log sum exp z)^2 on eval tokens, eval loss');
[0, 1e-3].forEach(zl => {
  const x = run(16, 0.01, { zloss: zl });
  const B = MOE.sample(x.W, MOE.rng(999), 2048);
  let s = 0, top = 0;
  for (let t = 0; t < 2048; t++) {
    let m = -1e300; const z = [];
    for (let e = 0; e < 16; e++) { let v = 0; for (let j = 0; j < 8; j++) v += x.M.R[e * 8 + j] * B.X[t * 8 + j]; z.push(v); if (v > m) m = v; }
    let l = 0; z.forEach(v => { l += Math.exp(v - m); }); l = m + Math.log(l); s += l * l; top += m;
  }
  console.log(`  c_z ${zl}: mean lse^2 ${(s / 2048).toFixed(2)}  mean top logit ${(top / 2048).toFixed(2)}  loss ${x.ev.loss.toFixed(4)}  max load ${x.ev.maxLoad.toFixed(2)}`);
});

// analytic: sum f_i P_i under uniform routing, and Cauchy-Schwarz bound with f = P
[16, 64, 256].forEach(N => console.log(`uniform routing N ${N}: sum f.P = ${(N * (1 / N) * (1 / N)).toFixed(4)} = 1/N; times N = 1`));
const fP = [0.5, 0.3, 0.1, 0.1];   // a 4-expert example used in section 2
console.log('example f = P = [0.5,0.3,0.1,0.1]: N.sum f.P =', (4 * fP.reduce((a, v) => a + v * v, 0)).toFixed(2));
// ST-MoE stability table (quoted): z-loss vs baseline quality gap
console.log('ST-MoE quality: z-loss -1.741 vs baseline -1.755 -> diff', (-1.741 + 1.755).toFixed(3), '; update clipping -4.206');

// ratios quoted in sections 3 and 5 (topics 16)
{ const a = run(16, 0.1), n = run(16, 0), b = run(16, 0.01);
  console.log('  loss(0.1)/loss(0) =', (a.ev.loss / n.ev.loss).toFixed(3), ' idle share at alpha 0.01 = 1 - 1/max =', (1 - 1 / b.ev.maxLoad).toFixed(3)); }

// section 3, large alpha: why the router flattens. Per-batch N.sum f.P (what the loss sees) for a confident router vs flat,
// and how much the eval-set busiest load moves between checkpoints at a fixed alpha (topics 16, same loop as MOE.train).
{
  const N = 16, Tb = 128;
  console.log(`\nconfident router, counts multinomial over ${Tb} tokens: E[N.sum f^2] = 1 + (N-1)/T = ${(1 + (N - 1) / Tb).toFixed(3)}; flat probabilities give exactly 1`);
  const rs = MOE.rng(5); let acc = 0;
  for (let i = 0; i < 4000; i++) { const c = new Array(N).fill(0); for (let t = 0; t < Tb; t++) c[Math.floor(rs() * N)]++; acc += N * c.reduce((a, x) => a + (x / Tb) ** 2, 0); }
  console.log(`  simulated (uniform router, 4000 batches): ${(acc / 4000).toFixed(3)};  alpha 10 x gap = ${(10 * (N - 1) / Tb).toFixed(2)}`);
  const W = world(16), EV = MOE.sample(W, MOE.rng(999), 2048);
  [0.01, 0.1, 1, 10].forEach(a => {
    const M = MOE.makeModel({ d: 8, experts: 16, k: 1, rank: 4, seed: 7 }), r = MOE.rng(11), snaps = [];
    let baux = 0, bmax = 0;
    for (let s = 0; s < 800; s++) {
      const st = MOE.step(M, MOE.sample(W, r, 128), { lr: 0.01, balance: 'aux', alpha: a });
      if (s >= 600) { baux += st.aux / 200; bmax += st.maxLoad / 200; }
      if ((s + 1) % 50 === 0 && s >= 500) snaps.push(MOE.step(M, EV, { lr: 0 }).maxLoad.toFixed(2));
    }
    console.log(`  alpha ${String(a).padEnd(4)}: mean per-batch N.sum f.P (last 200) ${baux.toFixed(3)}  mean per-batch max ${bmax.toFixed(2)}  eval max at steps 550..800 ${snaps.join(' ')}`);
  });
}

// Steadier load numbers the prose quotes instead of single checkpoints. For each setting: the busiest load averaged over the
// last 200 training batches (what sets step time; the widget's "busiest per batch" readout), and the range of the eval-set
// busiest load over the last six checkpoints (steps 550, 600, ..., 800; step 800 is the widget's histogram).
function steady(topics, a, extra) {
  const W = world(topics), EV = MOE.sample(W, MOE.rng(999), 2048), r = MOE.rng(11);
  const M = MOE.makeModel({ d: 8, experts: 16, k: 1, rank: 4, seed: 7 });
  const opt = Object.assign({ lr: 0.01, balance: a > 0 ? 'aux' : 'none', alpha: a }, extra || {});
  let bmax = 0; const snaps = [];
  for (let s = 0; s < 800; s++) {
    const st = MOE.step(M, MOE.sample(W, r, 128), opt);
    if (s >= 600) bmax += st.maxLoad / 200;
    if ((s + 1) % 50 === 0 && s >= 500) snaps.push(MOE.step(M, EV, { lr: 0 }).maxLoad);
  }
  return { M, W, bmax, lo: Math.min(...snaps), hi: Math.max(...snaps), last: snaps[snaps.length - 1] };
}
console.log('\nsteady load numbers: per-batch busiest (mean, last 200 batches) | eval busiest over last 6 checkpoints');
[[4, [0]], [8, [0, 0.01, 0.1]], [16, ALPHAS]].forEach(([topics, as]) => as.forEach(a => {
  const x = steady(topics, a);
  console.log(`  topics ${String(topics).padStart(2)} alpha ${String(a).padEnd(6)}: per-batch ${x.bmax.toFixed(2)} (util ${(100 / x.bmax).toFixed(0)}%)  checkpoints ${x.lo.toFixed(2)}–${x.hi.toFixed(2)} (final ${x.last.toFixed(2)})`);
}));
{ const x = steady(16, 0.01, { zloss: 1e-3 }); console.log(`  topics 16 alpha 0.01 + z-loss 0.001: per-batch ${x.bmax.toFixed(2)}  checkpoints ${x.lo.toFixed(2)}–${x.hi.toFixed(2)} (final ${x.last.toFixed(2)})`); }
// same weights, two batch sizes: the final alpha 0.01 model on 300 fresh 128-token batches vs on the 2,048 evaluation tokens
{ const x = steady(16, 0.01), r = MOE.rng(4242); let m = 0;
  for (let i = 0; i < 300; i++) m += MOE.step(x.M, MOE.sample(x.W, r, 128), { lr: 0 }).maxLoad / 300;
  console.log(`  final alpha 0.01 model: busiest on 2,048 eval tokens ${x.last.toFixed(2)}; mean busiest over 300 batches of 128 ${m.toFixed(2)}`); }
