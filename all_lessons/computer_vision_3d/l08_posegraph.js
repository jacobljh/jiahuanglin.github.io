/* l08_posegraph.js — the private engine of 3D lesson 08, "Drift and loop closure: SLAM".
 *
 * A real, small 2-D pose graph on the robot's 200 m lap of the whole building (60 m × 40 m, seen from above),
 * solved by Gauss–Newton.  Built on flatland.js (FL.se2 for poses, FL.rng / FL.randn for the fixed noise draw).
 * Deterministic: no Math.random, no Date.  Math is aliased locally (the verifier's sandbox makes global lookups slow).
 *
 *   PG.route()                       the lap: 8 straight legs, a node every 2 m (101 nodes; node 100 is back on the dock)
 *   PG.odometry(level, source)       the measured motion of every 2 m step: the truth plus level × a fixed noise draw
 *                                    (source 'both' | 'heading' | 'distance'), and the dead-reckoned path it implies
 *   PG.chain(start, edges)           compose measured steps into a path
 *   PG.closures(opts)                the candidate loop closures: the dock (end ↔ start) and the false one (twin aisles)
 *   PG.gate(poses, c)                the consistency check: is the gap a closure claims within what drift could explain?
 *   PG.optimize(init, edges, loops)  Gauss–Newton on the pose graph, node 0 held fixed; returns poses, cost history, steps
 *   PG.errors(poses, truth)          position error of every node, end error, worst error
 *
 * Poses are {x, z, a}: x east, z north (metres), heading a counter-clockwise from east (radians), as in flatland.js.
 */
(function (root) {
'use strict';
var isNode = typeof module !== 'undefined' && module.exports;
var FL = isNode ? require('./flatland.js') : root.FL;
var Mth = Math, PI = Mth.PI;
var PG = {
  STEP: 2,                                    // metres between graph nodes
  SIG_D: 0.01, SIG_H: 0.30 * PI / 180,       // this robot's odometry noise per 2 m step at level 1: 1 % of distance, 0.30° of heading
  SIG_CL: [0.05, 0.05, 0.5 * PI / 180],       // a verified loop closure: 5 cm, 0.5°
  DRIFT: 0.015, GATE_K: 3,                    // the drift rate the robot expects (1.5 %) and the gate's margin (3×)
  SEED: 11,
  CORNERS: [[4, 4], [56, 4], [56, 36], [40, 36], [40, 20], [20, 20], [20, 36], [4, 36], [4, 4]],
  BUILDING: [0, 60, 0, 40],
  DOCK: { x: 4, z: 4 }
};
var wrap = function (a) { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
PG.wrap = wrap;

/* ───────────── the lap ───────────── */
PG.route = function () {
  var C = PG.CORNERS, nodes = [], legs = [], i, k;
  for (i = 0; i < C.length - 1; i++) {
    var dx = C[i + 1][0] - C[i][0], dz = C[i + 1][1] - C[i][1], L = Mth.sqrt(dx * dx + dz * dz), a = Mth.atan2(dz, dx);
    legs.push({ L: L, a: a });
    for (k = 0; k < L / PG.STEP - 1e-9; k++) nodes.push({ x: C[i][0] + dx * k * PG.STEP / L, z: C[i][1] + dz * k * PG.STEP / L, a: a, s: 0 });
  }
  nodes.push({ x: C[0][0], z: C[0][1], a: legs[0].a });        // back on the dock, facing the way it left
  for (i = 0; i < nodes.length; i++) nodes[i].s = i * PG.STEP;  // distance driven
  return { nodes: nodes, length: (nodes.length - 1) * PG.STEP };
};
/* the motion from pose A to pose B, in A's frame */
PG.between = function (A, B) { var r = FL.se2.compose(FL.se2.inv(A), B); r.a = wrap(r.a); return r; };
PG.chain = function (start, edges) {
  var out = [{ x: start.x, z: start.z, a: start.a }];
  for (var i = 0; i < edges.length; i++) { var p = FL.se2.compose(out[i], edges[i]); p.a = wrap(p.a); out.push(p); }
  return out;
};
var NOISE = null, NOISE_SEED = -1;
function noise(n) {
  if (!NOISE || NOISE.length < 2 * n || NOISE_SEED !== PG.SEED) { NOISE_SEED = PG.SEED; var r = FL.rng(PG.SEED); NOISE = []; for (var i = 0; i < 2 * n; i++) NOISE.push(FL.randn(r)); }
  return NOISE;
}
/* every 2 m step as the wheels and gyro report it: forward distance off by SIG_D·z (a fraction), heading change off by SIG_H·z */
PG.odometry = function (level, source) {
  var R = PG.route(), T = R.nodes, n = T.length - 1, z = noise(n), edges = [], i;
  var useH = source !== 'distance', useD = source !== 'heading';
  for (i = 0; i < n; i++) {
    var e = PG.between(T[i], T[i + 1]);
    var sc = 1 + (useD ? level * PG.SIG_D * z[2 * i] : 0), dh = useH ? level * PG.SIG_H * z[2 * i + 1] : 0;
    edges.push({ x: e.x * sc, z: e.z * sc, a: wrap(e.a + dh) });
  }
  return { truth: T, edges: edges, dead: PG.chain(T[0], edges), length: R.length };
};
/* candidate loop closures, as the place recogniser would hand them over: {i, j, m (motion from i to j it claims), kind} */
PG.TWIN = { i: 38, j: 72 };                    // aisle x = 56 at z = 28 and aisle x = 20 at z = 28: both northbound, same shelves
PG.closures = function (o) {
  var out = [], N = PG.route().nodes.length - 1;
  if (o.dock) out.push({ i: 0, j: N, m: { x: 0, z: 0, a: 0 }, kind: 'dock' });                  // parked on the dock it left from
  if (o.twin) out.push({ i: PG.TWIN.i, j: PG.TWIN.j, m: { x: 0, z: 0, a: 0 }, kind: 'twin' });   // "I am where I was at node 38"
  return out;
};
/* consistency check: the gap between where the current estimate puts j relative to i and where the closure says it is,
 * against the drift the robot expects over the distance driven between the two visits (GATE_K × DRIFT × distance + 0.5 m) */
PG.gate = function (poses, c) {
  var pr = PG.between(poses[c.i], poses[c.j]), gap = Mth.sqrt((pr.x - c.m.x) * (pr.x - c.m.x) + (pr.z - c.m.z) * (pr.z - c.m.z));
  var allowed = PG.GATE_K * PG.DRIFT * Mth.abs(c.j - c.i) * PG.STEP + 0.5;
  return { gap: gap, allowed: allowed, ok: gap <= allowed };
};

/* ───────────── Gauss–Newton on the pose graph ───────────── */
/* error of one spring: the motion the estimate implies from i to j, minus the motion that was measured, in i's frame */
function edgeError(pi, pj, m) {
  var c = Mth.cos(pi.a), s = Mth.sin(pi.a), dx = pj.x - pi.x, dz = pj.z - pi.z;
  return [c * dx + s * dz - m.x, -s * dx + c * dz - m.z, wrap(pj.a - pi.a - m.a)];
}
PG.edgeError = edgeError;
/* Jacobians of that error: A = d e / d p_i, B = d e / d p_j (3×3, row-major) */
function edgeJac(pi, pj) {
  var c = Mth.cos(pi.a), s = Mth.sin(pi.a), dx = pj.x - pi.x, dz = pj.z - pi.z;
  return { A: [-c, -s, -s * dx + c * dz, s, -c, -c * dx - s * dz, 0, 0, -1], B: [c, s, 0, -s, c, 0, 0, 0, 1] };
}
function springs(edges, loops) {
  var list = [], wO = [1 / (PG.SIG_D * PG.STEP * PG.SIG_D * PG.STEP), 1 / (PG.SIG_D * PG.STEP * PG.SIG_D * PG.STEP), 1 / (PG.SIG_H * PG.SIG_H)];
  var wL = [1 / (PG.SIG_CL[0] * PG.SIG_CL[0]), 1 / (PG.SIG_CL[1] * PG.SIG_CL[1]), 1 / (PG.SIG_CL[2] * PG.SIG_CL[2])];
  for (var k = 0; k < edges.length; k++) list.push({ i: k, j: k + 1, m: edges[k], w: wO, kind: 'odo' });
  (loops || []).forEach(function (c) { list.push({ i: c.i, j: c.j, m: c.m, w: wL, kind: c.kind }); });
  return list;
}
PG.cost = function (poses, list) {
  var c = 0;
  for (var k = 0; k < list.length; k++) { var e = edgeError(poses[list[k].i], poses[list[k].j], list[k].m), w = list[k].w; c += w[0] * e[0] * e[0] + w[1] * e[1] * e[1] + w[2] * e[2] * e[2]; }
  return 0.5 * c;
};
/* one Gauss–Newton step: build H = Σ Jᵀ W J and g = Σ Jᵀ W e over every spring, solve H·δ = −g (node 0 fixed), move every pose */
PG.gnStep = function (poses, list) {
  var n = poses.length - 1, m = 3 * n, H = new Float64Array(m * m), g = new Float64Array(m), k, a, b;
  for (k = 0; k < list.length; k++) {
    var sp = list[k], pi = poses[sp.i], pj = poses[sp.j], e = edgeError(pi, pj, sp.m), J = edgeJac(pi, pj), w = sp.w;
    var blocks = [[sp.i, J.A], [sp.j, J.B]];
    for (var u = 0; u < 2; u++) {
      var iu = blocks[u][0] - 1, Ju = blocks[u][1]; if (iu < 0) continue;             // node 0 is the fixed anchor
      for (a = 0; a < 3; a++) g[3 * iu + a] += Ju[a] * w[0] * e[0] + Ju[3 + a] * w[1] * e[1] + Ju[6 + a] * w[2] * e[2];
      for (var v = 0; v < 2; v++) {
        var iv = blocks[v][0] - 1, Jv = blocks[v][1]; if (iv < 0) continue;
        for (a = 0; a < 3; a++) for (b = 0; b < 3; b++)
          H[(3 * iu + a) * m + 3 * iv + b] += Ju[a] * w[0] * Jv[b] + Ju[3 + a] * w[1] * Jv[3 + b] + Ju[6 + a] * w[2] * Jv[6 + b];
      }
    }
  }
  for (a = 0; a < m; a++) { H[a * m + a] += 1e-9; g[a] = -g[a]; }
  var d = FL.solveSPD(H, g, m);
  if (!d) return null;
  var out = [poses[0]];
  for (k = 1; k <= n; k++) out.push({ x: poses[k].x + d[3 * k - 3], z: poses[k].z + d[3 * k - 2], a: wrap(poses[k].a + d[3 * k - 1]) });
  return out;
};
PG.optimize = function (init, edges, loops, iters) {
  var list = springs(edges, loops), P = init.map(function (p) { return { x: p.x, z: p.z, a: p.a }; }), hist = [PG.cost(P, list)], steps = 0;
  for (var it = 0; it < (iters || 12); it++) {
    var Q = PG.gnStep(P, list); if (!Q) break;
    var c = PG.cost(Q, list);
    if (c > hist[hist.length - 1] * (1 + 1e-9)) {                      // a step that makes things worse: take half of it instead
      var half = P.map(function (p, i) { return { x: (p.x + Q[i].x) / 2, z: (p.z + Q[i].z) / 2, a: p.a + wrap(Q[i].a - p.a) / 2 }; }), ch = PG.cost(half, list);
      if (ch >= hist[hist.length - 1]) break;
      Q = half; c = ch;
    }
    P = Q; steps++; hist.push(c);
    if (hist[hist.length - 2] - c < 1e-6 * (1 + c)) break;
  }
  var worst = 0;                                                          // the most stretched odometry spring, in standard deviations
  list.forEach(function (sp) { if (sp.kind !== 'odo') return; var e = edgeError(P[sp.i], P[sp.j], sp.m), w = sp.w, r = Mth.sqrt(w[0] * e[0] * e[0] + w[1] * e[1] * e[1] + w[2] * e[2] * e[2]); if (r > worst) worst = r; });
  return { poses: P, cost: hist, steps: steps, worst: worst };
};
PG.errors = function (poses, truth) {
  var e = poses.map(function (p, i) { return Mth.sqrt((p.x - truth[i].x) * (p.x - truth[i].x) + (p.z - truth[i].z) * (p.z - truth[i].z)); });
  var mx = 0, at = 0; e.forEach(function (v, i) { if (v > mx) { mx = v; at = i; } });
  return { each: e, end: e[e.length - 1], max: mx, maxAt: at };
};

root.PG = PG;
if (isNode) module.exports = PG;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
