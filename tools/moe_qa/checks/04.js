// checks/04.js — every number lesson 04 quotes. Run: node tools/moe_qa/checks/04.js
// Widget settings: 16 topics, E 16, k 1, rank 4, softmax gate, 800 steps x 128, lr 0.01, model seed 7, data seed 11,
// balance aux alpha 0.01 ('on') or none ('off'); capacity factor CF from the slider (0 = dropless), used in training and eval.
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const W = MOE.makeWorld({ d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 });
const CFS = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 0];   // slider positions; 0 = dropless
const T = 2048, E = 16, k = 1;
function hist(counts, C) {                         // drops and padding from a load histogram and a capacity C
  let D = 0, P = 0;
  counts.forEach(c => { D += Math.max(0, c - C); P += Math.max(0, C - c); });
  return { D, P, drop: D / counts.reduce((a, c) => a + c, 0), pad: P / (counts.length * C) };
}
function run(cf, bal, mseed, dseed) {
  const M = MOE.makeModel({ d: 8, experts: E, k, rank: 4, seed: mseed || 7 });
  const R = MOE.train(W, M, { lr: 0.01, balance: bal ? 'aux' : 'none', alpha: 0.01, capacity: cf }, 800, 128, dseed || 11);
  const counts = Array.from(R.evalLoad).map(f => Math.round(f * k * T / E));
  const C = cf > 0 ? Math.max(1, Math.ceil(cf * T * k / E)) : Math.max(...counts);
  const h = hist(counts, C);
  if (cf > 0 && Math.abs(h.drop - R.evalDrop) > 1e-12) throw new Error('histogram drop != moe_lab evalDrop');
  const trainDrop = R.hist.slice(-200).reduce((a, s) => a + s.drop, 0) / 200;
  return { R, counts, C, h, trainDrop };
}

console.log('capacity sweep (eval on 2,048 tokens; C = ceil(CF * T * k / E)):');
let slowest = 0;
const base = {};
[true, false].forEach(bal => {
  CFS.forEach(cf => {
    const t0 = process.hrtime.bigint();
    const x = run(cf, bal);
    slowest = Math.max(slowest, Number(process.hrtime.bigint() - t0) / 1e6);
    if (cf === 0) base[bal] = x;
    console.log(`  balance ${bal ? 'on ' : 'off'} CF ${cf === 0 ? 'dropless' : String(cf).padEnd(4)}: C ${String(x.C).padStart(3)}  eval drop ${(100 * x.h.drop).toFixed(2)}%  padding ${(100 * x.h.pad).toFixed(1)}%  train-batch drop (last 200) ${(100 * x.trainDrop).toFixed(2)}%  max load ${x.R.evalMax.toFixed(2)}  loss ${x.R.evalLoss.toFixed(4)}`);
  });
});
console.log('slowest widget training (ms):', slowest.toFixed(0));
['on', 'off'].forEach((s, i) => { const b = base[i === 0]; console.log(`dropless balance ${s}: busiest load ${b.R.evalMax.toFixed(2)} -> CF needed to drop nothing at eval ${b.R.evalMax.toFixed(2)}; padding then ${(100 * (1 - 1 / b.R.evalMax)).toFixed(1)}%`); });

// identity: D - P = T k - E C  (so at CF 1 the dropped tokens equal the empty slots)
{ const x = run(1, true); console.log(`identity at CF 1: dropped ${x.h.D}  padded ${x.h.P}  T k - E C = ${T * k - E * x.C}`); }
// minimum padding when nothing is dropped: (CF - 1)/CF
[1.25, 1.5, 2, 3].forEach(cf => console.log(`CF ${cf}: padding >= ${(100 * (cf - 1) / cf).toFixed(1)}% of expert slots even with zero drops`));

// seed spread of the dropless and CF 2 losses (balance on)
[0, 2].forEach(cf => {
  const L = [];
  [7, 8, 9].forEach(ms => [11, 12].forEach(ds => L.push(run(cf, true, ms, ds).R.evalLoss)));
  console.log(`seed spread CF ${cf || 'dropless'}: ${Math.min(...L).toFixed(4)}–${Math.max(...L).toFixed(4)}`);
});

// analytic: perfectly balanced in expectation (each token picks an expert uniformly at random), k = 1.
// tokens per expert X ~ Binomial(T, 1/E); expected dropped fraction = E[(X - C)+] / (T/E)
function binomDrop(Tt, Ee, cf) {
  const p = 1 / Ee, n = Tt / Ee, C = Math.ceil(cf * n);
  let lp = Tt * Math.log(1 - p), ex = 0;       // log P(X = 0)
  for (let x = 0; x <= Tt; x++) {
    if (x > 0) lp += Math.log((Tt - x + 1) / x) + Math.log(p / (1 - p));
    if (x > C) ex += (x - C) * Math.exp(lp);
  }
  return ex / n;
}
console.log('\nuniform random routing, E 16: expected drop fraction');
[[128, 'toy training batch, 8 per expert'], [2048, 'toy eval batch, 128 per expert'], [16 * 1024, '1,024 per expert']].forEach(([Tt, lab]) => {
  console.log(`  T ${Tt} (${lab}): ` + [1, 1.25, 1.5, 2].map(cf => `CF ${cf} ${(100 * binomDrop(Tt, 16, cf)).toFixed(2)}%`).join('  '));
});

// Steadier numbers for the dropless balanced run (same run as lesson 03's alpha 0.01): busiest load per training batch
// (mean of last 200) and the eval-set busiest load over the last six checkpoints, with the padding a never-dropping block needs.
{
  const EV = MOE.sample(W, MOE.rng(999), 2048), r = MOE.rng(11), M = MOE.makeModel({ d: 8, experts: E, k, rank: 4, seed: 7 });
  let bmax = 0; const snaps = [];
  for (let s = 0; s < 800; s++) {
    const st = MOE.step(M, MOE.sample(W, r, 128), { lr: 0.01, balance: 'aux', alpha: 0.01 });
    if (s >= 600) bmax += st.maxLoad / 200;
    if ((s + 1) % 50 === 0 && s >= 500) snaps.push(MOE.step(M, EV, { lr: 0 }).maxLoad);
  }
  const lo = Math.min(...snaps), hi = Math.max(...snaps), pad = x => (100 * (1 - 1 / x)).toFixed(1) + '%';
  console.log(`\ndropless, balance on: busiest per training batch ${bmax.toFixed(2)} (padding ${pad(bmax)}); eval busiest over last 6 checkpoints ${lo.toFixed(2)}–${hi.toFixed(2)} (padding ${pad(lo)}–${pad(hi)}); final ${snaps[5].toFixed(2)}`);
}
