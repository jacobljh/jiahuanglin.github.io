// w02.js — prototype for 02_unseen_agents widget 「宁可错报」 (signal detection + error management) + prose/self-check numbers.
'use strict';
function Phi(x) { // A&S 26.2.17
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x >= 0 ? 1 - p : p;
}
// Re-derivation: respond iff x > t. E[cost] = (1-p)(1-Phi(t))CFA + p Phi(t-d)CM.
// d/dt = -(1-p)phi(t)CFA + p phi(t-d)CM = 0  ->  phi(t-d)/phi(t) = exp(d t - d^2/2) = (1-p)CFA/(p CM)
// -> t* = [ln((1-p)CFA/(p CM)) + d^2/2]/d. With CFA = CM: t_acc = [ln((1-p)/p) + d^2/2]/d.
const tStar = (p, d, R) => (Math.log((1 - p) / (p * R)) + d * d / 2) / d;   // R = CM/CFA, CFA = 1
const tAcc = (p, d) => (Math.log((1 - p) / p) + d * d / 2) / d;
function ev(p, d, R, t) { const fa = 1000 * (1 - p) * (1 - Phi(t)), mi = 1000 * p * Phi(t - d); return { fa, mi, err: fa + mi, cost: fa + mi * R }; }
const f1 = x => x.toFixed(1), f2 = x => x.toFixed(2);
for (const [nm, p, d, R] of [['草里有蛇', 0.05, 1.5, 100], ['两种错一样贵', 0.05, 1.5, 1], ['看不清', 0.05, 0.8, 100], ['危险常见', 0.3, 1.5, 100]]) {
  const ts = tStar(p, d, R), ta = tAcc(p, d), o = ev(p, d, R, ts), a = ev(p, d, R, ta);
  console.log(nm.padEnd(8), `t*=${f2(ts)} FA ${f1(o.fa)} miss ${f1(o.mi)} err ${f1(o.err)} cost ${f1(o.cost)} | tacc=${f2(ta)} FA ${f1(a.fa)} miss ${f1(a.mi)} err ${f1(a.err)} cost ${f1(a.cost)}`);
}
// brute-force check that t* minimises cost and tacc minimises errors on a grid
{ const p = 0.05, d = 1.5, R = 100; let bc = { t: 0, v: 1e9 }, be = { t: 0, v: 1e9 };
  for (let t = -3; t <= 5; t += 0.001) { const e = ev(p, d, R, t); if (e.cost < bc.v) bc = { t, v: e.cost }; if (e.err < be.v) be = { t, v: e.err }; }
  console.log('grid: min cost at', f2(bc.t), f1(bc.v), '| min err at', f2(be.t), f1(be.v)); }
// slider grid: threshold slider step 0.01 -> what does preset show after rounding t* to 0.01?
{ const t = Math.round(tStar(0.05, 1.5, 100) * 100) / 100, e = ev(0.05, 1.5, 100, t); console.log('rounded t*', t, f1(e.fa), f1(e.mi), f1(e.err), f1(e.cost)); }
// self-check numbers
// Q1: 草里有蛇 but cost ratio 10:1 -> t*?
{ const p = 0.05, d = 1.5, R = 10, ts = tStar(p, d, R), e = ev(p, d, R, ts); console.log('R=10: t*', f2(ts), 'FA', f1(e.fa), 'miss', f1(e.mi), 'err', f1(e.err), 'cost', f1(e.cost)); }
// Q: what if you stay at t* for 100:1 but the true ratio is 1:1 -> cost?
{ const p = 0.05, d = 1.5; const ts = tStar(p, d, 100); const e = ev(p, d, 1, ts); const a = ev(p, d, 1, tAcc(p, d)); console.log('t*(100) under 1:1 cost', f1(e.cost), 'vs best', f1(a.cost)); }
// Q: d' larger (看得更清楚 d=3) under 100:1, p=.05
{ const p = 0.05, d = 3, R = 100, ts = tStar(p, d, R), e = ev(p, d, R, ts), a = ev(p, d, R, tAcc(p, d)); console.log('d=3: t*', f2(ts), 'FA', f1(e.fa), 'miss', f1(e.mi), 'err', f1(e.err), 'cost', f1(e.cost), '| acc err', f1(a.err), 'cost', f1(a.cost)); }
// Q: p = 0.01, others 草里有蛇
{ const p = 0.01, d = 1.5, R = 100, ts = tStar(p, d, R), e = ev(p, d, R, ts); console.log('p=.01: t*', f2(ts), 'FA', f1(e.fa), 'miss', f1(e.mi), 'err', f1(e.err), 'cost', f1(e.cost)); }
// at p=.05,R=100 the ratio (1-p)/(pR) = 0.19 ; log
console.log('(1-p)/(pR)=', ((0.95) / (0.05 * 100)).toFixed(3), 'ln', Math.log(0.19).toFixed(3), 'd^2/2', (1.5 * 1.5 / 2).toFixed(3));
console.log('(1-p)/p =', (0.95 / 0.05).toFixed(1), 'ln', Math.log(19).toFixed(3));
