/* l07_data.js — lesson 7's simulated damage dataset and the memorising model (global D7; also require-able in node).
 * Needs packline.js only for PL.rng / PL.randn (mulberry32), so every number is deterministic.
 *
 * The story: the team labelled 400 parcels over 10 day shifts (a quarter of them pulled from the damage bay on
 * purpose), several consecutive camera frames per parcel. Each frame is summarised by three numbers that stand for
 * what the fine-tuned network sees: crease darkness (c1), outline break (c2) and overall brightness (b).
 *   severity s in 0..1 (0 = pristine; the written definition calls a parcel damaged when s >= 0.30)
 *   c = parcel look (sd 0.10) + day lighting (sd 0.03) + frame jitter (sd 0.012) + s x (0.8, 0.6) x contrast
 *   contrast 1 on the day shift, 0.5 on the night shift (dents and creases show less on the lighter, glossier boxes)
 *   b = 1 (day) or 1.45 (night: the second client's lighter, glossier boxes)
 * The model is k-nearest-neighbours (k = 5) on (c1, c2, b): it answers like the 5 most similar training frames.
 * A big network fine-tuned on a few hundred parcels can memorise in the same way; nearest neighbours make it visible.
 *
 *   D7.dataset(o) -> {parcels, frames}        o: {frames 6, night false, guide false}
 *   D7.split(ds, mode) -> Uint8Array          1 = test frame. mode 'frame' | 'parcel' | 'day'
 *   D7.knn(train, q, k) -> votes (0..k)        votes for "damaged" among the k nearest training frames (D7.nearest =
 *                                              distance to the closest one)
 *   D7.run(o) -> every number the widget shows  o: {frames, split, guide, night}
 */
(function (root, Math, Float64Array, Uint8Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var D7 = {};
var DAMAGED_AT = 0.30, K = 5;
D7.DAMAGED_AT = DAMAGED_AT; D7.K = K;

function severityDataset(r) {                    // a quarter from the damage bay, the rest straight off the line
  if (r() < 0.25) return 0.15 + 0.85 * r();
  return r() < 0.8 ? 0 : 0.02 + 0.28 * r();
}
function severityLine(r, damaged) {              // the week-one audit: damaged by the written definition, or not
  if (damaged) return DAMAGED_AT + (1 - DAMAGED_AT) * r();
  return r() < 0.8 ? 0 : 0.02 + 0.28 * r();
}
/* an annotator sees the severity with some error and calls "damaged" above their own line */
var ANNOT = { own: [{ at: 0.65, sd: 0.12 }, { at: 0.30, sd: 0.12 }], guide: [{ at: 0.30, sd: 0.04 }, { at: 0.30, sd: 0.04 }] };
function annotate(s, who, guide, r) {
  var a = ANNOT[guide ? 'guide' : 'own'][who];
  return s + a.sd * PL.randn(r) >= a.at ? 1 : 0;
}
function makeParcel(id, day, night, s, frames, dayLight, r, label) {
  var look1 = 0.10 * PL.randn(r), look2 = 0.10 * PL.randn(r), con = night ? 0.5 : 1;
  var p = { id: id, day: day, night: night, s: s, truth: s >= DAMAGED_AT ? 1 : 0, label: label, f: [] };
  for (var k = 0; k < frames; k++) {
    p.f.push([look1 + dayLight[0] + 0.006 * PL.randn(r) + 0.8 * s * con,
      look2 + dayLight[1] + 0.006 * PL.randn(r) + 0.6 * s * con,
      dayLight[2]]);
  }
  return p;
}
function dayLights(seed, n) {
  var r = PL.rng(seed), L = [];
  for (var d = 0; d < n; d++) L.push([0.03 * PL.randn(r), 0.03 * PL.randn(r), 1]);
  return L;
}

D7.dataset = function (o) {
  var frames = o.frames || 6, guide = !!o.guide, night = !!o.night;
  var r = PL.rng(707), ra = PL.rng(708), L = dayLights(709, 13), parcels = [], id = 0;
  var days = night ? 13 : 10;
  for (var d = 0; d < days; d++) {
    var isNight = d >= 10, light = isNight ? [L[d][0], L[d][1], 1.45] : L[d];
    for (var i = 0; i < 40; i++) {
      var s = severityDataset(r);
      var who = id % 2;                          // two annotators share the work
      var p = makeParcel(id, d, isNight, s, 8, light, r, 0);
      p.label = annotate(s, who, guide, ra);
      p.f = p.f.slice(0, frames);                // the first `frames` frames: same parcel, same look, every frame count
      parcels.push(p); id++;
    }
  }
  var fr = [];
  parcels.forEach(function (p) { p.f.forEach(function (v, k) { fr.push({ p: p, k: k, v: v }); }); });
  return { parcels: parcels, frames: fr, days: days };
};

D7.split = function (ds, mode) {
  var r = PL.rng(710), n = ds.frames.length, t = new Uint8Array(n), i;
  if (mode === 'frame') { for (i = 0; i < n; i++) t[i] = r() < 0.2 ? 1 : 0; return t; }
  var held = {};
  if (mode === 'parcel') ds.parcels.forEach(function (p) { held[p.id] = r() < 0.2; });
  else ds.parcels.forEach(function (p) { held[p.id] = p.day === 8 || p.day === 9 || p.day === 12; });   // last two day shifts + the last night
  for (i = 0; i < n; i++) t[i] = held[ds.frames[i].p.id] ? 1 : 0;
  return t;
};

/* the model: votes among the K nearest training frames (squared distance on c1, c2, b) */
function packTrain(ds, test) {
  var m = 0, i;
  for (i = 0; i < ds.frames.length; i++) if (!test[i]) m++;
  var X = new Float64Array(m * 3), Y = new Uint8Array(m), P = [], j = 0;
  for (i = 0; i < ds.frames.length; i++) if (!test[i]) {
    var v = ds.frames[i].v; X[j * 3] = v[0]; X[j * 3 + 1] = v[1]; X[j * 3 + 2] = v[2]; Y[j] = ds.frames[i].p.label; P.push(ds.frames[i].p.id); j++;
  }
  return { X: X, Y: Y, P: P, n: m };
}
D7.knn = function (T, q, k) {
  var bd = [], bl = [], i, n = T.n, X = T.X, Y = T.Y, q0 = q[0], q1 = q[1], q2 = q[2];
  for (i = 0; i < k; i++) { bd.push(1e9); bl.push(0); }
  var worst = 1e9;
  for (i = 0; i < n; i++) {
    var a = X[i * 3] - q0, b = X[i * 3 + 1] - q1, c = X[i * 3 + 2] - q2, d = a * a + b * b + c * c;
    if (d < worst) {
      var j = k - 1;
      while (j > 0 && bd[j - 1] > d) { bd[j] = bd[j - 1]; bl[j] = bl[j - 1]; j--; }
      bd[j] = d; bl[j] = Y[i]; worst = bd[k - 1];
    }
  }
  var v = 0; for (i = 0; i < k; i++) v += bl[i];
  D7.nearest = Math.sqrt(bd[0]);                 // distance to the closest training frame (how familiar the frame is)
  return v;
};

/* the week-one audit and last week's unlabelled line frames, fixed for every setting */
var AUDIT = null, POOL = null;
function audit() {
  if (AUDIT) return AUDIT;
  var r = PL.rng(711), L = dayLights(712, 6), A = [], id = 10000;
  [[false, 500, 50], [true, 500, 50]].forEach(function (g) {
    for (var i = 0; i < g[1] + g[2]; i++) {
      var dmg = i >= g[1], d = i % 3, light = g[0] ? [L[3 + d][0], L[3 + d][1], 1.45] : L[d];
      A.push(makeParcel(id++, 20 + d, g[0], severityLine(r, dmg), 1, light, r, 0));
    }
  });
  return (AUDIT = A);
}
function pool() {                                // 2,000 parcels from last week's line, half at night, 0.5% damaged
  if (POOL) return POOL;
  var r = PL.rng(713), L = dayLights(714, 4), A = [], id = 20000;
  for (var i = 0; i < 2000; i++) {
    var night = i % 2 === 1, dmg = (i % 400) === 7 || (i % 400) === 210, d = i % 2 ? 2 + (i >> 1) % 2 : (i >> 1) % 2;
    var light = night ? [L[d][0], L[d][1], 1.45] : L[d];
    A.push(makeParcel(id++, 30 + d, night, severityLine(r, dmg), 1, light, r, 0));
  }
  return (POOL = A);
}

D7.run = function (o) {
  var ds = D7.dataset(o), test = D7.split(ds, o.split || 'frame'), T = packTrain(ds, test), i;
  /* 1. the reported test score: accuracy against the team's own labels, on the held-out frames */
  var inTrain = {};
  for (i = 0; i < T.n; i++) inTrain[T.P[i]] = 1;
  var nt = 0, ok = 0, sib = 0, tDam = 0, tCaught = 0, ts = { day: [0, 0], night: [0, 0] };
  for (i = 0; i < ds.frames.length; i++) if (test[i]) {
    var f = ds.frames[i], pred = D7.knn(T, f.v, K) >= 3 ? 1 : 0;
    nt++; if (pred === f.p.label) ok++;
    if (inTrain[f.p.id]) sib++;
    if (f.p.label) { tDam++; if (pred) tCaught++; var q = ts[f.p.night ? 'night' : 'day']; q[1]++; if (pred) q[0]++; }
  }
  /* 2. week one on the line, judged by the written definition (the truth), per shift */
  var A = audit(), res = { day: [0, 0, 0, 0], night: [0, 0, 0, 0] }, marks = [];   // caught, damaged, false alarms, ok
  A.forEach(function (p) {
    var pred = D7.knn(T, p.f[0], K) >= 3 ? 1 : 0, s = res[p.night ? 'night' : 'day'];
    if (p.truth) marks.push({ c1: p.f[0][0], c2: p.f[0][1], night: p.night, pred: pred });
    if (p.truth) { s[1]++; if (pred) s[0]++; } else { s[3]++; if (pred) s[2]++; }
  });
  /* 3. the two annotators on the same 400 day-shift parcels: raw agreement and kappa */
  var ra = PL.rng(715), a11 = 0, a10 = 0, a01 = 0, a00 = 0;
  ds.parcels.forEach(function (p) {
    if (p.night) return;
    var x = annotate(p.s, 0, o.guide, ra), y = annotate(p.s, 1, o.guide, ra);
    if (x && y) a11++; else if (x) a10++; else if (y) a01++; else a00++;
  });
  var na = a11 + a10 + a01 + a00, po = (a11 + a00) / na, pA = (a11 + a10) / na, pB = (a11 + a01) / na;
  var pe = pA * pB + (1 - pA) * (1 - pB), kappa = (po - pe) / (1 - pe);
  /* 4. the data loop: of last week's 2,000 unlabelled frames, which 100 is the model least sure about? */
  var P = pool(), sc = [];
  P.forEach(function (p, j) { var v = D7.knn(T, p.f[0], K); sc.push({ u: Math.abs(v - 2.5), d: D7.nearest, j: j, t: p.truth, b: p.s >= 0.15 ? 1 : 0, n: p.night ? 1 : 0 }); });
  sc.sort(function (a, b) { return a.u - b.u || b.d - a.d || a.j - b.j; });   // split votes first, then the least familiar
  var hard = 0, hardB = 0, hardN = 0, poolDam = 0, poolB = 0;
  for (i = 0; i < 100; i++) { hard += sc[i].t; hardB += sc[i].b; hardN += sc[i].n; }
  P.forEach(function (p) { poolDam += p.truth; poolB += p.s >= 0.15 ? 1 : 0; });
  var caught = res.day[0] + res.night[0], dam = res.day[1] + res.night[1], fa = res.day[2] + res.night[2], okn = res.day[3] + res.night[3];
  return {
    nFrames: ds.frames.length, nTest: nt, nTrain: T.n, sibShare: sib / nt, testAcc: ok / nt, testDam: tDam, testCaught: tCaught, testSlice: ts,
    week: res, marks: marks, caught: caught, damaged: dam, caughtShare: caught / dam, dayShare: res.day[0] / res.day[1], nightShare: res.night[0] / res.night[1],
    falseAlarms: fa, okCount: okn, faPer1000: 1000 * fa / okn,
    agree: { a11: a11, a10: a10, a01: a01, a00: a00, n: na, po: po, pe: pe, kappa: kappa },
    hard: hard, hardBorder: hardB, hardNight: hardN, poolBorder: poolB, poolDamaged: poolDam, poolN: P.length,
    labelsDamaged: ds.parcels.filter(function (p) { return p.label; }).length, truthDamaged: ds.parcels.filter(function (p) { return p.truth; }).length,
    nParcels: ds.parcels.length, ds: ds, test: test
  };
};

if (typeof module !== 'undefined' && module.exports) module.exports = D7;
root.D7 = D7;
})(typeof window !== 'undefined' ? window : this, Math, Float64Array, Uint8Array);
