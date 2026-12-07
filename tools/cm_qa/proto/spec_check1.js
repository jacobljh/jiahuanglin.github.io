// spec_check1.js — node prototypes of the widget models for lessons 00–06 of 《计算心智》 (run: node tools/cm_qa/proto/spec_check1.js)
// Every number BIBLE §5 calls 「已核」 for 00–06 is printed here. Deterministic (seeded LCG), no DOM.
'use strict';
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function npdf(x, m, s) { return Math.exp(-(x - m) * (x - m) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI)); }
function Phi(x) { var t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2); var p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x > 0 ? 1 - p : p; }
var f2 = function (x) { return x.toFixed(2); }, f3 = function (x) { return x.toFixed(3); };
function hr(t) { console.log('\n=== ' + t); }

// ───────── W00 尖锐的理论，含糊的理论 (Bayesian Occam) ─────────
// world: x ~ N(muT, sig); H_sharp predicts x ~ N(muS, sqrt(w² + sig²)); H_vague: uniform on [0,100] (density 0.01). Prior odds 1:1.
function w00(muT, sig, muS, w, n, seed) {
  var r = lcg(seed), lo = 0, s = Math.sqrt(w * w + sig * sig), xs = [];
  for (var i = 0; i < n; i++) { var x = muT + sig * gauss(r); x = Math.max(0, Math.min(100, x)); xs.push(x); lo += Math.log(npdf(x, muS, s) / 0.01); }
  return { post: 1 / (1 + Math.exp(-lo)), lo: lo, perObs: lo / n, xs: xs };
}
hr('W00 Bayesian Occam: P(sharp | data) after n observations (muT=60, sig=8, seed 7)');
[[60, 5, '尖锐且对'], [30, 5, '尖锐但错'], [60, 30, '宽一点的对理论'], [60, 60, '很宽的理论']].forEach(function (c) {
  var row = [1, 3, 5, 10, 20].map(function (n) { return f3(w00(60, 8, c[0], c[1], n, 7).post); });
  console.log(c[2].padEnd(10), 'muS=' + c[0], 'w=' + c[1], 'P(sharp) n=1,3,5,10,20:', row.join(' '), ' mean log-BF/obs', f2(w00(60, 8, c[0], c[1], 20, 7).perObs));
});
// analytic expected log-BF per observation for the right sharp theory: E[log N(x;mu,s)] - log 0.01
(function () { var s2 = 25 + 64; console.log('analytic E[logBF]/obs (w=5,sig=8):', f3(-0.5 * Math.log(2 * Math.PI * s2) - 64 / (2 * s2) + Math.log(100))); })();
// the theory with the best fit "after the fact": a vague theory has the largest support but never the largest density
console.log('density at the true mean: sharp(w=5)', f3(npdf(60, 60, Math.sqrt(89))), ' vague', 0.01);

// ───────── W01 两条线索，一个后验 (reliability-weighted cue combination) ─────────
function w01(sV, sH, xV, xH, s0, m0) {
  var pV = 1 / (sV * sV), pH = 1 / (sH * sH), p0 = s0 > 0 ? 1 / (s0 * s0) : 0, P = pV + pH + p0;
  return { wV: pV / P, wH: pH / P, w0: p0 / P, est: (pV * xV + pH * xH + p0 * m0) / P, sd: Math.sqrt(1 / P) };
}
hr('W01 cue combination (visual reads 55, touch reads 50; no prior unless stated)');
[[2, 4, 0, '视觉清楚'], [4, 4, 0, '两者一样准'], [8, 4, 0, '视觉模糊'], [4, 4, 3, '加一个先验(均值 45, sd 3)'], [4, 12, 0, '加一条很差的线索']].forEach(function (c) {
  var o = w01(c[0], c[1], 55, 50, c[2], 45);
  console.log(c[3].padEnd(16), 'sV=' + c[0], 'sH=' + c[1], 'wV=' + f2(o.wV), 'est=' + f2(o.est), 'sd=' + f3(o.sd), 'best single sd=' + Math.min(c[0], c[1]), 'ratio=' + f3(o.sd / Math.min(c[0], c[1])));
});
// sampled check (seed 3, 2000 trials): empirical sd of the combined estimate equals the analytic one
(function () { var r = lcg(3), a = [], o = w01(4, 4, 0, 0, 0, 0); for (var i = 0; i < 2000; i++) { var v = 4 * gauss(r), h = 4 * gauss(r); a.push(o.wV * v + o.wH * h); } var m = a.reduce(function (s, x) { return s + x; }, 0) / a.length; var sd = Math.sqrt(a.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / a.length); console.log('sampled sd (sV=sH=4):', f3(sd), 'analytic', f3(o.sd)); })();

// ───────── W02 把脉冲花在常见的信号上 (histogram equalisation, Laughlin 1981) ─────────
// input contrast c in [-1,1] ~ Laplace(0,b) truncated; a neuron has K equally spaced response levels; information (noiseless) = output entropy.
function lapCdf(x, b) { var F = x < 0 ? 0.5 * Math.exp(x / b) : 1 - 0.5 * Math.exp(-x / b); var lo = 0.5 * Math.exp(-1 / b), hi = 1 - 0.5 * Math.exp(-1 / b); return (F - lo) / (hi - lo); }
function lapQ(p, b) { var lo = 0.5 * Math.exp(-1 / b), hi = 1 - 0.5 * Math.exp(-1 / b), F = lo + p * (hi - lo); return F < 0.5 ? b * Math.log(2 * F) : -b * Math.log(2 * (1 - F)); }
function entropyOfThresholds(th, bWorld) { // th: K-1 increasing thresholds on [-1,1]
  var H = 0, prev = 0, used = 0, K = th.length + 1;
  for (var k = 0; k < K; k++) { var c = k < K - 1 ? lapCdf(th[k], bWorld) : 1, p = c - prev; prev = c; if (p > 1e-9) { H -= p * Math.log2(p); } if (p > 0.01) used++; }
  return { H: H, used: used };
}
function w02(bWorld, bEye, K) {
  var lin = [], mat = [], mis = [];
  for (var k = 1; k < K; k++) { lin.push(-1 + 2 * k / K); mat.push(lapQ(k / K, bWorld)); mis.push(lapQ(k / K, bEye)); }
  return { lin: entropyOfThresholds(lin, bWorld), mat: entropyOfThresholds(mat, bWorld), mis: entropyOfThresholds(mis, bWorld), max: Math.log2(K) };
}
hr('W02 histogram equalisation: bits per response (max = log2 K)');
[[0.3, 0.3, 16, '晴天（宽分布）'], [0.08, 0.08, 16, '雾天（窄分布）'], [0.3, 0.08, 16, '雾天的眼睛到晴天'], [0.08, 0.3, 16, '晴天的眼睛到雾天'], [0.3, 0.3, 4, '只有 4 档']].forEach(function (c) {
  var o = w02(c[0], c[1], c[2]);
  console.log(c[3].padEnd(12), 'b=' + c[0], 'eye b=' + c[1], 'K=' + c[2], 'linear ' + f2(o.lin.H) + ' bits (levels used ' + o.lin.used + ')', 'matched ' + f2(o.mat.H), 'mismatched-eye ' + f2(o.mis.H), 'max ' + f2(o.max));
});

// ───────── W03 预测编码回路 (two-level linear predictive coding, Rao & Ballard style) ─────────
// x (8 px) ≈ U r, U columns = patterns A, B; top-down prior r ~ N(rp, sr²); dynamics r += eta*(Uᵀ e/sx² − (r−rp)/sr²), e = x − U r.
// "error-unit activity" = Σ_t Σ_i |e_i(t)| over T iterations (what is sent upward).
var PA = [1, 1, 1, 1, 0, 0, 0, 0], PB = [0, 0, 1, 1, 1, 1, 0, 0];
function w03(x, rp, sx, sr, T, eta) {
  var r = rp.slice(), act = 0, e = [], i, t;
  for (t = 0; t < T; t++) {
    var g0 = 0, g1 = 0, ab = 0;
    for (i = 0; i < 8; i++) { e[i] = x[i] - (PA[i] * r[0] + PB[i] * r[1]); ab += Math.abs(e[i]); g0 += PA[i] * e[i]; g1 += PB[i] * e[i]; }
    act += ab;
    r[0] += eta * (g0 / (sx * sx) - (r[0] - rp[0]) / (sr * sr));
    r[1] += eta * (g1 / (sx * sx) - (r[1] - rp[1]) / (sr * sr));
  }
  var fin = 0; for (i = 0; i < 8; i++) fin += Math.abs(x[i] - (PA[i] * r[0] + PB[i] * r[1]));
  return { act: act, fin: fin, r: r };
}
hr('W03 predictive coding: total error activity over 40 steps (sx=1, sr=1, eta=0.1)');
var mix = PA.map(function (a, i) { return 0.5 * a + 0.5 * PB[i]; });
[['预期 A，来了 A', PA, [1, 0]], ['没有预期，来了 A', PA, [0, 0]], ['预期 B，来了 A', PA, [0, 1]], ['预期 A，来了半 A 半 B', mix, [1, 0]], ['没有预期，来了半 A 半 B', mix, [0, 0]]].forEach(function (c) {
  var o = w03(c[1], c[2], 1, 1, 40, 0.1);
  console.log(c[0].padEnd(16), 'activity ' + f2(o.act), 'final |e| ' + f3(o.fin), 'r_A ' + f2(o.r[0]), 'r_B ' + f2(o.r[1]));
});
// precision: a weak prior (sr=3) lets the data win; a strong prior (sr=0.3) pulls the percept to the expectation
[3, 1, 0.3].forEach(function (sr) { var o = w03(mix, [1, 0], 1, sr, 200, 0.05); console.log('ambiguous input, expect A, prior sd ' + sr + ': r_A ' + f2(o.r[0]) + ' r_B ' + f2(o.r[1]) + ' final |e| ' + f3(o.fin)); });

// ───────── W04 TD 赛道 (TD(0), complete serial compound after the cue) ─────────
// time steps 0..T-1 in a trial; cue at tc; reward R at tr. Before the cue nothing predicts the cue (pre-cue value fixed 0),
// so δ at cue onset = γ·V(tc) − 0. States tc..T-1 are tabular. δ(t) for t≥tc: r(t+1) + γV(t+1) − V(t), reported at t+1.
function w04(alpha, gamma, tc, tr, nTrials, omitLast) {
  var T = 12, V = new Array(T + 1).fill(0), hist = [];
  for (var k = 0; k < nTrials; k++) {
    var omit = omitLast && k === nTrials - 1, d = new Array(T).fill(0);
    d[tc] = gamma * V[tc];                                   // cue onset: jump from "nothing predicted" to V(tc)
    for (var t = tc; t < T - 1; t++) {
      var r = (t + 1 === tr && !omit) ? 1 : 0, vn = (t + 1 >= tr) ? 0 : V[t + 1];  // episode value ends at the reward
      var delta = r + gamma * vn - V[t];
      d[t + 1] = delta; V[t] += alpha * delta;
    }
    hist.push(d);
  }
  return { hist: hist, V: V };
}
hr('W04 TD track: cue t=2, reward t=7');
[[0.2, 0.95], [0.1, 0.95], [0.2, 1.0]].forEach(function (p) {
  var o = w04(p[0], p[1], 2, 7, 200, false), line = [];
  [1, 2, 5, 10, 20, 40, 80, 200].forEach(function (n) { var d = o.hist[n - 1]; var pk = 0; for (var t = 0; t < 12; t++) if (d[t] > d[pk]) pk = t; line.push('n' + n + ':cue ' + f2(d[2]) + '/rew ' + f2(d[7]) + '/peak@' + pk); });
  console.log('alpha=' + p[0] + ' gamma=' + p[1] + ' ' + line.join(' · '));
  var cross = 0; for (var n = 0; n < 200; n++) if (o.hist[n][2] > o.hist[n][7]) { cross = n + 1; break; }
  console.log('   first trial where cue δ > reward δ:', cross, ' asymptotic cue δ = γ^(tr−tc) =', f3(Math.pow(p[1], 5)));
});
(function () { var o = w04(0.2, 0.95, 2, 7, 60, true), d = o.hist[59]; console.log('omission after 59 trials (alpha .2, gamma .95): δ at reward time', f3(d[7]), ' cue', f3(d[2])); })();
// the gradual backward march: trial at which each intermediate step first carries the largest positive δ
(function () { var o = w04(0.2, 0.95, 2, 7, 200, false), seen = {}; for (var n = 0; n < 200; n++) { var d = o.hist[n], pk = 0; for (var t = 0; t < 12; t++) if (d[t] > d[pk]) pk = t; if (seen[pk] === undefined) seen[pk] = n + 1; } console.log('first trial at which the δ peak sits at step:', JSON.stringify(seen)); })();

// ───────── W05 瞄哪里 (statistical decision theory; Trommershäuser-style pointing) ─────────
// target circle radius R centred (0,0): +G; penalty circle radius R centred (−d,0): −P (overlap pays both); endpoint ~ N(aim, σ² I).
function hitProb(ax, cx, R, s) { // P(|end − (cx,0)| < R) for aim (ax,0), grid integral
  var n = 70, sum = 0, h = 2 * R / n;
  for (var i = 0; i < n; i++) for (var j = 0; j < n; j++) { var x = cx - R + (i + 0.5) * h, y = -R + (j + 0.5) * h; if ((x - cx) * (x - cx) + y * y > R * R) continue; sum += npdf(x, ax, s) * npdf(y, 0, s) * h * h; }
  return sum;
}
function w05(R, d, s, G, P) {
  var best = { a: 0, g: -1e9 }, g0 = 0;
  for (var a = 0; a <= 2 * R; a += 0.25) { var pt = hitProb(a, 0, R, s), pp = hitProb(a, -d, R, s), g = G * pt - P * pp; if (a === 0) g0 = g; if (g > best.g) best = { a: a, g: g, pt: pt, pp: pp }; }
  var pt0 = hitProb(0, 0, R, s), pp0 = hitProb(0, -d, R, s);
  return { aim: best.a, gBest: best.g, g0: g0, ptBest: best.pt, ppBest: best.pp, pt0: pt0, pp0: pp0 };
}
hr('W05 aim point: R=9, penalty circle 9 to the left (one radius), G=+100');
[[2, 500], [4, 500], [6, 500], [4, 100], [4, 0], [6, 1000]].forEach(function (c) {
  var o = w05(9, 9, c[0], 100, c[1]);
  console.log('σ=' + c[0] + ' penalty −' + c[1], ' best aim +' + o.aim + ' (right of centre)', 'E[gain] centre ' + f2(o.g0) + ' → best ' + f2(o.gBest), ' P(target) centre ' + f2(o.pt0) + ' → best ' + f2(o.ptBest), ' P(penalty) ' + f3(o.pp0) + ' → ' + f3(o.ppBest));
});

// ───────── W06 什么时候值得想 — v1, SUPERSEDED: thinking was charged per replanning only, so MB always won. The widget spec is the revised W06 in spec_check2.js (cPlan per decision). Kept for the record. ─────────
// 5×5 open grid, start (0,0). Goal at a corner/cell; every K episodes the goal moves (deterministic list). Each episode ends at the goal (or 60 steps).
// MF: tabular Q-learning, ε-greedy (seeded), α=0.5, γ=0.95, reward 1 at goal. MB: knows the map (transitions) and sees the goal; value iteration
// from scratch whenever the goal moves (counted as backups), then walks the shortest path. Cost = steps·cStep + backups·cThink.
function w06(K, nEp, cThink, replay, seed) {
  var N = 5, S = N * N, A = [[1, 0], [-1, 0], [0, 1], [0, -1]], r = lcg(seed);
  var goals = [24, 4, 20, 12, 24, 9, 15];
  function step(s, a) { var x = s % N, y = (s / N) | 0, nx = Math.min(N - 1, Math.max(0, x + A[a][0])), ny = Math.min(N - 1, Math.max(0, y + A[a][1])); return ny * N + nx; }
  // MF
  var Q = []; for (var s = 0; s < S; s++) Q.push([0, 0, 0, 0]);
  var mfSteps = 0, mfBackups = 0, model = {}, mfFail = 0;
  for (var ep = 0; ep < nEp; ep++) {
    var g = goals[Math.floor(ep / K) % goals.length], st = 0, t = 0;
    while (st !== g && t < 60) {
      var a; if (r() < 0.1) a = Math.floor(r() * 4); else { a = 0; for (var b = 1; b < 4; b++) if (Q[st][b] > Q[st][a] + 1e-12) a = b; }
      var s2 = step(st, a), rew = s2 === g ? 1 : 0, mx = s2 === g ? 0 : Math.max.apply(null, Q[s2]);
      Q[st][a] += 0.5 * (rew + 0.95 * mx - Q[st][a]); mfBackups++;
      model[st * 4 + a] = [s2, rew, s2 === g];
      for (var k = 0; k < replay; k++) { var keys = Object.keys(model), kk = keys[Math.floor(r() * keys.length)], m = model[kk], ps = Math.floor(kk / 4), pa = kk % 4; var mx2 = m[2] ? 0 : Math.max.apply(null, Q[m[0]]); Q[ps][pa] += 0.5 * (m[1] + 0.95 * mx2 - Q[ps][pa]); mfBackups++; }
      st = s2; t++; mfSteps++;
    }
    if (st !== g) mfFail++;
    if ((ep + 1) % K === 0) model = {}; // the remembered rewards are stale once the goal moves
  }
  // MB
  var mbSteps = 0, mbBackups = 0, lastG = -1;
  for (ep = 0; ep < nEp; ep++) {
    g = goals[Math.floor(ep / K) % goals.length];
    if (g !== lastG) { mbBackups += S * 4 * 10; lastG = g; }         // 10 sweeps of value iteration over all state-action pairs
    var x = 0, y = 0, gx = g % N, gy = (g / N) | 0; mbSteps += Math.abs(gx - x) + Math.abs(gy - y);
  }
  return { mf: mfSteps + cThink * mfBackups * 0, mfSteps: mfSteps, mfBackups: mfBackups, mbSteps: mbSteps, mbBackups: mbBackups, mfFail: mfFail,
    costMF: mfSteps + cThink * (mfBackups), costMB: mbSteps + cThink * (mbBackups + mbSteps) };
}
hr('W06 MF vs MB: 140 episodes; cost = steps + cThink × backups');
[[140, 0.01], [35, 0.01], [10, 0.01], [5, 0.01], [10, 0.001], [10, 0.05]].forEach(function (c) {
  var o = w06(c[0], 140, c[1], 0, 11), o2 = w06(c[0], 140, c[1], 5, 11);
  console.log('goal moves every ' + String(c[0]).padStart(3) + ' ep, cThink ' + c[1] + ':', 'MF steps ' + o.mfSteps + ' backups ' + o.mfBackups + ' cost ' + f2(o.costMF), '| MB steps ' + o.mbSteps + ' backups ' + o.mbBackups + ' cost ' + f2(o.costMB), '| Dyna(5 replays) steps ' + o2.mfSteps + ' cost ' + f2(o2.costMF), '| winner', o.costMF < o.costMB ? 'MF' : 'MB');
});
