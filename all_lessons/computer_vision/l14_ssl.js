/* l14_ssl.js — lesson 14's toy self-supervised training run (global S14; also require-able in node).
 * Needs packline.js only for PL.rng / PL.randn (mulberry32), so every number is deterministic.
 *
 * The story: 120 unlabelled frames from the line, a quarter each OK, crushed, torn and stained (equal numbers so the
 * reader can see every kind; on the real line damage is 1 in 200). Each frame is summarised by six numbers that stand
 * for what a network's early layers would measure:
 *   x0 outline break      (crushed corners)            x3 colour cue of a blotch (wet stains: darker, more saturated)
 *   x1 crease darkness    (crushed, a little for torn) x4 box tone (day boxes brown, night boxes lighter and glossier)
 *   x2 dark gap           (torn flaps)                 x5 where the parcel sits in the frame
 * The encoder is a 2 x 6 table of knobs W: embedding z = W x (a point on a page).
 * One training step makes two augmented views of every frame and moves the knobs downhill on
 *     loss = mean |z(view a) - z(view b)|^2  +  lambda x mean over pairs of other frames of max(0, 1 - |z_i - z_j|)^2
 *   (agree term: two views of one frame should land together; push term: two different frames should be at least one
 *    unit apart), followed by a small steady pull of every knob towards zero (a soft threshold).
 * Augmentations: 'crop' re-places the parcel (x5) and adds sensor noise; 'jitter' also adds random colour changes
 * (x3 and x4); 'bright' adds only a brightness change (x4), which leaves the blotch's colour cue alone.
 *
 *   S14.frames()                -> {x: Float64Array(N*6), cls: Uint8Array(N), night: Uint8Array(N)}
 *   S14.train({lambda, aug})    -> {W, z (N*2 of clean frames), spread, viewGap, agree, push, nuisance}
 *   S14.probe(run, perClass)    -> {mean, min, max, stain (recall, mean), accs[]}  k-NN on a few labels, 5 picks
 */
(function (root, Math, Float64Array, Uint8Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var D = 6, PER = 30, K = 4, N = PER * K, STEPS = 160, LR = 0.08, SHRINK = 0.0045, MARGIN = 1;
var S14 = { D: D, N: N, K: K, PER: PER, STEPS: STEPS, MARGIN: MARGIN, CLASSES: ['OK', 'crushed', 'torn', 'stained'] };

var SIG = [[0, 0, 0, 0], [1.0, 0.6, 0, 0], [0, 0.4, 1.0, 0], [0, 0, 0, 1.2]];   // class -> x0..x3 signal
var FR = null;
S14.frames = function () {
  if (FR) return FR;
  var r = PL.rng(1401), x = new Float64Array(N * D), cls = new Uint8Array(N), night = new Uint8Array(N);
  for (var i = 0; i < N; i++) {
    var c = i % K, nt = (Math.floor(i / K) % 2), o = i * D;
    cls[i] = c; night[i] = nt;
    for (var d = 0; d < 4; d++) x[o + d] = SIG[c][d] + 0.15 * PL.randn(r);
    x[o + 4] = (nt ? 1.2 : -1.2) + 0.1 * PL.randn(r);     // two suppliers: a big, frame-to-frame difference
    x[o + 5] = 3 * r() - 1.5;                              // position in the frame
  }
  FR = { x: x, cls: cls, night: night };
  return FR;
};

function view(F, i, aug, r, out) {
  var o = i * D;
  for (var d = 0; d < D; d++) out[d] = F.x[o + d] + 0.05 * PL.randn(r);      // sensor noise
  out[5] = 3 * r() - 1.5;                                                     // crop: the parcel lands anywhere
  if (aug === 'jitter') { out[3] += 1.0 * PL.randn(r); out[4] += 1.2 * PL.randn(r); }
  else if (aug === 'bright') { out[4] += 1.2 * PL.randn(r); }
}

S14.train = function (o) {
  var lambda = o.lambda, aug = o.aug || 'jitter', F = S14.frames();
  var r = PL.rng(77), W = new Float64Array(2 * D), d, i, j, s;
  var ri = PL.rng(5);
  for (d = 0; d < 2 * D; d++) W[d] = 0.3 * PL.randn(ri);
  var A = new Float64Array(N * D), B = new Float64Array(N * D), tmp = new Float64Array(D), G = new Float64Array(2 * D);
  var ZA = new Float64Array(N * 2);
  var agree = 0, push = 0;
  for (s = 0; s < STEPS; s++) {
    for (i = 0; i < N; i++) {
      view(F, i, aug, r, tmp); for (d = 0; d < D; d++) A[i * D + d] = tmp[d];
      view(F, i, aug, r, tmp); for (d = 0; d < D; d++) B[i * D + d] = tmp[d];
    }
    for (d = 0; d < 2 * D; d++) G[d] = 0;
    agree = 0; push = 0;
    /* agree term: |W (a - b)|^2, gradient 2 (W dx) dx^T */
    for (i = 0; i < N; i++) {
      var u0 = 0, u1 = 0, o = i * D;
      for (d = 0; d < D; d++) { var dx = A[o + d] - B[o + d]; u0 += W[d] * dx; u1 += W[D + d] * dx; }
      agree += u0 * u0 + u1 * u1;
      for (d = 0; d < D; d++) { var dd = A[o + d] - B[o + d]; G[d] += 2 * u0 * dd / N; G[D + d] += 2 * u1 * dd / N; }
      var z0 = 0, z1 = 0;
      for (d = 0; d < D; d++) { z0 += W[d] * A[o + d]; z1 += W[D + d] * A[o + d]; }
      ZA[2 * i] = z0; ZA[2 * i + 1] = z1;
    }
    agree /= N;
    /* push term: max(0, m - |z_i - z_j|)^2 over every pair of different frames */
    if (lambda > 0) {
      var P = N * (N - 1) / 2, c = lambda / P;
      for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) {
        var e0 = ZA[2 * i] - ZA[2 * j], e1 = ZA[2 * i + 1] - ZA[2 * j + 1], dist = Math.sqrt(e0 * e0 + e1 * e1);
        if (dist >= MARGIN) continue;
        var h = MARGIN - dist; push += h * h;
        if (dist < 1e-9) continue;
        var g = -2 * h / dist * c, oi = i * D, oj = j * D;
        for (d = 0; d < D; d++) { var ddx = A[oi + d] - A[oj + d]; G[d] += g * e0 * ddx; G[D + d] += g * e1 * ddx; }
      }
      push /= P;
    }
    for (d = 0; d < 2 * D; d++) {
      var w = W[d] - LR * G[d], t = SHRINK;
      W[d] = w > t ? w - t : (w < -t ? w + t : 0);       // the steady pull towards zero (soft threshold)
    }
  }
  /* embeddings of the clean frames, and the two health numbers */
  var z = new Float64Array(N * 2);
  for (i = 0; i < N; i++) { var a0 = 0, a1 = 0; for (d = 0; d < D; d++) { a0 += W[d] * F.x[i * D + d]; a1 += W[D + d] * F.x[i * D + d]; } z[2 * i] = a0; z[2 * i + 1] = a1; }
  var sp = 0, np = 0;
  for (i = 0; i < N; i++) for (j = i + 1; j < N; j++) { sp += Math.sqrt(Math.pow(z[2 * i] - z[2 * j], 2) + Math.pow(z[2 * i + 1] - z[2 * j + 1], 2)); np++; }
  var vg = 0, rv = PL.rng(991);
  for (i = 0; i < N; i++) {
    view(F, i, aug, rv, tmp); var p0 = 0, p1 = 0; for (d = 0; d < D; d++) { p0 += W[d] * tmp[d]; p1 += W[D + d] * tmp[d]; }
    view(F, i, aug, rv, tmp); var q0 = 0, q1 = 0; for (d = 0; d < D; d++) { q0 += W[d] * tmp[d]; q1 += W[D + d] * tmp[d]; }
    vg += Math.sqrt((p0 - q0) * (p0 - q0) + (p1 - q1) * (p1 - q1));
  }
  /* how much of the encoder listens to each input (share of the knobs' size) */
  var col = [], tot = 0;
  for (d = 0; d < D; d++) { col[d] = Math.sqrt(W[d] * W[d] + W[D + d] * W[D + d]); tot += col[d]; }
  for (d = 0; d < D; d++) col[d] = tot ? col[d] / tot : 0;
  return { W: W, z: z, spread: sp / np, viewGap: vg / N, agree: agree, push: push, uses: col, lambda: lambda, aug: aug };
};

/* k-nearest-neighbour probe: perClass labelled frames per kind, the rest are the test; 5 different picks */
S14.probe = function (run, perClass) {
  var F = S14.frames(), z = run.z, accs = [], stains = [], k = perClass >= 3 ? 3 : 1;
  for (var pick = 0; pick < 5; pick++) {
    var r = PL.rng(500 + pick), lab = new Uint8Array(N), idx = [], c, i, j;
    for (c = 0; c < K; c++) {
      var pool = []; for (i = 0; i < N; i++) if (F.cls[i] === c) pool.push(i);
      for (i = pool.length - 1; i > 0; i--) { j = Math.floor(r() * (i + 1)); var t = pool[i]; pool[i] = pool[j]; pool[j] = t; }
      for (i = 0; i < perClass; i++) { lab[pool[i]] = 1; idx.push(pool[i]); }
    }
    var ok = 0, n = 0, sOk = 0, sN = 0;
    for (i = 0; i < N; i++) {
      if (lab[i]) continue;
      var best = [];
      for (var q = 0; q < idx.length; q++) {
        var m = idx[q], e0 = z[2 * i] - z[2 * m], e1 = z[2 * i + 1] - z[2 * m + 1];
        best.push([e0 * e0 + e1 * e1, q, F.cls[m]]);
      }
      best.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      var votes = [0, 0, 0, 0];
      for (q = 0; q < k; q++) votes[best[q][2]]++;
      var guess = 0; for (c = 1; c < K; c++) if (votes[c] > votes[guess]) guess = c;
      if (votes[best[0][2]] === votes[guess]) guess = best[0][2];          // a tie goes to the nearest
      n++; if (guess === F.cls[i]) ok++;
      if (F.cls[i] === 3) { sN++; if (guess === 3) sOk++; }
    }
    accs.push(ok / n); stains.push(sOk / sN);
  }
  var mean = 0, mn = 1, mx = 0, sm = 0;
  for (var a = 0; a < accs.length; a++) { mean += accs[a] / accs.length; mn = Math.min(mn, accs[a]); mx = Math.max(mx, accs[a]); sm += stains[a] / stains.length; }
  return { mean: mean, min: mn, max: mx, stain: sm, accs: accs, k: k };
};

if (typeof module !== 'undefined' && module.exports) module.exports = S14;
root.S14 = S14;
})(typeof window !== 'undefined' ? window : this, Math, Float64Array, Uint8Array);
