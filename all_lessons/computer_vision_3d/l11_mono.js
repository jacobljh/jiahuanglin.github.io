/* l11_mono.js — per-lesson engine of 3D lesson 11, "Learned guesses: depth from one image".
 *
 * The warehouse seen from above (FL.warehouse), the robot's calibrated front camera at the origin looking north (f 612 px,
 * cx 652 px, images undistorted after lesson 2), and a STAND-IN for a monocular depth network.  The stand-in is not trained:
 * it reports the depth that the photo APPEARS to show and adds the errors real networks make, so that the lesson can run the
 * parts that are real: anchoring a relative depth map with a few measured points, and scoring it.
 *   L11.look(kind)            per pixel: true depth of the first surface, apparent depth, colour.  kind 'open' | 'glass' | 'mirror'
 *                             ('glass': a glass door across the aisle 8 m ahead, which the photo sees through; 'mirror': a mirror
 *                             panel there, which shows the aisle behind the robot, so the apparent depth is the reflected path).
 *   L11.net(look)             the stand-in's output p in [0, 1]: apparent depth, edges softened over 9 px, a smooth ±4 % wobble,
 *                             then normalised per image to 0…1 (so scale and shift are unknown and change from frame to frame).
 *   L11.anchors(look, n)      the first n of eight LiDAR readings at fixed image columns (L11.COLS: two on the shelf faces 2.6 m
 *                             away, then the far wall straight ahead, then five more).  The LiDAR sees what the photo sees here:
 *                             through glass, and the reflected path in the mirror (lesson 4).
 *   L11.fit(p, A)             scale s and shift t with Z ≈ s·p + t: none (n = 0: s = 1, t = 0), scale only (n = 1), least squares (n ≥ 2).
 *   L11.score(Z, look)        AbsRel, share within 25 % (δ < 1.25), worst error and where, the reading in the pillar's column.
 *   L11.run(kind, n)          everything one widget setting implies, cached.
 * Deterministic (FL.rng).  Needs flatland.js.
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require !== 'undefined' ? require('./flatland.js') : null);
var Mth = Math, WH = FL.warehouse;
var L11 = { F: 612, CX: 652, W: 1280, PANEL_Z: 8, BLUR: 9, WOBBLE: 0.04, LIDAR_SD: 0.02, H: 1.0, CY: 480,
            COLS: [300, 1000, 652, 150, 1150, 480, 820, 560], PILLAR_U: 690 };   // 690 = 652 + 612 · 1.0 / 16.25: the pillar's face
L11.CAM = FL.lens.camera({ x: 0, z: 0, a: Mth.PI / 2, f: L11.F, W: L11.W, cx: L11.CX });

L11.scene = function (kind) {
  var sc = WH.scene({});
  if (kind === 'glass') sc.shapes.push(WH.tag(FL.box(0, L11.PANEL_Z + 0.01, 1.5, 0.01, [0.75, 0.88, 0.92], { name: 'glass door' }), 'glass'));
  if (kind === 'mirror') sc.shapes.push(WH.tag(FL.box(0, L11.PANEL_Z + 0.01, 1.5, 0.01, [0.80, 0.82, 0.86], { name: 'mirror panel' }), 'mirror'));
  return sc;
};
var cache = {};
L11.look = function (kind) {
  if (cache['L' + kind]) return cache['L' + kind];
  var sc = L11.scene(kind), cam = L11.CAM, W = cam.W, A = FL.camAxes(cam);
  var bare = { shapes: sc.shapes.filter(function (s) { return s.mat !== 'glass' && s.mat !== 'mirror'; }), light: sc.light, amb: sc.amb, bg: sc.bg, far: sc.far };
  var out = { kind: kind, W: W, scene: sc, truth: new Float64Array(W), app: new Float64Array(W), r: new Float32Array(W), g: new Float32Array(W), b: new Float32Array(W), panel: new Uint8Array(W), hx: [], hz: [] };
  for (var i = 0; i < W; i++) {
    var ray = FL.lens.ray(cam, i + 0.5), h = FL.rayHit(sc, ray.ox, ray.oz, ray.dx, ray.dz, 40);
    var zc = function (t) { return t * (ray.dx * A.fx + ray.dz * A.fz); };       // depth along the optical axis of a point t along the ray
    out.truth[i] = zc(h.t);
    var mat = h.hit ? sc.shapes[h.id].mat : '', seen = h, path = h.t, tint = 1, rr = ray;
    if (mat === 'glass') { seen = FL.rayHit(bare, ray.ox, ray.oz, ray.dx, ray.dz, 40); path = seen.t; tint = 0.92; out.panel[i] = 1; }
    if (mat === 'mirror') {
      var dn = ray.dx * h.nx + ray.dz * h.nz, rx = ray.dx - 2 * dn * h.nx, rz = ray.dz - 2 * dn * h.nz;
      seen = FL.rayHit(bare, h.x + rx * 1e-4, h.z + rz * 1e-4, rx, rz, 40); path = h.t + seen.t; tint = 0.85; out.panel[i] = 2;
      rr = { ox: h.x, oz: h.z, dx: rx, dz: rz };
    }
    out.app[i] = zc(path);
    var c = seen.hit ? FL.shadeHit(bare, seen, rr) : bare.bg;
    out.r[i] = c[0] * tint; out.g[i] = c[1] * tint; out.b[i] = c[2] * tint;
    out.hx.push(h.x); out.hz.push(h.z);
  }
  cache['L' + kind] = out;
  return out;
};

/* the stand-in network: what the photo appears to show, softened at edges, wobbling a few per cent, normalised per image */
L11.net = function (look) {
  if (look.p) return look.p;
  var W = look.W, a = look.app, half = (L11.BLUR - 1) / 2, soft = new Float64Array(W), p = new Float64Array(W), i, k;
  var rng = FL.rng(1101), ph = [rng() * 6.283, rng() * 6.283, rng() * 6.283];
  for (i = 0; i < W; i++) {                                         // edges soften: each output mixes its neighbours
    var s = 0, n = 0;
    for (k = -half; k <= half; k++) if (i + k >= 0 && i + k < W) { s += a[i + k]; n++; }
    var x = i / W, wob = 0.5 * Mth.sin(6.283 * 1.3 * x + ph[0]) + 0.3 * Mth.sin(6.283 * 3.1 * x + ph[1]) + 0.2 * Mth.sin(6.283 * 7.7 * x + ph[2]);
    soft[i] = (s / n) * (1 + L11.WOBBLE * wob);                     // a smooth error of up to ±4 %
  }
  var lo = Infinity, hi = -Infinity;
  for (i = 0; i < W; i++) { if (soft[i] < lo) lo = soft[i]; if (soft[i] > hi) hi = soft[i]; }
  for (i = 0; i < W; i++) p[i] = (soft[i] - lo) / (hi - lo);         // relative depth: 0 = nearest, 1 = farthest in THIS image
  look.p = p; look.lo = lo; look.hi = hi;
  return p;
};

/* LiDAR anchors: the first n of eight image columns, and the depth the LiDAR reads there (±2 cm) */
L11.anchors = function (look, n) {
  var out = [], rng = FL.rng(1102);
  for (var k = 0; k < L11.COLS.length; k++) { var e = L11.LIDAR_SD * FL.randn(rng); if (k < n) out.push({ u: L11.COLS[k], Z: look.app[L11.COLS[k]] + e }); }
  return out;
};

/* scale and shift from the anchors: Z ≈ s·p + t */
L11.fit = function (p, A) {
  var n = A.length, k;
  if (n === 0) return { s: 1, t: 0, how: 'none' };
  if (n === 1) return { s: A[0].Z / p[A[0].u], t: 0, how: 'scale' };
  var mp = 0, mz = 0, sxy = 0, sxx = 0;
  for (k = 0; k < n; k++) { mp += p[A[k].u] / n; mz += A[k].Z / n; }
  for (k = 0; k < n; k++) { var dp = p[A[k].u] - mp; sxy += dp * (A[k].Z - mz); sxx += dp * dp; }
  var s = sxx > 1e-12 ? sxy / sxx : 0;
  return { s: s, t: mz - s * mp, how: 'ls' };
};

L11.score = function (Z, look) {
  var W = look.W, sum = 0, good = 0, n = 0, worst = 0, wi = 0, i;
  for (i = 0; i < W; i++) {
    var T = look.truth[i]; if (!(T > 0)) continue;
    var e = Mth.abs(Z[i] - T); sum += e / T; n++;
    var r = Z[i] > 0 ? Mth.max(Z[i] / T, T / Z[i]) : Infinity; if (r < 1.25) good++;
    if (e > worst) { worst = e; wi = i; }
  }
  var c = L11.PILLAR_U;
  return { absrel: sum / n, delta: good / n, worst: worst, worstU: wi, worstTrue: look.truth[wi], worstPred: Z[wi], pillar: Z[c], pillarTrue: look.truth[c] };
};

L11.run = function (kind, n) {
  var key = kind + n;
  if (cache[key]) return cache[key];
  var look = L11.look(kind), p = L11.net(look), A = L11.anchors(look, n), F = L11.fit(p, A), Z = new Float64Array(look.W);
  for (var i = 0; i < look.W; i++) Z[i] = F.s * p[i] + F.t;
  var R = { look: look, p: p, A: A, fit: F, Z: Z, score: L11.score(Z, look) };
  cache[key] = R;
  return R;
};

/* the floor trick: a floor point seen v − cy rows below the image centre, with the camera h metres up and level, is f·h/(v − cy) away */
L11.floorZ = function (v, tiltDeg) {
  var a = Mth.atan((v - L11.CY) / L11.F) + (tiltDeg || 0) * Mth.PI / 180;   // angle below the horizon
  return L11.H / Mth.tan(a);
};

root.L11 = L11;
if (typeof module !== 'undefined' && module.exports) module.exports = L11;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
