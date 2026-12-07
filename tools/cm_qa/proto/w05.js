// w05.js — prototype of W05 「瞄哪里」 (lesson 05) + every number in its prose and 自测. run: node tools/cm_qa/proto/w05.js
// Model (BIBLE §5 W05, same as spec_check1): target circle radius R=9 at (0,0) pays +100; penalty circle radius 9 centred at (−9,0)
// pays −P (overlap pays both); endpoint ~ N(aim, σ² I). P(hit circle) by midpoint grid integration (70×70 over the bounding square,
// cell counted if its centre is inside). Aim scanned 0…18 in steps of 0.25 (scan to the left is never better: symmetric loss only grows).
'use strict';
function npdf(x, m, s) { return Math.exp(-(x - m) * (x - m) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)); }
function hitProb(ax, cx, R, s) { var n = 70, sum = 0, h = 2 * R / n; for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = cx - R + (i + 0.5) * h, y = -R + (j + 0.5) * h; if ((x - cx) * (x - cx) + y * y > R * R) continue; sum += npdf(x, ax, s) * npdf(y, 0, s) * h * h; } return sum; }
function evalAim(a, s, P) { var pt = hitProb(a, 0, 9, s), pp = hitProb(a, -9, 9, s); return { pt: pt, pp: pp, g: 100 * pt - P * pp }; }
function scan(s, P) { var best = null, lo = null; for (var k = -8; k <= 72; k++) { var a = k * 0.25, e = evalAim(a, s, P); if (!best || e.g > best.g + 1e-9) best = { a: a, g: e.g, pt: e.pt, pp: e.pp }; } return best; }
var f2 = function (x) { return x.toFixed(2); };
console.log('presets:');
[[2, 500, '手很稳'], [4, 500, '手抖'], [4, 100, '罚得轻'], [4, 0, '不罚'], [6, 500, 'σ6'], [6, 600, 'cap σ6 P600'], [6, 1000, 'σ6 P1000 (outside cap)']].forEach(function (c) {
  var b = scan(c[0], c[1]), z = evalAim(0, c[0], c[1]);
  console.log(c[2].padEnd(12), 'σ' + c[0], 'P' + c[1], '→ best aim +' + b.a, 'E ' + f2(b.g), 'vs centre ' + f2(z.g), '| P(target) ' + f2(b.pt) + ' (centre ' + f2(z.pt) + ')', '| P(penalty) ' + f2(b.pp) + ' (centre ' + f2(z.pp) + ')');
});
// does the optimum stay inside the target (aim < 9) everywhere in the slider range σ 2–6, P 0–600?
var worst = 0; for (var s = 2; s <= 6; s += 0.5) for (var P = 0; P <= 600; P += 50) { var b = scan(s, P); if (b.a > worst) worst = b.a; }
console.log('max optimal aim over σ 2–6 (0.5), P 0–600 (50):', worst);
// 自测 1: umbrella threshold p* = C_umbrella / C_wet
console.log('umbrella: C带伞 1, C淋湿 4 → p* =', 1 / 4, '; p=0.3 → E[take]=1, E[no]=', f2(0.3 * 4));
console.log('umbrella: C淋湿 10 → p* =', 1 / 10);
// 自测 2: σ 4 → σ 2 at P 500: aim moves back toward centre
console.log('自测2 σ4→σ2 at P500:', scan(4, 500).a, '→', scan(2, 500).a);
// 自测 3: aim slider at the target centre with σ 2 vs the optimum
// sweep P at σ4 to show monotone shift
console.log('σ4 aim vs P:', [0, 50, 100, 200, 300, 400, 500, 600].map(function (P) { return P + ':' + scan(4, P).a; }).join(' '));
console.log('σ vs aim at P500:', [2, 3, 4, 5, 6].map(function (s) { return s + ':' + scan(s, 500).a; }).join(' '));
// a "most probable outcome" check: posterior mode is the target centre; under 0-1-ish loss aim 0
// manual check: σ4 P500 aim 3 and aim 9
[3, 9].forEach(function (a) { var e = evalAim(a, 4, 500); console.log('σ4 P500 aim ' + a + ': E ' + f2(e.g) + ' pt ' + f2(e.pt) + ' pp ' + f2(e.pp)); });
// 自测 3: spam filter threshold c_FP/(c_FP+c_FN), c_FP = 9 (good mail binned), c_FN = 1 (spam let through)
console.log('spam threshold:', 9 / (9 + 1));
// regret form of the umbrella: c_FP = 1 (carried, no rain), c_FN = 4 − 1 = 3 → 1/(1+3)
console.log('umbrella regret form:', 1 / (1 + 3));
