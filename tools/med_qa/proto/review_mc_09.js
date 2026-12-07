// reviewer mc — independent recompute for lesson 09 (mutant selection window). node tools/med_qa/proto/review_mc_09.js
// Different method from the widget: RK4 on the ODEs dS/dt = rS·S·(crowd if rS>0), dR/dt likewise, dt = 0.001, plus closed-form spot checks.
'use strict';
function rate(x, g) { return g * (1 - x * x) / (1 + x * x); }
function rk4(C, MICr) {
  var G = 3, K = 1e10, rs = rate(C, G), rr = rate(C / MICr, G * 0.9), S = 1e9, R = 1e3, dt = 0.001, n = 10 / dt;
  function f(s, r) { var cr = Math.max(0, 1 - (s + r) / K); return [s * (rs > 0 ? rs * cr : rs), r * (rr > 0 ? rr * cr : rr)]; }
  for (var i = 0; i < n; i++) {
    var k1 = f(S, R), k2 = f(S + dt / 2 * k1[0], R + dt / 2 * k1[1]), k3 = f(S + dt / 2 * k2[0], R + dt / 2 * k2[1]), k4 = f(S + dt * k3[0], R + dt * k3[1]);
    S += dt / 6 * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]); R += dt / 6 * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    if (S < 1) S = 0; if (R < 1) R = 0;
  }
  return { C: C, MICr: MICr, S: S.toExponential(2), R: R.toExponential(2), Rfrac: S + R > 0 ? (R / (S + R)).toExponential(3) : '—' };
}
[[0, 8], [0.5, 8], [1, 8], [2, 8], [4, 8], [8, 8], [16, 8], [32, 8], [8, 16], [8, 4]].forEach(function (a) { console.log(JSON.stringify(rk4(a[0], a[1]))); });
// closed-form checks
console.log('C=2: S after 10 d = 1e9·e^(10·rate(2,3)) =', (1e9 * Math.exp(10 * rate(2, 3))).toFixed(1));
console.log('C=0: both throttled by same crowd factor ⇒ ln(R/R0) = 0.9·ln(S/S0); S 1e9→~1e10 ⇒ R ≈ 1e3·10^0.9 =', (1e3 * Math.pow(10, 0.9)).toFixed(0));
console.log('C=16, MIC_R 8: R clears after ln(1e3)/|rate| days =', (Math.log(1e3) / -rate(2, 2.7)).toFixed(2));
console.log('C=8, MIC_R 16 logistic: K/(1+(K/R0−1)e^{−rt}) =', (1e10 / (1 + (1e7 - 1) * Math.exp(-10 * rate(0.5, 2.7)))).toExponential(2));
console.log('Semmelweis 18.3/2.2 =', (18.3 / 2.2).toFixed(1), '; 10/2.2 =', (10 / 2.2).toFixed(2), '; 459/4010 =', (459 / 4010 * 100).toFixed(1) + '%');
console.log('GRAM 471/114 =', (471 / 114).toFixed(2));
