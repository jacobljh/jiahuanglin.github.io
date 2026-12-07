/* l09_det.js — lesson 9 (detection): a simulated dense detector on packline totes, IoU, NMS, matching and AP.
 * Needs PL (packline.js) for the scenes and PL.partIds for the per-item ground truth.
 *   DET.scenes                       the three totes the widget shows (spread out, pressed together, small items)
 *   DET.batch(n, seed)               n random totes (1-8 items each, placed side by side, not piled), deterministic
 *   DET.truth(scene, opts)           -> [{box:[x0,y0,x1,y1], area, sku}]  visible items only (>= opts.minArea px)
 *   DET.detect(truth, seed, opts)    -> candidates [{box, score, cell:[cx,cy], kind 'item'|'merge'|'bg', of}]
 *                                     a stand-in for a dense detector's raw output: every grid cell (stride 8 px)
 *                                     near an item's centre predicts "an item centred here, this big", so one item
 *                                     gets several near-copies; cells between touching items sometimes predict one
 *                                     box around both; a few background cells fire weakly.
 *   DET.iou(a, b)                    intersection over union of two corner boxes
 *   DET.nms(cands, tau, minScore)    -> {keep:[index], trace:[{keep:i, removed:[j...]}]}  greedy, highest score first
 *   DET.match(dets, truth, thr)      -> per detection (score order) {score, tp} and the matched truth per detection
 *   DET.ap(rows, nTruth)             all-point interpolated average precision (+ the curve)
 * Boxes are corners in widget pixels (160 x 120 image, 5 mm per px), right/bottom edges exclusive.
 * Deterministic: PL.rng only. */
(function (root) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var DET = {};
var STRIDE = 8;

DET.scenes = {
  spread: { label: 'spread out', items: [
    { sku: 101, x: -180, y: -90, angle: 10 }, { sku: 202, x: -40, y: -80, angle: 80 }, { sku: 303, x: 120, y: -70, angle: 0 },
    { sku: 404, x: -150, y: 70, angle: 30 }, { sku: 505, x: 20, y: 80, angle: 0 }, { sku: 606, x: 170, y: 60, angle: 45 }] },
  pressed: { label: 'pressed together', items: [
    { sku: 12, x: -150, y: -40, angle: 45 }, { sku: 24, x: -186, y: -4, angle: 45 }, { sku: 42, x: 40, y: 20, angle: -40 },
    { sku: 404, x: 60, y: 44, angle: -40 }, { sku: 101, x: 170, y: -90, angle: 0 }, { sku: 73, x: 175, y: 4, angle: 0 },
    { sku: 2, x: -30, y: -110, angle: 0 }, { sku: 192, x: -40, y: 130, angle: 0 }] },
  small: { label: 'small items', items: [
    { sku: 38, x: -200, y: -110, angle: 0 }, { sku: 444, x: -60, y: -120, angle: 0 }, { sku: 798, x: 90, y: -100, angle: 0 },
    { sku: 863, x: 210, y: -60, angle: 0 }, { sku: 1741, x: -190, y: 90, angle: 0 }, { sku: 131, x: -50, y: 40, angle: 0 },
    { sku: 2035, x: 90, y: 110, angle: 0 }, { sku: 2929, x: 200, y: 100, angle: 0 }] }
};
DET.toteScene = function (items, opts) {
  opts = opts || {};
  return PL.scene({ objects: [{ type: 'tote', id: 1, x: opts.x || 400, y: opts.y || 300, angle: opts.angle || 0, items: items }], light: PL.STATION.light });
};
DET.batch = function (n, seed) {
  var r = PL.rng(seed), out = [];
  for (var t = 0; t < n; t++) {
    var k = 1 + Math.floor(r() * 8), items = [], boxes = [];
    for (var j = 0; j < k; j++) {
      for (var tries = 0; tries < 40; tries++) {                         // a picker puts items side by side, not on top
        var sku = 1 + Math.floor(r() * 10000), lk = PL.skuLook(sku), a = Math.round(r() * 180), ca = Math.abs(Math.cos(a * Math.PI / 180)), sa = Math.abs(Math.sin(a * Math.PI / 180));
        var ex = (lk.l * ca + lk.w * sa) / 2, ey = (lk.l * sa + lk.w * ca) / 2;
        if (ex > 270 || ey > 170) continue;
        var x = Math.round((r() * 2 - 1) * (270 - ex)), y = Math.round((r() * 2 - 1) * (170 - ey)), ok = true;
        for (var q = 0; q < boxes.length && ok; q++) { var b = boxes[q]; if (Math.abs(x - b[0]) < 0.8 * (ex + b[2]) && Math.abs(y - b[1]) < 0.8 * (ey + b[3])) ok = false; }
        if (!ok) continue;
        boxes.push([x, y, ex, ey]); items.push({ sku: sku, x: x, y: y, angle: a }); break;
      }
    }
    out.push({ items: items, x: 400 + Math.round((r() - 0.5) * 60), y: 300 + Math.round((r() - 0.5) * 30), angle: Math.round((r() - 0.5) * 12) });
  }
  return out;
};
DET.truth = function (scene, opts) {
  opts = opts || {};
  var P = PL.partIds(scene, { w: 160, h: 120, ss: opts.ss || 2 }), out = [];
  P.parts.forEach(function (p) {
    if (p.type !== 'item' || !p.bbox || p.area < (opts.minArea || 12)) return;
    out.push({ box: [p.bbox[0], p.bbox[1], p.bbox[2] + 1, p.bbox[3] + 1], area: p.area, sku: p.sku, n: p.n });
  });
  out.sort(function (a, b) { return a.box[1] - b.box[1] || a.box[0] - b.box[0]; });
  return { items: out, parts: P };
};

DET.iou = function (a, b) {
  var iw = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), ih = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  if (iw <= 0 || ih <= 0) return 0;
  var inter = iw * ih, areaA = (a[2] - a[0]) * (a[3] - a[1]), areaB = (b[2] - b[0]) * (b[3] - b[1]);
  return inter / (areaA + areaB - inter);
};

/* the stand-in detector: one candidate per firing grid cell */
DET.detect = function (truth, seed, opts) {
  opts = opts || {};
  var r = PL.rng(seed), cands = [], items = truth.items, W = 160, H = 120;
  function g() { return PL.randn(r); }
  for (var cy = STRIDE / 2; cy < H; cy += STRIDE) for (var cx = STRIDE / 2; cx < W; cx += STRIDE) {
    /* which item, if any, is centred near this cell: normalised distance to each item's centre */
    var best = -1, bd = 1e9;
    for (var i = 0; i < items.length; i++) {
      var b = items[i].box, w = b[2] - b[0], h = b[3] - b[1], mx = (b[0] + b[2]) / 2, my = (b[1] + b[3]) / 2;
      var d = Math.sqrt(Math.pow((cx - mx) / Math.max(w / 2, 6), 2) + Math.pow((cy - my) / Math.max(h / 2, 6), 2));
      if (d < bd) { bd = d; best = i; }
    }
    var u = r();                                         // drawn for every cell, so one cell's luck never shifts another's
    var e1 = g(), e2 = g(), e3 = g(), e4 = g(), e5 = g();
    if (best >= 0 && bd < 0.75) {
      var B = items[best].box, bw = B[2] - B[0], bh = B[3] - B[1], size = Math.sqrt(bw * bh);
      var conf = 1 / (1 + Math.exp(-(size - 11) / 2));   // small items look less sure
      var score = conf * (0.95 - 0.55 * bd * bd) * (1 + 0.08 * e5);
      var sj = 0.03 + 0.07 * bd;                          // cells further from the centre guess worse boxes
      var mx2 = (B[0] + B[2]) / 2 + sj * bw * e1, my2 = (B[1] + B[3]) / 2 + sj * bh * e2;
      var w2 = bw * Math.exp(sj * e3), h2 = bh * Math.exp(sj * e4);
      cands.push({ box: [mx2 - w2 / 2, my2 - h2 / 2, mx2 + w2 / 2, my2 + h2 / 2], score: Math.max(0.01, Math.min(0.99, score)), cell: [cx, cy], kind: 'item', of: best });
    } else if (u < 0.012) {                              // a weak response on the tote's rim or floor
      var s = 10 + 14 * r();
      cands.push({ box: [cx - s / 2, cy - s * 0.4, cx + s / 2, cy + s * 0.4], score: 0.08 + 0.42 * r(), cell: [cx, cy], kind: 'bg', of: -1 });
    }
  }
  /* touching pairs: the cell nearest the gap between two items may answer "one thing, this big" */
  for (var a = 0; a < items.length; a++) for (var c = a + 1; c < items.length; c++) {
    var A = items[a].box, C = items[c].box;
    var gapX = Math.max(A[0], C[0]) - Math.min(A[2], C[2]), gapY = Math.max(A[1], C[1]) - Math.min(A[3], C[3]);
    var v = r(), v2 = r();
    if (Math.max(gapX, gapY) <= 1 && v < 0.7) {
      var U = [Math.min(A[0], C[0]), Math.min(A[1], C[1]), Math.max(A[2], C[2]), Math.max(A[3], C[3])];
      cands.push({ box: U, score: 0.28 + 0.24 * v2, cell: [(U[0] + U[2]) / 2, (U[1] + U[3]) / 2], kind: 'merge', of: -1 });
    }
  }
  return cands;
};

/* greedy non-maximum suppression: keep the best box, delete its near-copies, repeat */
DET.nms = function (cands, tau, minScore) {
  var order = [], i, j;
  for (i = 0; i < cands.length; i++) if (cands[i].score >= (minScore || 0)) order.push(i);
  order.sort(function (p, q) { return cands[q].score - cands[p].score; });
  var alive = order.map(function () { return true; }), keep = [], trace = [];
  for (i = 0; i < order.length; i++) {
    if (!alive[i]) continue;
    keep.push(order[i]);
    var removed = [];
    for (j = i + 1; j < order.length; j++) {
      if (alive[j] && DET.iou(cands[order[i]].box, cands[order[j]].box) > tau) { alive[j] = false; removed.push(order[j]); }
    }
    trace.push({ keep: order[i], removed: removed });
  }
  return { keep: keep, trace: trace };
};

/* match detections (highest score first) to unclaimed true boxes at IoU >= thr; a second box on a claimed item is a false positive */
DET.match = function (dets, truth, thr) {
  var used = truth.map(function () { return false; }), rows = [];
  dets.slice().sort(function (p, q) { return q.score - p.score; }).forEach(function (d) {
    var bi = -1, bv = thr;
    for (var k = 0; k < truth.length; k++) { if (used[k]) continue; var v = DET.iou(d.box, truth[k].box); if (v >= bv) { bv = v; bi = k; } }
    if (bi >= 0) used[bi] = true;
    rows.push({ score: d.score, tp: bi >= 0, gt: bi });
  });
  return rows;
};

/* average precision: walk down the ranking, record (recall, precision), take the best precision at this recall or
   beyond, and add up the area under that staircase */
DET.ap = function (rows, nTruth) {
  rows = rows.slice().sort(function (p, q) { return q.score - p.score; });
  var tp = 0, fp = 0, R = [0], Pr = [1], i;
  for (i = 0; i < rows.length; i++) { if (rows[i].tp) tp++; else fp++; R.push(nTruth ? tp / nTruth : 0); Pr.push(tp / (tp + fp)); }
  for (i = Pr.length - 2; i >= 0; i--) Pr[i] = Math.max(Pr[i], Pr[i + 1]);
  var ap = 0;
  for (i = 1; i < R.length; i++) ap += (R[i] - R[i - 1]) * Pr[i];
  return { ap: ap, recall: R, precision: Pr };
};

/* the whole evaluation of a set of totes at one setting */
DET.evaluate = function (set, tau, minScore) {
  var rows50 = [], rowsT = [], nT = 0, exact = 0, absErr = 0, ths = [], t;
  for (t = 0.5; t < 0.951; t += 0.05) { ths.push(Math.round(t * 100) / 100); rowsT.push([]); }
  set.forEach(function (s) {
    var res = DET.nms(s.cands, tau, minScore), dets = res.keep.map(function (i) { return s.cands[i]; });
    nT += s.truth.length;
    if (dets.length === s.truth.length) exact++;
    absErr += Math.abs(dets.length - s.truth.length);
    ths.forEach(function (th, k) { rowsT[k] = rowsT[k].concat(DET.match(dets, s.truth, th)); });
  });
  var aps = rowsT.map(function (rows) { return DET.ap(rows, nT).ap; });
  var mean = aps.reduce(function (a, b) { return a + b; }, 0) / aps.length;
  return { ap50: aps[0], apCoco: mean, aps: aps, curve50: DET.ap(rowsT[0], nT), exact: exact, n: set.length, meanAbsErr: absErr / set.length, nTruth: nT };
};

root.DET = DET;
if (typeof module !== 'undefined' && module.exports) module.exports = DET;
})(typeof window !== 'undefined' ? window : this);
