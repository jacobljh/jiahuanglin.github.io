// w05.js — prototype of W05 「怎么排练习」 (lesson 05). Same model code as the widget (var-style, pasted into the IIFE).
// Contrast learner (spec_check_c W05 v2): K = 6 features; feature 0 carries the style (±D/2, D = 1), five are noise (σ = 1).
// Learner keeps weights w; on each item it compares the item with its (blurred, σm) memory of the previous item and applies the
// delta rule to the difference, target y_t − y_{t−1} ∈ {0, ±2}, η = 0.015. 并排: one of each style together (no blur, target 2).
// 乱给反馈: targets unrelated to the answer. Test on a fresh pair: P = Φ(w0·D/(√2·|w|)); ceiling Φ(D/√2) = 76.0%.
// One pass of T_MAX = 96 items per learner records the whole curve (prefix property: the state after t items is the T = t learner).
'use strict';
var K = 6, D = 1, ETA = 0.015, B = 6, NL = 300, TMAX = 96;
function lcg(seed) { var s = seed >>> 0; return function () { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = 0; while (u === 0) u = r(); var v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function erf(x) { var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
function Phi(z) { return 0.5 * (1 + erf(z / Math.SQRT2)); }
// returns per-item-count arrays acc[t], att[t] (t = 0..TMAX), averaged over NL learners, plus mean attention share per feature at each t
function runSched(sched, sm) {
  var acc = [], att = [], share = [], t, k, i;
  for (t = 0; t <= TMAX; t++) { acc.push(0); att.push(0); share.push([0, 0, 0, 0, 0, 0]); }
  for (i = 1; i <= NL; i++) {
    var R = lcg(i), w = [0, 0, 0, 0, 0, 0];
    var rec = function (tt) { var n2 = 0, q; for (q = 0; q < K; q++) n2 += w[q] * w[q]; var nw = Math.sqrt(n2);
      acc[tt] += nw > 0 ? Phi(w[0] * D / (Math.SQRT2 * nw)) : 0.5;
      for (q = 0; q < K; q++) share[tt][q] += n2 > 0 ? w[q] * w[q] / n2 : 1 / K;
      att[tt] += n2 > 0 ? w[0] * w[0] / n2 : 1 / K; };
    var item = function (y) { var x = [], q; x.push(y * D / 2 + gauss(R)); for (q = 1; q < K; q++) x.push(gauss(R)); return x; };
    var upd = function (d, tg) { var s = 0, q; for (q = 0; q < K; q++) s += w[q] * d[q]; var e = tg - s; for (q = 0; q < K; q++) w[q] += ETA * e * d[q]; };
    rec(0);
    if (sched === 'side') {
      for (t = 0; t < TMAX / 2; t++) { var a = item(1), b = item(-1), d = []; for (k = 0; k < K; k++) d.push(a[k] - b[k]); upd(d, 2); rec(2 * t + 1); rec(2 * t + 2); }
      // odd counts: a pair is shown together, so after 2t+1 items the learner still has the state after pair t (rec above uses post-pair state; fix below)
    } else {
      var prev = null, py = 0;
      for (t = 0; t < TMAX; t++) {
        var y = sched === 'blocked' ? (Math.floor(t / B) % 2 ? -1 : 1) : (t % 2 ? -1 : 1), x = item(y);
        if (prev) { var dd = []; for (k = 0; k < K; k++) dd.push(x[k] - (prev[k] + sm * gauss(R)));
          var tgt = sched === 'random' ? (R() < 0.5 ? 0 : (R() < 0.5 ? 2 : -2)) : y - py; upd(dd, tgt); }
        prev = x; py = y; rec(t + 1);
      }
    }
  }
  for (t = 0; t <= TMAX; t++) { acc[t] /= NL; att[t] /= NL; for (k = 0; k < K; k++) share[t][k] /= NL; }
  return { acc: acc, att: att, share: share };
}
function contrasts(sched, T) { // contrasts between different styles that come with correct feedback
  if (sched === 'side') return T / 2;
  if (sched === 'random') return 0;
  if (sched === 'interleaved') return T - 1;
  var c = 0, t; for (t = 1; t < T; t++) if (Math.floor(t / B) % 2 !== Math.floor((t - 1) / B) % 2) c++; return c;
}
if (require.main === module) {
  var pct = function (x) { return (100 * x).toFixed(1) + '%'; };
  var S = ['blocked', 'interleaved', 'side', 'random'], L = { blocked: '分块', interleaved: '交错', side: '并排', random: '乱给反馈' };
  var res = {}; S.forEach(function (s) { res[s] = runSched(s, 1); });
  [12, 24, 48, 96].forEach(function (T) { console.log('σm=1 T=' + T + ': ' + S.map(function (s) { return L[s] + ' ' + pct(res[s].acc[T]) + ' (attn ' + pct(res[s].att[T]) + ', contrasts ' + contrasts(s, T) + ')'; }).join(' | ')); });
  console.log('ceiling Φ(1/√2) =', pct(Phi(1 / Math.SQRT2)));
  // self-check 1: memory blur 2 at T = 48
  var r2 = {}; S.forEach(function (s) { r2[s] = runSched(s, 2); });
  console.log('σm=2 T=48: ' + S.map(function (s) { return L[s] + ' ' + pct(r2[s].acc[48]); }).join(' | '));
  var r0 = {}; S.forEach(function (s) { r0[s] = runSched(s, 0); });
  console.log('σm=0 T=48: ' + S.map(function (s) { return L[s] + ' ' + pct(r0[s].acc[48]); }).join(' | '));
  console.log('σm=1 T=24 share per feature (并排): ' + res.side.share[24].map(pct).join(' '));
  console.log('σm=1 T=24 share per feature (分块): ' + res.blocked.share[24].map(pct).join(' '));
  console.log('σm=1 T=96 attention: ' + S.map(function (s) { return L[s] + ' ' + pct(res[s].att[96]); }).join(' | '));
  console.log('Kornell & Bjork chance 1/12 =', pct(1 / 12));
}
module.exports = { runSched: runSched, contrasts: contrasts, Phi: Phi };
