/* l06_icp.js — per-lesson engine of 3D lesson 06, "Lining up two scans: ICP".
 *
 * Two LiDAR scans of the warehouse (FL.scenes.warehouse, seen from above) and the ICP loop of icp.js run on them.
 *   L6.scan(scene, pose, o)      a fast planar LiDAR: exact ray hits (FL.rayHit) instead of FL.lidar's sphere tracing.  Same output
 *                                format as FL.lidar: [{ok, range, a, x, z, lx, lz, id}], (lx, lz) = (forward, left) in the sensor frame.
 *   L6.world(kind, fork)         the lesson's two scans, cached.  kind = 'aisle' (the main aisle with its loads) or 'corridor'
 *                                (two flat walls 3 m apart, far longer than the LiDAR's range); fork = a forklift parked in scan 2 only.
 *                                W.Ts = the true pose of sensor 2 in sensor 1's frame; W.odo = what wheel odometry reported.
 *   L6.start(W, rot, off)        a starting guess: the truth turned by `rot` degrees and pushed `off` metres along the aisle.
 *   L6.run(W, rot, off, metric, keep)   ICP from that start (icp.js ICP.run), cached; metric 'p2p' | 'p2l', keep = share of pairs kept.
 *   L6.overlap(W, T, tol)        share of scan-2 points that land within tol metres of a scan-1 point at pose T (the success test).
 *   L6.weakest(W, T)             the least-constrained pose direction of the point-to-line error (ICP.normalMatrix), as text and numbers.
 *   L6.three()                   the three-point example of section 2 (known matches, closed form).
 * Needs FL (flatland.js) and ICP (icp.js).  Deterministic: seeded noise only.
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require !== 'undefined' ? require('./flatland.js') : null);
var ICP = root.ICP || (typeof require !== 'undefined' ? require('./icp.js') : null);
var Mth = Math, D2R = Mth.PI / 180;
var L6 = {};

L6.N = 360; L6.RANGE = 12; L6.SIGMA = 0.01; L6.MAXIT = 30;
/* the robot's two stops: scan 1 at (0, 4) facing north; it then drives 2 m up the aisle and turns 10° left.
 * Odometry (wheels that slipped) reports 2.3 m and 16°: off by 0.30 m along the aisle and 6° in heading. */
L6.P1 = { x: 0, z: 4, a: 90 * D2R };
L6.P2 = { x: -0.15, z: 6, a: 100 * D2R };
L6.ODO = { rot: 6, off: 0.30 };

L6.scan = function (scene, pose, o) {
  o = o || {};
  var n = o.n || L6.N, rmax = o.range || L6.RANGE, sig = o.sigma === undefined ? L6.SIGMA : o.sigma, rng = o.rng || FL.rng(3), out = [];
  var c = Mth.cos(pose.a), s = Mth.sin(pose.a);
  for (var j = 0; j < n; j++) {
    var ang = pose.a - Mth.PI + 2 * Mth.PI * (j + 0.5) / n, dx = Mth.cos(ang), dz = Mth.sin(ang);
    var h = FL.rayHit(scene, pose.x, pose.z, dx, dz, rmax);
    var e = sig ? sig * FL.randn(rng) : 0;                       // draw noise for every beam, so the sequence does not depend on hits
    if (!h.hit) { out.push({ ok: false, a: ang, range: rmax }); continue; }
    var r = h.t + e, ox = r * dx, oz = r * dz;
    out.push({ ok: true, a: ang, range: r, x: pose.x + ox, z: pose.z + oz, lx: c * ox + s * oz, lz: -s * ox + c * oz, id: h.id });
  }
  return out;
};

function corridor() {
  var wall = [0.62, 0.62, 0.60];
  var a = FL.box(-1.65, 10, 0.15, 40, wall, { name: 'west wall' }), b = FL.box(1.65, 10, 0.15, 40, wall, { name: 'east wall' });
  a.mat = b.mat = 'paint';
  return { name: 'corridor', shapes: [a, b], light: [0.35, -0.9], amb: 0.42, bg: [0.93, 0.94, 0.96], far: 60 };
}
L6.FORK = { x: 0.75, z: 10.2, a: 0 };
var WORLDS = {}, RUNS = {};
L6.world = function (kind, fork) {
  var key = kind + '|' + (fork ? 1 : 0);
  if (WORLDS[key]) return WORLDS[key];
  var base = kind === 'corridor' ? corridor() : FL.scenes.warehouse({});
  var sc2 = base;
  if (fork) {
    var fk = FL.box(L6.FORK.x, L6.FORK.z, 0.55, 1.2, [0.96, 0.76, 0.12], { a: L6.FORK.a, stripes: 2, name: 'forklift' });
    fk.mat = 'forklift';
    sc2 = { name: base.name, shapes: base.shapes.concat([fk]), light: base.light, amb: base.amb, bg: base.bg, far: base.far };
  }
  var s1 = L6.scan(base, L6.P1, { rng: FL.rng(11) }), s2 = L6.scan(sc2, L6.P2, { rng: FL.rng(12) });
  var W = { key: key, kind: kind, fork: !!fork, scene: base, scene2: sc2, s1: s1, s2: s2,
            src: ICP.scanPoints(s2), mod: ICP.model(ICP.scanPoints(s1), { sigma: L6.SIGMA }),
            Ts: FL.se2.compose(FL.se2.inv(L6.P1), L6.P2) };
  W.forkId = fork ? sc2.shapes.length - 1 : -1;
  W.odo = L6.start(W, L6.ODO.rot, L6.ODO.off);
  return (WORLDS[key] = W);
};
/* sensor 1 faces north up the aisle, so "along the aisle" is its forward axis (local x) */
L6.start = function (W, rot, off) { return { a: W.Ts.a + rot * D2R, x: W.Ts.x + off, z: W.Ts.z }; };
L6.run = function (W, rot, off, metric, keep) {
  var key = W.key + '|' + rot + '|' + off + '|' + metric + '|' + keep;
  if (RUNS[key]) return RUNS[key];
  var r = ICP.run(W.src, W.mod, L6.start(W, rot, off), { metric: metric, keep: keep, maxIter: L6.MAXIT, tolT: 1e-4, tolA: 1e-4 });
  r.err = r.path.map(function (p) { return ICP.poseErr(p.T, W.Ts); });
  return (RUNS[key] = r);
};
L6.overlap = function (W, T, tol) {
  var mt = ICP.match(W.src, W.mod, T), k = 0, t2 = tol * tol;
  for (var i = 0; i < W.src.n; i++) if (mt.d2[i] <= t2) k++;
  return k / W.src.n;
};
/* weakest direction: the eigenvector of the point-to-line normal matrix with the smallest eigenvalue.
 * Returned with its eigenvalue relative to the largest, and a label: 'along the aisle', 'across the aisle' or 'turning'. */
L6.weakest = function (W, T) {
  var nm = ICP.normalMatrix(W.src, W.mod, T), v = nm.vecs[0], ratio = nm.vals[0] / nm.vals[2];
  var ax = Mth.abs(v[0]), az = Mth.abs(v[1]), aa = Mth.abs(v[2]);
  var what = aa > ax && aa > az ? 'turning' : (ax >= az ? 'along the aisle' : 'across the aisle');
  return { ratio: ratio, what: what, vals: nm.vals, vec: v };
};
/* section 2: three matched points.  Scan 2 sees p; scan 1 sees the same three things at q = R p + t with
 * R = a turn by atan2(0.6, 0.8) = 36.87° and t = (1, 0.5). */
L6.three = function () {
  var P = [{ x: 2, z: 1 }, { x: 4, z: 1 }, { x: 3, z: 4 }], c = 0.8, s = 0.6, t = { x: 1, z: 0.5 };
  var Q = P.map(function (p) { return { x: c * p.x - s * p.z + t.x, z: s * p.x + c * p.z + t.z }; });
  var cc = ICP.crossCov(P, Q), al = ICP.align(P, Q);
  return { P: P, Q: Q, A: cc.A, B: cc.B, pc: cc.pc, qc: cc.qc, angle: al.a / D2R, t: { x: al.x, z: al.z }, E: al.E };
};
L6.D2R = D2R;

root.L6 = L6;
if (typeof module !== 'undefined' && module.exports) module.exports = L6;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
