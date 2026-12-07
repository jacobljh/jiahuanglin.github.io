// w09 突变选择窗 — model prototype + self-check arithmetic (lesson 09). node tools/med_qa/proto/w09.js
// Two fictional strains: susceptible S (MIC_S = 1) and resistant mutant R (MIC_R, default 8), 示意 concentration units.
// Net rate r_i = g_i·(1 − x²)/(1 + x²), x = C/MIC_i; growth (r>0) is throttled by logistic crowding (1 − N/K), killing (r<0) is not.
// g_S = G, g_R = G·(1 − COST) (resistance has a small fitness cost, 示意). Exact exponential step per dt. Count < 1 → 0 (cleared).
'use strict';
function run(o) {
  var C = o.C, MICs = 1, MICr = o.MICr || 8, G = o.G || 3, COST = o.COST == null ? 0.1 : o.COST, K = 1e10, days = o.days || 10, dt = 0.01;
  var S = 1e9, R = 1e3, rate = function (x, g) { return g * (1 - x * x) / (1 + x * x); };
  var rs = rate(C / MICs, G), rr = rate(C / MICr, G * (1 - COST)), steps = Math.round(days / dt), tr = [];
  for (var i = 0; i < steps; i++) {
    var N = S + R, crowd = Math.max(0, 1 - N / K);
    S *= Math.exp(dt * (rs > 0 ? rs * crowd : rs)); R *= Math.exp(dt * (rr > 0 ? rr * crowd : rr));
    if (S < 1) S = 0; if (R < 1) R = 0;
    if ((i + 1) % 100 === 0) tr.push([(i + 1) / 100, S, R]);
  }
  var N = S + R;
  var outcome = N < 1 ? '清除' : (R / N > 0.5 ? (N <= 1e3 * 1.01 ? '耐药菌被压住' : '耐药菌占优') : (N >= 1e9 ? '敏感菌占优' : '被压住'));
  return { C: C, MICr: MICr, rs: rs.toFixed(3), rr: rr.toFixed(3), total: N.toExponential(2), S: S.toExponential(2), R: R.toExponential(2), Rfrac: N > 0 ? (R / N * 100).toFixed(4) + '%' : '—', outcome: outcome, inWin: C > MICs && C < MICr ? '窗内' : (C <= MICs ? '低于窗' : '高于窗') };
}
var Cs = [0, 0.5, 1, 2, 4, 8, 16, 32];
for (var cfg of [{ G: 2, days: 10 }, { G: 2, days: 14 }, { G: 3, days: 10 }]) {
  console.log('\n== G', cfg.G, 'days', cfg.days);
  for (var C of Cs) console.log(JSON.stringify(run({ C: C, G: cfg.G, days: cfg.days })));
}
console.log('\n== G 3, 10 d: vary MIC_R at C = 8 and C = 4');
for (var m of [2, 4, 8, 16]) for (var C2 of [2, 4, 8, 16]) console.log('MICr', m, 'C', C2, JSON.stringify(run({ C: C2, MICr: m })));
console.log('\n== G 3, 10 d: no cost check at C = 0');
console.log(JSON.stringify(run({ C: 0, COST: 0 })));
// self-check arithmetic
console.log('\nSemmelweis: April 18.3% → June 2.2%: ratio', (18.3 / 2.2).toFixed(1), '; 1846 ward 1: 459/4010 =', (459 / 4010 * 100).toFixed(1) + '%');
console.log('AMR: associated 4.71M / attributable 1.14M =', (4.71 / 1.14).toFixed(1));
console.log('Semmelweis: 1841–46 average ~10% vs June 2.2%: ratio', (10 / 2.2).toFixed(1));
console.log('Self-check 1: MIC_R 16, C 8 →', JSON.stringify(run({ C: 8, MICr: 16 })), '; MIC_R 4, C 8 →', JSON.stringify(run({ C: 8, MICr: 4 })));
