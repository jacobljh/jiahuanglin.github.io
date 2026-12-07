/* l12_embed.js — lesson 12 (embeddings and retrieval): photos of products on the belt, a fixed first stage that
 * measures 30 simple things about an item's pixels, a learned last layer (an 8 x 30 matrix) trained with a triplet
 * loss, a gallery of reference photos, nearest-neighbour answers and an "unknown" threshold.
 * Needs PL (packline.js). The 20 measurements of every photo are stored in l12_feats.js (window.EMB_FEATS), made by
 * tools/vision_qa/checks_cv/12_feats.js from real packline renders; checks_cv/12.js re-renders a sample and compares.
 *   EMB.KNOWN, EMB.NEW               the 24 products the model is trained on, and 8 products added later (never trained on)
 *   EMB.LOOKALIKE                    pairs that share shape, size and base colour and differ only in the accent print
 *   EMB.PHOTOS = 12                  photos per product: 0-4 = the gallery (taken at the receiving desk, warmer light),
 *                                    5-8 = line photos used for training (known products only), 9-11 = line queries
 *   EMB.photoScene(sku, i)           -> {scene, view, sensor}: the item turned, shifted and lit as photo i of that sku
 *   EMB.measure(frame, id)           -> the 30 measurements of one item (12 about the product, 8 about the photo)
 *   EMB.train({steps, hard, seed})   -> {snaps: [W at every 10 steps], loss: [...]}  triplet loss, margin 0.2
 *   EMB.embed(W, f)                  -> unit-length 8-vector
 *   EMB.evaluate(Wq, Wg, opts)       -> {r1, r5, unknownOk, falseAccept, knownRejected, lookConf, n...}
 * Deterministic: PL.rng only. */
(function (root) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var EMB = {};
var Math = root.Math || globalThis.Math;                         // a local name: global lookups are slow in the page probe
EMB.KNOWN = [120, 2725, 153, 3079, 984, 1061, 1245, 2033, 825, 554, 11, 23, 37, 58, 71, 96, 104, 131, 167, 190, 205, 233, 268, 301];
EMB.NEW = [1981, 2861, 3301, 3417, 3529, 3666, 3781, 3902];
EMB.LOOKALIKE = [[120, 2725], [153, 3079], [984, 1061], [1245, 2033], [825, 1981], [554, 2861]];
EMB.PHOTOS = 12; EMB.GALLERY = 5; EMB.TRAIN = 9; EMB.DIM = 8; EMB.NF = 30; EMB.MARGIN = 0.2;

EMB.photoScene = function (sku, i) {
  var r = PL.rng(PL.hashInt(sku * 31 + i * 7 + 1201));
  var angle = Math.round(360 * r()), dx = Math.round(80 * r() - 40), dy = Math.round(80 * r() - 40), light = 0.6 + 0.8 * r();
  var tint = (i < EMB.GALLERY ? 0.06 : 0) + 0.08 * (2 * r() - 1);   // the desk's lamps are warmer; every photo drifts a little
  var lt = { overhead: PL.STATION.light.overhead * light, ambient: PL.STATION.light.ambient, falloff: PL.STATION.light.falloff, color: [1 + tint, 1, 1 - tint] };
  return { scene: PL.scene({ light: lt, objects: [{ type: 'item', id: 1, sku: sku, x: 400 + dx, y: 300 + dy, angle: angle }] }),
    view: { x0: 270, y0: 170, w: 260, h: 260 }, sensor: { exposureMs: 1.25, gain: 1, beltSpeed: 0.5, seed: 1 + i } };
};
EMB.render = function (sku, i, px) {
  var p = EMB.photoScene(sku, i);
  return PL.render(p.scene, { w: px, h: px, view: p.view, sensor: p.sensor });
};

/* the fixed first stage: 20 measurements of the item's own pixels (the ground-truth mask stands in for lesson 10) */
EMB.measure = function (fr, id) {
  var W = fr.w, H = fr.h, lin = fr.lin, ids = fr.ids, mmpp = fr.view.w / W, n = 0;
  var R = 0, G = 0, B = 0, sx = 0, sy = 0, sxx = 0, syy = 0, sxy = 0, x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, lum = [];
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var i = y * W + x; if (ids[i] !== id) continue;
    var r = lin[3 * i], g = lin[3 * i + 1], b = lin[3 * i + 2];
    R += r; G += g; B += b; n++; sx += x; sy += y; sxx += x * x; syy += y * y; sxy += x * y;
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    lum.push([0.2126 * r + 0.7152 * g + 0.0722 * b, r, g, b]);
  }
  var S = R + G + B + 1e-9, mx = sx / n, my = sy / n, cxx = sxx / n - mx * mx, cyy = syy / n - my * my, cxy = sxy / n - mx * my;
  var tr = cxx + cyy, det = cxx * cyy - cxy * cxy, l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = Math.max(1e-6, tr - l1);
  var len = Math.sqrt(12 * l1) * mmpp, wid = Math.sqrt(12 * l2) * mmpp;
  lum.sort(function (a, b) { return a[0] - b[0]; });
  function chroma(a, b) { var r = 0, g = 0, bb = 0; for (var k = a; k < b; k++) { r += lum[k][1]; g += lum[k][2]; bb += lum[k][3]; } var s = r + g + bb + 1e-9; return [r / s, g / s, bb / s]; }
  var t3 = Math.floor(n / 3), dark = chroma(0, t3), bright = chroma(n - t3, n);
  var mr = R / S, spread = 0, gsum = 0, gx = 0, gy = 0, ori = [0, 0, 0, 0], quad = [0, 0, 0, 0], L = new Float32Array(W * H);
  for (var q = 0; q < W * H; q++) L[q] = 0.2126 * lin[3 * q] + 0.7152 * lin[3 * q + 1] + 0.0722 * lin[3 * q + 2];
  for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) {
    i = y * W + x; if (ids[i] !== id) continue;
    quad[(x < mx ? 0 : 1) + (y < my ? 0 : 2)] += L[i];
    if (ids[i - 1] !== id || ids[i + 1] !== id || ids[i - W] !== id || ids[i + W] !== id) continue;
    var ddx = L[i + 1] - L[i - 1], ddy = L[i + W] - L[i - W], mag = Math.sqrt(ddx * ddx + ddy * ddy);
    gx += Math.abs(ddx); gy += Math.abs(ddy); gsum += mag;
    var ang = Math.atan2(ddy, ddx); if (ang < 0) ang += Math.PI;
    ori[Math.min(3, Math.floor(ang / (Math.PI / 4)))] += mag;
    var rr = lin[3 * i] / (lin[3 * i] + lin[3 * i + 1] + lin[3 * i + 2] + 1e-9); spread += (rr - mr) * (rr - mr);
  }
  var meanL = (0.2126 * R + 0.7152 * G + 0.0722 * B) / n, os = ori[0] + ori[1] + ori[2] + ori[3] + 1e-9, qs = quad[0] + quad[1] + quad[2] + quad[3] + 1e-9;
  return [
    R / S, G / S, B / S, dark[0], dark[1], dark[2], bright[0], bright[1], bright[2],      // about the product: colours, as proportions
    Math.log(n * mmpp * mmpp), len, wid, n / (len * wid / (mmpp * mmpp)),                    //   size and shape
    gsum / (n * meanL + 1e-9), Math.sqrt(spread / n),                                          //   print: edges, colour spread
    meanL, lum[n - 1][0], R / n, G / n, B / n,                                                 // about the photo: how bright
    (x1 - x0 + 1) * mmpp, (y1 - y0 + 1) * mmpp, (mx - W / 2) * mmpp, (my - H / 2) * mmpp,     //   where, and which way turned
    gx / (gx + gy + 1e-9), ori[0] / os, ori[1] / os, ori[2] / os, quad[0] / qs, quad[3] / qs
].map(function (v) { return Math.round(v * 1e4) / 1e4; });
};

function feats() { return root.EMB_FEATS || (typeof require !== 'undefined' ? require('./l12_feats.js') : null); }
var STD = null;
function standardized() {
  if (STD) return STD;
  var F = feats(), mean = new Array(EMB.NF).fill(0), sd = new Array(EMB.NF).fill(0), m = 0;
  EMB.KNOWN.forEach(function (s) { F[s].forEach(function (f) { for (var k = 0; k < EMB.NF; k++) mean[k] += f[k]; m++; }); });
  for (var k = 0; k < EMB.NF; k++) mean[k] /= m;
  EMB.KNOWN.forEach(function (s) { F[s].forEach(function (f) { for (var k = 0; k < EMB.NF; k++) sd[k] += (f[k] - mean[k]) * (f[k] - mean[k]); }); });
  for (k = 0; k < EMB.NF; k++) sd[k] = Math.sqrt(sd[k] / m) || 1;
  STD = {};
  Object.keys(F).forEach(function (s) { STD[s] = F[s].map(function (f) { return f.map(function (v, j) { return (v - mean[j]) / sd[j]; }); }); });
  return STD;
}
EMB.std = standardized;

EMB.embed = function (W, f) {
  var e = new Array(EMB.DIM), s = 0;
  for (var a = 0; a < EMB.DIM; a++) { var v = 0; for (var k = 0; k < EMB.NF; k++) v += W[a][k] * f[k]; e[a] = v; s += v * v; }
  s = Math.sqrt(s) || 1;
  for (a = 0; a < EMB.DIM; a++) e[a] /= s;
  return e;
};
function dist(a, b) { var s = 0; for (var k = 0; k < a.length; k++) s += (a[k] - b[k]) * (a[k] - b[k]); return Math.sqrt(s); }
EMB.dist = dist;

/* training: anchor and positive = two training photos of one product, negative = a photo of another product
   (hard: the closest other product among 12 tried; easy: a random one). Triplet loss on unit vectors:
   loss = max(0, d(a,p)^2 - d(a,n)^2 + margin). */
EMB.train = function (opts) {
  opts = opts || {};
  var steps = opts.steps || 300, hard = opts.hard !== false, rng = PL.rng(opts.seed || 7), lr = opts.lr || 0.05, batch = 32;
  var X = standardized(), W = [], snaps = [], losses = [];
  for (var a = 0; a < EMB.DIM; a++) { W.push([]); for (var k = 0; k < EMB.NF; k++) W[a].push(PL.randn(rng) * 0.3); }
  function copy(M) { return M.map(function (r) { return r.slice(); }); }
  snaps.push(copy(W));
  var K = EMB.KNOWN, P = EMB.TRAIN;                              // train on photos 0-8 of the known products only
  for (var st = 1; st <= steps; st++) {
    var G = W.map(function (r) { return r.map(function () { return 0; }); }), L = 0;
    for (var b = 0; b < batch; b++) {
      var s = K[Math.floor(rng() * K.length)], i = Math.floor(rng() * P), j = (i + 1 + Math.floor(rng() * (P - 1))) % P;
      var fa = X[s][i], fp = X[s][j], ea = EMB.embed(W, fa), ep = EMB.embed(W, fp), fn = null, en = null, best = 1e9;
      for (var tries = 0; tries < (hard ? 12 : 1); tries++) {
        var s2 = K[Math.floor(rng() * K.length)]; if (s2 === s) { tries--; continue; }
        var f2 = X[s2][Math.floor(rng() * P)], e2 = EMB.embed(W, f2), d2 = dist(ea, e2);
        if (d2 < best) { best = d2; fn = f2; en = e2; }
      }
      var dap = dist(ea, ep), dan = dist(ea, en), l = dap * dap - dan * dan + EMB.MARGIN;
      if (l <= 0) continue;
      L += l;
      // gradients on the unit vectors, then back through the length normalisation and the matrix
      var ga = [], gp = [], gn = [];
      for (a = 0; a < EMB.DIM; a++) { ga.push(2 * (en[a] - ep[a])); gp.push(-2 * (ea[a] - ep[a])); gn.push(2 * (ea[a] - en[a])); }
      [[fa, ea, ga], [fp, ep, gp], [fn, en, gn]].forEach(function (t) {
        var f = t[0], e = t[1], g = t[2], raw = 0, dot = 0;
        for (var a2 = 0; a2 < EMB.DIM; a2++) { var v = 0; for (var k2 = 0; k2 < EMB.NF; k2++) v += W[a2][k2] * f[k2]; raw += v * v; dot += e[a2] * g[a2]; }
        raw = Math.sqrt(raw) || 1;
        for (a2 = 0; a2 < EMB.DIM; a2++) { var de = (g[a2] - e[a2] * dot) / raw; for (k2 = 0; k2 < EMB.NF; k2++) G[a2][k2] += de * f[k2]; }
      });
    }
    for (a = 0; a < EMB.DIM; a++) for (k = 0; k < EMB.NF; k++) W[a][k] -= lr * G[a][k] / batch;
    losses.push(L / batch);
    if (st % 10 === 0) snaps.push(copy(W));
  }
  return { snaps: snaps, loss: losses };
};

/* retrieval: gallery = photos 0-4 of every product in it, queries = photos 9-11 (never trained on).
   Wq embeds the queries, Wg the gallery (they differ only when the gallery was not re-embedded). */
EMB.evaluate = function (Wq, Wg, opts) {
  opts = opts || {};
  var X = standardized(), thr = opts.threshold === undefined ? 0.6 : opts.threshold, withNew = !!opts.withNew;
  var gal = [], inGal = {};
  EMB.KNOWN.concat(withNew ? EMB.NEW : []).forEach(function (s) {
    inGal[s] = true;
    for (var i = 0; i < EMB.GALLERY; i++) gal.push({ sku: s, i: i, e: EMB.embed(Wg, X[s][i]) });
  });
  var look = {}; EMB.LOOKALIKE.forEach(function (p) { look[p[0]] = p[1]; look[p[1]] = p[0]; });
  var n = 0, r1 = 0, r5 = 0, kRej = 0, kWrong = 0, uq = 0, uOk = 0, fa = 0, lookN = 0, lookConf = 0, examples = {};
  EMB.KNOWN.concat(EMB.NEW).forEach(function (s) {
    for (var i = EMB.TRAIN; i < EMB.PHOTOS; i++) {
      var q = EMB.embed(Wq, X[s][i]);
      var ranked = gal.map(function (g) { return { sku: g.sku, i: g.i, d: dist(q, g.e) }; }).sort(function (a, b) { return a.d - b.d; });
      var top = [], seen = {};                                       // the 5 nearest distinct products
      for (var k = 0; k < ranked.length && top.length < 5; k++) if (!seen[ranked[k].sku]) { seen[ranked[k].sku] = 1; top.push(ranked[k]); }
      var accepted = top[0].d <= thr;
      if (opts.keep && opts.keep[s + ':' + i]) examples[s + ':' + i] = { top: top, accepted: accepted };
      if (inGal[s]) {
        n++; if (top[0].sku === s) r1++;
        if (top.some(function (t) { return t.sku === s; })) r5++;
        if (!accepted) kRej++; else if (top[0].sku !== s) kWrong++;
        if (look[s] && inGal[look[s]]) { lookN++; if (top[0].sku === look[s]) lookConf++; }
      } else { uq++; if (!accepted) uOk++; else fa++; }
    }
  });
  return { n: n, r1: r1 / n, r5: r5 / n, knownRejected: kRej / n, knownWrong: kWrong / n, unknownQ: uq,
    unknownOk: uq ? uOk / uq : null, falseAccept: uq ? fa / uq : null, lookN: lookN, lookConf: lookConf, gallery: gal.length, examples: examples };
};

if (typeof module !== 'undefined' && module.exports) module.exports = EMB;
root.EMB = EMB;
})(typeof window !== 'undefined' ? window : globalThis);
