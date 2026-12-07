// w16.js — prototype of the lesson-16 widget (抗体的进化) and the self-check arithmetic.
// Antigen = L-bit string from a seeded LCG; repertoire = R random L-bit receptors; affinity = number of matching bits.
// Each round: sort by affinity, keep the top 10% (parents kept unmutated), fill the rest with offspring of the kept cells,
// each bit flipped with prob μ (somatic hypermutation, 示意). Second infection: 100 slots of a fresh repertoire (same seed)
// are memory cells = the top 20 cells at the end of the first infection (each ×5). Variant: k bits of the antigen flipped.
// Typed-array version consumes the LCG in the same order as spec_check3.js, so seed-77 numbers must match the spec.
'use strict';
function lcg(sd) { var s = sd >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function immune(L, R, rounds, mu, seed, memory, variantBits) {
  var r = lcg(seed), ag = new Uint8Array(L), i, j, k;
  for (j = 0; j < L; j++) ag[j] = r() < 0.5 ? 1 : 0;
  var pop = []; for (i = 0; i < R; i++) { var c = new Uint8Array(L); for (j = 0; j < L; j++) c[j] = r() < 0.5 ? 1 : 0; pop.push(c); }
  if (variantBits) { var r2 = lcg(seed * 7 + 3), flipped = 0, used = {}; while (flipped < variantBits) { var pos = Math.floor(r2() * L); if (!used[pos]) { used[pos] = 1; ag[pos] = 1 - ag[pos]; flipped++; } } }
  if (memory) for (i = 0; i < memory.n && i < R; i++) pop[i] = memory.cells[i % memory.cells.length].slice();
  function aff(c) { var a = 0; for (var q = 0; q < L; q++) if (c[q] === ag[q]) a++; return a; }
  var keep = Math.max(1, Math.round(R * 0.1));
  var affs = pop.map(aff), best = [Math.max.apply(null, affs)], mean = [affs.reduce(function (a, b) { return a + b; }, 0) / R], reached = best[0] === L ? 0 : -1, hist0 = affs.slice();
  for (k = 1; k <= rounds; k++) {
    var idx = pop.map(function (_, q) { return q; }); idx.sort(function (a, b) { return affs[b] - affs[a] || a - b; });
    var sel = idx.slice(0, keep).map(function (q) { return pop[q]; }), nxt = [];
    for (i = 0; i < R; i++) { var p = sel[i % keep], ch = new Uint8Array(L); for (j = 0; j < L; j++) ch[j] = r() < mu ? 1 - p[j] : p[j]; nxt.push(ch); }
    for (i = 0; i < keep; i++) nxt[i] = sel[i].slice();
    pop = nxt; affs = pop.map(aff);
    var b = Math.max.apply(null, affs); best.push(b); mean.push(affs.reduce(function (a, c) { return a + c; }, 0) / R);
    if (b === L && reached < 0) reached = k;
  }
  var order = pop.map(function (_, q) { return q; }).sort(function (a, b) { return affs[b] - affs[a] || a - b; });
  return { best: best, mean: mean, reached: reached, top: order.slice(0, 20).map(function (q) { return pop[q]; }), affs: affs, hist0: hist0 };
}
module.exports = immune;
if (require.main === module) {
  var cases = [['μ=0', 1000, 0], ['μ=2%', 1000, 0.02], ['μ=20%', 1000, 0.2], ['μ=0.2%', 1000, 0.002], ['R=50 μ=2%', 50, 0.02], ['μ=5%', 1000, 0.05], ['μ=10%', 1000, 0.1], ['μ=1%', 1000, 0.01], ['R=5000 μ=2%', 5000, 0.02], ['R=20 μ=2%', 20, 0.02]];
  cases.forEach(function (c) { var x = immune(40, c[1], 30, c[2], 77); console.log(c[0] + ': r0=' + x.best[0] + ' r10=' + x.best[10] + ' r30=' + x.best[30] + ' full@' + x.reached + ' mean30=' + x.mean[30].toFixed(1)); });
  var first = immune(40, 1000, 30, 0.02, 77);
  for (var vb = 0; vb <= 10; vb += 1) { var s = immune(40, 1000, 30, 0.02, 77, { n: 100, cells: first.top }, vb); console.log('second infection, variant bits=' + vb + ': r0=' + s.best[0] + ' full@' + s.reached); }
  var C = function (n, k) { var c = 1; for (var i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; };
  var p30 = 0; for (var k = 30; k <= 40; k++) p30 += C(40, k); p30 /= Math.pow(2, 40);
  var p27 = 0; for (k = 27; k <= 40; k++) p27 += C(40, k); p27 /= Math.pow(2, 40);
  console.log('P(≥30/40)=' + p30.toExponential(2) + ' ; expected in R=1000: ' + (1000 * p30).toFixed(2) + ' ; R=50: ' + (50 * p30).toFixed(3) + ' ; P(none ≥30 in 50)=' + Math.pow(1 - p30, 50).toFixed(3) + ' ; P(none in 1000)=' + Math.pow(1 - p30, 1000).toFixed(3));
  console.log('P(≥27/40)=' + p27.toExponential(2) + ' ; R=50 expected ' + (50 * p27).toFixed(2));
  console.log('P(40/40)=' + (1 / Math.pow(2, 40)).toExponential(2) + ' ; 2^40=' + Math.pow(2, 40).toExponential(2));
  console.log('heavy-chain segments 44×27×6 =', 44 * 27 * 6);
  // seed spread
  var o = []; for (var sd = 1; sd <= 10; sd++) { var y = immune(40, 1000, 30, 0.02, sd); o.push(sd + ':' + y.best[0] + '/' + y.reached); } console.log('seeds 1-10 (r0/full@):', o.join(' '));
}
