// reviewer mc — independent recompute for lesson 11 (life table). node tools/med_qa/proto/review_mc_11.js
'use strict';
// Year-by-year life table with exact integration of the hazard over each year (different method from the widget's 0.05-yr steps).
function H(a1, c, a2, x0, x1) { // ∫ mu dx, closed form
  var b = Math.LN2 / 8;
  return a1 * (Math.exp(-x0) - Math.exp(-x1)) + c * (x1 - x0) + a2 / b * (Math.exp(b * x1) - Math.exp(b * x0));
}
function table(a1, c, a2) {
  var l = [1], k;
  for (k = 0; k < 130; k++) l.push(l[k] * Math.exp(-H(a1, c, a2, k, k + 1)));
  var d = l.slice(0, 130).map(function (v, i) { return v - l[i + 1]; });
  // e0 by trapezoid on yearly l (slightly biased by the infant year; compare loosely), plus fine version
  var n = 120 / 0.001, L = 1, e0 = 0, i15 = 0, best = 0, mode = 0, lp, x;
  for (var i = 0; i < n; i++) { x = i * 0.001; lp = L; L = lp * Math.exp(-H(a1, c, a2, x, x + 0.001)); e0 += (lp + L) / 2 * 0.001; if (x >= 15 - 1e-9) i15 += (lp + L) / 2 * 0.001; if (x + 0.001 > 15 && lp - L > best) { best = lp - L; mode = x + 0.001; } }
  var adultMin = 1, adultMinAge = 0; for (k = 15; k < 100; k++) if (d[k] < adultMin) { adultMin = d[k]; adultMinAge = k; }
  var peak = 0, peakAge = 0; for (k = 15; k < 125; k++) if (d[k] > peak) { peak = d[k]; peakAge = k; }
  return { e0: e0.toFixed(2), imr: (1000 * (1 - l[1])).toFixed(1), l5: (l[5] * 100).toFixed(2), e15: (15 + i15 / l[15]).toFixed(2), modeFine: mode.toFixed(2), d33x1000: (d[33] * 1000).toFixed(2), adultMinAge: adultMinAge, adultMinx1000: (adultMin * 1000).toFixed(2), peakAge: peakAge, peakx1000: (peak * 1000).toFixed(2) };
}
var P = { past: [0.35, 0.012, 1e-4], kids: [0.035, 0.012, 1e-4], water: [0.035, 0.003, 1e-4], rich: [0.005, 0.0005, 4e-5], richHalf: [0.005, 0.0005, 2e-5], pastHalf: [0.35, 0.012, 5e-5], extreme: [0.4, 0.015, 2e-5] };
for (var k in P) console.log(k, JSON.stringify(table.apply(null, P[k])));
// self-check arithmetic
console.log('village 10: (3*0.5+7*60)/10 =', (3 * 0.5 + 7 * 60) / 10);
console.log('self-check 1:', 0.3 * 0.5 + 0.7 * 60, 0.3 * 0.5 + 0.7 * 70);
console.log('Gompertz 30→80: 2^(50/8) =', Math.pow(2, 50 / 8).toFixed(1));
console.log('Bunker 1995: 3/7 =', (3 / 7 * 100).toFixed(1) + '%');
console.log('France 1816: 83-58 =', 83 - 58, '; 76-65 =', 76 - 65, '; 86-76 =', 86 - 76);
