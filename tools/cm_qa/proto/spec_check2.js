// spec_check2.js — node prototypes of the widget models for lessons 07–12 of 《计算心智》, plus the revised W06 cost model.
// run: node tools/cm_qa/proto/spec_check2.js   Deterministic (seeded LCG), no DOM.
'use strict';
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
var f2 = function (x) { return x.toFixed(2); }, f3 = function (x) { return x.toFixed(3); };
function hr(t) { console.log('\n=== ' + t); }

// ───────── W06 (revised) 什么时候值得想 ─────────
// 5×5 open grid, start (0,0), goal list [24,4,20,12,24,9,15], goal moves every K episodes, 300 episodes, each capped at 100 steps.
// MF: tabular Q-learning, ε=0.05 (seeded, ties broken at random), α=0.5, γ=0.9, reward 1 at the goal; no thinking cost.
// MB: knows the map and the goal; walks the shortest path; pays cPlan (in step-units) for every decision it plans.
// cost_MF = steps_MF; cost_MB = steps_MB × (1 + cPlan). Optional Dyna: k replayed transitions per real step (offline, free).
function w06(K, nEp, cPlan, eps, seed, replay) {
  var N = 5, S = 25, A = [[1, 0], [-1, 0], [0, 1], [0, -1]], r = lcg(seed), goals = [24, 4, 20, 12, 24, 9, 15];
  function step(s, a) { var x = s % N, y = (s / N) | 0, nx = Math.min(N - 1, Math.max(0, x + A[a][0])), ny = Math.min(N - 1, Math.max(0, y + A[a][1])); return ny * N + nx; }
  var Q = []; for (var s = 0; s < S; s++) Q.push([0, 0, 0, 0]);
  var mf = 0, mb = 0, model = {};
  for (var ep = 0; ep < nEp; ep++) {
    var g = goals[Math.floor(ep / K) % goals.length], st = 0, t = 0;
    while (st !== g && t < 100) {
      var a; if (r() < eps) a = Math.floor(r() * 4); else { var best = Math.max.apply(null, Q[st]), c = []; for (var b = 0; b < 4; b++) if (Q[st][b] >= best - 1e-12) c.push(b); a = c[Math.floor(r() * c.length)]; }
      var s2 = step(st, a), rew = s2 === g ? 1 : 0, mx = s2 === g ? 0 : Math.max.apply(null, Q[s2]);
      Q[st][a] += 0.5 * (rew + 0.9 * mx - Q[st][a]); model[st * 4 + a] = [s2, rew, s2 === g];
      for (var k = 0; k < replay; k++) { var keys = Object.keys(model), kk = keys[Math.floor(r() * keys.length)], m = model[kk], ps = Math.floor(kk / 4), pa = kk % 4; Q[ps][pa] += 0.5 * (m[1] + 0.9 * (m[2] ? 0 : Math.max.apply(null, Q[m[0]])) - Q[ps][pa]); }
      st = s2; t++; mf++;
    }
    if ((ep + 1) % K === 0) model = {};
    mb += (g % N) + ((g / N) | 0);
  }
  return { mf: mf, mb: mb, costMB: mb * (1 + cPlan) };
}
hr('W06 revised: 300 episodes, seed 11');
[[300, 3, '世界不变'], [10, 3, '目标常搬家'], [300, 0, '想一次不要钱'], [30, 3, '偶尔搬家']].forEach(function (c) {
  var o = w06(c[0], 300, c[1], 0.05, 11, 0), d = w06(c[0], 300, c[1], 0.05, 11, 10);
  console.log(c[2].padEnd(8), 'K=' + c[0], 'cPlan=' + c[1], 'MF cost ' + o.mf, 'MB cost ' + o.costMB, '→', o.mf < o.costMB ? 'habit wins' : 'planning wins', '| Dyna(10) MF steps ' + d.mf, '| break-even cPlan ' + f2(o.mf / o.mb - 1));
});

// ───────── W07 群体编码 (population vector, cosine tuning, Poisson-like noise, shared jitter) ─────────
// N neurons, preferred directions evenly spaced; rate = r0 + rmax·max(0, cos(θ−θp))... use full cosine with baseline: f = 20 + 20cos(θ−θp) Hz (≥0).
// count in a 0.5 s window ~ Gaussian(mean, var=mean) (Fano 1). Population vector = Σ (count − baseline·T)·unit(θp). Shared jitter: θ_eff = θ + J·g.
function w07(N, J, trials, seed) {
  var r = lcg(seed), errs = [], errOne = [], Tw = 0.5;
  for (var k = 0; k < trials; k++) {
    var th = 2 * Math.PI * r(), te = th + (J * Math.PI / 180) * gauss(r), x = 0, y = 0, best = -1e9, bestP = 0;
    for (var i = 0; i < N; i++) { var p = 2 * Math.PI * i / N, mu = (20 + 20 * Math.cos(te - p)) * Tw, c = Math.max(0, mu + Math.sqrt(mu) * gauss(r)); x += (c - 20 * Tw) * Math.cos(p); y += (c - 20 * Tw) * Math.sin(p); }
    var est = Math.atan2(y, x), e = Math.abs(((est - th + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * 180 / Math.PI; errs.push(e);
  }
  errs.sort(function (a, b) { return a - b; });
  return { median: errs[Math.floor(errs.length / 2)], mean: errs.reduce(function (a, b) { return a + b; }, 0) / errs.length };
}
// a single broadly tuned neuron cannot say which way: its rate is the same for θp±Δ (ambiguity); report that as a fact of the model
hr('W07 population vector: mean |error| (deg) over 400 trials, seed 5');
[0, 5].forEach(function (J) { console.log('shared jitter ' + J + '°:', [2, 4, 8, 16, 32, 64, 128].map(function (N) { return 'N' + N + ' ' + f2(w07(N, J, 400, 5).mean); }).join(' · ')); });
console.log('1/sqrt(N) check (J=0): err(16)/err(64) =', f2(w07(16, 0, 400, 5).mean / w07(64, 0, 400, 5).mean), '(≈2 expected)');

// ───────── W08 随机的反馈也能教 (backprop vs feedback alignment vs fixed hidden layer) ─────────
// data: x ∈ R^8 ~ N(0, I) (seeded, 200 samples); target y = T x, T (4×8) of rank 4; network y = W2 tanh(W1 x), hidden 3 (bottleneck).
// BP: δh = (W2ᵀ e) ⊙ (1 − h²); FA: δh = (B e) ⊙ (1 − h²) with a fixed random B (3×4); FIX: W1 frozen, only W2 learns. Full-batch GD, lr 0.05.
function mat(r, a, b, sc) { var M = []; for (var i = 0; i < a; i++) { M.push([]); for (var j = 0; j < b; j++) M[i].push(sc * gauss(r)); } return M; }
function w08(mode, steps, seed) {
  var r = lcg(seed), nIn = 8, nH = 3, nOut = 4, P = 200, X = mat(r, P, nIn, 1), T = mat(r, nOut, nIn, 0.5), Y = X.map(function (x) { return T.map(function (row) { return row.reduce(function (s, v, j) { return s + v * x[j]; }, 0); }); });
  var r2 = lcg(seed + 99), W1 = mat(r2, nH, nIn, 0.3), W2 = mat(r2, nOut, nH, 0.3), Bf = mat(r2, nH, nOut, 0.5), lr = 0.05, curve = [];
  function loss() { var L = 0; for (var p = 0; p < P; p++) { var h = W1.map(function (w) { return Math.tanh(w.reduce(function (s, v, j) { return s + v * X[p][j]; }, 0)); }); for (var o = 0; o < nOut; o++) { var yo = W2[o].reduce(function (s, v, j) { return s + v * h[j]; }, 0); L += (yo - Y[p][o]) * (yo - Y[p][o]); } } return L / P; }
  for (var t = 0; t <= steps; t++) {
    if (t % 50 === 0) curve.push(loss());
    var g1 = mat(lcg(1), nH, nIn, 0), g2 = mat(lcg(1), nOut, nH, 0);
    for (var p = 0; p < P; p++) {
      var x = X[p], h = W1.map(function (w) { return Math.tanh(w.reduce(function (s, v, j) { return s + v * x[j]; }, 0)); });
      var e = []; for (var o = 0; o < nOut; o++) e.push(W2[o].reduce(function (s, v, j) { return s + v * h[j]; }, 0) - Y[p][o]);
      for (o = 0; o < nOut; o++) for (var j = 0; j < nH; j++) g2[o][j] += e[o] * h[j] / P;
      if (mode !== 'FIX') for (j = 0; j < nH; j++) { var back = 0; for (o = 0; o < nOut; o++) back += (mode === 'BP' ? W2[o][j] : Bf[j][o]) * e[o]; var dh = back * (1 - h[j] * h[j]); for (var i = 0; i < nIn; i++) g1[j][i] += dh * x[i] / P; }
    }
    for (o = 0; o < nOut; o++) for (j = 0; j < nH; j++) W2[o][j] -= lr * g2[o][j];
    for (j = 0; j < nH; j++) for (i = 0; i < nIn; i++) W1[j][i] -= lr * g1[j][i];
  }
  // alignment angle between W2ᵀ (3×4) and B (3×4), as flattened vectors
  var dot = 0, na = 0, nb = 0; for (j = 0; j < nH; j++) for (o = 0; o < nOut; o++) { dot += W2[o][j] * Bf[j][o]; na += W2[o][j] * W2[o][j]; nb += Bf[j][o] * Bf[j][o]; }
  return { curve: curve, angle: Math.acos(dot / Math.sqrt(na * nb)) * 180 / Math.PI };
}
hr('W08 backprop vs feedback alignment vs frozen hidden layer: loss every 50 steps (seed 4)');
['BP', 'FA', 'FIX'].forEach(function (m) { var o = w08(m, 600, 4); console.log(m.padEnd(4), o.curve.map(f3).join(' '), m === 'FA' ? ' angle(W2ᵀ,B) ' + f2(o.angle) + '°' : ''); });
[7, 9].forEach(function (sd) { console.log('seed ' + sd + ': final BP ' + f3(w08('BP', 600, sd).curve.slice(-1)[0]) + ' FA ' + f3(w08('FA', 600, sd).curve.slice(-1)[0]) + ' FIX ' + f3(w08('FIX', 600, sd).curve.slice(-1)[0]) + ' FA angle ' + f2(w08('FA', 600, sd).angle)); });

// ───────── W09 惊讶度 (surprisal under n-gram models of a tiny fixed corpus) ─────────
var CORPUS = [
  '我 在 咖啡 里 加 了 奶 和 糖', '你 在 茶 里 加 了 奶 和 糖', '阿明 在 咖啡 里 加 了 糖', '我 在 粥 里 加 了 盐',
  '我 在 汤 里 加 了 盐 和 葱', '我 洗 了 衣服 和 袜子', '我 买 了 鞋 和 袜子', '我 在 抽屉 里 找 到 了 袜子',
  '咖啡 里 加 了 奶', '我 喝 了 咖啡', '我 喝 了 茶', '奶 和 糖 都 加 了', '我 在 面 里 加 了 葱 和 盐', '我 在 咖啡 里 加 了 奶'
].map(function (s) { return ('<s> ' + s + ' </s>').split(' '); });
function ngram(k, alpha) {
  var counts = {}, ctx = {}, V = {};
  CORPUS.forEach(function (w) { for (var i = 1; i < w.length; i++) { V[w[i]] = 1; var c = w.slice(Math.max(0, i - k), i).join(' '); counts[c + '|' + w[i]] = (counts[c + '|' + w[i]] || 0) + 1; ctx[c] = (ctx[c] || 0) + 1; } });
  var nV = Object.keys(V).length + 1; // +1 for unknown
  return function (hist, w) { var c = hist.slice(Math.max(0, hist.length - k)).join(' '); return ((counts[c + '|' + w] || 0) + alpha) / ((ctx[c] || 0) + alpha * nV); };
}
function surp(sentence, k, alpha) {
  var w = ('<s> ' + sentence).split(' '), P = ngram(k, alpha), out = [];
  for (var i = 1; i < w.length; i++) out.push([w[i], -Math.log2(P(w.slice(0, i), w[i]))]);
  return out;
}
hr('W09 surprisal (bits) per word; α = 0.1');
['我 在 咖啡 里 加 了 奶 和 糖', '我 在 咖啡 里 加 了 奶 和 袜子'].forEach(function (s) {
  [0, 1, 2].forEach(function (k) { var o = surp(s, k, 0.1), m = o.reduce(function (a, b) { return a + b[1]; }, 0) / o.length; console.log('k=' + k, o.map(function (p) { return p[0] + ' ' + f2(p[1]); }).join(' | '), ' mean ' + f2(m) + ' perplexity ' + f2(Math.pow(2, m))); });
});
// unigram rarity vs in-context surprisal for the last word
(function () { var u = ngram(0, 0.1); console.log('unigram P(糖)=' + f3(u([], '糖')) + ' P(袜子)=' + f3(u([], '袜子')) + ' P(盐)=' + f3(u([], '盐'))); })();

// ───────── W10 拟合一个人的参数 (two-armed bandit, Rescorla–Wagner + softmax, grid MLE) ─────────
function sim(alpha, beta, T, seed, pA, pB) {
  var r = lcg(seed), Q = [0.5, 0.5], ch = [], rw = [];
  for (var t = 0; t < T; t++) {
    var pa = 1 / (1 + Math.exp(-beta * (Q[0] - Q[1]))), c = r() < pa ? 0 : 1, rew = r() < (c === 0 ? pA : pB) ? 1 : 0;
    Q[c] += alpha * (rew - Q[c]); ch.push(c); rw.push(rew);
    if (t === Math.floor(T / 2)) { var tmp = pA; pA = pB; pB = tmp; }   // reversal halfway
  }
  return { ch: ch, rw: rw };
}
function ll(alpha, beta, d) { var Q = [0.5, 0.5], L = 0; for (var t = 0; t < d.ch.length; t++) { var pa = 1 / (1 + Math.exp(-beta * (Q[0] - Q[1]))), p = d.ch[t] === 0 ? pa : 1 - pa; L += Math.log(Math.max(1e-12, p)); Q[d.ch[t]] += alpha * (d.rw[t] - Q[d.ch[t]]); } return L; }
var AG = [], BG = []; for (var i = 0; i < 25; i++) { AG.push(0.02 + i * (0.96 / 24)); BG.push(0.5 + i * (14.5 / 24)); }
function fit(d) { var best = { L: -1e18 }; AG.forEach(function (a) { BG.forEach(function (b) { var L = ll(a, b, d); if (L > best.L) best = { L: L, a: a, b: b }; }); }); return best; }
hr('W10 parameter recovery: true α=0.3, β=5; reward probs 0.8/0.2 with a reversal at the midpoint; 5 simulated sessions each');
[80, 200, 500].forEach(function (T) {
  var fits = [1, 2, 3, 4, 5].map(function (s) { return fit(sim(0.3, 5, T, 100 + s, 0.8, 0.2)); });
  console.log('T=' + T + ':', fits.map(function (f) { return 'α ' + f2(f.a) + ' β ' + f2(f.b); }).join(' | '));
});
// trade-off: likelihood ridge — compare the best fit to a distant (α,β) pair on one 80-trial session
(function () { var d = sim(0.3, 5, 80, 101, 0.8, 0.2), b = fit(d); console.log('session 101 (T=80) best ' + f2(b.a) + '/' + f2(b.b) + ' LL ' + f2(b.L), ' | LL at (0.3,5) ' + f2(ll(0.3, 5, d)), ' | LL at (0.7,3) ' + f2(ll(0.7, 3, d)), ' | LL at (0.1,10) ' + f2(ll(0.1, 10, d))); })();
// choice accuracy of two different parameter sets (similar behaviour)
(function () { function acc(a, b) { var s = 0, n = 0; for (var k = 0; k < 20; k++) { var d = sim(a, b, 200, 500 + k, 0.8, 0.2); for (var t = 0; t < 200; t++) { var good = t <= 100 ? 0 : 1; if (d.ch[t] === good) s++; n++; } } return s / n; } console.log('share of choices on the better option (20 sessions × 200): α.15 β10 ' + f3(acc(0.15, 10)) + ' · α.6 β4 ' + f3(acc(0.6, 4)) + ' · α.3 β5 ' + f3(acc(0.3, 5))); })();

// ───────── W11 读出来的有几分来自大脑 (Bayesian decoding of a 16-pixel 1-D image with a smoothness prior) ─────────
// prior x ~ N(0, Σ), Σ_ij = exp(−(i−j)²/(2ℓ²)) (ℓ = prior smoothness); encoding y = W x + σ n, W (N×16) random (seeded).
// posterior: P = Σ⁻¹ + WᵀW/σ², mean = P⁻¹ Wᵀ y/σ². "share from the brain" = 1 − tr(P⁻¹)/tr(Σ) (uncertainty removed by the data).
function inv(M) { var n = M.length, A = M.map(function (r, i) { return r.concat(M.map(function (_, j) { return i === j ? 1 : 0; })); }); for (var c = 0; c < n; c++) { var p = c; for (var r2 = c + 1; r2 < n; r2++) if (Math.abs(A[r2][c]) > Math.abs(A[p][c])) p = r2; var tmp = A[c]; A[c] = A[p]; A[p] = tmp; var d = A[c][c]; for (var j = 0; j < 2 * n; j++) A[c][j] /= d; for (r2 = 0; r2 < n; r2++) if (r2 !== c) { var f = A[r2][c]; for (j = 0; j < 2 * n; j++) A[r2][j] -= f * A[c][j]; } } return A.map(function (r) { return r.slice(n); }); }
function w11(N, sigma, ellPrior, ellTrue, seed) {
  var D = 16, r = lcg(seed), i, j, k;
  function cov(ell) { var S = []; for (i = 0; i < D; i++) { S.push([]); for (j = 0; j < D; j++) S[i].push(Math.exp(-(i - j) * (i - j) / (2 * ell * ell)) + (i === j ? 1e-4 : 0)); } return S; }
  // true image: a draw from the TRUE smoothness (via Cholesky-free trick: smooth white noise with a Gaussian kernel)
  var wn = []; for (i = 0; i < D + 12; i++) wn.push(gauss(r)); var x = [];
  for (i = 0; i < D; i++) { var s = 0, z = 0; for (k = 0; k < D + 12; k++) { var g = Math.exp(-(i + 6 - k) * (i + 6 - k) / (2 * ellTrue * ellTrue / 2)); s += g * wn[k]; z += g * g; } x.push(s / Math.sqrt(z)); }
  var W = []; for (k = 0; k < N; k++) { W.push([]); for (i = 0; i < D; i++) W[k].push(gauss(r) / Math.sqrt(D)); }
  var y = W.map(function (w) { return w.reduce(function (s, v, i2) { return s + v * x[i2]; }, 0) + sigma * gauss(r); });
  var S = cov(ellPrior), Si = inv(S), Pm = [];
  for (i = 0; i < D; i++) { Pm.push([]); for (j = 0; j < D; j++) { var a = Si[i][j]; for (k = 0; k < N; k++) a += W[k][i] * W[k][j] / (sigma * sigma); Pm[i].push(a); } }
  var C = inv(Pm), b = []; for (i = 0; i < D; i++) { var t = 0; for (k = 0; k < N; k++) t += W[k][i] * y[k] / (sigma * sigma); b.push(t); }
  var m = C.map(function (row) { return row.reduce(function (s, v, j2) { return s + v * b[j2]; }, 0); });
  var err = 0, ex = 0, trC = 0, trS = 0; for (i = 0; i < D; i++) { err += (m[i] - x[i]) * (m[i] - x[i]); ex += x[i] * x[i]; trC += C[i][i]; trS += S[i][i]; }
  var rough = 0; for (i = 1; i < D; i++) rough += Math.abs(m[i] - m[i - 1]);
  return { relErr: Math.sqrt(err / ex), share: 1 - trC / trS, rough: rough / (D - 1) };
}
hr('W11 Bayesian decoding: relative error, share of uncertainty removed by the data, roughness of the reconstruction (true ℓ = 3, seed 21)');
[[64, 0.1, 3, '通道多、噪声小'], [8, 1.0, 3, '通道少、噪声大'], [8, 1.0, 6, '少而吵 + 很强的平滑先验'], [8, 1.0, 1, '少而吵 + 很弱的先验'], [32, 0.3, 3, '中等'], [64, 0.1, 8, '先验错了（过平滑）']].forEach(function (c) {
  var o = w11(c[0], c[1], c[2], 3, 21);
  console.log(c[3].padEnd(14), 'N=' + c[0], 'σ=' + c[1], 'ℓprior=' + c[2], 'relErr ' + f3(o.relErr), 'share from data ' + f3(o.share), 'roughness ' + f3(o.rough));
});

// ───────── W12 点燃 (global-workspace ignition toy: recurrent sigmoid unit + a feed-forward trace) ─────────
// local (feed-forward) trace L: dL/dt = (−L + s(t))/τL (τL 30 ms); workspace W: dW/dt = (−W + S(g·W + L − θ))/τW (τW 20 ms), S = logistic, slope 8, θ = 0.7.
// stimulus s(t) = c for 0 ≤ t < dur ms, then 0. Report ⇔ W(400 ms) > 0.5. Priming ∝ peak L (a trace that exists without report).
// NOTE v1 used θ = 0.9 with g = 1.2: W = S(1.2W − 0.9) has no high fixed point, so nothing ever ignited. θ = 0.7 fixes it.
function w12(c, g, dur) {
  var L = 0, W = 0, tL = 30, tW = 20, peakL = 0, wEnd = 0, tIgn = -1, TH = 0.7;
  function S(u) { return 1 / (1 + Math.exp(-8 * u)); }
  for (var t = 0; t < 500; t++) { var s = t < dur ? c : 0; L += (-L + s) / tL; W += (-W + S(g * W + L - TH)) / tW; if (L > peakL) peakL = L; if (tIgn < 0 && W > 0.5) tIgn = t; if (t === 400) wEnd = W; }
  return { peakL: peakL, wEnd: wEnd, tIgn: tIgn };
}
function w12thr(g, dur) { var lo = 0, hi = 2; for (var k = 0; k < 40; k++) { var mid = (lo + hi) / 2; if (w12(mid, g, dur).wEnd > 0.5) hi = mid; else lo = mid; } return hi; }
hr('W12 ignition: contrast sweep (g = 1.2, 100 ms stimulus): peak local trace, workspace at 400 ms, ignition time');
console.log([0.2, 0.3, 0.4, 0.41, 0.42, 0.45, 0.5, 0.6, 0.8, 1.0].map(function (c) { var o = w12(c, 1.2, 100); return 'c' + c + ': L ' + f2(o.peakL) + ' W ' + f2(o.wEnd) + ' t ' + o.tIgn; }).join(' · '));
[0.6, 1.0, 1.2, 1.4, 1.6].forEach(function (g) { var h = w12thr(g, 100); console.log('g=' + g + ' threshold c* ≈ ' + f3(h) + (h > 1.99 ? ' (never ignites: no self-sustained state)' : '')); });
console.log('stimulus duration (g 1.2): 50 ms c* ' + f3(w12thr(1.2, 50)) + ' · 100 ms ' + f3(w12thr(1.2, 100)) + ' · 200 ms ' + f3(w12thr(1.2, 200)));
