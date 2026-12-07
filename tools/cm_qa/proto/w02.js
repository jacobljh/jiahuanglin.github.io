// w02.js — prototype for 02_efficient_coding widget 「把档位花在常见的信号上」 + prose / self-check numbers.
// Input contrast c ~ Laplace(0, b) truncated to [-1, 1]. A neuron has K output levels. Two codes:
//  linear: K equal-width bins on [-1, 1]; equalised: thresholds at the K-quantiles of the distribution the EYE assumes (b_eye).
// Noiseless: information per response = output entropy H = -Σ p_k log2 p_k ≤ log2 K. "levels used" = levels with p > 1%.
'use strict';
function lapCdf(x, b) { var F = x < 0 ? 0.5 * Math.exp(x / b) : 1 - 0.5 * Math.exp(-x / b); var lo = 0.5 * Math.exp(-1 / b), hi = 1 - 0.5 * Math.exp(-1 / b); return (F - lo) / (hi - lo); }
function lapQ(p, b) { var lo = 0.5 * Math.exp(-1 / b), hi = 1 - 0.5 * Math.exp(-1 / b), F = lo + p * (hi - lo); return F < 0.5 ? b * Math.log(2 * F) : -b * Math.log(2 * (1 - F)); }
function probs(th, b) { var p = [], prev = 0; for (var k = 0; k <= th.length; k++) { var c = k < th.length ? lapCdf(th[k], b) : 1; p.push(c - prev); prev = c; } return p; }
function H(p) { var h = 0; p.forEach(function (q) { if (q > 1e-12) h -= q * Math.log2(q); }); return h; }
function used(p) { return p.filter(function (q) { return q > 0.01; }).length; }
function w02(b, be, K) {
  var lin = [], eq = [];
  for (var k = 1; k < K; k++) { lin.push(-1 + 2 * k / K); eq.push(lapQ(k / K, be)); }
  var pl = probs(lin, b), pe = probs(eq, b);
  return { lin: H(pl), linUsed: used(pl), eq: H(pe), eqUsed: used(pe), max: Math.log2(K), pl: pl, pe: pe };
}
function show(lbl, b, be, K) { var o = w02(b, be, K); console.log(lbl.padEnd(14), 'b', b, 'eye', be, 'K', K, '| linear', o.lin.toFixed(2), 'bit used', o.linUsed, 'waste', (o.max - o.lin).toFixed(2), '| equalised', o.eq.toFixed(2), 'used', o.eqUsed, 'waste', (o.max - o.eq).toFixed(2), '| max', o.max.toFixed(2)); return o; }
console.log('== presets');
show('晴天', 0.3, 0.3, 16);
var fog = show('雾天', 0.08, 0.08, 16);
show('雾天眼睛到晴天', 0.3, 0.08, 16);
show('只有 4 档', 0.3, 0.3, 4);
show('晴天眼睛到雾天', 0.08, 0.3, 16);
console.log('fog linear level probs:', fog.pl.map(function (q) { return q.toFixed(3); }).join(' '));
console.log('== prose: K=4 example p=(0.7,0.1,0.1,0.1):', H([0.7, 0.1, 0.1, 0.1]).toFixed(3), ' uniform', H([0.25, 0.25, 0.25, 0.25]).toFixed(3));
console.log('== prose: log2 16 =', Math.log2(16), ' log2 4 =', Math.log2(4));
console.log('== prose: fog fraction of |c| < 0.125 (inner two linear bins):', (lapCdf(0.125, 0.08) - lapCdf(-0.125, 0.08)).toFixed(3));
console.log('== self-check 1: K 8, only 4 levels used equally -> H', H([0.25, 0.25, 0.25, 0.25]).toFixed(2), 'max', Math.log2(8).toFixed(2), 'waste', (3 - 2).toFixed(2));
console.log('== self-check 2: p = (0.5, 0.25, 0.25):', H([0.5, 0.25, 0.25]).toFixed(3), ' log2 3 =', Math.log2(3).toFixed(3));
console.log('== self-check 3: eye tuned to sunny (0.3) in fog (0.08), K 16 -> equalised', w02(0.08, 0.3, 16).eq.toFixed(2), 'used', w02(0.08, 0.3, 16).eqUsed);
// sweep: info of the fog-tuned eye as the world widens
[0.08, 0.12, 0.2, 0.3, 0.5].forEach(function (b) { var o = w02(b, 0.08, 16); console.log('eye 0.08 world', b, 'eq', o.eq.toFixed(2), 'lin', o.lin.toFixed(2)); });
