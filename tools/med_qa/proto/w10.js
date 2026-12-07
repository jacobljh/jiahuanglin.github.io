// w10 一个人的账，一群人的账 — model prototype + self-check arithmetic (lesson 10). node tools/med_qa/proto/w10.js
// All-or-nothing vaccine: a fraction VE of the vaccinated is fully immune. Immune share p = VE·c, R_eff = R0·(1 − p).
// Final size among the non-immune z solves z = 1 − exp(−R_eff·z) (Newton from z = 1; z = 0 if R_eff ≤ 1).
// Risk: unvaccinated z, vaccinated (1 − VE)·z, population infections (1 − p)·z.
// Marginal (infections averted per extra vaccinated person) = −dI/dc = VE·(z + R_eff·dz/dR), dz/dR = z·e^{−Rz}/(1 − R·e^{−Rz}).
// Individual ledger (toy rates, 示意): serious complication per infection 1/1000, serious vaccine harm per dose 1/1,000,000.
'use strict';
function fz(R) { if (R <= 1) return 0; var z = 1; for (var i = 0; i < 200; i++) { var e = Math.exp(-R * z), f = z - 1 + e, d = 1 - R * e; var zn = z - f / d; if (Math.abs(zn - z) < 1e-13) { z = zn; break; } z = zn; } return z; }
function model(R0, VE, c) {
  var p = VE * c, Reff = R0 * (1 - p), z = fz(Reff), e = Math.exp(-Reff * z);
  var dzdR = z > 0 ? z * e / (1 - Reff * e) : 0;
  var marg = z > 0 ? VE * (z + Reff * dzdR) : 0;
  var inf = function (cc) { var pp = VE * cc; return (1 - pp) * fz(R0 * (1 - pp)); };
  var fwd = (inf(c) - inf(c + 0.001)) / 0.001;
  var need = (1 - 1 / R0) / VE;
  return { Reff: +Reff.toFixed(2), z: +z.toFixed(4), riskVacc: +((1 - VE) * z).toFixed(4), infections: +((1 - p) * z).toFixed(4), marg: +marg.toFixed(3), fwd: +fwd.toFixed(3), need: +(need * 100).toFixed(1), ledger: +(1e6 * VE * z * 1e-3).toFixed(1) };
}
console.log('== spec cases');
[[12, .95, 0], [12, .95, .5], [12, .95, .8], [12, .95, .9], [12, .95, .95], [12, .95, .96], [3, .9, .5], [3, .9, .7], [3, .9, .75], [1.5, .6, .5], [6, .8, .9], [6, .8, .99]].forEach(function (a) { console.log(JSON.stringify(a), JSON.stringify(model(a[0], a[1], a[2]))); });
console.log('\n== curve R0 12 VE .95: unvaccinated risk & marginal by coverage');
for (var c = 0; c <= 0.99; c += 0.05) { var m = model(12, .95, c); console.log((c * 100).toFixed(0) + '%', m.z, m.marg); }
console.log('\n== individual ledger (toy): per million vaccinated, VE 95%, complication 1/1000, harm 1/1e6');
[0.9, 0.5, 0.01, 0].forEach(function (r) { console.log('risk if unvaccinated', r, '→ averted', +(1e6 * r * 0.95 * 1e-3).toFixed(1), 'vs harms 1'); });
console.log('\n== Salk (FACTS: HistData PolioTrials)');
var vr = 33 / 200745, pr = 115 / 201229, nr = 121 / 338778, ov = 38 / 221998, oc = 330 / 725173;
console.log('placebo area per 100k: vaccine', (vr * 1e5).toFixed(1), 'placebo', (pr * 1e5).toFixed(1), 'not inoculated', (nr * 1e5).toFixed(1));
console.log('RR', (vr / pr).toFixed(3), 'VE', ((1 - vr / pr) * 100).toFixed(1) + '%', 'ARR per 100k', ((pr - vr) * 1e5).toFixed(1), 'NNV', Math.round(1 / (pr - vr)));
console.log('observed area per 100k: vaccine', (ov * 1e5).toFixed(1), 'controls', (oc * 1e5).toFixed(1), 'VE', ((1 - ov / oc) * 100).toFixed(1) + '%');
console.log('ARR per million (placebo area)', ((pr - vr) * 1e6).toFixed(0));
console.log('\n== harms (FACTS)');
console.log('McNeil: 33 / 25,173,965 doses =', (33 / 25173965 * 1e6).toFixed(2), 'per million');
console.log('Barlow: 25–34 per 100k → 1 in', Math.round(1e5 / 34), '–', Math.round(1e5 / 25));
console.log('Hviid: 6517 / 5,025,754 py =', (6517 / 5025754 * 1e5).toFixed(1), 'per 100k py; upper CI 1.02 → at most', '2% higher');
console.log('Rule-of-3 style link: Salk placebo risk', (pr * 1e5).toFixed(1), 'per 100k; trial needed hundreds of thousands');
// how many per arm to see 1 case with 95% prob at placebo-arm risk (lesson 08 formula)
console.log('n for 95% chance of ≥1 case at placebo risk:', Math.ceil(Math.log(0.05) / Math.log(1 - pr)));
console.log('Whitney: under-2 188.0 → 59.0 =', ((1 - 59 / 188) * 100).toFixed(0) + '% decline; total 24.3 → 17.3 =', ((1 - 17.3 / 24.3) * 100).toFixed(0) + '%');
