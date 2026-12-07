// w11.js — prototype for lesson 11 「读出来的，有几分来自大脑」: Bayesian decoding of a 16-pixel 1-D image.
// true x drawn with smoothness ℓtrue 3 (smoothed white noise, seed 21); channels y = W x + σ n, W N×16 ~ N(0,1/16);
// prior N(0, Σ), Σij = exp(−(i−j)²/2ℓ²) (+1e-4 on the diagonal); posterior precision P = Σ⁻¹ + WᵀW/σ², mean P⁻¹Wᵀy/σ².
// KPIs: relative error ‖m−x‖/‖x‖, share of uncertainty removed by the data 1 − tr(P⁻¹)/tr(Σ), roughness mean|Δm|.
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function inv(M) { var n = M.length, A = M.map(function (r, i) { return r.concat(M.map(function (_, j) { return i === j ? 1 : 0; })); }); for (var c = 0; c < n; c++) { var p = c; for (var r2 = c + 1; r2 < n; r2++) if (Math.abs(A[r2][c]) > Math.abs(A[p][c])) p = r2; var tmp = A[c]; A[c] = A[p]; A[p] = tmp; var d = A[c][c]; for (var j = 0; j < 2 * n; j++) A[c][j] /= d; for (r2 = 0; r2 < n; r2++) if (r2 !== c) { var f = A[r2][c]; for (j = 0; j < 2 * n; j++) A[r2][j] -= f * A[c][j]; } } return A.map(function (r) { return r.slice(n); }); }
function w11(N, sigma, ellPrior, ellTrue, seed) {
  var D = 16, r = lcg(seed), i, j, k;
  function cov(ell) { var S = []; for (i = 0; i < D; i++) { S.push([]); for (j = 0; j < D; j++) S[i].push(Math.exp(-(i - j) * (i - j) / (2 * ell * ell)) + (i === j ? 1e-4 : 0)); } return S; }
  var wn = []; for (i = 0; i < D + 12; i++) wn.push(gauss(r)); var x = [];
  for (i = 0; i < D; i++) { var s = 0, z = 0; for (k = 0; k < D + 12; k++) { var g = Math.exp(-(i + 6 - k) * (i + 6 - k) / (2 * ellTrue * ellTrue / 2)); s += g * wn[k]; z += g * g; } x.push(s / Math.sqrt(z)); }
  var W = []; for (k = 0; k < N; k++) { W.push([]); for (i = 0; i < D; i++) W[k].push(gauss(r) / Math.sqrt(D)); }
  var y = W.map(function (w) { return w.reduce(function (s, v, i2) { return s + v * x[i2]; }, 0) + sigma * gauss(r); });
  var S = cov(ellPrior), Si = inv(S), Pm = [];
  for (i = 0; i < D; i++) { Pm.push([]); for (j = 0; j < D; j++) { var a = Si[i][j]; for (k = 0; k < N; k++) a += W[k][i] * W[k][j] / (sigma * sigma); Pm[i].push(a); } }
  var C = inv(Pm), b = []; for (i = 0; i < D; i++) { var t = 0; for (k = 0; k < N; k++) t += W[k][i] * y[k] / (sigma * sigma); b.push(t); }
  var m = C.map(function (row) { return row.reduce(function (s, v, j2) { return s + v * b[j2]; }, 0); });
  var err = 0, ex = 0, trC = 0, trS = 0; for (i = 0; i < D; i++) { err += (m[i] - x[i]) * (m[i] - x[i]); ex += x[i] * x[i]; trC += C[i][i]; trS += S[i][i]; }
  var rough = 0, roughX = 0; for (i = 1; i < D; i++) { rough += Math.abs(m[i] - m[i - 1]); roughX += Math.abs(x[i] - x[i - 1]); }
  return { relErr: Math.sqrt(err / ex), share: 1 - trC / trS, rough: rough / (D - 1), roughX: roughX / (D - 1), x: x, m: m, sd: Math.sqrt(trC / D), out: x.filter(function (v, i2) { return Math.abs(v - m[i2]) > Math.sqrt(C[i2][i2]); }).length };
}
var f3 = function (v) { return v.toFixed(3); };
[[64, 0.1, 3], [8, 1.0, 3], [8, 1.0, 6], [8, 1.0, 1], [32, 0.3, 3], [64, 0.1, 8], [64, 0.1, 1], [64, 0.1, 2], [64, 0.1, 4], [64, 0.1, 5], [64, 0.1, 6], [16, 0.1, 3], [16, 0.1, 8], [4, 0.1, 3], [64, 1.5, 3], [64, 0.5, 3], [8, 1.0, 2]].forEach(function (c) {
  var o = w11(c[0], c[1], c[2], 3, 21);
  console.log('N ' + c[0] + ' σ ' + c[1] + ' ℓ ' + c[2] + ': err ' + f3(o.relErr) + ' share ' + f3(o.share) + ' rough ' + f3(o.rough) + ' (true rough ' + f3(o.roughX) + ') mean post sd ' + f3(o.sd) + ' pixels outside ±1sd ' + o.out);
});
// self-check: one pixel, prior variance 1, one channel with gain 1 and noise σ
[0.5, 1, 2].forEach(function (s) { var post = 1 / (1 + 1 / (s * s)); console.log('1-D: σ ' + s + ' posterior var ' + f3(post) + ' share removed ' + f3(1 - post) + ' weight on data ' + f3(1 / (1 + s * s))); });
console.log('Kay 2008 chance 1/120 =', (100 / 120).toFixed(2) + '%', ' 110/120 =', (110 / 120 * 100).toFixed(1) + '%', ' 86/120 =', (86 / 120 * 100).toFixed(1) + '%');
