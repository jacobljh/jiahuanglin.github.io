// w07.js — prototype of W07 「平均出来的形状」 (lesson 07). Same model code as the widget; reproduces spec_check_b W07.
// Outline r(θ) = 1 + Σ_{k=2..6} (a_k cos kθ + b_k sin kθ); coefficient vector c (10 numbers: c[2(k−2)] = a_k, c[2(k−2)+1] = b_k).
// World 甲 mean μA, world 乙 mean μB; a member = μ + 0.12·N(0,1) per coefficient. Shapes shown are always world 甲's members.
// Composite of n members = coefficient-wise mean. Viewer's prototype = mean of the world(s) seen (甲 / 乙 / both = midpoint).
// Distance Dist = √(Σ Δc² / 2) = RMS over θ of the radius difference between the two outlines. Rating = exp(−Dist²/(2·0.15²)).
// KPIs average 100 seeded batches (seeds 1..100); the drawn batch uses the 「换一批」 seed.
'use strict';
var NC = 10, SD = 0.12, WID = 0.15, NB = 100;
var MU_A = [0.10, 0, 0.05, 0, 0, 0.04, 0, 0, 0, 0], MU_B = [-0.06, 0.08, 0, 0.06, 0.05, 0, 0, 0, 0, 0];
function lcg(seed) { var s = seed >>> 0; return function () { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = 0; while (u === 0) u = r(); var v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function proto(viewer) { var p = [], i; for (i = 0; i < NC; i++) p.push(viewer === 'A' ? MU_A[i] : (viewer === 'B' ? MU_B[i] : (MU_A[i] + MU_B[i]) / 2)); return p; }
function dist(c, p) { var s = 0, i; for (i = 0; i < NC; i++) s += (c[i] - p[i]) * (c[i] - p[i]); return Math.sqrt(s / 2); }
function rate(d) { return Math.exp(-d * d / (2 * WID * WID)); }
function batch(n, seed) { // members of world 甲 and their composite; RNG order member-major, as spec_check_b
  var R = lcg(seed), mem = [], comp = [], j, i; for (i = 0; i < NC; i++) comp.push(0);
  for (j = 0; j < n; j++) { var c = []; for (i = 0; i < NC; i++) { var v = MU_A[i] + SD * gauss(R); c.push(v); comp[i] += v / n; } mem.push(c); }
  return { mem: mem, comp: comp };
}
function stats(n, viewer) {
  var p = proto(viewer), sr = 0, sd = 0, s1 = 0, beat = 0, s;
  for (s = 1; s <= NB; s++) {
    var b = batch(n, s), d = dist(b.comp, p), r = rate(d), k, below = 0;
    sr += r; sd += d; s1 += rate(dist(batch(1, s).comp, p));
    for (k = 0; k < n; k++) if (rate(dist(b.mem[k], p)) < r) below++;
    beat += n > 1 ? below / n : 0;
  }
  return { rating: sr / NB, dist: sd / NB, single: s1 / NB, beat: beat / NB };
}
if (require.main === module) {
  var f3 = function (x) { return x.toFixed(3); }, f2 = function (x) { return x.toFixed(2); }, pct = function (x) { return (100 * x).toFixed(0) + '%'; };
  ['A', 'B', 'both'].forEach(function (v) {
    console.log('viewer ' + v + ': ' + [1, 2, 4, 8, 16, 32].map(function (n) { var st = stats(n, v); return 'n=' + n + ' rating ' + f3(st.rating) + ' dist ' + f3(st.dist) + ' single ' + f3(st.single) + ' beats ' + pct(st.beat); }).join(' | '));
  });
  // self-check numbers
  var a32 = stats(32, 'A'), b32 = stats(32, 'B'), m32 = stats(32, 'both');
  console.log('presets: 单个 A n=1', f2(stats(1, 'A').rating), ' 32 A', f2(a32.rating), ' 32 B', f2(b32.rating), ' 32 both', f2(m32.rating));
  console.log('prototype distances: A↔B', f3(dist(MU_A, MU_B)), ' A↔mid', f3(dist(MU_A, proto('both'))), ' rating of the exact world-甲 mean by B viewer', f3(rate(dist(MU_A, MU_B))), ' by both viewer', f3(rate(dist(MU_A, proto('both')))));
  console.log('B viewer n=32 single', f2(b32.single), ' ratio composite/single', f2(b32.rating / b32.single), ' A viewer ratio', f2(a32.rating / a32.single));
  // golden-ratio arithmetic quoted in prose (FACTS 7.3): 1.34 vs ~1.618, Parthenon ~1.72
  console.log('1.618/1.34 =', f2(1.618 / 1.34), ' (1.618-1.34)/1.618 =', pct((1.618 - 1.34) / 1.618));
}
module.exports = { batch: batch, stats: stats, proto: proto, dist: dist, rate: rate };
// Spearman–Brown (maths, derived on the page): reliability of the mean of k judges whose pairwise agreement is r̄:
// R_k = k·r̄ / (1 + (k − 1)·r̄); judges needed for a target R: k = R(1 − r̄) / (r̄(1 − R)). The r̄ values are HYPOTHETICAL (FACTS has no pairwise numbers).
if (require.main === module) {
  var SB = function (k, r) { return k * r / (1 + (k - 1) * r); }, need = function (R, r) { return R * (1 - r) / (r * (1 - R)); };
  console.log('SB: r=0.3 k=20 →', SB(20, 0.3).toFixed(3), ' r=0.3 k=1 →', SB(1, 0.3).toFixed(2), ' r=0.3 k=5 →', SB(5, 0.3).toFixed(3));
  console.log('need for R=0.9: r=0.2 →', need(0.9, 0.2).toFixed(1), ' r=0.3 →', need(0.9, 0.3).toFixed(1), ' check SB(36,0.2)=', SB(36, 0.2).toFixed(3));
}
