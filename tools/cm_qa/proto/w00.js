// w00.js — prototype for 00_orientation widget 「尖锐的理论，含糊的理论」 + self-check numbers (same model as spec_check1 W00).
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function npdf(x, m, s) { return Math.exp(-(x - m) * (x - m) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)); }
function data(seed, N) { var r = lcg(seed), xs = []; for (var i = 0; i < N; i++) xs.push(Math.max(0, Math.min(100, 60 + 8 * gauss(r)))); return xs; }
function post(xs, n, muS, w) { var s = Math.sqrt(w * w + 64), lo = 0; for (var i = 0; i < n; i++) lo += Math.log(npdf(xs[i], muS, s) / 0.01); return { p: 1 / (1 + Math.exp(-lo)), lo: lo, per: lo / n, dens: npdf(60, muS, s) }; }
var xs = data(7, 40);
console.log('first 10 data', xs.slice(0, 10).map(function (x) { return x.toFixed(1); }).join(' '));
[[60, 5], [30, 5], [60, 30], [60, 40], [50, 5]].forEach(function (c) {
  console.log('muS ' + c[0] + ' w ' + c[1] + ': ' + [1, 3, 5, 10, 20, 40].map(function (n) { var o = post(xs, n, c[0], c[1]); return 'n' + n + ' P ' + o.p.toFixed(3) + ' log10BF ' + (o.lo / Math.LN10).toFixed(2); }).join(' | ') + ' | dens@60 ' + post(xs, 1, c[0], c[1]).dens.toFixed(3) + ' per-obs(10) ' + post(xs, 10, c[0], c[1]).per.toFixed(2));
});
[8, 9].forEach(function (sd) { var x2 = data(sd, 40); console.log('seed ' + sd + ' sharp-right n10 P ' + post(x2, 10, 60, 5).p.toFixed(3) + ' n3 ' + post(x2, 3, 60, 5).p.toFixed(3) + ' wide n10 ' + post(x2, 10, 60, 30).p.toFixed(3)); });
console.log('SC1: BF 4 per obs, 3 obs: odds', Math.pow(4, 3), 'P', (64 / 65).toFixed(3), '| one obs P', (4 / 5).toFixed(3));
