// w11 一张生命表 — model prototype + self-check arithmetic (lesson 11). node tools/med_qa/proto/w11.js
// Siler hazard μ(x) = a1·e^{−x} + c + a2·e^{(ln2/8)·x} (childhood / background / ageing, doubling every 8 years).
// Survival integrated with step 0.05 y to age 120 (trapezoid for e0); yearly deaths d[k] = l(k) − l(k+1).
// KPIs: e0; infant mortality 1000·(1 − l(1)); l(5); 15 + Σ_{x≥15} l / l(15); modal adult death age = argmax_{k≥15} d[k] + 0.5 (yearly bins)
// and, for comparison, the fine-bin mode used by spec_check2.js.
'use strict';
function life(a1, c, a2) {
  var b2 = Math.LN2 / 8, dx = 0.05, n = Math.round(120 / dx), l = 1, e0 = 0, int15 = 0, L = [1], fineBest = 0, fineMode = 0;
  for (var i = 0; i < n; i++) {
    var x = i * dx, mu = a1 * Math.exp(-x) + c + a2 * Math.exp(b2 * x), lp = l;
    l = l * Math.exp(-mu * dx); e0 += (lp + l) / 2 * dx; if (x >= 15 - 1e-9) int15 += (lp + l) / 2 * dx;
    var xe = (i + 1) * dx; if (xe > 10 && lp - l > fineBest) { fineBest = lp - l; fineMode = xe; }
    if ((i + 1) % 20 === 0) L.push(l);
  }
  var d = []; for (var k = 0; k < 120; k++) d.push(L[k] - L[k + 1]);
  var mode = 15; for (k = 15; k < 120; k++) if (d[k] > d[mode]) mode = k;
  return { e0: +e0.toFixed(1), imr: Math.round(1000 * (1 - L[1])), l5: +(L[5] * 100).toFixed(1), e15: +(15 + int15 / L[15]).toFixed(1), modeYear: mode, fineMode: +fineMode.toFixed(1), dAtE0: +(d[Math.floor(e0)] * 1000).toFixed(1), dAtMode: +(d[mode] * 1000).toFixed(1), d0: +(d[0] * 1000).toFixed(0) };
}
var P = { past: [0.35, 0.012, 1e-4], child: [0.035, 0.012, 1e-4], bg: [0.035, 0.003, 1e-4], rich: [0.005, 0.0005, 4e-5], richHalf: [0.005, 0.0005, 2e-5], pastAgeHalf: [0.35, 0.012, 5e-5], pastNoChild: [0, 0.012, 1e-4], richPlusPastAge: [0.005, 0.0005, 1e-4] };
for (var k in P) console.log(k.padEnd(16), JSON.stringify(life.apply(null, P[k])));
console.log('\nGains: child cut', (life(0.035, 0.012, 1e-4).e0 - life(0.35, 0.012, 1e-4).e0).toFixed(1), '; ageing halved in the past', (life(0.35, 0.012, 5e-5).e0 - life(0.35, 0.012, 1e-4).e0).toFixed(1), '; ageing halved today', (life(0.005, 0.0005, 2e-5).e0 - life(0.005, 0.0005, 4e-5).e0).toFixed(1));
// self-check arithmetic
console.log('\nToy society: 30% die at 0.5 y, 70% at 60 →', (0.3 * 0.5 + 0.7 * 60).toFixed(2));
console.log('Toy society: 30% die at 0.5 y, 70% at 70 →', (0.3 * 0.5 + 0.7 * 70).toFixed(2));
console.log('Bunker: 3 of 7 years since 1950 =', (3 / 7 * 100).toFixed(0) + '%');
console.log('OWID world 1800 → 2023:', (73.2 - 28.5).toFixed(1), 'years; Sweden 1800 → 2023:', (83.3 - 32.2).toFixed(1));
console.log('France 1816: born e0 n/a; 15-year-olds to 58, 65-year-olds to 76 (OWID)');
console.log('Gompertz: 30 → 80 years = 50/8 =', (50 / 8).toFixed(2), 'doublings → ×', Math.pow(2, 50 / 8).toFixed(1));
