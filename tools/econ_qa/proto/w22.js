// proto for lesson 22 widget: lognormal incomes + flat tax + equal lump-sum transfer, with leak (lambda) and shrink (e)
// run: node tools/econ_qa/proto/w22.js
'use strict';
var N = 100;

// ---- Acklam's rational approximation of the inverse normal CDF (rel. error < 1.15e-9) ----
var A = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
var B = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
var C = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
var D = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
function invnorm(p) {
  var q, r, plow = 0.02425, phigh = 1 - plow;
  if (p <= 0 || p >= 1) return NaN;
  if (p < plow) { q = Math.sqrt(-2 * Math.log(p)); return (((((C[0]*q+C[1])*q+C[2])*q+C[3])*q+C[4])*q+C[5]) / ((((D[0]*q+D[1])*q+D[2])*q+D[3])*q+1); }
  if (p > phigh) { q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((C[0]*q+C[1])*q+C[2])*q+C[3])*q+C[4])*q+C[5]) / ((((D[0]*q+D[1])*q+D[2])*q+D[3])*q+1); }
  q = p - 0.5; r = q * q;
  return (((((A[0]*r+A[1])*r+A[2])*r+A[3])*r+A[4])*r+A[5])*q / (((((B[0]*r+B[1])*r+B[2])*r+B[3])*r+B[4])*r+1);
}

// ---- high-precision reference Phi via Simpson on the pdf (test only) ----
function Phi(x) {
  var n = 20000, a = 0, b = Math.abs(x), h = (b - a) / n, s = 0;
  function f(t) { return Math.exp(-t*t/2) / Math.sqrt(2*Math.PI); }
  s = f(a) + f(b);
  for (var i = 1; i < n; i++) s += f(a + i*h) * (i % 2 ? 4 : 2);
  var half = s * h / 3;
  return x >= 0 ? 0.5 + half : 0.5 - half;
}

// ---- the model ----
function zs() { var z = []; for (var q = 1; q <= N; q++) z.push(invnorm((q - 0.5) / N)); return z; }
var Z = zs();
function incomes(sigma) {            // pre-tax incomes, normalised to mean 100 (示意 index units)
  var raw = Z.map(function (z) { return Math.exp(sigma * z); });
  var m = raw.reduce(function (a, b) { return a + b; }, 0) / N;
  return raw.map(function (v) { return 100 * v / m; });
}
function post(y, tau, lam, e) {       // y' = (1-tau)(1-e tau) y + (1-lam) tau (1-e tau) mean(y)
  var ys = y.map(function (v) { return v * (1 - e * tau); });
  var ms = ys.reduce(function (a, b) { return a + b; }, 0) / N;
  return ys.map(function (v) { return (1 - tau) * v + (1 - lam) * tau * ms; });
}
function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
function lorenz(y) {                  // y sorted ascending already (post-tax stays monotone since slope>0); return cumulative shares incl. 0
  var tot = sum(y), c = 0, L = [0];
  for (var i = 0; i < y.length; i++) { c += y[i]; L.push(c / tot); }
  return L;
}
function gini(y) { var L = lorenz(y), area = 0; for (var i = 1; i < L.length; i++) area += (L[i-1] + L[i]) / 2 / N; return 1 - 2 * area; }
function share(y, from, to) { var t = sum(y), s = 0; for (var i = from; i < to; i++) s += y[i]; return s / t; }
function stats(sigma, tau, lam, e) {
  var y = incomes(sigma), y2 = post(y, tau, lam, e);
  var m0 = sum(y) / N, m1 = sum(y2) / N;
  var b0 = sum(y.slice(0, 50)) / 50, b1 = sum(y2.slice(0, 50)) / 50;
  var gainers = 0; for (var i = 0; i < N; i++) if (y2[i] > y[i] + 1e-12) gainers++;
  return { g0: gini(y), g1: gini(y2), top0: share(y, 90, 100), top1: share(y2, 90, 100), bot0: share(y, 0, 50), bot1: share(y2, 0, 50),
           dMean: m1 / m0 - 1, dBot: b1 / b0 - 1, gainers: gainers, m0: m0, m1: m1, b0: b0 };
}

// ================= tests =================
var worst = 0;
[1e-6, 1e-3, 0.01, 0.02425, 0.025, 0.1, 0.3, 0.5, 0.7, 0.9, 0.975, 0.99, 0.999, 1 - 1e-6].forEach(function (p) {
  var z = invnorm(p), back = Phi(z); var err = Math.abs(back - p) / Math.min(p, 1 - p); worst = Math.max(worst, err);
});
console.log('invnorm round-trip worst rel. err =', worst.toExponential(2));
console.log('z(0.5)=', invnorm(0.5).toFixed(6), ' z(0.975)=', invnorm(0.975).toFixed(6), '(1.959964)  z(0.995)=', invnorm(0.995).toFixed(6), '(2.575829)  z(0.9)=', invnorm(0.9).toFixed(6), '(1.281552)');
var symm = 0; for (var i = 0; i < N; i++) symm = Math.max(symm, Math.abs(Z[i] + Z[N-1-i])); console.log('symmetry max |z_i + z_{N-1-i}| =', symm.toExponential(2));

console.log('\nGini: discrete(N=100) vs theory 2*Phi(sigma/sqrt2)-1 ; top10 / bottom50 vs theory');
[0.3, 0.4, 0.6, 0.9, 1.0, 1.2].forEach(function (s) {
  var y = incomes(s), g = gini(y), th = 2 * Phi(s / Math.SQRT2) - 1;
  var top10th = 1 - Phi(invnorm(0.9) - s), bot50th = Phi(-s);
  console.log('sigma', s, 'gini', g.toFixed(4), 'theory', th.toFixed(4), 'top10', share(y, 90, 100).toFixed(4), 'th', top10th.toFixed(4), 'bot50', share(y, 0, 50).toFixed(4), 'th', bot50th.toFixed(4));
});

console.log('\nIdentities (sigma, tau, lam, e): gini1 = G(1-tau)/(1-lam*tau) ; mean ratio = (1-e tau)(1-lam tau) ; bottom-half critical leak');
[[0.6,0.3,0.2,0.1],[0.6,0.3,0.5,0],[0.9,0.4,0.6,0.3],[0.3,0.5,0,0.5],[1.2,0.5,0.6,0.5],[0.6,0.3,1,0]].forEach(function (c) {
  var s = c[0], tau = c[1], lam = c[2], e = c[3], st = stats(s, tau, lam, e);
  var y = incomes(s), G = st.g0;
  var predG = G * (1 - tau) / (1 - lam * tau), predM = (1 - e * tau) * (1 - lam * tau) - 1;
  var sb = sum(y.slice(0, 50)) / 50 / 100;               // bottom-half mean / overall mean
  var lamStar = 1 - sb * (1 + e / (1 - e * tau));
  // direct bottom-half change prediction
  var predBot = ((1 - e * tau) * ((1 - tau) * sb * 100 + (1 - lam) * tau * 100)) / (sb * 100) - 1;
  // break-even income and percentile
  var ystar = (1 - e * tau) * (1 - lam) * tau * 100 / (1 - (1 - e * tau) * (1 - tau)); var cnt = 0; y.forEach(function (v) { if (v < ystar) cnt++; });
  console.log(JSON.stringify(c), 'G1', st.g1.toFixed(5), 'pred', predG.toFixed(5), '| dMean', st.dMean.toFixed(5), 'pred', predM.toFixed(5), '| dBot', st.dBot.toFixed(5), 'pred', predBot.toFixed(5), '| lam*', lamStar.toFixed(3), '| gainers', st.gainers, 'pred', cnt, '| yStar', ystar.toFixed(1));
});

console.log('\nKey cases (default sigma .6 tau .30)');
[['baseline  lam.20 e.10', 0.6, 0.3, 0.2, 0.1], ['no leak   lam0 e0', 0.6, 0.3, 0, 0], ['leak 50%   lam.5 e0', 0.6, 0.3, 0.5, 0], ['leak 50%+e.1', 0.6, 0.3, 0.5, 0.1], ['sigma .3 baseline', 0.3, 0.3, 0.2, 0.1], ['sigma 1.0 baseline', 1.0, 0.3, 0.2, 0.1], ['sigma 1.0 leak 50%', 1.0, 0.3, 0.5, 0]].forEach(function (c) {
  var st = stats(c[1], c[2], c[3], c[4]);
  console.log(c[0], '| G', st.g0.toFixed(3), '->', st.g1.toFixed(3), '| top10', (100*st.top0).toFixed(1), '->', (100*st.top1).toFixed(1), '| bot50', (100*st.bot0).toFixed(1), '->', (100*st.bot1).toFixed(1), '| dBot', (100*st.dBot).toFixed(1) + '%', '| dMean', (100*st.dMean).toFixed(1) + '%', '| gainers', st.gainers);
});
