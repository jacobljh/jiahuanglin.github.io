// checks/02.js — every number lesson 02 quotes. Run: node tools/moe_qa/checks/02.js
// The trainer is taken verbatim from the page (between trainer:begin / trainer:end), so the widget and these numbers agree.
const fs = require('fs'), path = require('path');
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const html = fs.readFileSync(path.join(__dirname, '../../../all_lessons/moe/02_the_router.html'), 'utf8');
const code = html.split('/* trainer:begin')[1].split('/* trainer:end */')[0].replace(/^[^\n]*\n/, '');
const { step02, run02 } = new Function('MOE', code + '\nreturn { step02: step02, run02: run02 };')(MOE);
const W = MOE.makeWorld({ d: 8, topics: 16, atoms: 12, atomsPerTopic: 2, atomRank: 2, sep: 3, spread: 0.3, seed: 3 });

// 1. the page's trainer reproduces MOE.step for the two gate styles moe_lab has
[['all', 'softmax'], ['sig', 'sigmoid']].forEach(([g, mg]) => [1, 2, 3].forEach(k => {
  const A = MOE.makeModel({ d: 8, experts: 16, k, rank: 4, gate: mg, seed: 7 });
  const B = MOE.makeModel({ d: 8, experts: 16, k, rank: 4, gate: mg, seed: 7 });
  const r1 = MOE.rng(5), r2 = MOE.rng(5);
  let dl = 0, dr = 0;
  for (let s = 0; s < 100; s++) dl = Math.max(dl, Math.abs(step02(A, MOE.sample(W, r1, 64), g, 0.01).loss - MOE.step(B, MOE.sample(W, r2, 64), { lr: 0.01 }).loss));
  for (let i = 0; i < A.R.length; i++) dr = Math.max(dr, Math.abs(A.R[i] - B.R[i]));
  console.log(`trainer == MOE.step  gate ${g} k ${k}: max |loss diff| ${dl.toExponential(1)}  max |R diff| ${dr.toExponential(1)}`);
  if (dl > 1e-12 || dr > 1e-12) throw new Error('trainer diverges from moe_lab');
}));

// 2. the sweep the widget runs: E 16, rank 4, 800 steps x 128, no balancing, model seed 7, data seed 11
const dense = run02(W, 'all', 1, 1, 800, 128).evalLoss;
console.log('\ndense (E = 1) eval loss', dense.toFixed(4));
const res = {};
let maxMove = 0;
for (const k of [1, 2, 3, 4]) for (const g of ['all', 'sel', 'sig']) {
  const R = run02(W, g, k, 16, 800, 128);
  res[g + k] = R;
  R.move.forEach(v => { if (v > maxMove) maxMove = v; });
  console.log(`k ${k} ${g.padEnd(3)}: eval ${R.evalLoss.toFixed(4)}  moved ${R.move[799].toFixed(2)}  grad@1 ${R.grad1.toFixed(4)}  top1 gate ${R.top1.toFixed(3)}  vs dense ${(dense / R.evalLoss).toFixed(2)}x`);
}
console.log('largest |dR| on any curve (canvas axis is 14):', maxMove.toFixed(2));
console.log('initial router norm', res.all1.R0norm.toFixed(3));
console.log('trap / Switch loss ratio at k 1:', (res.sel1.evalLoss / res.all1.evalLoss).toFixed(2));
console.log('sel1 == sig1 exactly:', res.sel1.evalLoss === res.sig1.evalLoss);

// 3. routing statistics on the 2,048 eval tokens (k = 1): purity, dead experts, busiest load
function routeStats(M) {
  const B = MOE.sample(W, MOE.rng(999), 2048), cnt = new Array(16).fill(0), byTopic = {};
  for (let t = 0; t < 2048; t++) {
    let best = -1, bv = -1e300;
    for (let e = 0; e < 16; e++) { let v = 0; for (let j = 0; j < 8; j++) v += M.R[e * 8 + j] * B.X[t * 8 + j]; if (v > bv) { bv = v; best = e; } }
    cnt[best]++; const c = B.c[t]; byTopic[c] = byTopic[c] || {}; byTopic[c][best] = (byTopic[c][best] || 0) + 1;
  }
  let pure = 0; Object.values(byTopic).forEach(o => { pure += Math.max(...Object.values(o)); });
  return { purity: pure / 2048, dead: cnt.filter(x => x === 0).length, max: Math.max(...cnt) * 16 / 2048 };
}
['all', 'sel', 'sig'].forEach(g => { const s = routeStats(res[g + 1].M); console.log(`k 1 ${g}: tokens to topic's usual expert ${(100 * s.purity).toFixed(1)}%  dead ${s.dead}  busiest load ${s.max.toFixed(2)}`); });
const M0 = MOE.makeModel({ d: 8, experts: 16, k: 1, rank: 4, seed: 7 });
console.log('mean top-1 gate at init (softmax over all):', step02(M0, MOE.sample(W, MOE.rng(999), 2048), 'all', 0).top1.toFixed(3));

// 4. timing of one widget training (must stay under ~1 s)
let worst = 0;
for (const k of [1, 4]) { const t0 = process.hrtime.bigint(); run02(W, 'sig', k, 16, 800, 128); worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 1e6); }
console.log('slowest widget training (ms):', worst.toFixed(0));

// 5. the page's router gradient against finite differences, for all three gates (the 'sel' gate has no moe_lab twin).
//    The page's adam02 is wrapped to capture the summed router gradient gR before it is applied.
{
  const code2 = code.replace('function adam02(M, key, w, g, lr, T) {', 'function adam02(M, key, w, g, lr, T) { if (key === "R" && M.capture) { M.gR = Float64Array.from(g); return; }');
  if (code2 === code) throw new Error('could not hook adam02');
  const { step02: stepH } = new Function('MOE', code2 + '\nreturn { step02: step02 };')(MOE);
  const B = MOE.sample(W, MOE.rng(21), 32);
  for (const g of ['all', 'sel', 'sig']) for (const k of [1, 2, 3]) {
    const M = MOE.makeModel({ d: 8, experts: 16, k, rank: 4, gate: g === 'sig' ? 'sigmoid' : 'softmax', seed: 7, routerInit: 0.5 });
    M.capture = true; stepH(M, B, g, 1e-9); const an = M.gR; M.capture = false;
    let worst = 0, big = 0;
    for (let i = 0; i < M.R.length; i++) {
      const h = 1e-6, r0 = M.R[i];
      M.R[i] = r0 + h; const lp = stepH(M, B, g, 0).loss; M.R[i] = r0 - h; const lm = stepH(M, B, g, 0).loss; M.R[i] = r0;
      const fd = (lp - lm) / (2 * h) * B.T;           // page loss is a mean; gR is a sum over tokens
      worst = Math.max(worst, Math.abs(fd - an[i])); big = Math.max(big, Math.abs(an[i]));
    }
    console.log(`router gradient vs finite difference  gate ${g} k ${k}: max |diff| ${worst.toExponential(1)}  max |grad| ${big.toExponential(1)}`);
    if (worst > 1e-6 * Math.max(1, big)) throw new Error('router gradient wrong for gate ' + g + ' k ' + k);
  }
}
