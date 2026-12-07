// w15.js — prototype of the lesson-15 widget (克隆能不能赢) and the self-check arithmetic.
// Hosts: 2 loci × 2 alleles → 4 haploid genotypes g ∈ {AB, Ab, aB, ab}; parasites: 4 types, matching alleles (type g infects only host g).
// Sexual hosts x_g: selection w_g = 1 − v·P_g, then random mating + recombination (r = 0.5 → linkage disequilibrium D halves each gen).
// Clone: fixed genotype AB; per-capita output 2·w_AB (no males) vs sexual 1·w_g. Total host number constant.
// Parasites: P_g' ∝ P_g·(1 + V·H_g), H_g = share of all hosts (sexual + clone) that are genotype g.
'use strict';
function redQueen(v, V, gens, c0, recomb) {
  var S = 1 - c0, C = c0, x = [0.3, 0.2, 0.2, 0.3], P = [0.4, 0.2, 0.2, 0.2], hist = [], pab = [];
  for (var t = 0; t < gens; t++) {
    var H = x.map(function (xi, g) { return S * xi + (g === 0 ? C : 0); });
    var w = P.map(function (p) { return Math.max(0, 1 - v * p); });
    var xs = x.map(function (xi, g) { return xi * w[g]; }); var ws = xs[0] + xs[1] + xs[2] + xs[3]; xs = xs.map(function (q) { return q / ws; });
    if (recomb) { var pA = xs[0] + xs[1], pB = xs[0] + xs[2], D = xs[0] * xs[3] - xs[1] * xs[2], D2 = D * 0.5; xs = [pA * pB + D2, pA * (1 - pB) - D2, (1 - pA) * pB - D2, (1 - pA) * (1 - pB) + D2]; }
    var S2 = S * ws, C2 = C * 2 * w[0], N = S2 + C2; S = S2 / N; C = C2 / N; x = xs;
    if (C < (global.EXT || 1e-9)) { C = 0; S = 1; }
    var Pn = P.map(function (p, g) { return p * (1 + V * H[g]); }), pt = Pn[0] + Pn[1] + Pn[2] + Pn[3]; P = Pn.map(function (p) { return p / pt; });
    hist.push(C); pab.push(P[0]);
  }
  var tail = hist.slice(-200), m = 0; for (var i = 0; i < tail.length; i++) m += tail[i];
  return { final: C, peak: Math.max.apply(null, hist), mean: m / tail.length, hist: hist, pab: pab };
}
module.exports = redQueen;
if (require.main === module) {
  var pr = function (lab, v, V, rec, g) { var r = redQueen(v, V, g || 3000, 0.01, rec); console.log(lab + ' v=' + v + ' V=' + V + (rec ? '' : ' NOREC') + ': final ' + (r.final * 100).toFixed(1) + '% peak ' + (r.peak * 100).toFixed(1) + '% mean200 ' + (r.mean * 100).toFixed(1) + '%'); return r; };
  [[0.1, 5], [0.3, 5], [0.5, 5], [0.7, 5], [0.9, 5], [0.95, 20], [0.9, 1], [0.9, 2], [0.9, 10], [0.9, 20], [0.5, 1], [0.5, 20], [0.0, 5]].forEach(function (a) { pr('', a[0], a[1], true); });
  [[0.9, 5], [0.95, 20], [0.5, 5], [0.7, 5]].forEach(function (a) { pr('', a[0], a[1], false); });
  // when does the clone reach >50% / >99% at v=0.1?
  var r = redQueen(0.1, 5, 3000, 0.01, true), g50 = r.hist.findIndex(function (c) { return c > 0.5; }), g99 = r.hist.findIndex(function (c) { return c > 0.99; });
  console.log('v=0.1: clone >50% at gen', g50 + 1, '>99% at gen', g99 + 1);
  r = redQueen(0, 5, 3000, 0.01, true); console.log('v=0: clone >50% at gen', r.hist.findIndex(function (c) { return c > 0.5; }) + 1);
  // peak timing at v=0.9 and 0.95/20
  [[0.9, 5], [0.95, 20], [0.7, 5]].forEach(function (a) { var q = redQueen(a[0], a[1], 3000, 0.01, true); console.log('v=' + a[0] + ' V=' + a[1] + ' peak at gen', q.hist.indexOf(q.peak) + 1, 'gone (<0.1%) at', q.hist.findIndex(function (c, i) { return i > q.hist.indexOf(q.peak) && c < 0.001; }) + 1); });
  // sweep curve
  var V = 5, s = []; for (var k = 0; k <= 19; k++) { var vv = k * 0.05; s.push(vv.toFixed(2) + ':' + (redQueen(vv, V, 3000, 0.01, true).mean * 100).toFixed(0)); } console.log('sweep V=5:', s.join(' '));
  // self-check: two-fold cost arithmetic (each female 2 offspring; sexual half sons)
  var t = 0, c = 0.01; while (c <= 0.5) { var o = c / (1 - c) * 2; c = o / (1 + o); t++; } console.log('Q1 clone 1% → >50% with pure 2× advantage: gen', t, ' log2(99)=', (Math.log(99) / Math.LN2).toFixed(2));
  console.log('two gens: 100 sexual (50F) → 100 → 100 offspring; 100 clones → 200 → 400');
}
// ---- page version (used by the lesson): extinction when the clone's share < 1e-6 (≈ fewer than one individual among a million hosts);
// long-run share = mean of gens 300..end (robust to slow cycles; the spec's "mean of last 200" depends on where a slow cycle ends).
if (require.main === module) {
  global.EXT = 1e-6;
  var lr = function (r) { var s = 0; for (var i = 300; i < r.hist.length; i++) s += r.hist[i]; return s / (r.hist.length - 300); };
  console.log('\n--- page version (EXT=1e-6, long-run = mean gens 300+) ---');
  [[0.1, 5], [0.4, 5], [0.5, 5], [0.6, 5], [0.7, 5], [0.9, 5], [0.95, 20]].forEach(function (a) {
    var r = redQueen(a[0], a[1], 3000, 0.01, true); var g99 = r.hist.findIndex(function (c) { return c > 0.99; }), ext = r.hist.findIndex(function (c) { return c === 0; }), pk = r.hist.indexOf(r.peak);
    console.log('v=' + a[0] + ' V=' + a[1] + ': final ' + (r.final * 100).toFixed(1) + '% peak ' + (r.peak * 100).toFixed(1) + '% (gen ' + (pk + 1) + ') long-run ' + (lr(r) * 100).toFixed(1) + '% >99% at ' + (g99 + 1) + ' extinct at ' + (ext + 1));
  });
  [[0.9, 5]].forEach(function (a) { var r = redQueen(a[0], a[1], 3000, 0.01, false); console.log('NOREC v=0.9: final ' + (r.final * 100).toFixed(1) + '% peak ' + (r.peak * 100).toFixed(1) + '% extinct at ' + (r.hist.findIndex(function (c) { return c === 0; }) + 1)); });
  console.log('invasion of rare sexuals into a full clone: clone output 2(1−v) vs ~1 → threshold v = 0.5; v=0.4 → ' + (2 * 0.6).toFixed(1) + ', v=0.6 → ' + (2 * 0.4).toFixed(1));
}
