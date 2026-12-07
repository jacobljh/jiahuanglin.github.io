// reviewer mc — independent recompute for lesson 10 (all-or-nothing vaccine). node tools/med_qa/proto/review_mc_10.js
// Different method from the widget: final size by bisection; marginal by central finite difference of total infections in c.
'use strict';
function z(R) { if (R <= 1) return 0; var lo = 1e-12, hi = 1; for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (m - 1 + Math.exp(-R * m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; }
function inf(R0, VE, c) { return (1 - VE * c) * z(R0 * (1 - VE * c)); }
function row(R0, VE, c) {
  var h = 1e-5, Reff = R0 * (1 - VE * c), zz = z(Reff), marg = zz > 0 ? (inf(R0, VE, c - h) - inf(R0, VE, c + h)) / (2 * h) : 0;
  return { R0: R0, VE: VE, c: c, Reff: Reff.toFixed(3), risk: (zz * 100).toFixed(2) + '%', marg: marg.toFixed(3), need: ((1 - 1 / R0) / VE * 100).toFixed(2) + '%', ledger: (1e6 * VE * zz * 1e-3).toFixed(1) };
}
[[12, .95, .9], [12, .95, .95], [12, .95, 0], [12, .95, .8], [3, .9, .7], [3, .9, .75], [6, .8, .99], [6, .8, .9]].forEach(function (a) { console.log(JSON.stringify(row(a[0], a[1], a[2]))); });
console.log('Salk placebo area: 33/200745 =', (33 / 200745 * 1e5).toFixed(1), '; 115/201229 =', (115 / 201229 * 1e5).toFixed(1), '; 121/338778 =', (121 / 338778 * 1e5).toFixed(1));
var rr = (33 / 200745) / (115 / 201229); console.log('RR', rr.toFixed(3), 'VE', ((1 - rr) * 100).toFixed(1) + '%', 'ARR /1e5', ((115 / 201229 - 33 / 200745) * 1e5).toFixed(1), 'NNV', (1 / (115 / 201229 - 33 / 200745)).toFixed(0));
var ro = (38 / 221998) / (330 / 725173); console.log('observed area VE', ((1 - ro) * 100).toFixed(1) + '%', (38 / 221998 * 1e5).toFixed(1), (330 / 725173 * 1e5).toFixed(1));
console.log('self-check 1: 1e6·0.9·0.95·1e-3 =', 1e6 * 0.9 * 0.95 * 1e-3, '; 1% →', 1e6 * 0.01 * 0.95 * 1e-3, '; ratio', 855 / 9.5);
console.log('Barlow 1/(25..34 per 1e5) =', Math.round(1e5 / 34), '–', Math.round(1e5 / 25));
console.log('placebo 1,000 kids expected cases =', (1000 * 115 / 201229).toFixed(2));
