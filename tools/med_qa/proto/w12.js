// w12.js — prototype for lesson 12 「治数字，还是治病」 (run: node tools/med_qa/proto/w12.js)
// Model (BIBLE §5 12, re-derived): a fictional number N and a fictional event.
//   predicted RR (through the number)  = (1 − m)^(Δ/10)     each 10 units lower ⇒ risk × (1 − m)
//   actual RR                          = predicted × RR_off  (the drug's other road, multiplicative)
//   events per 1000 prevented          = 1000·p0·(1 − actual RR)   (negative = extra events)
//   NNT = 1/(p0·(1 − RR)) ; NNH when RR > 1
'use strict';
const f = (x, d = 3) => Number(x.toFixed(d));
function model({ d = 10, m = 0.25, off = 1, p0 = 0.10 }) {
  const pred = Math.pow(1 - m, d / 10), act = pred * off, per = 1000 * p0 * (1 - act);
  const nn = Math.abs(per) > 1e-9 ? 1000 / Math.abs(per) : Infinity;
  return { pred: f(pred), act: f(act), per1000: f(per, 1), NN: isFinite(nn) ? Math.round(nn) : '—', kind: per > 0 ? 'NNT' : per < 0 ? 'NNH' : '—' };
}
const out = (k, v) => console.log(k.padEnd(46), JSON.stringify(v));
console.log('== presets');
out('药 A  (Δ10 m.25 off1 p0 10%)', model({}));
out('药 B  (Δ15 m.25 off1.3 p0 10%)', model({ d: 15, off: 1.3 }));
out('不在路上的数字 (Δ15 m0 off1.3)', model({ d: 15, m: 0, off: 1.3 }));
out('药 A 用在低风险者 (p0 1%)', model({ p0: 0.01 }));
console.log('== checks');
out('药 B 在低风险者 p0 1%', model({ d: 15, off: 1.3, p0: 0.01 }));
out('药 B 不加别的路 (off 1)', model({ d: 15 }));
out('药 B off 1.3, break-even m? (Δ15)', (() => { // actual RR = 1 when (1-m)^1.5 = 1/1.3
  return f(1 - Math.pow(1 / 1.3, 1 / 1.5), 3); })());
out('药 B off 1.3: Δ needed for actual = drug A 0.75', f(10 * Math.log(0.75 / 1.3) / Math.log(0.75), 1));
console.log('== self-check');
out('Q1: Δ20 m.25 off1.1 p0 10%', model({ d: 20, off: 1.1 }));
out('Q1b: same drug, p0 2%', model({ d: 20, off: 1.1, p0: 0.02 }));
// side-effect comparison for section 六: fixed harm 5 per 1000 (示意) vs benefit at p0 10% / 1%
out('drug A benefit p0 10% vs 1% vs fixed harm 5‰', [model({}).per1000, model({ p0: 0.01 }).per1000, 5]);
// Rose-style population demo (invented, 示意): 1000 high-risk at 10%, 9000 low-risk at 2%
{ const hi = 1000 * 0.10, lo = 9000 * 0.02; out('pop demo: events high / low / share low', [hi, lo, f(lo / (hi + lo), 3)]);
  // treat everyone with drug A (RR .75) vs treat only high-risk
  out('drug A to high-risk only / to everyone: events prevented', [f(hi * 0.25, 1), f((hi + lo) * 0.25, 1)]);
  out('NNT high-risk only / low-risk part', [f(1000 / (hi * 0.25), 0), f(9000 / (lo * 0.25), 0)]); }
// CAST arithmetic from FACTS (researcher): 7.7% − 3.0% ; 1/diff
out('CAST: 56/730, 22/725, diff, 1/diff', [f(56 / 730, 4), f(22 / 725, 4), f(56 / 730 - 22 / 725, 4), f(1 / (56 / 730 - 22 / 725), 1)]);
out('4S: 12% vs 8%: ARR 4 pts → NNT', f(1 / 0.04, 0));
// self-check Q3: drug B, find RR_off where actual RR = 1; and value at slider max 1.5
{ const pred = Math.pow(0.75, 1.5); out('Q3: break-even RR_off, act at 1.5, per1000 at 1.5', [f(1 / pred, 2), f(pred * 1.5, 3), f(100 * (1 - pred * 1.5), 1)]); }
