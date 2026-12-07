// w10.js — prototype for lesson 10 「从选择里估参数」: two-armed bandit (0.8/0.2, reversal after trial floor(T/2)),
// simulated subject = Rescorla–Wagner + softmax (Q0 0.5), grid MLE α∈[0.02,0.98]×β∈[0.5,15] (25×25). Seeds 100+session.
// Reproduces spec_check2 W10 and prints every number used in the lesson prose and 自测.
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function sim(alpha, beta, T, seed) {
  var r = lcg(seed), Q = [0.5, 0.5], ch = [], rw = [], pA = 0.8, pB = 0.2;
  for (var t = 0; t < T; t++) {
    var pa = 1 / (1 + Math.exp(-beta * (Q[0] - Q[1]))), c = r() < pa ? 0 : 1, rew = r() < (c === 0 ? pA : pB) ? 1 : 0;
    Q[c] += alpha * (rew - Q[c]); ch.push(c); rw.push(rew);
    if (t === Math.floor(T / 2)) { var tmp = pA; pA = pB; pB = tmp; }
  }
  return { ch: ch, rw: rw };
}
function ll(alpha, beta, d) { var Q = [0.5, 0.5], L = 0; for (var t = 0; t < d.ch.length; t++) { var pa = 1 / (1 + Math.exp(-beta * (Q[0] - Q[1]))), p = d.ch[t] === 0 ? pa : 1 - pa; L += Math.log(Math.max(1e-12, p)); Q[d.ch[t]] += alpha * (d.rw[t] - Q[d.ch[t]]); } return L; }
var AG = [], BG = []; for (var i = 0; i < 25; i++) { AG.push(0.02 + i * (0.96 / 24)); BG.push(0.5 + i * (14.5 / 24)); }
function fit(d) { var best = { L: -1e18 }; AG.forEach(function (a) { BG.forEach(function (b) { var L = ll(a, b, d); if (L > best.L) best = { L: L, a: a, b: b }; }); }); return best; }
function f2(x) { return x.toFixed(2); }
function sessions(a, b, T) { return [1, 2, 3, 4, 5].map(function (s) { return fit(sim(a, b, T, 100 + s)); }); }
[[0.3, 5], [0.6, 3]].forEach(function (p) {
  [80, 200, 500].forEach(function (T) {
    var fs = sessions(p[0], p[1], T), as = fs.map(function (f) { return f.a; }), bs = fs.map(function (f) { return f.b; });
    console.log('true α ' + p[0] + ' β ' + p[1] + ' T ' + T + ': ' + fs.map(function (f) { return '(' + f2(f.a) + ', ' + f2(f.b) + ', LL ' + f2(f.L) + ')'; }).join(' ') +
      '  α range ' + f2(Math.min.apply(null, as)) + '–' + f2(Math.max.apply(null, as)) + '  β range ' + f2(Math.min.apply(null, bs)) + '–' + f2(Math.max.apply(null, bs)));
  });
});
var d = sim(0.3, 5, 80, 101), b = fit(d);
console.log('session 101 T80 best', f2(b.a), f2(b.b), 'LL', f2(b.L), '| truth', f2(ll(0.3, 5, d)), '| (0.7,3)', f2(ll(0.7, 3, d)), '| (0.1,10)', f2(ll(0.1, 10, d)));
// self-check numbers
console.log('LL of coin-flipper (β=0), 80 choices:', f2(80 * Math.log(0.5)));
console.log('best vs truth: ΔLL', f2(b.L - ll(0.3, 5, d)), 'likelihood ratio', f2(Math.exp(b.L - ll(0.3, 5, d))));
console.log('truth vs (0.1,10): ΔLL', f2(ll(0.3, 5, d) - ll(0.1, 10, d)), 'ratio', Math.exp(ll(0.3, 5, d) - ll(0.1, 10, d)).toFixed(0));
// softmax example: Q 0.7 vs 0.4, β 5 and β 2
[5, 2, 10].forEach(function (be) { console.log('P(choose Q=.7 over .4) β ' + be + ':', (1 / (1 + Math.exp(-be * 0.3))).toFixed(3)); });
// reward-sensitivity ρ vs β: rewards scaled by ρ → Q-differences scale by ρ → same as β·ρ
(function () { var d2 = sim(0.3, 5, 200, 102); function llr(a, be, rho) { var Q = [0.5 * rho, 0.5 * rho], L = 0; for (var t = 0; t < d2.ch.length; t++) { var pa = 1 / (1 + Math.exp(-be * (Q[0] - Q[1]))), p = d2.ch[t] === 0 ? pa : 1 - pa; L += Math.log(p); Q[d2.ch[t]] += a * (rho * d2.rw[t] - Q[d2.ch[t]]); } return L; }
  console.log('ρ·β invariance: LL(α.3, β5, ρ1) ' + llr(0.3, 5, 1).toFixed(4) + '  LL(α.3, β2.5, ρ2) ' + llr(0.3, 2.5, 2).toFixed(4)); })();
// RW update example: Q 0.5, α 0.3, reward 1 → ?
console.log('RW: 0.5 + 0.3·(1−0.5) =', (0.5 + 0.3 * 0.5).toFixed(2), ' then no reward: ', (0.65 + 0.3 * (0 - 0.65)).toFixed(3));
// 自测 extra: sensitivity halved → Q difference 0.3 → 0.15 at β 5
console.log('P(.7 vs .4) with rewards counted ×0.5 (diff .15), β 5:', (1 / (1 + Math.exp(-5 * 0.15))).toFixed(3), ' == β 2.5 with diff .3:', (1 / (1 + Math.exp(-2.5 * 0.3))).toFixed(3));
