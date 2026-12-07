// w03.js — prototype for 03_predictive_coding widget 「预测与误差的回路」 + prose / self-check numbers.
// Two-level linear predictive coding (Rao & Ballard style). x (8 px) ≈ U r, columns of U = PA, PB.
// Prior r ~ N(rp, σr² I); dynamics r ← r + η(Uᵀe/σx² − (r − rp)/σr²), e = x − U r; r starts at rp.
// Error activity sent up = Σ_t Σ_i |e_i(t)| over T = 40 steps (η 0.1, σx 1).
'use strict';
var PA = [1, 1, 1, 1, 0, 0, 0, 0], PB = [0, 0, 1, 1, 1, 1, 0, 0];
var MIX = PA.map(function (a, i) { return 0.5 * a + 0.5 * PB[i]; });
function run(x, rp, sr, T, eta, sx) {
  T = T || 40; eta = eta || 0.1; sx = sx || 1;
  var r = rp.slice(), act = 0, trace = [], e = [], i, t;
  for (t = 0; t < T; t++) {
    var g0 = 0, g1 = 0, ab = 0;
    for (i = 0; i < 8; i++) { e[i] = x[i] - (PA[i] * r[0] + PB[i] * r[1]); ab += Math.abs(e[i]); g0 += PA[i] * e[i]; g1 += PB[i] * e[i]; }
    act += ab; trace.push(ab);
    r[0] += eta * (g0 / (sx * sx) - (r[0] - rp[0]) / (sr * sr));
    r[1] += eta * (g1 / (sx * sx) - (r[1] - rp[1]) / (sr * sr));
  }
  var fin = 0; for (i = 0; i < 8; i++) fin += Math.abs(x[i] - (PA[i] * r[0] + PB[i] * r[1]));
  return { act: act, fin: fin, r: r, trace: trace };
}
function show(l, x, rp, sr) { var o = run(x, rp, sr); console.log(l.padEnd(18), 'σr', sr, 'act', o.act.toFixed(2), 'final', o.fin.toFixed(3), 'rA', o.r[0].toFixed(2), 'rB', o.r[1].toFixed(2), 'first', o.trace[0].toFixed(2)); return o; }
console.log('== presets (40 steps, η 0.1)');
show('预期A 来了A', PA, [1, 0], 1);
show('无预期 来了A', PA, [0, 0], 1);
show('预期B 来了A', PA, [0, 1], 1);
show('模糊+强预期', MIX, [1, 0], 0.3);
console.log('== σr sweep, ambiguous input, expect A (40 steps η 0.1)');
[0.3, 1, 3].forEach(function (s) { show('mix expect A', MIX, [1, 0], s); });
console.log('== other');
show('无预期 模糊', MIX, [0, 0], 1);
show('预期B 模糊', MIX, [0, 1], 1);
show('预期A 来了A σr3', PA, [1, 0], 3);
show('无预期 来了A σr3', PA, [0, 0], 3);
show('预期B 来了A σr3', PA, [0, 1], 3);
show('预期B 来了A σr0.3', PA, [0, 1], 0.3);
show('无预期 来了A σr0.3', PA, [0, 0], 0.3);
// stability: eigenvalues of I − η(UᵀU/σx² + I/σr²); UᵀU = [[4,2],[2,4]] → 6, 2
[0.3, 1, 3].forEach(function (s) { console.log('σr', s, 'iteration factors', (1 - 0.1 * (6 + 1 / (s * s))).toFixed(3), (1 - 0.1 * (2 + 1 / (s * s))).toFixed(3)); });
// fixed point check = MAP: (UᵀU + I/σr²) r = Uᵀx + rp/σr²  (σx 1)
function map(x, rp, sr) { var a = 4 + 1 / (sr * sr), b = 2, g0 = 0, g1 = 0; for (var i = 0; i < 8; i++) { g0 += PA[i] * x[i]; g1 += PB[i] * x[i]; } g0 += rp[0] / (sr * sr); g1 += rp[1] / (sr * sr); var det = a * a - b * b; return [(a * g0 - b * g1) / det, (a * g1 - b * g0) / det]; }
console.log('MAP no-exp A', map(PA, [0, 0], 1).map(function (v) { return v.toFixed(3); }), 'MAP mix σr .3', map(MIX, [1, 0], 0.3).map(function (v) { return v.toFixed(3); }), 'σr 3', map(MIX, [1, 0], 3).map(function (v) { return v.toFixed(3); }));
console.log('== self-check 1: first-step error, predict B vs none, input A:', PA.reduce(function (s, a, i) { return s + Math.abs(a - PB[i]); }, 0), PA.reduce(function (s, a) { return s + Math.abs(a); }, 0));
console.log('== self-check 3: scalar x=1, σx 1, prior 0 σr 1 → r* =', (1 / 1 + 0) / (1 + 1), 'residual', 1 - 0.5);
console.log('== trace expect B input A:', run(PA, [0, 1], 1).trace.slice(0, 6).map(function (v) { return v.toFixed(2); }).join(' '), '... last', run(PA, [0, 1], 1).trace[39].toFixed(2));
console.log('== trace none input A:', run(PA, [0, 0], 1).trace.slice(0, 6).map(function (v) { return v.toFixed(2); }).join(' '), '... last', run(PA, [0, 0], 1).trace[39].toFixed(2));
