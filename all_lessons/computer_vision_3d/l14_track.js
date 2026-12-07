/* l14_track.js — private engine of 3D lesson 14 (new track), "A world that moves".
 *
 * The scene: the robot has crept to the north mouth of the main aisle and stopped (centre (0, 13.8), facing north; its LiDAR, 0.30 m ahead
 * of the centre, is just past the rack ends, so it sees the whole cross-aisle), about to cross.  A forklift drives east along the cross-aisle
 * at 3 m/s (the story's top forklift speed), centre line z = 15.5 (between the rack ends at z = 14 and the pillar's front face at z = 16.25).  "Now" is t = 0; the forklift is at x = -5.4.
 * The LiDAR (10 Hz) has seen it for 0.8 s: 9 sweeps, t = -0.8 .. 0.  The detector of lesson 12 gives its centre with 15 cm of noise
 * per axis (a story assumption).  If the robot goes now it drives north at 1.0 m/s.
 *
 *   T14.truth(t)               the forklift's true centre at time t
 *   T14.detections()           the 9 noisy centres (seed 1407), with their times
 *   T14.kf()                   a constant-velocity Kalman filter over them: {x: [x, z, vx, vz], P (4x4), hist: [{t, x, P, k}]}
 *   T14.predict(f, H)          the filter's state H seconds ahead: {x, P}; the uncertainty grows (velocity error x H, plus the
 *                              unpredictable acceleration, SIG_A = 0.5 m/s^2 held over the interval, a story assumption)
 *   T14.ell(P)                 1-sd ellipse of the position block: {a (major), b (minor), ang}
 *   T14.contact(H, o)          first time in [0, H] at which the robot (if it goes now) and the predicted forklift overlap, the forklift box
 *                              grown by o.k standard deviations per axis (o.k = 2 for the decision, 0 for the time to contact); Infinity if none
 *   T14.decide(H)              'go' | 'yield': yield when a 2-sd overlap is predicted within the horizon
 *   T14.map(removeMoving)      a point map (10 cm cells marked by any return, lesson 9's first build) from the 9 LiDAR sweeps; with removeMoving,
 *                              returns that land inside the tracked forklift's box (+0.3 m) are kept out of the map (they go to the tracker instead)
 *   T14.marked(G)              cells marked by the forklift's returns, and how many of them are stale (not on its surface now)
 *   T14.mono(H)                one camera only: the family of worlds that give identical bearings, scale s about the camera, s = 0.5 .. 2
 * Deterministic: seeded noise only.  Depends on FL (flatland.js).  Global T14; module.exports in node.
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require !== 'undefined' ? require('./flatland.js') : null);
var Mth = Math, INF = 1 / 0;
var T14 = { DT: 0.1, N: 9, V: 3.0, X0: -5.4, LANE: 15.5, SIG_M: 0.15, SIG_A: 0.5, SIG_V0: 3.0, SEED: 1407,
            ROBOT: { x: 0, z: 13.8, v: 1.0, hx: 0.30, hz: 0.35 }, LIDAR: { x: 0, z: 14.1 }, CAM: { x: 0, z: 14.15 },
            FORK: { hx: 1.2, hz: 0.55 }, CELL: 0.1, GRID: { x0: -9, x1: 9, z0: 12, z1: 19.5 }, BEAMS: 1800,
            S: [0.5, 0.75, 1, 1.5, 2] };

T14.truth = function (t) { return { x: T14.X0 + T14.V * t, z: T14.LANE }; };
T14.times = function () { var o = []; for (var i = 0; i < T14.N; i++) o.push(Mth.round((-(T14.N - 1) + i) * T14.DT * 10) / 10); return o; };
var DET = null;
T14.detections = function () {
  if (DET) return DET;
  var rng = FL.rng(T14.SEED);
  return (DET = T14.times().map(function (t) { var p = T14.truth(t); return { t: t, x: p.x + T14.SIG_M * FL.randn(rng), z: p.z + T14.SIG_M * FL.randn(rng) }; }));
};

/* ── 4x4 helpers (row-major arrays) ── */
function mm(A, B, n, m, p) { var C = new Array(n * p).fill(0); for (var i = 0; i < n; i++) for (var k = 0; k < m; k++) { var a = A[i * m + k]; if (a) for (var j = 0; j < p; j++) C[i * p + j] += a * B[k * p + j]; } return C; }
function tr(A, n, m) { var B = new Array(n * m); for (var i = 0; i < n; i++) for (var j = 0; j < m; j++) B[j * n + i] = A[i * m + j]; return B; }
function Fm(dt) { return [1, 0, dt, 0, 0, 1, 0, dt, 0, 0, 1, 0, 0, 0, 0, 1]; }
function Qm(dt) {                                   // an unpredictable acceleration of SIG_A, constant over each step
  var q = T14.SIG_A * T14.SIG_A, a = dt * dt * dt * dt / 4 * q, b = dt * dt * dt / 2 * q, c = dt * dt * q;
  return [a, 0, b, 0, 0, a, 0, b, b, 0, c, 0, 0, b, 0, c];
}
T14.F = Fm; T14.Q = Qm;
/* predict: x <- F x,  P <- F P F^T + Q */
T14.step = function (x, P, dt) {
  var F = Fm(dt), Q = Qm(dt), xp = mm(F, x, 4, 4, 1), Pp = mm(mm(F, P, 4, 4, 4), tr(F, 4, 4), 4, 4, 4);
  for (var i = 0; i < 16; i++) Pp[i] += Q[i];
  return { x: xp, P: Pp };
};
/* update with a measured centre (x, z): gain K = P H^T (H P H^T + R)^-1, H picks the position */
T14.update = function (x, P, zx, zz) {
  var r = T14.SIG_M * T14.SIG_M, S00 = P[0] + r, S01 = P[1], S10 = P[4], S11 = P[5] + r, det = S00 * S11 - S01 * S10;
  var Si = [S11 / det, -S01 / det, -S10 / det, S00 / det], PH = [], K = [], i;
  for (i = 0; i < 4; i++) PH.push(P[i * 4], P[i * 4 + 1]);                       // P H^T: the first two columns of P
  for (i = 0; i < 4; i++) K.push(PH[2 * i] * Si[0] + PH[2 * i + 1] * Si[2], PH[2 * i] * Si[1] + PH[2 * i + 1] * Si[3]);
  var y0 = zx - x[0], y1 = zz - x[1], xn = x.map(function (v, j) { return v + K[2 * j] * y0 + K[2 * j + 1] * y1; });
  var Pn = P.slice();                                                             // P <- (I - K H) P
  for (i = 0; i < 4; i++) for (var j = 0; j < 4; j++) Pn[i * 4 + j] = P[i * 4 + j] - K[2 * i] * P[j] - K[2 * i + 1] * P[4 + j];
  return { x: xn, P: Pn, k: K[0], innov: Mth.sqrt(y0 * y0 + y1 * y1) };
};
var KF = null;
T14.kf = function () {
  if (KF) return KF;
  var d = T14.detections(), m2 = T14.SIG_M * T14.SIG_M, v2 = T14.SIG_V0 * T14.SIG_V0;
  var x = [d[0].x, d[0].z, 0, 0], P = [m2, 0, 0, 0, 0, m2, 0, 0, 0, 0, v2, 0, 0, 0, 0, v2], hist = [{ t: d[0].t, x: x.slice(), P: P.slice(), k: 1 }];
  for (var i = 1; i < d.length; i++) {
    var p = T14.step(x, P, T14.DT), u = T14.update(p.x, p.P, d[i].x, d[i].z);
    x = u.x; P = u.P; hist.push({ t: d[i].t, x: x.slice(), P: P.slice(), k: u.k, pred: p.x.slice() });
  }
  return (KF = { x: x, P: P, hist: hist });
};
T14.predict = function (f, H) { return H > 0 ? T14.step(f.x, f.P, H) : { x: f.x.slice(), P: f.P.slice() }; };
T14.ell = function (P) {
  var a = P[0], b = P[1], c = P[5], m = (a + c) / 2, d = Mth.sqrt(Mth.max(0, (a - c) * (a - c) / 4 + b * b));
  return { a: Mth.sqrt(m + d), b: Mth.sqrt(Mth.max(0, m - d)), ang: 0.5 * Mth.atan2(2 * b, a - c) };
};
T14.robotAt = function (t) { return { x: T14.ROBOT.x, z: T14.ROBOT.z + T14.ROBOT.v * t }; };
/* first overlap time in [0, H]; k = how many standard deviations to grow the forklift's box by */
T14.contact = function (H, o) {
  o = o || {}; var k = o.k === undefined ? 2 : o.k, f = T14.kf(), R = T14.ROBOT, Fk = T14.FORK, dt = 0.01;
  for (var t = 0; t <= H + 1e-9; t += dt) {
    var p = o.truth ? { x: [T14.truth(t).x, T14.truth(t).z], P: [0, 0, 0, 0, 0, 0] } : T14.predict(f, t), r = T14.robotAt(t);
    var sx = Mth.sqrt(Mth.max(0, p.P[0])), sz = Mth.sqrt(Mth.max(0, p.P[5]));
    if (Mth.abs(p.x[0] - r.x) < Fk.hx + R.hx + k * sx && Mth.abs(p.x[1] - r.z) < Fk.hz + R.hz + k * sz) return Mth.round(t * 100) / 100;
  }
  return INF;
};
T14.decide = function (H) { return T14.contact(H, { k: 2 }) < INF ? 'yield' : 'go'; };

/* ── the map: lesson 9's occupancy grid over the 9 sweeps (the robot stands still, so only the forklift changes) ── */
T14.sceneAt = function (t) { var p = T14.truth(t); return FL.warehouse.scene({ forklift: { x: p.x, z: p.z, a: Mth.PI / 2 } }); };
var STATIC = null;
T14.static = function () { return STATIC || (STATIC = FL.warehouse.scene({})); };
function gridNew() {
  var g = T14.GRID, h = T14.CELL, nx = Mth.round((g.x1 - g.x0) / h), nz = Mth.round((g.z1 - g.z0) / h);
  return { nx: nx, nz: nz, h: h, x0: g.x0, z0: g.z0, L: new Float32Array(nx * nz), seen: new Uint8Array(nx * nz), fork: new Uint8Array(nx * nz), age: new Int8Array(nx * nz) };
}
function cellOf(G, x, z) { var i = Mth.floor((x - G.x0) / G.h), j = Mth.floor((z - G.z0) / G.h); return i < 0 || j < 0 || i >= G.nx || j >= G.nz ? -1 : j * G.nx + i; }
var SWEEPS = null;
T14.sweeps = function () {                          // [{t, beams: [{dx, dz, r, x, z, id, fork}]}], cached
  if (SWEEPS) return SWEEPS;
  var O = T14.LIDAR, out = [];
  T14.times().forEach(function (t) {
    var sc = T14.sceneAt(t), fid = FL.warehouse.find(sc, 'forklift'), beams = [];
    for (var b = 0; b < T14.BEAMS; b++) {
      var a = 2 * Mth.PI * b / T14.BEAMS, dx = Mth.cos(a), dz = Mth.sin(a), h = FL.rayHit(sc, O.x, O.z, dx, dz, 30);
      beams.push({ dx: dx, dz: dz, r: h.t, x: h.x, z: h.z, hit: h.hit, fork: h.id === fid });
    }
    out.push({ t: t, beams: beams });
  });
  return (SWEEPS = out);
};
var MAPS = {};
/* a point map, as lesson 9's first build: every LiDAR return of the 9 sweeps marks its 10 cm cell.  With remove, returns that land inside
 * the tracked forklift's box (its filtered position at that sweep, grown by 0.3 m) are kept out: they belong to the tracker, not the map. */
T14.map = function (remove) {
  var key = remove ? 'r' : 's';
  if (MAPS[key]) return MAPS[key];
  var G = gridNew(), f = T14.kf();
  T14.sweeps().forEach(function (sw, si) {
    var est = f.hist[si].x;
    sw.beams.forEach(function (bm) {
      if (!bm.hit) return;
      var moving = remove && Mth.abs(bm.x - est[0]) < T14.FORK.hx + 0.3 && Mth.abs(bm.z - est[1]) < T14.FORK.hz + 0.3;
      var c = cellOf(G, bm.x + bm.dx * 0.02, bm.z + bm.dz * 0.02);
      if (c >= 0 && !moving) { G.L[c] += 1; G.seen[c] = 1; G.age[c] = T14.N - 1 - si; if (bm.fork) G.fork[c] = 1; }
    });
  });
  return (MAPS[key] = G);
};
/* cells the forklift's returns marked in the map: obstacles that will all be ghosts once it has driven on.  stale = those not on the
 * forklift's surface now (more than 0.1 m outside its current footprint, or inside it: old faces it has since driven over) */
T14.marked = function (G) {
  var now = T14.truth(0), n = 0, stale = 0, Fk = T14.FORK;
  for (var j = 0; j < G.nz; j++) for (var i = 0; i < G.nx; i++) {
    var c = j * G.nx + i; if (!G.fork[c]) continue;
    n++;
    var x = G.x0 + (i + 0.5) * G.h, z = G.z0 + (j + 0.5) * G.h, ex = Mth.abs(x - now.x) - Fk.hx, ez = Mth.abs(z - now.z) - Fk.hz;
    if (Mth.max(ex, ez) > 0.1 || Mth.max(ex, ez) < -0.15) stale++;
  }
  return { n: n, stale: stale };
};

/* ── one camera: every world scaled by s about the camera gives the same bearings; the forklift is s times as far, as big and as fast ── */
T14.mono = function (H) {
  var C = T14.CAM, f = T14.kf(), p = T14.predict(f, H);
  return T14.S.map(function (s) {
    return { s: s, x: C.x + s * (p.x[0] - C.x), z: C.z + s * (p.x[1] - C.z), now: { x: C.x + s * (f.x[0] - C.x), z: C.z + s * (f.x[1] - C.z) },
             speed: s * Mth.sqrt(f.x[2] * f.x[2] + f.x[3] * f.x[3]), hx: s * T14.FORK.hx, hz: s * T14.FORK.hz };
  });
};
T14.bearing = function (x, z) { return Mth.atan2(x - T14.CAM.x, z - T14.CAM.z); };      // angle from straight ahead (north), radians

root.T14 = T14;
if (typeof module !== 'undefined' && module.exports) module.exports = T14;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
