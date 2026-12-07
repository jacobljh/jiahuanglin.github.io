/* l12_points.js — per-lesson engine of 3D lesson 12, "Networks for 3D data: finding things in point clouds".
 *
 * A long aisle seen from above, every object given a height (shelves 2.5 m, a parked forklift 2.2 m, a loaded pallet 1.4 m, a person),
 * and the robot's roof LiDAR in true 3D: 16 beams from −15° to +15° (2° apart) or a cheaper 8-beam unit (−14° … +14°, 4° apart),
 * mounted 1.2 m up, firing every 0.2° of azimuth out to 30 m, ±2 cm.  A beam at elevation e is at height 1.2 + r·tan e after r
 * metres; it returns from the first object whose side it meets between the floor and the object's top, else from the floor.
 *   L12.scene(o)              the aisle; o = {d: person distance (m), px: person x (m), ph: person height (m)}
 *   L12.sweep(scene, beams, o) one sweep: {x, z, y, ring, id} per point (id −1 = floor), in the order the sensor emits them
 *                             (azimuth by azimuth, all rings at each).  o.az0/o.az1 limit the azimuth window (degrees).
 *   L12.detect(P)             the detector: drop the floor (y < 0.15 m) and the points on the mapped shelves (|x| > 1.42 m, the
 *                             static map of lesson 9), group the rest into blobs on a 0.3 m bird's-eye grid, then a tiny PointNet per
 *                             blob of 3 or more points: one shared function per point, a max over the blob, a small learned head.
 *   L12.phi / L12.pool        the shared per-point function (height, sideways, along-beam, relative to the blob centre) and the max.
 *   L12.head(f)               class probabilities [person, forklift, pallet, other] from the pooled features (weights L12.W).
 *   L12.listNet(P, idx)       the baseline: the first 16 points of a blob, in the order given, flattened into one vector (weights L12.WL).
 *   L12.safety(P)             the geometric safety layer: any non-floor point in the robot's 1.0 m lane, ≤ 2 m → STOP, ≤ 4 m → SLOW.
 *   L12.recall(d, beams)      share of 27 people (1.50–1.90 m tall, three positions across the aisle) the detector finds at distance d.
 *   L12.makeSet / L12.train   the training data (single objects in open floor) and plain gradient descent; checks_3d/12_fit.js
 *                             runs them and prints the weights stored below.
 * Deterministic (FL.rng).  Needs flatland.js.
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require !== 'undefined' ? require('./flatland.js') : null);
var Mth = Math, D2R = Mth.PI / 180, WH = FL.warehouse;
var L12 = { HM: 1.2, DAZ: 0.2, RMAX: 30, SD: 0.02, FLOOR: 0.15, CELL: 0.3, LANE: 0.5, STOP: 2, SLOW: 4, NL: 16, SHELF_X: 1.42, MINPTS: 3,
            CLASSES: ['person', 'forklift', 'pallet', 'other'] };
L12.ELEV = { 16: [], 8: [] };
for (var j = 0; j < 16; j++) L12.ELEV[16].push(-15 + 2 * j);
for (j = 0; j < 8; j++) L12.ELEV[8].push(-14 + 4 * j);

function tall(sh, h, mat) { sh.h = h; return WH.tag(sh, mat); }
L12.scene = function (o) {
  o = o || {};
  var s = [], C = WH.COL, z;
  for (z = 2; z < 34; z += 4) {                                    // shelf rows both sides, one block per 4 m bay, uprights between
    s.push(tall(FL.box(-2.0, z + 2, 0.5, 1.94, C.card, { stripes: 9, sp: z, name: 'shelf' }), 2.5, 'card'));
    s.push(tall(FL.box(2.0, z + 2, 0.5, 1.94, C.card2, { stripes: 9, sp: z + 1, name: 'shelf' }), 2.5, 'card'));
    s.push(tall(FL.box(-1.56, z, 0.06, 0.06, C.steel, { name: 'upright' }), 2.5, 'steel'));
    s.push(tall(FL.box(1.56, z, 0.06, 0.06, C.steel, { name: 'upright' }), 2.5, 'steel'));
  }
  s.push(tall(FL.box(-0.75, 12.5, 0.55, 1.2, C.forklift, { stripes: 2, name: 'forklift' }), 2.2, 'forklift'));
  s.push(tall(FL.box(-1.0, 4.5, 0.45, 0.6, C.wrap, { name: 'pallet' }), 1.4, 'wrap'));
  if (o.d) s.push(tall(FL.circle(o.px === undefined ? 0.5 : o.px, o.d, 0.25, C.person, { name: 'person' }), o.ph || 1.7, 'person'));
  return { shapes: s, light: [0.35, -0.9], amb: 0.42, bg: [0.93, 0.94, 0.96], far: 40 };
};

/* azimuth intervals each shape can occupy, seen from the sensor at the origin (bounding circle) */
function candidates(scene, n) {
  var lists = [], i, k;
  for (k = 0; k < n; k++) lists.push([]);
  for (i = 0; i < scene.shapes.length; i++) {
    var sh = scene.shapes[i], R = sh.type === 'circle' ? sh.r : Mth.sqrt(sh.hx * sh.hx + sh.hz * sh.hz), d = Mth.sqrt(sh.x * sh.x + sh.z * sh.z);
    if (d - R > L12.RMAX) continue;
    var c = Mth.atan2(sh.z, sh.x) / D2R, half = (d <= R ? 180 : Mth.asin(R / d) / D2R) + 0.3;
    var k0 = Mth.floor((c - half) / L12.DAZ), k1 = Mth.ceil((c + half) / L12.DAZ);
    for (k = k0; k <= k1; k++) lists[((k % n) + n) % n].push(i);
  }
  return lists;
}
var one = { shapes: [null] };
L12.sweep = function (scene, beams, o) {
  o = o || {};
  var EL = L12.ELEV[beams || 16], NR = EL.length, n = Mth.round(360 / L12.DAZ), cand = candidates(scene, n);
  var tn = [], i, r, k;
  for (r = 0; r < NR; r++) tn.push(Mth.tan(EL[r] * D2R));
  var a0 = o.az0 === undefined ? 0 : Mth.round(o.az0 / L12.DAZ), a1 = o.az1 === undefined ? n - 1 : Mth.round(o.az1 / L12.DAZ);
  var rng = FL.rng(1200 + (beams || 16) + (o.seed || 0)), P = { x: [], z: [], y: [], ring: [], id: [], az: [] }, HM = L12.HM, RM = L12.RMAX;
  for (k = a0; k <= a1; k++) {
    var kk = ((k % n) + n) % n, ang = (kk + 0.5) * L12.DAZ * D2R, dx = Mth.cos(ang), dz = Mth.sin(ang), hits = [], L = cand[kk];
    for (i = 0; i < L.length; i++) {
      one.shapes[0] = scene.shapes[L[i]];
      var h = FL.rayHit(one, 0, 0, dx, dz, RM + 1);
      if (h.hit) hits.push({ t: h.t, id: L[i] });
    }
    hits.sort(function (a, b) { return a.t - b.t; });
    for (r = 0; r < NR; r++) {
      var e = L12.SD * FL.randn(rng), te = tn[r], fl = te < 0 ? -HM / te : Infinity, got = -2, tt = 0;
      for (i = 0; i < hits.length; i++) {
        if (hits[i].t > fl) break;
        var y = HM + hits[i].t * te;
        if (y >= 0 && y <= scene.shapes[hits[i].id].h) { got = hits[i].id; tt = hits[i].t; break; }
      }
      if (got === -2 && fl <= RM) { got = -1; tt = fl; }
      if (got === -2 || tt > RM) continue;
      var cs = 1 / Mth.sqrt(1 + te * te), slant = tt / cs + e, hr = slant * cs;   // noisy slant range, back to ground distance
      P.x.push(hr * dx); P.z.push(hr * dz); P.y.push(HM + hr * te); P.ring.push(r); P.id.push(got); P.az.push(kk);
    }
  }
  P.n = P.x.length;
  return P;
};

/* ── the tiny PointNet ── */
/* the shared per-point function: the same few numbers computed for every point, relative to the blob's centre */
L12.phi = function (P, i, c) {
  var u = (P.x[i] - c.x) * c.ux + (P.z[i] - c.z) * c.uz, v = (P.x[i] - c.x) * c.vx + (P.z[i] - c.z) * c.vz;
  return [P.y[i], -P.y[i], u, -u, v, -v];
};
/* the symmetric pool: the largest value of each number over the blob, whatever order the points come in */
L12.pool = function (P, idx) {
  var c = L12.centre(P, idx), g = [-Infinity, -Infinity, -Infinity, -Infinity, -Infinity, -Infinity];
  for (var q = 0; q < idx.length; q++) {
    var f = L12.phi(P, idx[q], c);
    for (var m = 0; m < 6; m++) if (f[m] > g[m]) g[m] = f[m];
  }
  return [g[0], -g[1], g[2] + g[3], g[4] + g[5]];                 // top, bottom, width (sideways), depth (along the beam)
};
L12.centre = function (P, idx) {
  var x = 0, z = 0, q;
  for (q = 0; q < idx.length; q++) { x += P.x[idx[q]] / idx.length; z += P.z[idx[q]] / idx.length; }
  var d = Mth.sqrt(x * x + z * z) || 1;
  return { x: x, z: z, vx: x / d, vz: z / d, ux: z / d, uz: -x / d };
};
function softmax(z) {
  var m = -Infinity, s = 0, o = [], k;
  for (k = 0; k < z.length; k++) if (z[k] > m) m = z[k];
  for (k = 0; k < z.length; k++) { o.push(Mth.exp(z[k] - m)); s += o[k]; }
  for (k = 0; k < z.length; k++) o[k] /= s;
  return o;
}
function linear(W, x) {                                            // W: K rows of [bias, w1, w2, ...]
  var z = [];
  for (var k = 0; k < W.length; k++) { var s = W[k][0]; for (var m = 0; m < x.length; m++) s += W[k][m + 1] * x[m]; z.push(s); }
  return z;
}
/* the head's input: the pooled features plus their products in pairs (so a straight-line head can draw curved borders) */
L12.expand = function (f) {
  var x = f.slice(), a, b;
  for (a = 0; a < f.length; a++) for (b = a; b < f.length; b++) x.push(f[a] * f[b]);
  return x;
};
L12.head = function (f) { return softmax(linear(L12.W, L12.expand(f))); };
/* the baseline: the first NL points in the order given, (height, sideways, along) each, zeros if fewer, one flat vector */
L12.listVec = function (P, idx) {
  var c = L12.centre(P, idx), x = [];
  for (var q = 0; q < L12.NL; q++) {
    if (q < idx.length) { var f = L12.phi(P, idx[q], c); x.push(f[0], f[2], f[4]); } else x.push(0, 0, 0);
  }
  return x;
};
L12.listNet = function (P, idx) { return softmax(linear(L12.WL, L12.listVec(P, idx))); };

/* ── the detector ── */
L12.detect = function (P) {
  var cell = {}, keys = [], i, q, CELL = L12.CELL;
  for (i = 0; i < P.n; i++) {
    if (P.y[i] < L12.FLOOR) continue;                              // the floor is flat: drop it
    if (Mth.abs(P.x[i]) > L12.SHELF_X) continue;                   // the shelves are in the map already: set them aside
    var key = Mth.floor(P.x[i] / CELL) + ',' + Mth.floor(P.z[i] / CELL);
    if (!cell[key]) { cell[key] = []; keys.push(key); }
    cell[key].push(i);
  }
  var seen = {}, blobs = [];
  keys.forEach(function (k0) {                                     // connected cells (8 neighbours) form one blob
    if (seen[k0]) return;
    var stack = [k0], idx = []; seen[k0] = 1;
    while (stack.length) {
      var k = stack.pop(), p = k.split(','), cx = +p[0], cz = +p[1];
      idx = idx.concat(cell[k]);
      for (var a = -1; a <= 1; a++) for (var b = -1; b <= 1; b++) {
        var nk = (cx + a) + ',' + (cz + b);
        if (cell[nk] && !seen[nk]) { seen[nk] = 1; stack.push(nk); }
      }
    }
    idx.sort(function (u, v) { return u - v; });                   // back in the order the sensor emitted them
    var f = L12.pool(P, idx), few = idx.length < L12.MINPTS;
    var pr = few ? [0, 0, 0, 0] : L12.head(f), best = 0;
    for (q = 1; q < 4; q++) if (pr[q] > pr[best]) best = q;
    var x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    idx.forEach(function (t) { x0 = Mth.min(x0, P.x[t]); x1 = Mth.max(x1, P.x[t]); z0 = Mth.min(z0, P.z[t]); z1 = Mth.max(z1, P.z[t]); });
    blobs.push({ idx: idx, f: f, p: pr, cls: few ? 'too few points' : L12.CLASSES[best], best: best, box: [x0, x1, z0, z1] });
  });
  return blobs;
};
L12.isPerson = function (b) { return b && b.cls === 'person' && b.p[0] >= 0.5; };

L12.safety = function (P) {
  var stop = 0, slow = 0;
  for (var i = 0; i < P.n; i++) {
    if (P.y[i] < L12.FLOOR || Mth.abs(P.x[i]) > L12.LANE || P.z[i] <= 0) continue;
    if (P.z[i] <= L12.STOP) stop++; else if (P.z[i] <= L12.SLOW) slow++;
  }
  return { stop: stop, slow: slow, state: stop ? 'STOP' : slow ? 'SLOW' : 'clear' };
};

/* a person alone on open floor (only the azimuths they can occupy are fired): points, pooled features, head output */
L12.personAlone = function (d, px, ph, beams, seed) {
  var sc = { shapes: [tall(FL.circle(px, d, 0.25, WH.COL.person, { name: 'person' }), ph, 'person')] };
  var c = Mth.atan2(d, px) / D2R, half = Mth.asin(0.25 / Mth.sqrt(d * d + px * px)) / D2R + 0.5;
  var P = L12.sweep(sc, beams, { az0: c - half, az1: c + half, seed: seed }), idx = [];
  for (var i = 0; i < P.n; i++) if (P.y[i] >= L12.FLOOR) idx.push(i);
  return { P: P, idx: idx };
};
var rcache = {};
L12.recall = function (d, beams) {
  var key = d + ':' + beams;
  if (rcache[key] !== undefined) return rcache[key];
  var found = 0, tot = 0;
  for (var hh = 0; hh < 9; hh++) for (var xo = 0; xo < 3; xo++) {
    var A = L12.personAlone(d, 0.3 + 0.2 * xo, 1.5 + 0.05 * hh, beams, 0), ok = false;
    if (A.idx.length) { var pr = L12.head(L12.pool(A.P, A.idx)); ok = pr[0] >= 0.5 && pr[0] >= pr[1] && pr[0] >= pr[2] && pr[0] >= pr[3]; }
    if (ok) found++; tot++;
  }
  rcache[key] = found / tot;
  return rcache[key];
};

/* the same indices in a shuffled order (a fixed permutation for each seed) */
L12.shuffled = function (idx, seed) {
  var r = FL.rng(seed), a = idx.slice(), q, j, t;
  for (q = a.length - 1; q > 0; q--) { j = Mth.floor(r() * (q + 1)); t = a[q]; a[q] = a[j]; a[j] = t; }
  return a;
};

/* ── training data and training (used by checks_3d/12_fit.js; the page only uses the stored weights) ── */
L12.makeSet = function (N, seed) {
  var rng = FL.rng(seed), out = [];
  while (out.length < N) {
    var cls = out.length % 4, r = 2 + 28 * rng(), side = (rng() - 0.5) * 100 * D2R, x = r * Mth.sin(side), z = r * Mth.cos(side), yaw = Mth.PI * rng(), sh;
    if (cls === 0) sh = tall(FL.circle(x, z, 0.2 + 0.08 * rng(), WH.COL.person), 1.5 + 0.4 * rng(), 'person');
    else if (cls === 1) sh = tall(FL.box(x, z, 0.5 + 0.1 * rng(), 1.1 + 0.2 * rng(), WH.COL.forklift, { a: yaw }), 2.0 + 0.3 * rng(), 'forklift');
    else if (cls === 2) sh = tall(FL.box(x, z, 0.6, 0.4 + 0.1 * rng(), WH.COL.wrap, { a: yaw }), 0.9 + 0.7 * rng(), 'wrap');
    else if (rng() < 0.6) { var s = 0.15 + 0.15 * rng(); sh = tall(FL.box(x, z, s, s, WH.COL.card, { a: yaw }), 0.3 + 0.8 * rng(), 'card'); }
    else { var t = 0.05 + 0.03 * rng(); sh = tall(FL.box(x, z, t, t, WH.COL.steel, { a: yaw }), 2.5, 'steel'); }
    var sc = { shapes: [sh] }, R = Mth.sqrt(x * x + z * z), c = Mth.atan2(z, x) / D2R, half = Mth.asin(Mth.min(1, 1.5 / R)) / D2R + 0.5;
    var P = L12.sweep(sc, 16, { az0: c - half, az1: c + half, seed: out.length }), idx = [];
    for (var i = 0; i < P.n; i++) if (P.y[i] >= L12.FLOOR) idx.push(i);
    if (!idx.length) continue;
    var sh2 = L12.shuffled(idx, 7000 + out.length);
    out.push({ y: cls, f: L12.pool(P, idx), l: L12.listVec(P, idx), ls: L12.listVec(P, sh2), n: idx.length, r: R });
  }
  return out;
};
/* softmax regression by plain gradient descent, inputs standardised; returns rows [bias, w...] in the raw input units */
L12.train = function (X, Y, K, steps, lr) {
  var n = X.length, m = X[0].length, mu = [], sd = [], a, i, k, s;
  for (a = 0; a < m; a++) { s = 0; for (i = 0; i < n; i++) s += X[i][a]; mu.push(s / n); s = 0; for (i = 0; i < n; i++) s += (X[i][a] - mu[a]) * (X[i][a] - mu[a]); sd.push(Mth.sqrt(s / n) || 1); }
  var Xs = X.map(function (x) { return x.map(function (v, t) { return (v - mu[t]) / sd[t]; }); });
  var W = []; for (k = 0; k < K; k++) { W.push([]); for (a = 0; a <= m; a++) W[k].push(0); }
  for (var it = 0; it < steps; it++) {
    var G = W.map(function (row) { return row.map(function () { return 0; }); });
    for (i = 0; i < n; i++) {
      var p = softmax(linear(W, Xs[i]));
      for (k = 0; k < K; k++) { var e = (p[k] - (Y[i] === k ? 1 : 0)) / n; G[k][0] += e; for (a = 0; a < m; a++) G[k][a + 1] += e * Xs[i][a]; }
    }
    for (k = 0; k < K; k++) for (a = 0; a <= m; a++) W[k][a] -= lr * (G[k][a] + (a ? 1e-3 * W[k][a] : 0));
  }
  return W.map(function (row) {                                    // undo the standardisation
    var out = [row[0]];
    for (a = 0; a < m; a++) { out.push(row[a + 1] / sd[a]); out[0] -= row[a + 1] * mu[a] / sd[a]; }
    return out;
  });
};
L12.accuracy = function (W, X, Y) {
  var ok = 0;
  for (var i = 0; i < X.length; i++) { var p = softmax(linear(W, X[i])), b = 0; for (var k = 1; k < p.length; k++) if (p[k] > p[b]) b = k; if (b === Y[i]) ok++; }
  return ok / X.length;
};

/* the stored weights: outputs of checks_3d/12_fit.js (rows: person, forklift, pallet, other) */
/* PointNet head: train 0.961, test 0.955.  List baseline: train 0.918, test 0.884, test with points shuffled 0.273. */
L12.W = [
  [2.34053854454, 4.00550261330, 2.12529583300, -2.69177511050, -1.60747492813, -1.73287641518, -1.38648272276, 1.09992815032, 0.929515949184, 1.23386198287, -1.89468791772, -0.815243512879, -1.13720598087, -0.727911347041, -0.684090042537],
  [-12.9686044144, 2.45735609346, -0.730469008039, 2.38895565947, -0.491103467306, 0.806614654902, 1.19384837444, 1.43601862562, 0.205996610785, 1.47029155095, 2.66997659110, -1.48030250888, 0.942953359236, 0.349159401848, 0.871435665599],
  [-0.477616851547, 0.0746033042119, -0.952114579149, 3.37957503592, 0.658937334021, -0.762548831737, -1.32962445808, 0.460800269639, -0.127163258803, -1.37435492835, 3.89912425969, 0.223298182616, 0.0892644536757, 0.0960688391663, -0.301232398233],
  [11.1056827215, -6.53746201097, -0.442712245807, -3.07675558489, 1.43964106142, 1.68881059201, 1.52225880640, -2.99674704558, -1.00834930117, -1.32979860547, -4.67441293307, 2.07224783914, 0.104988167956, 0.282683106027, 0.113886775172]
];
L12.WL = [
  [9.25918217884, 1.21453526377, 1.13649610814, -1.04184798159, -0.325719094231, -1.11029131677, -0.483145254987, -0.856072451215, -3.94842099564, 0.284643395884, -0.386748987795, -6.10194676913, -0.436817426092, -0.815731118135, -5.77691895561, 2.06875335494, -0.0924857294353, 0.646301957953, 0.396575042828, 0.145612744869, 0.854167017256, 0.627452465923, -0.322687248198, 0.661037050258, -0.189458360427, -0.639512847850, 1.42553703387, -0.138065641820, -0.0330214494731, -0.689532837012, 0.523816363171, -0.599281928426, 0.882580293479, -0.695495621450, 0.611470455881, 0.938951387197, -0.0258029537123, -0.394313347946, -0.0660373404799, 0.720859770531, -0.623320546206, -0.576997388363, 0.341924811911, 0.959080208107, 1.81677196831, -0.600023244391, -0.902640586946, -0.876174179231, 0.0828248587559],
  [-25.0652876959, -3.28026534169, 3.14458500437, 1.27773959269, 3.46956983689, 3.02195506627, 1.33678637713, 0.514841794120, 2.53750630629, -1.25836117842, 1.43126709479, 2.27817377830, -0.137587719580, 1.11805470663, 2.01834441328, -0.645239409837, 1.53029099408, 1.85483233978, -1.01099655764, 0.758322274078, 1.62253929827, 0.173355523444, 1.15699725675, 1.44925998051, -0.329754981312, 1.65565924955, 1.27159236690, -0.538751089149, 0.918605257462, 1.07333622224, -0.253267804719, 0.827180025849, 0.880845254938, -0.00959752749321, 0.868685293923, 0.752955807537, -0.446548041792, 0.679620550564, 0.541938610697, -0.0764799917830, 1.41715422015, 0.460421217903, -0.640593961961, 0.399623656268, 0.234515615994, -0.292648977304, 0.798293272664, 0.173432378550, -0.273243456096],
  [0.0118517245416, 4.59092496282, 4.60826589991, 0.145747898304, -1.89166272015, 3.69197694822, -1.50862247480, 0.0499758741017, 3.19712372482, 1.08077919240, -0.628185354322, 2.40820176190, -0.234130038847, 0.141369794804, 1.81444943928, 0.238214083339, 0.0255152636362, 1.07580174713, 0.611560151323, -0.110021186543, 0.269686648183, -1.42300028405, -0.0459588448373, -0.444294282880, -1.51461678941, -0.504910967655, -1.26644337351, -0.171644583719, -0.282384952531, -1.34011065865, 0.190274054366, -0.616329297132, -0.945832519959, -0.442774354935, -0.302756774746, 0.0320460835702, 0.165457584400, -1.43459384295, -0.452227512261, 0.136952460527, -0.454889119440, 0.273717622963, 0.544045253130, -0.364536811780, 0.414614035838, 0.275727403169, -0.0118563062150, 0.545241276260, -0.118724430354],
  [15.7942537925, -2.52519488490, -8.88934701241, -0.381639509401, -1.25218802250, -5.60364069772, 0.654981352656, 0.291254782993, -1.78620903547, -0.107061409865, -0.416332752669, 1.41557122892, 0.808535184519, -0.443693383299, 1.94412510306, -1.66172802845, -1.46332052828, -3.57693604486, 0.00286136348520, -0.793913832403, -2.74639296371, 0.622192294679, -0.788351163717, -1.66600274789, 2.03383013114, -0.511235434046, -1.43068602726, 0.848461314688, -0.603198855457, 0.956307273421, -0.460822612818, 0.388431199709, -0.817593028458, 1.14786750388, -1.17739897506, -1.72395327830, 0.306893411105, 1.14928664033, -0.0236737579561, -0.781332239275, -0.338944554501, -0.157141452503, -0.245376103080, -0.994167052596, -2.46590162014, 0.616944818526, 0.116203620496, 0.157500524421, 0.309143027694]
];
/* recall of 27 people at each distance 2…30 m, for the 16- and 8-beam LiDAR (L12.recall with the head above; checks_3d/12_fit.js) */
L12.RECALL = {"8":[1,1,1,1,1,1,1,0.8889,0.8889,1,1,0.8889,1,0.4444,0.3333,0.3333,0.2222,0.1111,0.1111,0,0,0,0,0,0,0,0,0,0],"16":[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0.8889,0.8889,0.8889,1,1,1,1,1,1,1,0.5556,0.4444,0.4444]};

root.L12 = L12;
if (typeof module !== 'undefined' && module.exports) module.exports = L12;
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));
