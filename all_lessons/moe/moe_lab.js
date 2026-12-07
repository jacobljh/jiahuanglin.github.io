/* moe_lab.js — a tiny, deterministic mixture-of-experts you can train in the browser.
 * Shared by the lessons of "Mixture of Experts, from first principles".
 *
 * The world: tokens x in R^d, each from a hidden topic c. The target is y = A_c x, where each topic's map A_c
 * is a sum of a few low-rank "atoms" (one atom, the common one, is used by every topic). A good model has to
 * learn which map applies to which token: exactly the job a router plus experts does.
 *
 * The model: E routed experts (each a rank-r linear map U V), optional shared experts that every token uses,
 * a linear router z = R x, top-k selection, and one of two gate styles:
 *   'softmax' : p = softmax(z) over all experts; selected experts are weighted by p (Switch / GShard style)
 *   'sigmoid' : s = sigmoid(z); selected experts weighted by s_i / sum_{selected} s (DeepSeek-V3 style)
 * Balancing: none | aux (alpha * sum f_i P_i) | bias (aux-loss-free: selection uses z + b, b nudged by load).
 * Capacity: optional capacity factor; tokens past an expert's capacity are dropped by that expert.
 * Everything is seeded: no Math.random, no Date.
 */
(function (root) {
  'use strict';
  var MOE = {};

  MOE.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  MOE.gauss = function (r) {
    var u = Math.max(r(), 1e-12), v = r();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  function mat(rows, cols, r, scale) {
    var m = new Float64Array(rows * cols);
    for (var i = 0; i < m.length; i++) m[i] = r ? MOE.gauss(r) * scale : 0;
    return m;
  }

  /* ---------- the world ---------- */
  MOE.makeWorld = function (o) {
    o = o || {};
    var d = o.d || 8, C = o.topics || 8, atoms = o.atoms || 8, per = o.atomsPerTopic || 2;
    var rankA = o.atomRank || 2, zipf = o.zipf === undefined ? 0.6 : o.zipf;
    var shared = o.shared === undefined ? 0.0 : o.shared, noise = o.noise === undefined ? 0.05 : o.noise;
    var r = MOE.rng(o.seed || 1);
    var W = { d: d, C: C, noise: noise, spread: o.spread === undefined ? 0.5 : o.spread, sep: o.sep === undefined ? 2.0 : o.sep, freq: [], mu: [], A: [] };
    var i, j, c, tot = 0;
    for (c = 0; c < C; c++) { W.freq.push(1 / Math.pow(c + 1, zipf)); tot += W.freq[c]; }
    for (c = 0; c < C; c++) W.freq[c] /= tot;
    // topic centres: well separated random directions
    for (c = 0; c < C; c++) {
      var m = new Float64Array(d), n = 0;
      for (i = 0; i < d; i++) { m[i] = MOE.gauss(r); n += m[i] * m[i]; }
      n = Math.sqrt(n);
      for (i = 0; i < d; i++) m[i] = W.sep * m[i] / n;
      W.mu.push(m);
    }
    // atoms: rank-rankA maps, normalised
    var AT = [];
    for (j = 0; j < atoms + 1; j++) {
      var U = mat(d, rankA, r, 1 / Math.sqrt(d)), V = mat(rankA, d, r, 1 / Math.sqrt(d));
      AT.push(MOE.lowrank(U, V, d, rankA));
    }
    W.common = AT[atoms];
    // topic maps: sum of `per` distinct atoms (+ shared * common atom)
    for (c = 0; c < C; c++) {
      var A = new Float64Array(d * d), used = {};
      for (j = 0; j < per; j++) {
        var a = Math.floor(r() * atoms), guard = 0;
        while (used[a] && guard++ < 50) a = Math.floor(r() * atoms);
        used[a] = 1;
        for (i = 0; i < d * d; i++) A[i] += AT[a][i];
      }
      for (i = 0; i < d * d; i++) A[i] += shared * AT[atoms][i] * per;
      W.A.push(A);
    }
    return W;
  };
  MOE.lowrank = function (U, V, d, rk) {
    var M = new Float64Array(d * d);
    for (var i = 0; i < d; i++) for (var j = 0; j < d; j++) {
      var s = 0;
      for (var q = 0; q < rk; q++) s += U[i * rk + q] * V[q * d + j];
      M[i * d + j] = s;
    }
    return M;
  };
  MOE.sample = function (W, r, T) {
    var d = W.d, X = new Float64Array(T * d), Y = new Float64Array(T * d), cs = new Int32Array(T);
    for (var t = 0; t < T; t++) {
      var u = r(), c = 0, acc = W.freq[0];
      while (u > acc && c < W.C - 1) { c++; acc += W.freq[c]; }
      cs[t] = c;
      for (var i = 0; i < d; i++) X[t * d + i] = W.mu[c][i] + W.spread * MOE.gauss(r);
      var A = W.A[c];
      for (i = 0; i < d; i++) {
        var s = 0;
        for (var j = 0; j < d; j++) s += A[i * d + j] * (X[t * d + j] - W.mu[c][j]);
        Y[t * d + i] = s + W.noise * MOE.gauss(r);
      }
    }
    return { X: X, Y: Y, c: cs, T: T };
  };

  /* ---------- the model ---------- */
  MOE.makeModel = function (o) {
    o = o || {};
    var d = o.d || 8, E = o.experts || 8, k = o.k || 1, rk = o.rank || 4, S = o.shared || 0;
    var r = MOE.rng(o.seed || 7);
    var M = { d: d, E: E, k: k, rank: rk, S: S, gate: o.gate || 'softmax', U: [], V: [], R: mat(E, d, r, o.routerInit || 0.01),
              b: new Float64Array(E), sU: [], sV: [] };
    for (var e = 0; e < E; e++) { M.U.push(mat(d, rk, r, 0.1)); M.V.push(mat(rk, d, r, 0.1)); }
    for (var s = 0; s < S; s++) { M.sU.push(mat(d, rk, r, 0.1)); M.sV.push(mat(rk, d, r, 0.1)); }
    return M;
  };

  function applyExpert(U, V, x, xo, d, rk, h, out, g) {   // out += g * U (V x); h <- V x
    for (var q = 0; q < rk; q++) { var s = 0; for (var j = 0; j < d; j++) s += V[q * d + j] * x[xo + j]; h[q] = s; }
    for (var i = 0; i < d; i++) { var t = 0; for (q = 0; q < rk; q++) t += U[i * rk + q] * h[q]; out[i] += g * t; }
  }

  /* Adam, the optimiser real MoE runs use; deterministic. Gradients arrive summed over T tokens. */
  function adam(M, key, w, g, lr, T) {
    if (!M.opt) M.opt = {};
    var st = M.opt[key];
    if (!st) st = M.opt[key] = { m: new Float64Array(w.length), v: new Float64Array(w.length) };
    var b1 = 0.9, b2 = 0.999, c1 = 1 - Math.pow(b1, M.t), c2 = 1 - Math.pow(b2, M.t);
    for (var i = 0; i < w.length; i++) {
      var gi = g[i] / T;
      st.m[i] = b1 * st.m[i] + (1 - b1) * gi;
      st.v[i] = b2 * st.v[i] + (1 - b2) * gi * gi;
      w[i] -= lr * (st.m[i] / c1) / (Math.sqrt(st.v[i] / c2) + 1e-8);
    }
  }

  /* One training step (or, with lr = 0, just an evaluation). Returns statistics.
   * opt: { lr, routerLr, balance: 'none'|'aux'|'bias', alpha, gamma, zloss, capacity (factor or 0) } */
  MOE.step = function (M, B, opt) {
    opt = opt || {};
    var d = M.d, E = M.E, k = M.k, rk = M.rank, T = B.T, lr = opt.lr === undefined ? 0.01 : opt.lr;
    var rlr = opt.routerLr === undefined ? lr : opt.routerLr;
    var bal = opt.balance || 'none', alpha = opt.alpha || 0, gamma = opt.gamma || 0, zl = opt.zloss || 0;
    var capF = opt.capacity || 0, cap = capF > 0 ? Math.max(1, Math.ceil(capF * T * k / E)) : Infinity;
    var t, i, j, e, q;
    var Z = new Float64Array(T * E), P = new Float64Array(T * E), sel = new Int32Array(T * k), G = new Float64Array(T * k);
    var kept = new Uint8Array(T * k), count = new Float64Array(E), keptCount = new Float64Array(E);
    // router forward + selection
    for (t = 0; t < T; t++) {
      var mx = -1e300;
      for (e = 0; e < E; e++) {
        var z = 0;
        for (j = 0; j < d; j++) z += M.R[e * d + j] * B.X[t * d + j];
        Z[t * E + e] = z; if (z > mx) mx = z;
      }
      if (M.gate === 'softmax') {
        var den = 0;
        for (e = 0; e < E; e++) { P[t * E + e] = Math.exp(Z[t * E + e] - mx); den += P[t * E + e]; }
        for (e = 0; e < E; e++) P[t * E + e] /= den;
      } else {
        for (e = 0; e < E; e++) P[t * E + e] = 1 / (1 + Math.exp(-Z[t * E + e]));
      }
      // top-k on score + bias (bias only affects selection)
      var used = {};
      for (q = 0; q < k; q++) {
        var best = -1, bv = -1e300;
        for (e = 0; e < E; e++) {
          if (used[e]) continue;
          var sc = (M.gate === 'softmax' ? Z[t * E + e] : P[t * E + e]) + (bal === 'bias' ? M.b[e] : 0);
          if (sc > bv) { bv = sc; best = e; }
        }
        used[best] = 1; sel[t * k + q] = best; count[best]++;
      }
      // gate values
      if (M.gate === 'softmax') { for (q = 0; q < k; q++) G[t * k + q] = P[t * E + sel[t * k + q]]; }
      else {
        var ss = 0;
        for (q = 0; q < k; q++) ss += P[t * E + sel[t * k + q]];
        for (q = 0; q < k; q++) G[t * k + q] = P[t * E + sel[t * k + q]] / ss;
      }
    }
    // capacity: tokens in order, first come first served
    for (t = 0; t < T; t++) for (q = 0; q < k; q++) {
      e = sel[t * k + q];
      if (keptCount[e] < cap) { keptCount[e]++; kept[t * k + q] = 1; }
    }
    // forward experts, loss, backward
    var out = new Float64Array(d), err = new Float64Array(d), h = new Float64Array(rk), loss = 0, dropped = 0;
    var Hs = new Float64Array(k * rk), Os = new Float64Array(k * d), sH = new Float64Array(M.S * rk);
    var gU = [], gV = [], gSU = [], gSV = [], gR = new Float64Array(E * d), dZ = new Float64Array(E);
    for (e = 0; e < E; e++) { gU.push(new Float64Array(d * rk)); gV.push(new Float64Array(rk * d)); }
    for (var s = 0; s < M.S; s++) { gSU.push(new Float64Array(d * rk)); gSV.push(new Float64Array(rk * d)); }
    var topicLoss = new Float64Array(64), topicN = new Float64Array(64);
    for (t = 0; t < T; t++) {
      for (i = 0; i < d; i++) out[i] = 0;
      for (s = 0; s < M.S; s++) {
        var hh = new Float64Array(rk);
        applyExpert(M.sU[s], M.sV[s], B.X, t * d, d, rk, hh, out, 1);
        for (q = 0; q < rk; q++) sH[s * rk + q] = hh[q];
      }
      for (q = 0; q < k; q++) {
        var o1 = new Float64Array(d), h1 = new Float64Array(rk);
        if (kept[t * k + q]) applyExpert(M.U[sel[t * k + q]], M.V[sel[t * k + q]], B.X, t * d, d, rk, h1, o1, 1);
        else dropped++;
        for (i = 0; i < d; i++) { Os[q * d + i] = o1[i]; out[i] += G[t * k + q] * o1[i]; }
        for (i = 0; i < rk; i++) Hs[q * rk + i] = h1[i];
      }
      var l = 0;
      for (i = 0; i < d; i++) { err[i] = out[i] - B.Y[t * d + i]; l += err[i] * err[i]; }
      loss += 0.5 * l; topicLoss[B.c[t]] += 0.5 * l; topicN[B.c[t]]++;
      if (lr <= 0) continue;
      // expert grads
      for (q = 0; q < k; q++) {
        if (!kept[t * k + q]) continue;
        e = sel[t * k + q]; var g = G[t * k + q];
        for (i = 0; i < d; i++) for (j = 0; j < rk; j++) gU[e][i * rk + j] += g * err[i] * Hs[q * rk + j];
        for (j = 0; j < rk; j++) {
          var ue = 0;
          for (i = 0; i < d; i++) ue += M.U[e][i * rk + j] * err[i];
          for (i = 0; i < d; i++) gV[e][j * d + i] += g * ue * B.X[t * d + i];
        }
      }
      for (s = 0; s < M.S; s++) {
        for (i = 0; i < d; i++) for (j = 0; j < rk; j++) gSU[s][i * rk + j] += err[i] * sH[s * rk + j];
        for (j = 0; j < rk; j++) {
          var us = 0;
          for (i = 0; i < d; i++) us += M.sU[s][i * rk + j] * err[i];
          for (i = 0; i < d; i++) gSV[s][j * d + i] += us * B.X[t * d + i];
        }
      }
      // router grad through the gates
      for (e = 0; e < E; e++) dZ[e] = 0;
      var dg = new Float64Array(k);
      for (q = 0; q < k; q++) { var v = 0; for (i = 0; i < d; i++) v += err[i] * Os[q * d + i]; dg[q] = v; }
      if (M.gate === 'softmax') {
        var sum = 0;
        for (q = 0; q < k; q++) sum += G[t * k + q] * dg[q];
        for (e = 0; e < E; e++) dZ[e] = -P[t * E + e] * sum;
        for (q = 0; q < k; q++) dZ[sel[t * k + q]] += G[t * k + q] * dg[q];
      } else {
        var ssum = 0, gsum = 0;
        for (q = 0; q < k; q++) { ssum += P[t * E + sel[t * k + q]]; gsum += G[t * k + q] * dg[q]; }
        for (q = 0; q < k; q++) {
          e = sel[t * k + q]; var sp = P[t * E + e];
          dZ[e] += (dg[q] - gsum) / ssum * sp * (1 - sp);
        }
      }
      if (zl > 0) {
        var lse = 0, m2 = -1e300;
        for (e = 0; e < E; e++) if (Z[t * E + e] > m2) m2 = Z[t * E + e];
        for (e = 0; e < E; e++) lse += Math.exp(Z[t * E + e] - m2);
        lse = m2 + Math.log(lse);
        for (e = 0; e < E; e++) dZ[e] += 2 * zl * lse * Math.exp(Z[t * E + e] - lse);
      }
      for (e = 0; e < E; e++) if (dZ[e] !== 0) for (j = 0; j < d; j++) gR[e * d + j] += dZ[e] * B.X[t * d + j];
    }
    // load statistics: f_i = E * count_i / (k T)  (1 = perfectly balanced)
    var f = new Float64Array(E), Pm = new Float64Array(E);
    for (e = 0; e < E; e++) f[e] = E * count[e] / (k * T);
    for (t = 0; t < T; t++) {
      var norm = 0;
      if (M.gate !== 'softmax') for (e = 0; e < E; e++) norm += P[t * E + e];
      for (e = 0; e < E; e++) Pm[e] += (M.gate === 'softmax' ? P[t * E + e] : P[t * E + e] / norm) / T;
    }
    var auxL = 0;
    for (e = 0; e < E; e++) auxL += f[e] * Pm[e];
    if (lr > 0) {
      // auxiliary balance loss alpha * sum_i f_i P_i (gradient through P only, f is a count)
      if (bal === 'aux' && alpha > 0) {
        for (t = 0; t < T; t++) {
          if (M.gate === 'softmax') {
            var fp = 0;
            for (e = 0; e < E; e++) fp += f[e] * P[t * E + e];
            for (e = 0; e < E; e++) {
              var dz = alpha * P[t * E + e] * (f[e] - fp);
              for (j = 0; j < d; j++) gR[e * d + j] += dz * B.X[t * d + j];
            }
          } else {
            var Ssum = 0, fs = 0;
            for (e = 0; e < E; e++) { Ssum += P[t * E + e]; fs += f[e] * P[t * E + e]; }
            for (e = 0; e < E; e++) {
              var se = P[t * E + e];
              var dz2 = alpha * se * (1 - se) * (f[e] * Ssum - fs) / (Ssum * Ssum);
              for (j = 0; j < d; j++) gR[e * d + j] += dz2 * B.X[t * d + j];
            }
          }
        }
      }
      M.t = (M.t || 0) + 1;
      for (e = 0; e < E; e++) { adam(M, 'U' + e, M.U[e], gU[e], lr, T); adam(M, 'V' + e, M.V[e], gV[e], lr, T); }
      for (s = 0; s < M.S; s++) { adam(M, 'sU' + s, M.sU[s], gSU[s], lr, T); adam(M, 'sV' + s, M.sV[s], gSV[s], lr, T); }
      adam(M, 'R', M.R, gR, rlr, T);
      // aux-loss-free bias: push under-loaded experts up, over-loaded down
      if (bal === 'bias' && gamma > 0) for (e = 0; e < E; e++) M.b[e] += gamma * (f[e] < 1 ? 1 : (f[e] > 1 ? -1 : 0));
    }
    var maxf = 0, dead = 0;
    for (e = 0; e < E; e++) { if (f[e] > maxf) maxf = f[e]; if (count[e] === 0) dead++; }
    var tl = [];
    for (var c = 0; c < 64; c++) if (topicN[c] > 0) tl.push(topicLoss[c] / topicN[c]);
    return { loss: loss / T, load: f, maxLoad: maxf, dead: dead, drop: dropped / (T * k), aux: auxL,
             topicLoss: tl, sel: sel, count: count };
  };

  /* Train for n steps on fresh batches; returns per-step history and a final held-out evaluation. */
  MOE.train = function (W, M, opt, n, T, seed) {
    var r = MOE.rng(seed || 11), hist = [];
    for (var s = 0; s < n; s++) {
      var B = MOE.sample(W, r, T);
      var st = MOE.step(M, B, opt);
      hist.push({ loss: st.loss, maxLoad: st.maxLoad, dead: st.dead, drop: st.drop, load: st.load });
    }
    var ev = MOE.step(M, MOE.sample(W, MOE.rng(999), 2048), { lr: 0, balance: opt.balance, capacity: opt.capacity });
    return { hist: hist, evalLoss: ev.loss, evalLoad: ev.load, evalMax: ev.maxLoad, evalDead: ev.dead, evalDrop: ev.drop, topicLoss: ev.topicLoss };
  };

  root.MOE = MOE;
  if (typeof module !== 'undefined' && module.exports) module.exports = MOE;
})(typeof window !== 'undefined' ? window : this);
