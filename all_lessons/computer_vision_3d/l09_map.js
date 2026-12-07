/* l09_map.js — lesson 09, "From points to a map you can use".  A private engine on top of flatland.js.
 *
 * The robot drives up the main aisle and back (two passes, one 360-beam LiDAR scan every 0.5 m) and we turn its beams into maps.
 *   M9.scans(person)          the scans, cached: [{pose, pass, beams: [{a, dx, dz, r, hit, id}]}].  person = 'none' | 'stays' | 'leaves'
 *                             ('leaves' = standing at the far end during the first pass, gone for the return pass).  Range noise M9.SIGMA,
 *                             seeded per scan, identical in every mode.
 *   M9.points(scans)          the point cloud lesson 8 left: every beam end, {x, z, id}
 *   M9.occupancy(scans, h, cap)   occupancy grid with cells h metres wide over M9.WIN.  Every scan casts every beam through the grid:
 *                             cells it crosses get one "free" vote, the cell it ends in one "occupied" vote (once per scan; occupied wins).
 *                             Votes are log-odds, +M9.L_HIT / M9.L_MISS, clamped to [M9.L_MIN, M9.L_MAX] when cap is true.
 *                             → {nx, nz, h, L (Float32Array), seen (Uint8Array)}
 *   M9.inflate(G, r)          the cells within r metres of an occupied cell (Uint8Array): the planner's no-go zone for a robot of radius r
 *   M9.pathClear(G, infl)     is the straight line x = 0 from z = 1 to z = 13 free (not occupied, not inflated, not unknown)?  → {clear, why}
 *   M9.tsdf(scans, h, mu)     truncated signed distance on the same grid: every beam updates the cells within mu of its end with
 *                             d = range − (distance of the cell centre along the beam), clipped to mu, skipped below −mu; D = running mean.
 *                             → {nx, nz, h, mu, D (Float32Array), W (Uint16Array)}
 *   M9.crossings(T)           marching squares on the node grid (cell centres): every grid edge whose two ends are observed and change sign
 *                             gives one crossing point {x, z, vert}; M9.segments(T) joins them cell by cell for drawing
 *   M9.measure(...)           the parcel's length along the aisle three ways (farthest points, occupied cells, fused surface) and the
 *                             surface's distance from the true faces
 *   M9.memory(h)              cells and bytes of a dense 3D grid over the whole 60 m × 40 m × 3 m building at cell size h, 8 bytes a cell
 * Conventions: x east, z north, metres.  Deterministic: seeded generators only.  Math is aliased (fast in the verifier's sandbox).
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require === 'function' ? require('./flatland.js') : null);
var Mth = Math;
var M9 = {};

M9.WIN = { x0: -2.6, x1: 2.6, z0: 0, z1: 13 };                 // the map window: the main aisle, both rack faces, up to the cross-aisle
M9.PARCEL = { x: 0.75, z: 6.5, w: 0.40, d: 0.50 };             // a carton left on the floor of the aisle: 0.40 m across, 0.50 m along the aisle
M9.PERSON = { x: 0.1, z: 11.2 };                               // where the person stands, at the far end of the aisle
M9.SIGMA = 0.02;                                               // LiDAR range noise (1 sd), metres
M9.BEAMS = 720; M9.RANGE = 10;                                 // beams per scan (0.5° apart), maximum range
M9.L_HIT = 0.85; M9.L_MISS = -0.4; M9.L_MIN = -2; M9.L_MAX = 3.5;   // log-odds votes and caps (OctoMap's published values)
M9.ROBOT_R = 0.3;
M9.GOAL = { x: 0, z0: 1, z1: 13 };

M9.poses = function () {
  var P = [], z;
  for (z = 0.5; z <= 9.5 + 1e-9; z += 0.5) P.push({ x: 0, z: z, a: Mth.PI / 2, pass: 1 });
  for (z = 9.25; z >= 0.25 - 1e-9; z -= 0.5) P.push({ x: 0, z: z, a: -Mth.PI / 2, pass: 2 });
  return P;
};
M9.scene = function (withPerson) {
  var sc = FL.scenes.warehouse({ parcels: [{ x: M9.PARCEL.x, z: M9.PARCEL.z, w: M9.PARCEL.w, d: M9.PARCEL.d, name: 'parcel' }],
                                 person: withPerson ? { x: M9.PERSON.x, z: M9.PERSON.z } : null });
  return sc;
};
var _scans = {};
M9.scans = function (person) {
  person = person || 'none';
  if (_scans[person]) return _scans[person];
  var scA = M9.scene(false), scB = M9.scene(true), P = M9.poses(), out = [], s, j;
  for (s = 0; s < P.length; s++) {
    var pose = P[s], present = person === 'stays' || (person === 'leaves' && pose.pass === 1);
    var sc = present ? scB : scA, rng = FL.rng(9000 + s), beams = [];
    for (j = 0; j < M9.BEAMS; j++) {
      var ang = 2 * Mth.PI * (j + 0.5) / M9.BEAMS, dx = Mth.cos(ang), dz = Mth.sin(ang);
      var h = FL.rayHit(sc, pose.x, pose.z, dx, dz, M9.RANGE), nz = FL.randn(rng);
      if (!h.hit) { beams.push({ a: ang, dx: dx, dz: dz, r: M9.RANGE, hit: false, id: -1 }); continue; }
      beams.push({ a: ang, dx: dx, dz: dz, r: h.t + M9.SIGMA * nz, hit: true, id: sc.shapes[h.id].name });
    }
    out.push({ pose: pose, pass: pose.pass, beams: beams });
  }
  _scans[person] = out;
  return out;
};
M9.points = function (scans) {
  var P = [];
  scans.forEach(function (S) { S.beams.forEach(function (b) { if (b.hit) P.push({ x: S.pose.x + b.r * b.dx, z: S.pose.z + b.r * b.dz, id: b.id }); }); });
  return P;
};

/* walk the cells a ray crosses (Amanatides & Woo), from t = 0 to t = tEnd, calling visit(cellIndex, tIn, tOut); stops at the window edge */
function walk(ox, oz, dx, dz, tEnd, x0, z0, h, nx, nz, visit) {
  var i = Mth.floor((ox - x0) / h), j = Mth.floor((oz - z0) / h);
  var sx = dx > 0 ? 1 : -1, sz = dz > 0 ? 1 : -1, INF = 1e30;
  var tdx = dx !== 0 ? h / Mth.abs(dx) : INF, tdz = dz !== 0 ? h / Mth.abs(dz) : INF;
  var tmx = dx !== 0 ? ((i + (dx > 0 ? 1 : 0)) * h + x0 - ox) / dx : INF, tmz = dz !== 0 ? ((j + (dz > 0 ? 1 : 0)) * h + z0 - oz) / dz : INF;
  var t = 0;
  while (t < tEnd && i >= 0 && j >= 0 && i < nx && j < nz) {
    var tn = tmx < tmz ? tmx : tmz;
    if (visit(j * nx + i, t, tn < tEnd ? tn : tEnd) === false) return;
    t = tn;
    if (tmx < tmz) { i += sx; tmx += tdx; } else { j += sz; tmz += tdz; }
  }
}
M9.walk = walk;
function gridSize(h) { var W = M9.WIN; return { nx: Mth.round((W.x1 - W.x0) / h), nz: Mth.round((W.z1 - W.z0) / h) }; }

M9.occupancy = function (scans, h, cap) {
  var W = M9.WIN, g = gridSize(h), nx = g.nx, nz = g.nz, N = nx * nz;
  var L = new Float32Array(N), seen = new Uint8Array(N), mark = new Int32Array(N), list = new Int32Array(N);
  var LH = M9.L_HIT, LM = M9.L_MISS, LO = cap ? M9.L_MIN : -1e9, HI = cap ? M9.L_MAX : 1e9;
  for (var s = 0; s < scans.length; s++) {
    var S = scans[s], ox = S.pose.x, oz = S.pose.z, FREE = 2 * s + 1, HIT = 2 * s + 2, n = 0;
    for (var k = 0; k < S.beams.length; k++) {
      var b = S.beams[k], r = b.r;
      walk(ox, oz, b.dx, b.dz, r, W.x0, W.z0, h, nx, nz, function (c, tIn, tOut) {
        if (b.hit && tOut >= r) return false;                       // the cell holding the end point is not "free"
        if (mark[c] < FREE) { mark[c] = FREE; list[n++] = c; }
        return true;
      });
      if (b.hit) {
        var ex = ox + r * b.dx, ez = oz + r * b.dz, ei = Mth.floor((ex - W.x0) / h), ej = Mth.floor((ez - W.z0) / h);
        if (ei >= 0 && ej >= 0 && ei < nx && ej < nz) { var c = ej * nx + ei; if (mark[c] < FREE) list[n++] = c; mark[c] = HIT; }
      }
    }
    for (var q = 0; q < n; q++) {
      var cc = list[q], v = L[cc] + (mark[cc] === HIT ? LH : LM);
      L[cc] = v < LO ? LO : v > HI ? HI : v; seen[cc] = 1;
    }
  }
  return { nx: nx, nz: nz, h: h, L: L, seen: seen, cap: !!cap };
};
M9.prob = function (L) { return 1 / (1 + Mth.exp(-L)); };
M9.state = function (G, c) { return !G.seen[c] ? 0 : G.L[c] > 0 ? 2 : 1; };   // 0 unknown, 1 free, 2 occupied
M9.inflate = function (G, r) {
  var nx = G.nx, nz = G.nz, h = G.h, out = new Uint8Array(nx * nz), R = Mth.ceil(r / h), offs = [], di, dj, i, j, k;
  for (dj = -R; dj <= R; dj++) for (di = -R; di <= R; di++) if ((di * di + dj * dj) * h * h <= r * r + 1e-12) offs.push(di, dj);
  for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) {
    var c = j * nx + i;
    if (!(G.seen[c] && G.L[c] > 0)) continue;
    for (k = 0; k < offs.length; k += 2) {
      var ii = i + offs[k], jj = j + offs[k + 1];
      if (ii >= 0 && jj >= 0 && ii < nx && jj < nz) out[jj * nx + ii] = 1;
    }
  }
  return out;
};
M9.pathCells = function (G) {
  var W = M9.WIN, h = G.h, i = Mth.floor((M9.GOAL.x + 1e-6 - W.x0) / h), cells = [], j;
  for (j = Mth.floor((M9.GOAL.z0 - W.z0) / h); j < Mth.min(G.nz, Mth.ceil((M9.GOAL.z1 - W.z0) / h)); j++) cells.push(j * G.nx + i);
  return cells;
};
M9.pathClear = function (G, infl) {
  var cells = M9.pathCells(G), unk = 0, blk = 0;
  cells.forEach(function (c) { if (!G.seen[c]) unk++; else if (G.L[c] > 0 || infl[c]) blk++; });
  return { clear: !unk && !blk, unknown: unk, blocked: blk, n: cells.length };
};
/* share of the aisle floor (x in [−1.5, 1.5], z in [1, 13]) that is free, occupied, unknown */
M9.aisleShares = function (G) {
  var W = M9.WIN, h = G.h, f = 0, o = 0, u = 0, i, j;
  for (j = 0; j < G.nz; j++) for (i = 0; i < G.nx; i++) {
    var x = W.x0 + (i + 0.5) * h, z = W.z0 + (j + 0.5) * h;
    if (x < -1.5 || x > 1.5 || z < 1 || z > 13) continue;
    var s = M9.state(G, j * G.nx + i); if (s === 0) u++; else if (s === 1) f++; else o++;
  }
  var t = f + o + u; return { free: f / t, occ: o / t, unknown: u / t };
};

M9.MU = function (h) { return Mth.max(2 * h, 0.06); };          // truncation: two cells, and at least three noise sds
M9.tsdf = function (scans, h, mu) {
  var W = M9.WIN, g = gridSize(h), nx = g.nx, nz = g.nz, N = nx * nz;
  mu = mu || M9.MU(h);
  var D = new Float32Array(N), Wt = new Uint16Array(N), x0 = W.x0, z0 = W.z0;
  for (var s = 0; s < scans.length; s++) {
    var S = scans[s], ox = S.pose.x, oz = S.pose.z;
    for (var k = 0; k < S.beams.length; k++) {
      var b = S.beams[k];
      if (!b.hit) continue;
      var r = b.r, dx = b.dx, dz = b.dz, t0 = r - mu > 0 ? r - mu : 0, sx = ox + t0 * dx, sz = oz + t0 * dz;
      walk(sx, sz, dx, dz, r + mu - t0, x0, z0, h, nx, nz, function (c) {
        var ci = c % nx, cj = (c - ci) / nx, cx = x0 + (ci + 0.5) * h, cz = z0 + (cj + 0.5) * h;
        var d = r - ((cx - ox) * dx + (cz - oz) * dz);
        if (d < -mu) return true;
        if (d > mu) d = mu;
        var w = Wt[c];
        D[c] = (D[c] * w + d) / (w + 1); Wt[c] = w + 1;             // the running average
        return true;
      });
    }
  }
  return { nx: nx, nz: nz, h: h, mu: mu, D: D, W: Wt };
};
M9.crossings = function (T) {
  var W = M9.WIN, nx = T.nx, nz = T.nz, h = T.h, D = T.D, Wt = T.W, out = [], i, j;
  function edge(a, b, xa, za, xb, zb, vert) {
    if (!Wt[a] || !Wt[b]) return;
    var da = D[a], db = D[b];
    if ((da > 0) === (db > 0)) return;
    var f = da / (da - db);
    out.push({ x: xa + f * (xb - xa), z: za + f * (zb - za), vert: vert });
  }
  for (j = 0; j < nz; j++) for (i = 0; i < nx; i++) {
    var c = j * nx + i, x = W.x0 + (i + 0.5) * h, z = W.z0 + (j + 0.5) * h;
    if (i + 1 < nx) edge(c, c + 1, x, z, x + h, z, false);
    if (j + 1 < nz) edge(c, c + nx, x, z, x, z + h, true);
  }
  return out;
};
/* marching squares, for drawing: per square of four observed nodes, the crossing points joined in pairs → [x1, z1, x2, z2, ...] */
M9.segments = function (T) {
  var W = M9.WIN, nx = T.nx, nz = T.nz, h = T.h, D = T.D, Wt = T.W, seg = [], i, j;
  for (j = 0; j + 1 < nz; j++) for (i = 0; i + 1 < nx; i++) {
    var a = j * nx + i, b = a + 1, c = a + nx + 1, d = a + nx;
    if (!Wt[a] || !Wt[b] || !Wt[c] || !Wt[d]) continue;
    var x = W.x0 + (i + 0.5) * h, z = W.z0 + (j + 0.5) * h, v = [D[a], D[b], D[c], D[d]];
    var P = [[x, z], [x + h, z], [x + h, z + h], [x, z + h]], pts = [];
    for (var e = 0; e < 4; e++) {
      var p = v[e], q = v[(e + 1) % 4];
      if ((p > 0) !== (q > 0)) { var f = p / (p - q), A = P[e], B = P[(e + 1) % 4]; pts.push(A[0] + f * (B[0] - A[0]), A[1] + f * (B[1] - A[1])); }
    }
    if (pts.length === 4) seg.push(pts[0], pts[1], pts[2], pts[3]);
    else if (pts.length === 8) {                                   // the ambiguous saddle: the mean of the corners decides
      var m = (v[0] + v[1] + v[2] + v[3]) / 4;
      if ((m > 0) === (v[0] > 0)) seg.push(pts[0], pts[1], pts[6], pts[7], pts[2], pts[3], pts[4], pts[5]);
      else seg.push(pts[0], pts[1], pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
    }
  }
  return seg;
};

function boxDist(x, z) {                                          // exact distance to the parcel's outline
  var P = M9.PARCEL, qx = Mth.abs(x - P.x) - P.w / 2, qz = Mth.abs(z - P.z) - P.d / 2;
  return Mth.sqrt(Mth.max(qx, 0) * Mth.max(qx, 0) + Mth.max(qz, 0) * Mth.max(qz, 0)) + Mth.min(Mth.max(qx, qz), 0);
}
M9.boxDist = boxDist;
var NEAR = { x0: 0.3, x1: 1.2, z0: 5.95, z1: 7.05 };             // the parcel's neighbourhood (nothing else lies in it)
M9.NEAR = NEAR;
function inNear(x, z) { return x > NEAR.x0 && x < NEAR.x1 && z > NEAR.z0 && z < NEAR.z1; }
M9.measurePoints = function (pts) {
  var lo = 1e9, hi = -1e9, ss = 0, n = 0;
  pts.forEach(function (p) { if (p.id !== 'parcel') return; if (p.z < lo) lo = p.z; if (p.z > hi) hi = p.z; var d = boxDist(p.x, p.z); ss += d * d; n++; });
  return { len: hi - lo, rms: Mth.sqrt(ss / n), n: n };
};
M9.measureCells = function (G) {
  var W = M9.WIN, h = G.h, lo = 1e9, hi = -1e9, i, j;
  for (j = 0; j < G.nz; j++) for (i = 0; i < G.nx; i++) {
    var c = j * G.nx + i; if (!(G.seen[c] && G.L[c] > 0)) continue;
    var x = W.x0 + (i + 0.5) * h, z = W.z0 + (j + 0.5) * h;
    if (!inNear(x, z)) continue;
    if (j < lo) lo = j; if (j > hi) hi = j;
  }
  return { len: hi >= lo ? (hi - lo + 1) * h : NaN, cells: hi >= lo ? hi - lo + 1 : 0 };
};
M9.measureSurface = function (T) {
  var P = M9.PARCEL, X = M9.crossings(T), s0 = 0, n0 = 0, s1 = 0, n1 = 0, ss = 0, n = 0;
  X.forEach(function (p) {
    if (!inNear(p.x, p.z)) return;
    var d = boxDist(p.x, p.z); ss += d * d; n++;
    if (!p.vert || Mth.abs(p.x - P.x) > 0.12) return;
    if (Mth.abs(p.z - (P.z - P.d / 2)) < 0.15) { s0 += p.z; n0++; }
    if (Mth.abs(p.z - (P.z + P.d / 2)) < 0.15) { s1 += p.z; n1++; }
  });
  return { len: n0 && n1 ? s1 / n1 - s0 / n0 : NaN, south: s0 / n0, north: s1 / n1, rms: n ? Mth.sqrt(ss / n) : NaN, n: n };
};
M9.memory = function (h) { var cells = 60 * 40 * 3 / (h * h * h); return { cells: cells, bytes: 8 * cells }; };
M9.windowCells = function (h) { var g = gridSize(h); return g.nx * g.nz; };

if (typeof module !== 'undefined' && module.exports) module.exports = M9;
root.M9 = M9;
})(typeof window !== 'undefined' ? window : this);
