/* l04_sensors.js: lesson 04 ("Sensors that measure distance").  Three ways for the robot to read distance, each a small
 * physical model run on the Flatland warehouse (needs flatland.js and l03_stereo.js):
 *   stereo  the lesson-03 matcher (ST) on the robot's stereo pair (f 700 px, b 0.12 m); sunlight brightens and clips;
 *   ToF     a continuous-wave time-of-flight camera, 320 px over 70°, modulated at 20 MHz.  Every pixel adds up the returns
 *           of 4 sub-rays as phasors (amplitude ρ·cosθ/r², phase 4π·f_mod·r/c): mixed pixels at edges fly, ranges wrap
 *           every c/(2·f_mod) = 7.5 m, sunlight adds shot noise and saturates, dark surfaces return too little light;
 *   LiDAR   one ring of a spinning scanner: 1800 beams per turn (0.2°), 10 Hz, ±2 cm; the strongest return wins; the
 *           range limit falls with reflectivity (ρ^0.3) and a little with sunlight; beams fire over 0.1 s while the robot
 *           moves, and points are placed from the sweep's start pose unless they are de-skewed.
 *   Glass ('glass' shapes) is invisible to the cameras; to ToF and LiDAR it returns a mirror flash only near normal incidence,
 *   lets most light through to what is behind, and mirrors a little of it (ghosts).
 * API: SN.scene(cond, D) · SN.stereo(S, o) · SN.tof(S, o) · SN.lidar(S, o) · SN.summary(S, out) · SN.RHO · SN.TOF · SN.LIDAR
 * Deterministic (seeded noise).  Hot loops alias Math locally.
 */
(function (root) {
'use strict';
var Mth = Math, FL = root.FL, ST = root.ST, SN = {};
var C_LIGHT = 299792458;
SN.RHO = { card: 0.5, tote: 0.35, paint: 0.8, black: 0.05, steel: 0.3, concrete: 0.4, dock: 0.3, wrap: 0.6, person: 0.4, forklift: 0.5 };
SN.TOF = { W: 320, fov: 70, fmod: 20e6, ss: 4, G: 681, n0: 0.002, Amin: 0.004, Asat: 60, sunK: 80, maxSigma: 0.10 };
SN.LIDAR = { N: 1800, hz: 10, sigma: 0.02, R80: 30 };
SN.TOF.f = SN.TOF.W / 2 / Mth.tan(SN.TOF.fov / 2 * Mth.PI / 180);
SN.wrapRange = function (fmod) { return C_LIGHT / (2 * fmod); };
function rho(sh) { var r = SN.RHO[sh.mat]; return r === undefined ? 0.4 : r; }

/* The test aisle: the robot faces north up the main aisle, its front edge (where the cameras and the ToF sit) at z = −1.25;
 * the target stands D metres ahead.  cond: 'carton' | 'wall' | 'black' | 'glass' | 'moving' | 'deskew' */
SN.FRONT_Z = -1.25;
SN.scene = function (cond, D) {
  var WH = FL.warehouse, zf = SN.FRONT_Z + D, sc = FL.scenes.warehouse({}), target, glass = -1;
  sc.shapes.forEach(function (s) { if ((s.mat === 'card' || s.mat === 'tote') && s.name !== 'outer rack') s.stripes *= 4; });
  if (cond === 'wall') target = WH.tag(FL.box(0, zf + 0.05, 1.2, 0.05, WH.COL.wall, { name: 'blank wall' }), 'paint');
  else if (cond === 'black') target = WH.tag(FL.box(0, zf + 0.2, 0.3, 0.2, WH.COL.black, { name: 'black carton' }), 'black');
  else if (cond === 'glass') {
    target = WH.tag(FL.box(0, zf + 0.01, 0.8, 0.01, [0.75, 0.88, 0.92], { name: 'glass panel' }), 'glass');
    sc.shapes.push(WH.parcel(0, zf + 1.4, 0.6, 0.4, { name: 'carton behind the glass', stripes: 7, sp: 1.3 }));
  } else target = WH.parcel(0, zf + 0.2, 0.6, 0.4, { name: 'carton', stripes: 7, sp: 1.3 });
  sc.shapes.push(target);
  var ti = sc.shapes.length - 1;
  if (cond === 'glass') glass = ti;
  var noGlass = { shapes: sc.shapes.filter(function (s) { return s.mat !== 'glass'; }), light: sc.light, amb: sc.amb, bg: sc.bg, far: sc.far };
  var speed = (cond === 'moving' || cond === 'deskew') ? 1.5 : 0;
  return { cond: cond, D: D, sc: sc, noGlass: noGlass, target: ti, glass: glass, speed: speed, deskew: cond === 'deskew',
           pose: { x: 0, z: SN.FRONT_Z - FL.robot.FRONT, a: Mth.PI / 2 } };
};

/* every return of one ray: [{t (one-way path, m), w (strength factor: reflectivity × cos, or a mirror flash), id, mirror}] */
SN.trace = function (S, ox, oz, dx, dz) {
  var h = FL.rayHit(S.sc, ox, oz, dx, dz, 60), out = [];
  if (!h.hit) return { first: h, ret: out };
  var sh = S.sc.shapes[h.id];
  if (sh.mat !== 'glass') { out.push({ t: h.t, w: rho(sh) * Mth.max(0.05, -(dx * h.nx + dz * h.nz)), id: h.id }); return { first: h, ret: out }; }
  var cosI = Mth.abs(dx * h.nx + dz * h.nz);
  out.push({ t: h.t, w: 50 * Mth.pow(cosI, 3000), id: h.id, glass: true });                     // mirror flash, only face-on
  var tr = FL.rayHit(S.noGlass, ox, oz, dx, dz, 60);                                          // most light goes through
  if (tr.hit) { var s2 = S.noGlass.shapes[tr.id]; out.push({ t: tr.t, w: 0.8 * rho(s2) * Mth.max(0.05, -(dx * tr.nx + dz * tr.nz)), id: -2, behind: true }); }
  var dn = dx * h.nx + dz * h.nz, rx = dx - 2 * dn * h.nx, rz = dz - 2 * dn * h.nz;           // a little is mirrored
  var rf = FL.rayHit(S.noGlass, h.x + rx * 1e-4, h.z + rz * 1e-4, rx, rz, 60);
  if (rf.hit) { var s3 = S.noGlass.shapes[rf.id]; out.push({ t: h.t + rf.t, w: 0.08 * rho(s3) * Mth.max(0.05, -(rx * rf.nx + rz * rf.nz)), id: -3, mirror: true }); }
  return { first: h, behindT: tr.hit ? tr.t : NaN, ret: out };
};

/* ToF camera at the robot's front edge.  o: {sun 0..1, seed}.  Returns per pixel {ok, why, r, Z, sigma, x, z, tTrue, tBehind, id} */
SN.tof = function (S, o) {
  o = o || {};
  var P = SN.TOF, sun = o.sun || 0, rng = FL.rng(o.seed || 41), cam = FL.lens.camera({ x: S.pose.x, z: SN.FRONT_Z, a: S.pose.a, f: P.f, W: P.W });
  var k = 4 * Mth.PI * P.fmod / C_LIGHT, unit = C_LIGHT / (4 * Mth.PI * P.fmod), wrap = SN.wrapRange(P.fmod), out = [];
  for (var i = 0; i < P.W; i++) {
    var I = 0, Q = 0, tot = 0, amb = 0, s, j;
    for (s = 0; s < P.ss; s++) {
      var ry = FL.lens.ray(cam, i + (s + 0.5) / P.ss), tr = SN.trace(S, ry.ox, ry.oz, ry.dx, ry.dz);
      for (j = 0; j < tr.ret.length; j++) {
        var R = tr.ret[j], t = Mth.max(0.1, R.t), a = R.w / (t * t);
        I += a * Mth.cos(k * t); Q += a * Mth.sin(k * t); tot += a;
      }
      if (tr.ret.length && !tr.ret[0].glass) amb += sun * P.sunK * tr.ret[0].w;
    }
    I /= P.ss; Q /= P.ss; tot /= P.ss; amb /= P.ss;
    var ray = FL.lens.ray(cam, i + 0.5), tt = SN.trace(S, ray.ox, ray.oz, ray.dx, ray.dz);
    var A = Mth.sqrt(I * I + Q * Q), ph = Mth.atan2(Q, I); if (ph < 0) ph += 2 * Mth.PI;
    var sig = unit * Mth.sqrt(tot + amb + P.n0) / (Mth.max(A, 1e-9) * P.G), g = FL.randn(rng);
    var r = ph * unit + sig * g; r = ((r % wrap) + wrap) % wrap;
    var why = 0;
    if (tot + amb > P.Asat) why = 'saturated'; else if (A < P.Amin) why = 'low signal'; else if (sig > P.maxSigma) why = 'noisy';
    out.push({ ok: !why, why: why, r: r, Z: r * ray.k, sigma: sig, x: cam.x + r * ray.dx, z: cam.z + r * ray.dz,
               tTrue: tt.first.hit ? tt.first.t : NaN, tBehind: tt.behindT, id: tt.first.hit ? tt.first.id : -1, dx: ray.dx, dz: ray.dz, ox: cam.x, oz: cam.z });
  }
  return { cam: cam, px: out };
};

/* the stereo pair through the lesson-03 matcher; sunlight brightens the image (×(1 + 1.5·sun)) and clips at white */
SN.stereo = function (S, o) {
  o = o || {};
  var P = FL.robot.stereo(S.pose), W = P.L.W, light = 1 + 1.5 * (o.sun || 0);
  var iL = FL.renderCam(S.noGlass, P.L, { ss: 2 }), iR = FL.renderCam(S.noGlass, P.R, { ss: 2 });
  var nL = ST.noise(W, 0.01, 11), nR = ST.noise(W, 0.01, 12);
  function grey(img, n) { var g = new Float32Array(W); for (var i = 0; i < W; i++) g[i] = Mth.min(1, light * (0.299 * img.r[i] + 0.587 * img.g[i] + 0.114 * img.b[i])) + n[i]; return g; }
  var row = ST.row(grey(iL, nL), grey(iR, nR), 128, 6), out = [];
  for (var i = 0; i < W; i++) {
    var ray = FL.lens.ray(P.L, i + 0.5), tt = SN.trace(S, ray.ox, ray.oz, ray.dx, ray.dz), d = row.raw[i];
    var Z = d > 0 ? 700 * P.b / d : NaN, r = Z / ray.k;
    out.push({ ok: !row.why[i] && isFinite(r), why: row.why[i] ? ST.WHY[row.why[i]] : (isFinite(r) ? 0 : 'no match'), r: r, Z: Z,
               x: P.L.x + r * ray.dx, z: P.L.z + r * ray.dz, tTrue: tt.first.hit ? tt.first.t : NaN, tBehind: tt.behindT,
               id: tt.first.hit ? tt.first.id : -1, dx: ray.dx, dz: ray.dz, ox: P.L.x, oz: P.L.z });
  }
  return { cam: P.L, pair: P, px: out };
};

/* one ring of the spinning LiDAR on top of the robot.  Beam j fires at time j/N · 0.1 s, starting straight ahead and turning
 * left (counter-clockwise).  o: {sun, seed}.  Points are placed from the pose at the start of the sweep, or at their own
 * firing time when S.deskew. */
SN.lidar = function (S, o) {
  o = o || {};
  var P = SN.LIDAR, sun = o.sun || 0, rng = FL.rng(o.seed || 77), out = [], T = 1 / P.hz;
  var sunF = 1 - 0.25 * sun;
  for (var j = 0; j < P.N; j++) {
    var tj = T * j / P.N, a = S.pose.a + 2 * Mth.PI * (j + 0.5) / P.N, dx = Mth.cos(a), dz = Mth.sin(a);
    var ox = S.pose.x + S.speed * tj * Mth.cos(S.pose.a), oz = S.pose.z + S.speed * tj * Mth.sin(S.pose.a);
    var tr = SN.trace(S, ox, oz, dx, dz), best = null, sb = 0;
    for (var q = 0; q < tr.ret.length; q++) {
      var R = tr.ret[q], rmax = P.R80 * Mth.pow(Mth.min(R.w, 1) / 0.8, 0.3) * sunF;
      if (R.glass) rmax = R.w > 0.5 ? P.R80 * 2 : 0;
      if (R.t > rmax) continue;
      var s = R.w / (R.t * R.t);
      if (s > sb) { sb = s; best = R; }
    }
    var px = S.deskew ? ox : S.pose.x, pz = S.deskew ? oz : S.pose.z, rec = { a: a, t: tj, ox: ox, oz: oz, dx: dx, dz: dz,
               tTrue: tr.first.hit ? tr.first.t : NaN, tBehind: tr.behindT, id: tr.first.hit ? tr.first.id : -1 };
    if (!best) { rec.ok = false; rec.why = tr.first.hit ? 'too weak' : 'nothing'; out.push(rec); continue; }
    var r = best.t + P.sigma * FL.randn(rng);
    rec.ok = true; rec.why = 0; rec.r = r; rec.x = px + r * dx; rec.z = pz + r * dz; rec.mirror = !!best.mirror;
    out.push(rec);
  }
  return { px: out };
};

/* readouts: returns on the target, how far ahead of the robot's front they put it (median), their typical (median) error, and
 * phantom points: valid points more than 0.25 m from the true first surface and from whatever stands behind glass (for stereo,
 * also more than 4 times the error its Z² law expects there, so that honest far-range scatter is not called a phantom) */
SN.summary = function (S, res, stereo) {
  var n = 0, ok = 0, errs = [], zs = [], ph = 0;
  res.px.forEach(function (p) {
    if (p.ok) {
      var tx = p.ox + p.tTrue * p.dx, tz = p.oz + p.tTrue * p.dz, e = isFinite(p.tTrue) ? Mth.sqrt((p.x - tx) * (p.x - tx) + (p.z - tz) * (p.z - tz)) : Infinity, eb = Infinity;
      if (isFinite(p.tBehind)) { var bx = p.ox + p.tBehind * p.dx, bz = p.oz + p.tBehind * p.dz; eb = Mth.sqrt((p.x - bx) * (p.x - bx) + (p.z - bz) * (p.z - bz)); }
      var lim = stereo && isFinite(p.tTrue) ? Mth.max(0.25, 4 * p.tTrue * p.tTrue * 0.25 / 84) : 0.25;
      if (e > lim && eb > lim) ph++;
    }
    if (p.id !== S.target) return;
    n++;
    if (!p.ok) return;
    ok++;
    var qx = p.ox + p.tTrue * p.dx, qz = p.oz + p.tTrue * p.dz;
    errs.push(Mth.sqrt((p.x - qx) * (p.x - qx) + (p.z - qz) * (p.z - qz)));
    zs.push(p.z - SN.FRONT_Z);
  });
  function med(a) { a.sort(function (x, y) { return x - y; }); return a.length ? a[a.length >> 1] : NaN; }
  return { n: n, ok: ok, ahead: med(zs), err: med(errs), phantom: ph };
};

root.SN = SN;
if (typeof module !== 'undefined' && module.exports) module.exports = SN;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
