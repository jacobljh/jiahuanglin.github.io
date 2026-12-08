// w06.js — prototype of W06 「见得越多越喜欢吗」 (lesson 06). Same model code as the widget.
// Liking after m exposures: L(m) = q·(1 − e^(−m/τ)) − β·m, τ = 5, β = 0.01 (示意): a fluency gain that saturates minus a boredom term that grows.
// Peak (continuous) m* = τ·ln(q/(βτ)) when q > βτ; the widget reports the integer argmax over m = 0..300 (as spec_check_c).
// Canon (Cutting 2003, study 1 → study 6): a pair of pictures by the same kind of painter, both q = 1; common one seen 5 times before,
// rare one 3 times (示意). P(choose common) = 1/(1 + e^(−(L_c − L_r)/s)), s = 0.571 (calibrated so the baseline is 57%).
// Classroom: rare +k, common +1 whenever k > 0 (Cutting: rare 4×, common 1×).
'use strict';
var TAU = 5, BETA = 0.01, S = 0.571, EC = 5, ER = 3;
function L(m, q, beta) { beta = beta == null ? BETA : beta; return q * (1 - Math.exp(-m / TAU)) - beta * m; }
function peak(q, beta) { var b = -1e9, bm = 0, m; for (m = 0; m <= 300; m++) { var v = L(m, q, beta); if (v > b + 1e-12) { b = v; bm = m; } } return { m: bm, L: b }; }
function canon(k) { var ac = k > 0 ? 1 : 0, d = L(EC + ac, 1) - L(ER + k, 1); return 1 / (1 + Math.exp(-d / S)); }
if (require.main === module) {
  var f2 = function (x) { return (x >= 0 ? '+' : '') + x.toFixed(2); }, pct = function (x) { return (100 * x).toFixed(1) + '%'; };
  [[1, 3, 0, '刚见几次'], [1, 40, 0, '看到腻'], [1, 7, 4, '课堂上的名画'], [-0.3, 15, 0, '本来就不讨喜']].forEach(function (p) {
    var q = p[0], m = p[1], k = p[2];
    console.log(p[3] + ': L(m)=' + L(m, q).toFixed(2) + ' peak m=' + peak(q).m + ' (L=' + peak(q).L.toFixed(2) + ') canon=' + pct(canon(k)) + ' ΔL(+10)=' + f2(L(m + 10, q) - L(m, q)));
  });
  console.log('q=1: L(1) L(5) L(15) L(40) L(80) =', [1, 5, 15, 40, 80].map(function (m) { return L(m, 1).toFixed(2); }).join(' '));
  console.log('continuous m* q=1 =', (TAU * Math.log(1 / (BETA * TAU))).toFixed(2));
  console.log('canon k=0..8:', [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (k) { return k + ':' + pct(canon(k)); }).join(' '));
  // self-check: boredom twice as fast (β = 0.02)
  console.log('β=0.02: continuous m* =', (TAU * Math.log(1 / (0.02 * TAU))).toFixed(2), ' integer argmax', peak(1, 0.02).m, ' L(11)', L(11, 1, 0.02).toFixed(4), ' L(12)', L(12, 1, 0.02).toFixed(4), ' peak L', peak(1, 0.02).L.toFixed(2));
  // q threshold for a rising start: q > βτ = 0.05
  console.log('q=0.05 peak', peak(0.05).m, ' q=0.1 peak', peak(0.1).m, ' q=0.6 peak', peak(0.6).m, ' q=-0.3 L(15)', L(15, -0.3).toFixed(2), ' L(25)-L(15)', (L(25, -0.3) - L(15, -0.3)).toFixed(2));
  // Güçlütürk-style average trap (illustration, arithmetic only): 2/3 of viewers like simpler (liking = 1 − c), 1/3 like more complex (liking = c)
  // Not an inverted U by itself: the mixture of two linear groups is linear. Shown only to explain why we do NOT draw it with lines.
  console.log('mixture of 2/3 decreasing + 1/3 increasing lines at c=0,0.5,1:', [0, 0.5, 1].map(function (c) { return (2 / 3 * (1 - c) + 1 / 3 * c).toFixed(2); }).join(' '));
}
module.exports = { L: L, peak: peak, canon: canon };
