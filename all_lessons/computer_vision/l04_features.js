/* l04_features.js — lesson 4's feature pipeline on packline images (global FT; also require-able in node).
 * Needs packline.js (PL) for blurSep / gaussRow / rng.
 *
 *   FT.pyramid(grey, scales) -> [{img, s}]      the image resampled at each scale s (blurred first, bilinear).
 *   FT.corners(grey, o) -> [{x, y, score}]      corner score = the smallest change of a small window over every shift
 *                                               direction (from gradient sums); non-maximum suppression, strongest
 *                                               o.max points above o.min (relative to the image's best score).
 *   FT.orientation(grey, x, y, R) -> angle     the dominant gradient direction around (x, y) (radians, image axes).
 *   FT.describe(grey, x, y, angle) -> Float32Array(128)   a 16 x 16 patch turned by -angle, cut into 4 x 4 cells,
 *                                               8 direction bins each, gradient-weighted, normalised (SIFT idea).
 *   FT.features(grey, o) -> [{x, y, s, angle, d}]  all of the above on every pyramid level; x, y in level-0 pixels.
 *   FT.match(A, B, ratio) -> [{a, b, d1, d2}]   nearest neighbour in B for every feature of A; kept if d1 < ratio x d2.
 *   FT.similarity(p, q) -> {c, s, tx, ty}       the turn + size + shift taking two points p to two points q
 *                                               (x' = c x - s y + tx, y' = s x + c y + ty; scale = hypot(c, s)).
 *   FT.fitLS(pairs) -> sim                      least-squares similarity over many pairs.
 *   FT.ransac(pairs, o) -> {sim, inliers, tries, needed}   2-match samples (seeded), inlier if the mapped point lands
 *                                               within o.thr px; o.tries samples; refit on the best consensus set.
 *   FT.tries(w, s, p) -> N                      log(1 - p) / log(1 - w^s).
 * Deterministic: the only randomness is PL.rng(o.seed).
 */
(function (root, Math, Float32Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var FT = {};

function sample(G, x, y) {                       // bilinear, clamped
  var W = G.w, H = G.h, d = G.data;
  if (x < 0) x = 0; if (y < 0) y = 0; if (x > W - 1.001) x = W - 1.001; if (y > H - 1.001) y = H - 1.001;
  var ix = x | 0, iy = y | 0, fx = x - ix, fy = y - iy, i = iy * W + ix;
  return (d[i] * (1 - fx) + d[i + 1] * fx) * (1 - fy) + (d[i + W] * (1 - fx) + d[i + W + 1] * fx) * fy;
}
FT.sample = sample;

FT.pyramid = function (G, scales) {
  var out = [];
  for (var k = 0; k < scales.length; k++) {
    var s = scales[k];
    if (s === 1) { out.push({ img: G, s: 1 }); continue; }
    var B = PL.blurSep(G, PL.gaussRow(Math.max(3, 2 * Math.round(0.8 / s) + 1)));   // blur before shrinking (lesson 3)
    var w = Math.round(G.w * s), h = Math.round(G.h * s), d = new Float32Array(w * h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) d[y * w + x] = sample(B, (x + 0.5) / s - 0.5, (y + 0.5) / s - 0.5);
    out.push({ img: { w: w, h: h, data: d, gray: true }, s: s });
  }
  return out;
};

FT.corners = function (G, o) {
  o = o || {};
  var W = G.w, H = G.h, sob = PL.sobel(PL.blurSep(G, PL.gaussRow(3))), gx = sob.gx.data, gy = sob.gy.data, n = W * H, i;
  var xx = new Float32Array(n), yy = new Float32Array(n), xy = new Float32Array(n);
  for (i = 0; i < n; i++) { xx[i] = gx[i] * gx[i]; yy[i] = gy[i] * gy[i]; xy[i] = gx[i] * gy[i]; }
  var win = PL.gaussRow(o.win || 7);
  var Sxx = PL.blurSep({ w: W, h: H, data: xx, gray: true }, win).data, Syy = PL.blurSep({ w: W, h: H, data: yy, gray: true }, win).data,
    Sxy = PL.blurSep({ w: W, h: H, data: xy, gray: true }, win).data;
  /* the change for a small shift (dx, dy) is about Sxx dx^2 + 2 Sxy dx dy + Syy dy^2; its smallest value over all
     directions of a unit shift is the corner score: big only if the window changes whichever way it moves */
  var score = new Float32Array(n), best = 0;
  for (i = 0; i < n; i++) {
    var a = Sxx[i], b = Sxy[i], c = Syy[i], half = (a - c) / 2;
    score[i] = (a + c) / 2 - Math.sqrt(half * half + b * b);
    if (score[i] > best) best = score[i];
  }
  var B = o.border || 10, R = o.nms || 3, min = (o.min || 0.02) * best, pts = [], x, y;
  for (y = B; y < H - B; y++) for (x = B; x < W - B; x++) {
    var v = score[y * W + x];
    if (v < min) continue;
    var isMax = true;
    for (var dy = -R; dy <= R && isMax; dy++) for (var dx = -R; dx <= R; dx++) {
      if ((dx || dy) && score[(y + dy) * W + x + dx] >= v) { if (score[(y + dy) * W + x + dx] > v || dy < 0 || (dy === 0 && dx < 0)) { isMax = false; break; } }
    }
    if (isMax) pts.push({ x: x, y: y, score: v });
  }
  pts.sort(function (p, q) { return q.score - p.score || p.y - q.y || p.x - q.x; });
  return pts.slice(0, o.max || 80);
};

FT.orientation = function (G, x, y, R) {
  R = R || 8;
  var hist = new Float32Array(36), sig2 = 2 * (R / 2) * (R / 2);
  for (var dy = -R; dy <= R; dy++) for (var dx = -R; dx <= R; dx++) {
    if (dx * dx + dy * dy > R * R) continue;
    var px = x + dx, py = y + dy;
    var gxv = sample(G, px + 1, py) - sample(G, px - 1, py), gyv = sample(G, px, py + 1) - sample(G, px, py - 1);
    var m = Math.sqrt(gxv * gxv + gyv * gyv) * Math.exp(-(dx * dx + dy * dy) / sig2);
    var a = Math.atan2(gyv, gxv), b = Math.floor((a + Math.PI) / (2 * Math.PI) * 36) % 36;
    hist[b] += m;
  }
  var sm = new Float32Array(36), bi = 0;                   // smooth the histogram, take the peak
  for (var k = 0; k < 36; k++) { sm[k] = (hist[(k + 35) % 36] + 2 * hist[k] + hist[(k + 1) % 36]) / 4; if (sm[k] > sm[bi]) bi = k; }
  var l = sm[(bi + 35) % 36], c = sm[bi], r = sm[(bi + 1) % 36], off = (l - r) / (2 * (l - 2 * c + r) || 1);
  return (bi + 0.5 + off) / 36 * 2 * Math.PI - Math.PI;
};

FT.describe = function (G, x, y, angle, step) {
  step = step || 1;
  var d = new Float32Array(128), ca = Math.cos(angle) * step, sa = Math.sin(angle) * step, P = new Float32Array(18 * 18), i, j;
  /* sample an 18 x 18 grid (16 x 16 plus a 1-px rim for gradients), turned so the dominant direction points right */
  for (j = 0; j < 18; j++) for (i = 0; i < 18; i++) {
    var u = i - 8.5, v = j - 8.5;
    P[j * 18 + i] = sample(G, x + ca * u - sa * v, y + sa * u + ca * v);
  }
  for (j = 1; j < 17; j++) for (i = 1; i < 17; i++) {
    var gxv = P[j * 18 + i + 1] - P[j * 18 + i - 1], gyv = P[(j + 1) * 18 + i] - P[(j - 1) * 18 + i];
    var m = Math.sqrt(gxv * gxv + gyv * gyv), a = Math.atan2(gyv, gxv);
    var bin = Math.floor((a + Math.PI) / (2 * Math.PI) * 8) % 8, cell = ((j - 1) >> 2) * 4 + ((i - 1) >> 2);
    var wgt = Math.exp(-((i - 8.5) * (i - 8.5) + (j - 8.5) * (j - 8.5)) / 128);
    d[cell * 8 + bin] += m * wgt;
  }
  var s = 0, k;                                            // normalise, clip big entries, normalise again
  for (k = 0; k < 128; k++) s += d[k] * d[k];
  s = Math.sqrt(s) || 1;
  for (k = 0; k < 128; k++) d[k] = Math.min(0.2, d[k] / s);
  s = 0; for (k = 0; k < 128; k++) s += d[k] * d[k];
  s = Math.sqrt(s) || 1;
  for (k = 0; k < 128; k++) d[k] /= s;
  return d;
};

FT.features = function (G, o) {
  o = o || {};
  var levels = FT.pyramid(G, o.scales || [1]), out = [];
  for (var L = 0; L < levels.length; L++) {
    var lv = levels[L], img = o.blur > 1 ? PL.blurSep(lv.img, PL.gaussRow(o.blur)) : lv.img;
    var pts = FT.corners(img, { max: o.max || 80, min: o.min, border: o.border || 10, nms: o.nms });
    for (var k = 0; k < pts.length; k++) {
      var p = pts[k], a = FT.orientation(img, p.x, p.y, o.orientR || 8);
      out.push({ x: (p.x + 0.5) / lv.s - 0.5, y: (p.y + 0.5) / lv.s - 0.5, s: lv.s, angle: a, score: p.score, d: FT.describe(img, p.x, p.y, a, o.step) });
    }
  }
  return out;
};

function dist(a, b) { var s = 0; for (var k = 0; k < 128; k++) { var t = a[k] - b[k]; s += t * t; } return Math.sqrt(s); }
FT.dist = dist;
FT.match = function (A, B, ratio) {
  var out = [];
  for (var i = 0; i < A.length; i++) {
    var d1 = Infinity, d2 = Infinity, bj = -1;
    for (var j = 0; j < B.length; j++) {
      var dd = dist(A[i].d, B[j].d);
      if (dd < d1) { d2 = d1; d1 = dd; bj = j; } else if (dd < d2) d2 = dd;
    }
    if (bj >= 0 && d1 < ratio * d2) out.push({ a: i, b: bj, d1: d1, d2: d2 });
  }
  return out;
};

FT.similarity = function (p1, p2, q1, q2) {
  var ux = p2.x - p1.x, uy = p2.y - p1.y, vx = q2.x - q1.x, vy = q2.y - q1.y, uu = ux * ux + uy * uy;
  if (uu < 1e-9) return null;
  var c = (ux * vx + uy * vy) / uu, s = (ux * vy - uy * vx) / uu;
  return { c: c, s: s, tx: q1.x - (c * p1.x - s * p1.y), ty: q1.y - (s * p1.x + c * p1.y) };
};
FT.apply = function (m, p) { return { x: m.c * p.x - m.s * p.y + m.tx, y: m.s * p.x + m.c * p.y + m.ty }; };
FT.fitLS = function (pairs) {
  var n = pairs.length, mx = 0, my = 0, nx = 0, ny = 0, k;
  if (n < 2) return null;
  for (k = 0; k < n; k++) { mx += pairs[k].p.x; my += pairs[k].p.y; nx += pairs[k].q.x; ny += pairs[k].q.y; }
  mx /= n; my /= n; nx /= n; ny /= n;
  var sc = 0, ss = 0, uu = 0;
  for (k = 0; k < n; k++) {
    var ux = pairs[k].p.x - mx, uy = pairs[k].p.y - my, vx = pairs[k].q.x - nx, vy = pairs[k].q.y - ny;
    sc += ux * vx + uy * vy; ss += ux * vy - uy * vx; uu += ux * ux + uy * uy;
  }
  if (uu < 1e-9) return null;
  var c = sc / uu, s = ss / uu;
  return { c: c, s: s, tx: nx - (c * mx - s * my), ty: ny - (s * mx + c * my) };
};
FT.tries = function (w, s, p) { if (w >= 1) return 1; if (w <= 0) return Infinity; return Math.log(1 - p) / Math.log(1 - Math.pow(w, s)); };
FT.ransac = function (pairs, o) {
  o = o || {};
  var rng = PL.rng(o.seed || 1), thr = o.thr || 3, T = o.tries || 200, n = pairs.length, best = [], bestSim = null, t;
  if (n < 2) return { sim: null, inliers: [], tries: 0 };
  for (t = 0; t < T; t++) {
    var i = Math.floor(rng() * n), j = Math.floor(rng() * (n - 1)); if (j >= i) j++;
    var m = FT.similarity(pairs[i].p, pairs[j].p, pairs[i].q, pairs[j].q);
    if (!m) continue;
    var sc = Math.sqrt(m.c * m.c + m.s * m.s);
    if (sc < 0.5 || sc > 2) continue;                           // a size change no parcel can produce
    var inl = [];
    for (var k = 0; k < n; k++) { var r = FT.apply(m, pairs[k].p), dx = r.x - pairs[k].q.x, dy = r.y - pairs[k].q.y; if (dx * dx + dy * dy < thr * thr) inl.push(k); }
    if (inl.length > best.length) { best = inl; bestSim = m; }
  }
  if (best.length >= 2) {                                        // refit on the consensus set, then recount once
    var sim = FT.fitLS(best.map(function (k) { return pairs[k]; })), inl2 = [];
    for (var k2 = 0; k2 < n; k2++) { var r2 = FT.apply(sim, pairs[k2].p), ex = r2.x - pairs[k2].q.x, ey = r2.y - pairs[k2].q.y; if (ex * ex + ey * ey < thr * thr) inl2.push(k2); }
    if (inl2.length >= best.length) { best = inl2; bestSim = sim; }
  }
  return { sim: bestSim, inliers: best, tries: T };
};
FT.angleDeg = function (m) { return Math.atan2(m.s, m.c) * 180 / Math.PI; };
FT.scaleOf = function (m) { return Math.sqrt(m.c * m.c + m.s * m.s); };

if (typeof module !== 'undefined' && module.exports) module.exports = FT;
root.FT = FT;
})(typeof window !== 'undefined' ? window : this, Math, Float32Array);
