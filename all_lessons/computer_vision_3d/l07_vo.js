/* l07_vo.js — the private engine of 3D lesson 07, "Pose from pictures: visual odometry".
 *
 * True 3-D two-view geometry for the robot's front camera, built on geom3.js (G3) and ba3.js (BA).
 * The algorithms are ba3.js's (linear eight-point on normalised rays, nearest essential matrix, four candidates,
 * cheirality, Sampson distance, adaptive RANSAC); the hot loops are re-written here with Math aliased locally, because
 * inside the verifier's sandbox every global lookup is slow (ENGINE_NOTES "3D") and RANSAC runs a thousand fits.
 * Deterministic: no Math.random, no Date.
 *
 *   VO.make(kind)                     the scene: 'drive' (1.0 m forward, 5° left turn), 'spin' (10° turn in place), 'wall' (drive, one flat wall)
 *   VO.pixels(sc, s)                  exact pixels of every point in both frames, in a world scaled by s (points and motion)
 *   VO.matches(sc, s, frac)           pixels + 0.5 px noise, a fraction frac of the matches replaced by wrong ones
 *   VO.eight, VO.sampson, VO.ransac   the estimator
 *   VO.solve(sc, m, method)           E, the kept matches, the pose (R, unit t) and its errors against the truth
 *
 * World = camera 1's frame: x right, y DOWN, z forward (the computer-vision convention of geom3.js); metres.
 * The camera is about 1 m above the floor (floor y = +1.0), shelves 2.5 m tall (top y = −1.5), aisle faces x = ±1.5.
 */
(function (root) {
'use strict';
var isNode = typeof module !== 'undefined' && module.exports;
var G3 = isNode ? require('./geom3.js') : root.G3;
var BA = isNode ? require('./ba3.js') : root.BA;
var Mth = Math, m3 = G3.m3, v3 = G3.v3;
var VO = { F: 612, CX: 652, CY: 480, W: 1280, H: 960, N: 120, SIGMA: 0.5, THR: 2.0 };

function halton(i, b) { var f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Mth.floor(i / b); } return r; }
function rng32(seed) {                                   // mulberry32, as FL.rng, with Math aliased
  var a = (seed >>> 0) || 1, imul = Mth.imul;
  return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = imul(t ^ (t >>> 15), t | 1); t ^= t + imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
VO.rng = rng32;

/* ───────────── the scene ───────────── */
VO.make = function (kind) {
  kind = kind || 'drive';
  var X = [], k = 0;
  var turn = (kind === 'spin' ? 10 : 5) * Mth.PI / 180, C2 = kind === 'spin' ? [0, 0, 0] : [-0.0436, 0, 0.999];   // 1.0 m along a gentle left arc
  var fwd = [-Mth.sin(turn), 0, Mth.cos(turn)];
  var o = { f: VO.F, cx: VO.CX, cy: VO.CY };
  var cam1 = G3.camera({ f: VO.F, cx: VO.CX, cy: VO.CY });
  var cam2 = G3.lookAt(C2, v3.add(C2, fwd), [0, -1, 0], o);
  function inside(P) {                                    // keep a feature only if both frames see it, 20 px inside the border
    for (var c = 0; c < 2; c++) { var q = G3.project(c ? cam2 : cam1, P); if (q[2] < 0.5 || q[0] < 20 || q[0] > VO.W - 20 || q[1] < 20 || q[1] > VO.H - 20) return false; }
    return true;
  }
  while (X.length < VO.N && k < 5000) {
    k++;
    var h2 = halton(k, 2), h3 = halton(k, 3), h5 = halton(k, 5), P;
    if (kind === 'wall') P = [(h2 - 0.5) * 5.0, -1.5 + 2.5 * h3, 6.0];                       // the robot faces a wall of cartons 6 m ahead: one plane
    else if (k % 6 === 0) P = [-1.5 + 3.5 * h2, -1.5 + 2.5 * h3, 16.25 + 1.5 * h5];          // pillar and the cross-aisle beyond
    else P = [(k % 2 ? -1 : 1) * (1.5 + 0.3 * h5), -1.5 + 2.5 * h3, 2.0 + 12.0 * h2];       // the two shelf faces
    if (inside(P)) X.push(P);
  }
  return { kind: kind, X: X, cam1: cam1, cam2: cam2, C2: C2, turn: turn, R: cam2.R, t: cam2.t, f: VO.F, cx: VO.CX, cy: VO.CY, W: VO.W, H: VO.H,
           noise: BA.noiseField(4 * VO.N, 707), plan: BA.outlierPlan(VO.N, 77) };
};
/* the same scene with every point and the camera motion multiplied by s: camera 2's centre moves from C2 to s·C2, so t becomes s·t */
VO.scaled = function (sc, s) {
  return { X: sc.X.map(function (p) { return [p[0] * s, p[1] * s, p[2] * s]; }), cam2: { f: sc.f, cx: sc.cx, cy: sc.cy, R: sc.R, t: v3.scale(sc.t, s) } };
};
VO.pixels = function (sc, s) {
  var w = VO.scaled(sc, s), u1 = [], u2 = [];
  for (var k = 0; k < w.X.length; k++) { var a = G3.project(sc.cam1, w.X[k]), b = G3.project(w.cam2, w.X[k]); u1.push([a[0], a[1]]); u2.push([b[0], b[1]]); }
  return { u1: u1, u2: u2, X: w.X };
};
function toNorm(sc, u) { return u.map(function (p) { return [(p[0] - sc.cx) / sc.f, (p[1] - sc.cy) / sc.f]; }); }
VO.matches = function (sc, s, frac) {
  var P = VO.pixels(sc, s), n = P.u1.length, z = sc.noise, sg = VO.SIGMA, u1 = [], u2 = [], bad = [], k, c = 0, nbad = Mth.round(frac * n);
  for (k = 0; k < n; k++) { u1.push([P.u1[k][0] + sg * z[c++], P.u1[k][1] + sg * z[c++]]); u2.push([P.u2[k][0] + sg * z[c++], P.u2[k][1] + sg * z[c++]]); bad.push(false); }
  for (k = 0; k < nbad; k++) { var id = sc.plan.perm[k]; bad[id] = true; u2[id] = [sc.W * sc.plan.pos[id][0], sc.H * sc.plan.pos[id][1]]; }
  return { u1: u1, u2: u2, x1: toNorm(sc, u1), x2: toNorm(sc, u2), bad: bad, nbad: nbad, n: n, X: P.X };
};

/* ───────────── the estimator ───────────── */
/* smallest-eigenvalue eigenvector of a symmetric 9×9 matrix (cyclic Jacobi), Math aliased */
function nullVec9(A) {
  var n = 9, V = new Float64Array(81), i, j, k, p, q, sweep, abs = Mth.abs, sqrt = Mth.sqrt;
  for (i = 0; i < n; i++) V[i * n + i] = 1;
  for (sweep = 0; sweep < 40; sweep++) {
    var off = 0;
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) off += A[i * n + j] * A[i * n + j];
    if (off < 1e-24) break;
    for (p = 0; p < n - 1; p++) for (q = p + 1; q < n; q++) {
      var apq = A[p * n + q];
      if (abs(apq) < 1e-300) continue;
      var th = (A[q * n + q] - A[p * n + p]) / (2 * apq), t = (th >= 0 ? 1 : -1) / (abs(th) + sqrt(th * th + 1)), c = 1 / sqrt(t * t + 1), s = t * c;
      for (k = 0; k < n; k++) { var akp = A[k * n + p], akq = A[k * n + q]; A[k * n + p] = c * akp - s * akq; A[k * n + q] = s * akp + c * akq; }
      for (k = 0; k < n; k++) { var apk = A[p * n + k], aqk = A[q * n + k]; A[p * n + k] = c * apk - s * aqk; A[q * n + k] = s * apk + c * aqk; }
      for (k = 0; k < n; k++) { var vkp = V[k * n + p], vkq = V[k * n + q]; V[k * n + p] = c * vkp - s * vkq; V[k * n + q] = s * vkp + c * vkq; }
    }
  }
  var best = 0; for (i = 1; i < n; i++) if (A[i * n + i] < A[best * n + best]) best = i;
  var e = []; for (i = 0; i < n; i++) e.push(V[i * n + best]);
  return e;
}
/* one row per match: the 9 products of the two rays' coordinates; the table E is the vector that makes every row ≈ 0 */
VO.eight = function (x1, x2, idx) {
  var A = new Float64Array(81), r = new Float64Array(9), i, a, b;
  for (i = 0; i < idx.length; i++) {
    var p = x1[idx[i]], q = x2[idx[i]];
    r[0] = q[0] * p[0]; r[1] = q[0] * p[1]; r[2] = q[0]; r[3] = q[1] * p[0]; r[4] = q[1] * p[1]; r[5] = q[1]; r[6] = p[0]; r[7] = p[1]; r[8] = 1;
    for (a = 0; a < 9; a++) { var ra = r[a]; for (b = a; b < 9; b++) A[a * 9 + b] += ra * r[b]; }
  }
  for (a = 0; a < 9; a++) for (b = 0; b < a; b++) A[a * 9 + b] = A[b * 9 + a];
  var E = nullVec9(A), s = BA.svd3s(E), sig = (Mth.abs(s.S[0]) + Mth.abs(s.S[1])) / 2;   // nearest essential matrix: singular values (σ, σ, 0)
  return m3.mul(s.U, m3.mul([sig, 0, 0, 0, sig, 0, 0, 0, 0], m3.T(s.V)));
};
/* how far (pixels) a match must move for its two rays to meet: |x2ᵀ E x1| over the length of its gradient (Sampson distance) */
VO.sampson = function (E, a, b, f) {
  var e0 = E[0] * a[0] + E[1] * a[1] + E[2], e1 = E[3] * a[0] + E[4] * a[1] + E[5], e2 = E[6] * a[0] + E[7] * a[1] + E[8];
  var t0 = E[0] * b[0] + E[3] * b[1] + E[6], t1 = E[1] * b[0] + E[4] * b[1] + E[7];
  var num = b[0] * e0 + b[1] * e1 + e2;
  return f * Mth.abs(num) / Mth.sqrt(e0 * e0 + e1 * e1 + t0 * t0 + t1 * t1 + 1e-300);
};
VO.trials = function (w, s, p) { var q = Mth.pow(w, s); return q >= 1 ? 1 : (1 - q === 1) ? Infinity : Mth.ceil(Mth.log(1 - p) / Mth.log(1 - q)); };
function agree(E, m, f, thr) { var out = []; for (var j = 0; j < m.x1.length; j++) if (VO.sampson(E, m.x1[j], m.x2[j], f) < thr) out.push(j); return out; }
/* RANSAC: draw 8 matches, fit E, count the matches that agree; keep the best, refit it on its agreeing set; stop after N(ŵ) draws */
VO.ransac = function (m, o) {
  var n = m.x1.length, rnd = rng32(o.seed || 1), p = o.p || 0.99, maxIter = o.maxIter || 2000, N = maxIter, it = 0, best = null, bestInl = [];
  while (it < N) {
    it++;
    var idx = []; while (idx.length < 8) { var j = Mth.floor(rnd() * n); if (idx.indexOf(j) < 0) idx.push(j); }
    var E = VO.eight(m.x1, m.x2, idx), inl = agree(E, m, o.f, o.thr);
    if (inl.length > bestInl.length) {
      for (var r = 0; r < 5 && inl.length >= 8; r++) { var E2 = VO.eight(m.x1, m.x2, inl), inl2 = agree(E2, m, o.f, o.thr); if (inl2.length < inl.length) break; var same = inl2.length === inl.length; E = E2; inl = inl2; if (same) break; }
      best = E; bestInl = inl;
      if (inl.length >= 8) N = Mth.min(maxIter, VO.trials(inl.length / n, 8, p));
    }
  }
  if (bestInl.length >= 8) best = VO.eight(m.x1, m.x2, bestInl);       // final answer: refit on every match that agrees
  return { E: best, inl: bestInl, iters: it, N: N };
};
/* depth of a match along both rays for a candidate (R, t): least squares for Z1, Z2 in  Z2·x2 = Z1·R·x1 + t */
function depths(R, t, a, b) {
  var p = [a[0], a[1], 1], q = [b[0], b[1], 1], Rp = m3.mulv(R, p);
  var aa = v3.dot(Rp, Rp), ab = -v3.dot(Rp, q), bb = v3.dot(q, q), ra = -v3.dot(Rp, t), rb = v3.dot(q, t), det = aa * bb - ab * ab;
  if (Mth.abs(det) < 1e-12) return [0, 0];
  return [(ra * bb - ab * rb) / det, (aa * rb - ab * ra) / det];
}
/* E → four (R, t) candidates (ba3's decomposition); keep the one that puts most kept matches in front of both cameras */
VO.recoverPose = function (E, m, idx) {
  var cands = BA.decomposeE(E), best = null;
  cands.forEach(function (c) {
    var n = 0;
    for (var i = 0; i < idx.length; i++) { var d = depths(c.R, c.t, m.x1[idx[i]], m.x2[idx[i]]); if (d[0] > 0 && d[1] > 0) n++; }
    c.front = n; if (!best || n > best.front) best = c;
  });
  return { R: best.R, t: v3.normalize(best.t), front: best.front, counts: cands.map(function (c) { return c.front; }) };
};
VO.solve = function (sc, m, method) {
  var all = [], k, rs = null, E, inl;
  for (k = 0; k < m.n; k++) all.push(k);
  if (method === 'ransac') { rs = VO.ransac(m, { f: sc.f, thr: VO.THR, seed: 3, p: 0.99, maxIter: 2000 }); E = rs.E; inl = rs.inl; }
  else { E = VO.eight(m.x1, m.x2, all); inl = agree(E, m, sc.f, VO.THR); }
  var pose = VO.recoverPose(E, m, method === 'ransac' ? inl : all);
  var rot = m3.dist(pose.R, sc.R) * 180 / Mth.PI, tn = v3.norm(sc.t);
  var dir = tn > 1e-9 ? Mth.acos(Mth.max(-1, Mth.min(1, v3.dot(pose.t, v3.scale(sc.t, 1 / tn))))) * 180 / Mth.PI : NaN;
  var keptBad = 0; inl.forEach(function (j) { if (m.bad[j]) keptBad++; });
  /* direction of travel in camera 1's frame, from the estimate: the camera centre moves along −Rᵀt */
  var c2 = v3.scale(m3.mulv(m3.T(pose.R), pose.t), -1);
  return { E: E, inl: inl, rs: rs, pose: pose, rot: rot, dir: dir, keptBad: keptBad, heading: Mth.atan2(-c2[0], c2[2]) * 180 / Mth.PI };
};
/* the line a·u + b·v + c = 0 in image 2 on which the partner of pixel u1 must lie (the picture of u1's ray), in pixels */
VO.epiline = function (sc, E, u1) {
  var p = [(u1[0] - sc.cx) / sc.f, (u1[1] - sc.cy) / sc.f, 1], l = m3.mulv(E, p);   // l·(x, y, 1) = 0 in normalised coordinates
  return [l[0] / sc.f, l[1] / sc.f, l[2] - l[0] * sc.cx / sc.f - l[1] * sc.cy / sc.f];
};

root.VO = VO;
if (isNode) module.exports = VO;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
