/* l02_calib.js — lesson 02's calibration lab: the robot's front camera, a striped calibration board, and a real
 * least-squares fit of the camera's numbers from board views.  Needs flatland.js (FL.lens, FL.rng, FL.randn, FL.solveSPD).
 *
 * The camera sits at the origin looking along +z (camera coordinates = world coordinates here).  It has 1280 pixels and
 *   u = cx + f · xd,   xd = x · (1 + k1 · x²),   x = X / Z            (the 1D pinhole with radial distortion, FL.lens)
 * TRUE  is the real camera (unknown to the robot); NOMINAL is what the datasheet implies (f 640, centre 640, no distortion).
 * The target is two striped boards joined at a right angle (a calibration corner), 11 corners 5 cm apart.  In the flat world
 * a single straight board cannot pin the focal length down (its image has as many free numbers as its pose), so the flat-world
 * stand-in for a flat 3D checkerboard is this bent one.  A view is the target's pose {x, z, a} (see CAL.corners).  Detected corners are the true
 * projections plus seeded detector noise (0.2 px, 1 sd).  CAL.fit minimises the reprojection error over the 3 camera numbers
 * and the 3 pose numbers of every view (Levenberg–Marquardt: Gauss–Newton steps with a damping term).  Deterministic.
 */
(function (root) {
'use strict';
var FL = root.FL;
var CAL = {};
CAL.W = 1280;
CAL.TRUE = { f: 612, cx: 652, k1: -0.12 };
CAL.NOMINAL = { f: 640, cx: 640, k1: 0 };
CAL.SQUARE = 0.05; CAL.ARM = 5; CAL.N = 11; CAL.NOISE = 0.2;
/* capture plans, 12 views each, in the order a person would take them.  A view is the target's pose {x, z, a}: x, z = its
 * inner corner (the fold), a = its turn (0 = the fold points straight away from the camera, both arms open towards it) */
CAL.PLANS = {
  good: [ { x: 0.00, z: 0.75, a: 0.00 }, { x: -0.45, z: 0.70, a: 0.35 }, { x: 0.45, z: 0.70, a: -0.35 }, { x: -0.62, z: 0.95, a: 0.50 },
          { x: 0.60, z: 0.95, a: -0.50 }, { x: 0.00, z: 0.55, a: 0.30 }, { x: -0.30, z: 0.90, a: -0.40 }, { x: 0.30, z: 0.90, a: 0.40 },
          { x: -0.60, z: 0.86, a: 0.10 }, { x: 0.56, z: 0.86, a: -0.10 }, { x: 0.00, z: 1.00, a: -0.25 }, { x: 0.15, z: 0.65, a: 0.15 } ],
  centre: [ { x: 0.00, z: 0.75, a: 0.00 }, { x: -0.04, z: 0.80, a: 0.35 }, { x: 0.04, z: 0.80, a: -0.35 }, { x: 0.00, z: 0.85, a: 0.45 },
            { x: 0.00, z: 0.85, a: -0.45 }, { x: 0.00, z: 0.95, a: 0.25 }, { x: -0.05, z: 0.90, a: -0.15 }, { x: 0.05, z: 0.90, a: 0.15 },
            { x: 0.00, z: 1.00, a: 0.40 }, { x: 0.00, z: 1.00, a: -0.40 }, { x: 0.02, z: 0.80, a: 0.05 }, { x: -0.02, z: 0.95, a: -0.30 } ],
  lazy: [ { x: 0.00, z: 1.80, a: 0.00 }, { x: 0.05, z: 1.90, a: 0.00 }, { x: -0.05, z: 1.90, a: 0.00 }, { x: 0.08, z: 2.00, a: 0.00 },
          { x: -0.08, z: 2.00, a: 0.00 }, { x: 0.00, z: 2.10, a: 0.00 }, { x: 0.10, z: 1.85, a: 0.00 }, { x: -0.10, z: 1.85, a: 0.00 },
          { x: 0.00, z: 1.95, a: 0.00 }, { x: 0.04, z: 2.20, a: 0.00 }, { x: -0.04, z: 2.15, a: 0.00 }, { x: 0.00, z: 2.05, a: 0.00 } ]
};
/* the target's 11 corners in camera coordinates: the fold, then 5 corners along each arm (5 cm apart).  In the target's own
 * frame the arms run from the fold towards the camera at ±45°, like an open book standing on its spine, seen from the front. */
CAL.corners = function (pose) {
  var c = Math.cos(pose.a), s = Math.sin(pose.a), out = [], k, r = Math.SQRT1_2;
  var arm = function (lx, lz) { out.push({ x: pose.x + c * lx - s * lz, z: pose.z + s * lx + c * lz }); };
  for (k = CAL.ARM; k >= 1; k--) arm(-k * CAL.SQUARE * r, -k * CAL.SQUARE * r);
  arm(0, 0);
  for (k = 1; k <= CAL.ARM; k++) arm(k * CAL.SQUARE * r, -k * CAL.SQUARE * r);
  return out;
};
CAL.project = function (cam, X, Z) { return cam.cx + cam.f * FL.lens.distort(X / Z, cam.k1); };
/* the ray (as a slope x = X/Z) that a camera model assigns to pixel u */
CAL.slope = function (cam, u) { return FL.lens.undistort((u - cam.cx) / cam.f, cam.k1); };
/* detected corners of view v of a plan: true projection + detector noise (seeded per plan and view, so adding views never
 * changes the earlier ones) */
CAL.detect = function (plan, v) {
  var pose = CAL.PLANS[plan][v], rng = FL.rng(9001 + 97 * v + (plan === 'good' ? 0 : plan === 'centre' ? 31 : 57));
  return CAL.corners(pose).map(function (p) { return CAL.project(CAL.TRUE, p.x, p.z) + CAL.NOISE * FL.randn(rng); });
};
/* a first guess for a view's pose from the nominal camera, assuming the board faces the camera squarely */
function guessPose(cam, u) {
  var x0 = CAL.slope(cam, u[0]), x1 = CAL.slope(cam, u[CAL.N - 1]), xm = CAL.slope(cam, u[CAL.ARM]);
  var half = CAL.ARM * CAL.SQUARE * Math.SQRT1_2, zt = 2 * half / (x1 - x0);       // the two arm tips, if a = 0
  return { x: xm * (zt + half), z: zt + half, a: 0 };
}
function residuals(p, obs) {      // p = [f, cx, k1, x0, z0, a0, x1, z1, a1, ...]
  var cam = { f: p[0], cx: p[1], k1: p[2] }, r = [];
  for (var v = 0; v < obs.length; v++) {
    var P = CAL.corners({ x: p[3 + 3 * v], z: p[4 + 3 * v], a: p[5 + 3 * v] });
    for (var j = 0; j < CAL.N; j++) r.push(CAL.project(cam, P[j].x, P[j].z) - obs[v][j]);
  }
  return r;
}
function sumsq(r) { var s = 0; for (var i = 0; i < r.length; i++) s += r[i] * r[i]; return s; }
/* fit the camera to a list of detected views [[u0..u8], ...].  Returns {cam, poses, rms, iters} */
CAL.fit = function (obs, start) {
  start = start || CAL.NOMINAL;
  if (!obs.length) return { cam: { f: start.f, cx: start.cx, k1: start.k1 }, poses: [], rms: NaN, iters: 0 };
  var p = [start.f, start.cx, start.k1], i, j, k;
  obs.forEach(function (u) { var g = guessPose(start, u); p.push(g.x, g.z, g.a); });
  var n = p.length, r = residuals(p, obs), cost = sumsq(r), lam = 1e-3, it;
  var STEP = [1e-3, 1e-3, 1e-6];
  for (it = 0; it < 60; it++) {
    var m = r.length, J = new Float64Array(m * n);
    for (k = 0; k < n; k++) {                                   // numerical Jacobian, central differences
      var h = k < 3 ? STEP[k] : 1e-6, q = p.slice();
      q[k] = p[k] + h; var rp = residuals(q, obs); q[k] = p[k] - h; var rm = residuals(q, obs);
      for (i = 0; i < m; i++) J[i * n + k] = (rp[i] - rm[i]) / (2 * h);
    }
    var A = new Float64Array(n * n), g = new Float64Array(n);
    for (i = 0; i < m; i++) for (j = 0; j < n; j++) {
      var Jij = J[i * n + j]; if (!Jij) continue;
      g[j] += Jij * r[i];
      for (k = 0; k < n; k++) A[j * n + k] += Jij * J[i * n + k];
    }
    var improved = false;
    for (var tries = 0; tries < 12 && !improved; tries++) {
      var M = A.slice(), b = new Float64Array(n);
      for (j = 0; j < n; j++) { M[j * n + j] += lam * (A[j * n + j] + 1e-12); b[j] = -g[j]; }
      var d = FL.solveSPD(M, b, n);
      if (!d) { lam *= 10; continue; }
      var q2 = p.map(function (x, t) { return x + d[t]; }), r2 = residuals(q2, obs), c2 = sumsq(r2);
      if (c2 < cost) { var drop = cost - c2; p = q2; r = r2; cost = c2; lam = Math.max(lam / 10, 1e-9); improved = true; if (drop < 1e-9 * cost) it = 1e9; }
      else lam *= 10;
    }
    if (!improved) break;
  }
  var poses = [];
  for (j = 0; j < obs.length; j++) poses.push({ x: p[3 + 3 * j], z: p[4 + 3 * j], a: p[5 + 3 * j] });
  return { cam: { f: p[0], cx: p[1], k1: p[2] }, poses: poses, rms: Math.sqrt(cost / r.length), iters: Math.min(it, 60) };
};
/* the image the measuring code receives: 'full', or 'half' (resized to 640 px).  scaleCam: whether the code halved f and cx */
CAL.pipeline = function (cam, img, scaleCam) {
  var s = img === 'half' ? 0.5 : 1, used = scaleCam ? { f: cam.f * s, cx: cam.cx * s, k1: cam.k1 } : { f: cam.f, cx: cam.cx, k1: cam.k1 };
  return { s: s, cam: used };
};
/* range a fronto-parallel target of known width (m) whose edges are at world x = xl and xr, depth z, with camera model `cam`
 * applied to an image scaled by s:  Z = W / (x_right − x_left), with x the slopes the model assigns to the two edge pixels */
CAL.range = function (cam, s, xl, xr, z) {
  var ul = CAL.project(CAL.TRUE, xl, z) * s, ur = CAL.project(CAL.TRUE, xr, z) * s;
  return (xr - xl) / (CAL.slope(cam, ur) - CAL.slope(cam, ul));
};
/* how wrong (degrees) is the ray a camera model assigns to pixel u' of an image scaled by s */
CAL.rayError = function (cam, s, u) {
  var xt = CAL.slope(CAL.TRUE, u / s), xe = CAL.slope(cam, u);
  return (Math.atan(xe) - Math.atan(xt)) * 180 / Math.PI;
};
CAL.MARKERS = [ { name: 'A', xc: 0, z: 2.0, w: 0.30 }, { name: 'B', xc: 2.0 * Math.tan(40 * Math.PI / 180), z: 2.0, w: 0.30 } ];
root.CAL = CAL;
if (typeof module !== 'undefined' && module.exports) module.exports = CAL;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
