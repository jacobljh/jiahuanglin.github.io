/* l03_stereo.js: the stereo matcher of lesson 03 ("Two eyes: stereo depth"), reused by lesson 04.
 *
 * Works on two rendered rows (FL.renderCam of the left and right cameras of FL.robot.stereo), which are already
 * "rectified": in the flat world both cameras share their single row.
 *   ST.grey(img, light, noise)       grey row = light · (0.299 r + 0.587 g + 0.114 b) + noise[i]   (noise: Float32Array or null)
 *   ST.noise(W, sigma, seed)         a fixed, seeded noise row (the sensor's own grain)
 *   ST.cost(Lg, Rg, u, dmax, h)      matching cost of left pixel u against right pixel u − d, d = 0..dmax:
 *                                    sum of squared differences over a window of 2h + 1 pixels (NaN where it leaves the image)
 *   ST.pick(cost)                    {d (whole px), c1, d2, c2 (best rival at least 2 px away), sub (parabola vertex)}
 *   ST.row(Lg, Rg, dmax, h, o)       the whole row: {d (sub-pixel), why (0 = valid, else a reason code), ...}
 *                                    reasons: 1 blank (window too flat), 2 ambiguous (a rival minimum almost as good),
 *                                    3 left–right check failed (occlusion, mismatch), 4 out of range (no full window)
 *   ST.depth(f, b, d)                Z = f · b / d
 * Deterministic: no Math.random.  Hot loops alias Math locally (fast inside the verifier's sandbox).
 */
(function (root) {
'use strict';
var Mth = Math, ST = {};
ST.BLANK = 1; ST.AMBIG = 2; ST.LR = 3; ST.EDGE = 4;
ST.WHY = ['valid', 'blank', 'ambiguous', 'left-right', 'edge'];

ST.noise = function (W, sigma, seed) {
  var rng = root.FL.rng(seed), out = new Float32Array(W);
  for (var i = 0; i < W; i++) out[i] = sigma * root.FL.randn(rng);
  return out;
};
ST.grey = function (img, light, noise) {
  var W = img.W, g = new Float32Array(W), L = light === undefined ? 1 : light;
  for (var i = 0; i < W; i++) g[i] = L * (0.299 * img.r[i] + 0.587 * img.g[i] + 0.114 * img.b[i]) + (noise ? noise[i] : 0);
  return g;
};
/* the matching cost of left pixel u: compare its window with the window around u − d in the right row */
ST.cost = function (Lg, Rg, u, dmax, h) {
  var W = Lg.length, out = new Float64Array(dmax + 1);
  for (var d = 0; d <= dmax; d++) {
    var c = 0;
    if (u - h < 0 || u + h >= W || u - d - h < 0) { out[d] = NaN; continue; }   // the partner's window would leave the image
    for (var k = -h; k <= h; k++) { var e = Lg[u + k] - Rg[u + k - d]; c += e * e; }
    out[d] = c;
  }
  return out;
};
/* the best whole-pixel disparity, its best rival (at least 2 px away), and the parabola's vertex through d − 1, d, d + 1 */
ST.pick = function (cst) {
  var n = cst.length, d = -1, c1 = Infinity, d2 = -1, c2 = Infinity, i;
  for (i = 0; i < n; i++) if (cst[i] < c1) { c1 = cst[i]; d = i; }
  for (i = 0; i < n; i++) if (Mth.abs(i - d) >= 2 && cst[i] < c2 && (i === 0 || !(cst[i - 1] < cst[i])) && (i === n - 1 || !(cst[i + 1] < cst[i]))) { c2 = cst[i]; d2 = i; }
  var sub = d;
  if (d > 0 && d < n - 1 && cst[d - 1] === cst[d - 1] && cst[d + 1] === cst[d + 1]) {
    var den = cst[d - 1] - 2 * cst[d] + cst[d + 1];
    if (den > 1e-12) sub = d + 0.5 * (cst[d - 1] - cst[d + 1]) / den;
  }
  return { d: d, c1: c1, d2: d2, c2: c2, sub: sub };
};
/* window "texture": the spread of grey values in the left window (a blank wall has none) */
ST.texture = function (Lg, u, h) {
  var s = 0, s2 = 0, n = 2 * h + 1;
  for (var k = -h; k <= h; k++) { var v = Lg[u + k]; s += v; s2 += v * v; }
  var m = s / n;
  return Mth.sqrt(Mth.max(0, s2 / n - m * m));
};
/* the whole row, with a validity code per pixel.  o: {tex (min window spread), ratio (best/rival above this = ambiguous), lr (px)} */
ST.row = function (Lg, Rg, dmax, h, o) {
  o = o || {};
  var W = Lg.length, tex = o.tex === undefined ? 0.02 : o.tex, ratio = o.ratio === undefined ? 0.6 : o.ratio, lrTol = o.lr === undefined ? 1 : o.lr;
  var dRaw = new Float32Array(W), d = new Float32Array(W), why = new Uint8Array(W), u, k, dd;
  /* right-to-left best disparity for every right pixel (for the left–right check) */
  var back = new Int16Array(W);
  for (u = 0; u < W; u++) {
    var best = Infinity, bd = -1;
    for (dd = 0; dd <= dmax; dd++) {
      if (u - h < 0 || u + h >= W || u + dd + h >= W) break;
      var c = 0;
      for (k = -h; k <= h; k++) { var e = Rg[u + k] - Lg[u + k + dd]; c += e * e; }
      if (c < best) { best = c; bd = dd; }
    }
    back[u] = bd;
  }
  for (u = 0; u < W; u++) {
    if (u - h < 0 || u + h >= W) { dRaw[u] = NaN; d[u] = NaN; why[u] = ST.EDGE; continue; }
    var P = ST.pick(ST.cost(Lg, Rg, u, dmax, h));
    if (P.d < 0) { dRaw[u] = NaN; d[u] = NaN; why[u] = ST.EDGE; continue; }
    dRaw[u] = P.sub; d[u] = P.sub;
    if (ST.texture(Lg, u, h) < tex) why[u] = ST.BLANK;
    else if (P.c2 < Infinity && (P.c1 + 1e-9) / (P.c2 + 1e-9) > ratio) why[u] = ST.AMBIG;
    else if (back[u - P.d] < 0 || Mth.abs(back[u - P.d] - P.d) > lrTol) why[u] = ST.LR;
    if (why[u]) d[u] = NaN;
  }
  return { d: d, raw: dRaw, why: why };
};
/* glints on crinkled shrink-wrap: the film's tiny folds tilt the surface normal by up to `amp` radians every few cm, and each
 * fold flashes when it mirrors the light into THIS camera.  Adds the glints to a render in place (uses the hit points and the
 * camera position, so the two eyes see the flashes on different parts of the film). */
ST.glints = function (img, cam, scene, o) {
  o = o || {};
  var amp = o.amp || 0.35, per = o.period || 0.045, k = o.gain || 0.9, ex = o.exp || 160;
  var L = scene.light, ll = Mth.sqrt(L[0] * L[0] + L[1] * L[1]), lx = L[0] / ll, lz = L[1] / ll;
  for (var i = 0; i < img.W; i++) {
    var id = img.id[i];
    if (id < 0 || scene.shapes[id].mat !== 'wrap') continue;
    var hx = img.hx[i], hz = img.hz[i], s = hx * 0.7071 + hz * 0.7071;           // position along the film
    var tilt = amp * Mth.sin(6.2832 * s / per) * Mth.cos(2.1 * s / per + 0.7);   // the local fold angle
    var c = Mth.cos(tilt), sn = Mth.sin(tilt), nx = c * img.nx[i] - sn * img.nz[i], nz = sn * img.nx[i] + c * img.nz[i];
    var vx = cam.x - hx, vz = cam.z - hz, vl = Mth.sqrt(vx * vx + vz * vz); vx /= vl; vz /= vl;   // towards the camera
    var bx = lx + vx, bz = lz + vz, bl = Mth.sqrt(bx * bx + bz * bz) || 1;
    var g = k * Mth.pow(Mth.max(0, (nx * bx + nz * bz) / bl), ex);
    img.r[i] = Mth.min(1, img.r[i] + g); img.g[i] = Mth.min(1, img.g[i] + g); img.b[i] = Mth.min(1, img.b[i] + g);
  }
  return img;
};
ST.depth = function (f, b, d) { return d > 0 ? f * b / d : Infinity; };

root.ST = ST;
if (typeof module !== 'undefined' && module.exports) module.exports = ST;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
