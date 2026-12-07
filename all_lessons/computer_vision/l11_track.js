/* l11_track.js — lesson 11 (tracking): a 20-second clip of the packing line, a stand-in detector, and a real
 * tracking-by-detection loop (predict -> match -> update), with track rules and line-crossing counts.
 * Needs PL (packline.js) for the scene objects and the rendered frames the widget shows.
 *   TRK.PARCELS                      the 13 parcels of the clip (belt mm at t = 0; they move +x at 0.5 m/s)
 *   TRK.HAND                         a packer's hand covers one parcel for 0.4 s while its centre crosses the line
 *   TRK.sceneAt(t)                   -> PL scene at time t (s), for rendering the frame the widget shows
 *   TRK.truthBox(p, t)               -> box [x0,y0,x1,y1] in full-resolution px (1280 x 960, 1.6 px/mm), clipped to
 *                                       the view, or null: footprint + top face magnified by k = 1000/(1000 - h) about
 *                                       the optical centre, exactly as packline draws it (checked against PL.render)
 *   TRK.detect(fps)                  -> frames [{t, dets:[{box, of}]}]  of = parcel index, or -1 for a ghost box.
 *                                       Stand-in detector: misses 4% of boxes, edges jitter 3 mm, the touching pair
 *                                       is sometimes seen as one box, 2% of frames add a one-frame ghost box.
 *   TRK.iou(a, b), TRK.hungarian(cost) -> assignment row -> col (-1 = none), minimising the total cost
 *   TRK.run(fps, opts)               -> {frames, tracks, count, truth, idsw, ghosts, lag, perFrame}
 *                                       opts: {method 'frame'|'tracks'|'line', motion 'belt'|'last', k 3, m 3}
 * Deterministic: PL.rng only. */
(function (root) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var TRK = {};
var Math = root.Math || globalThis.Math;                         // a local name: global lookups are slow in the page probe
var PX = 1.6, V = 500, LINE = 400 * PX, CLIP = 20;            // px per mm; belt mm/s; count line (px); clip length (s)
TRK.PX = PX; TRK.V = V; TRK.LINE = LINE; TRK.CLIP = CLIP;

// x = belt mm of the centre at t = 0. Crossing time of the line (x = 400) = (400 - x) / 500 s.
TRK.PARCELS = [
  { x: -300, y: 300, l: 400, w: 300, h: 150, angle: 4, seed: 101 },
  { x: -1150, y: 250, l: 300, w: 220, h: 120, angle: -6, seed: 102 },
  { x: -1900, y: 330, l: 150, w: 150, h: 80, angle: 10, seed: 103 },
  { x: -2700, y: 290, l: 560, w: 380, h: 250, angle: 0, seed: 104 },
  { x: -3360, y: 270, l: 250, w: 200, h: 100, angle: 0, seed: 105 },        // touching pair, front
  { x: -3610, y: 270, l: 220, w: 200, h: 100, angle: 0, seed: 106 },        // touching pair, back (gap 15 mm)
  { x: -4500, y: 310, l: 350, w: 250, h: 140, angle: -8, seed: 107 },       // the one the hand covers
  { x: -5300, y: 260, l: 180, w: 160, h: 90, angle: 6, seed: 108 },
  { x: -6000, y: 300, l: 450, w: 320, h: 200, angle: 3, seed: 109 },
  { x: -6800, y: 340, l: 160, w: 140, h: 70, angle: -12, seed: 110 },
  { x: -7500, y: 280, l: 380, w: 260, h: 160, angle: 0, seed: 111 },
  { x: -8200, y: 300, l: 200, w: 180, h: 100, angle: 8, seed: 112 },
  { x: -8900, y: 290, l: 320, w: 240, h: 130, angle: -4, seed: 113 }
];
TRK.PAIR = [4, 5];
// the hand: covers parcel 6 from 0.2 s before to 0.2 s after its centre crosses the line
TRK.HAND = { of: 6, t0: (400 + 4500) / V - 0.2, t1: (400 + 4500) / V + 0.2 };

TRK.sceneAt = function (t) {
  return PL.scene({ light: PL.STATION.light, belt: { offset: V * t }, objects: TRK.PARCELS.map(function (p, i) {
    return { type: 'parcel', id: i + 1, x: p.x + V * t, y: p.y, l: p.l, w: p.w, h: p.h, angle: p.angle, seed: p.seed,
      label: { u: 0, v: 0, seed: p.seed + 7 } };
  }) });
};

TRK.truthBox = function (p, t) {
  var cx = p.x + V * t, a = p.angle * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), k = 1000 / (1000 - p.h);
  var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, sg = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (var i = 0; i < 4; i++) {
    var u = sg[i][0] * p.l / 2, v = sg[i][1] * p.w / 2, X = cx + c * u - s * v, Y = p.y + s * u + c * v;
    var pts = [[X, Y], [400 + (X - 400) * k, 300 + (Y - 300) * k]];
    for (var j = 0; j < 2; j++) { x0 = Math.min(x0, pts[j][0]); x1 = Math.max(x1, pts[j][0]); y0 = Math.min(y0, pts[j][1]); y1 = Math.max(y1, pts[j][1]); }
  }
  var fullW = x1 - x0;
  x0 = Math.max(0, x0); x1 = Math.min(800, x1); y0 = Math.max(0, y0); y1 = Math.min(600, y1);
  if (x1 - x0 < 0.3 * fullW) return null;                          // less than 30% in view: not detectable
  return [x0 * PX, y0 * PX, x1 * PX, y1 * PX];
};

TRK.iou = function (a, b) {
  var ix = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), iy = Math.min(a[3], b[3]) - Math.max(a[1], b[1]);
  if (ix <= 0 || iy <= 0) return 0;
  var inter = ix * iy, ua = (a[2] - a[0]) * (a[3] - a[1]) + (b[2] - b[0]) * (b[3] - b[1]) - inter;
  return inter / ua;
};

function hidden(i, t) { return i === TRK.HAND.of && t >= TRK.HAND.t0 && t < TRK.HAND.t1; }
TRK.hidden = hidden;

TRK.detect = function (fps) {
  var n = Math.round(CLIP * fps), out = [];
  for (var f = 0; f < n; f++) {
    var t = f / fps, r = PL.rng(PL.hashInt(f * 977 + Math.round(fps) * 131071 + 5)), dets = [], boxes = [];
    TRK.PARCELS.forEach(function (p, i) { boxes.push(TRK.truthBox(p, t)); });
    var merged = boxes[4] && boxes[5] && r() < 0.2;               // the touching pair seen as one box
    boxes.forEach(function (b, i) {
      var miss = r() < 0.04, jit = [PL.randn(r), PL.randn(r), PL.randn(r), PL.randn(r)];
      if (!b || miss || hidden(i, t)) return;
      if (merged && i === 5) return;
      if (merged && i === 4) b = [Math.min(b[0], boxes[5][0]), Math.min(b[1], boxes[5][1]), Math.max(b[2], boxes[5][2]), Math.max(b[3], boxes[5][3])];
      var e = 3 * PX;                                                // 3 mm of jitter on each edge
      dets.push({ box: [b[0] + e * jit[0], b[1] + e * jit[1], b[2] + e * jit[2], b[3] + e * jit[3]], of: i, merged: merged && i === 4 });
    });
    if (r() < 0.02) {                                               // a one-frame ghost: glare, a tape scrap
      var gx = 100 + 1000 * r(), gy = 200 + 500 * r(), gs = 100 + 100 * r();
      dets.push({ box: [gx, gy, gx + gs, gy + gs * 0.8], of: -1 });
    }
    out.push({ t: t, dets: dets });
  }
  return out;
};

/* the Hungarian algorithm (Kuhn 1955; this is the usual O(n^3) potentials form) on a square-padded cost matrix */
TRK.hungarian = function (cost) {
  var nr = cost.length, nc = nr ? cost[0].length : 0, n = Math.max(nr, nc), BIG = 1e6, INF = 1e18;
  if (!n) return [];
  var a = [], i, j;
  for (i = 0; i < n; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(i < nr && j < nc ? cost[i][j] : BIG); }
  var u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
  for (i = 1; i <= n; i++) {
    p[0] = i; var j0 = 0, minv = new Array(n + 1).fill(INF), used = new Array(n + 1).fill(false);
    do {
      used[j0] = true; var i0 = p[j0], delta = INF, j1 = 0;
      for (j = 1; j <= n; j++) if (!used[j]) {
        var cur = a[i0 - 1][j - 1] - u[i0] - v[j];
        if (cur < minv[j]) { minv[j] = cur; way[j] = j0; }
        if (minv[j] < delta) { delta = minv[j]; j1 = j; }
      }
      for (j = 0; j <= n; j++) { if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta; }
      j0 = j1;
    } while (p[j0] !== 0);
    do { var jj = way[j0]; p[j0] = p[jj]; j0 = jj; } while (j0);
  }
  var res = new Array(nr).fill(-1);
  for (j = 1; j <= n; j++) if (p[j] - 1 < nr && j - 1 < nc) res[p[j] - 1] = j - 1;
  return res;
};

var R_MEAS = Math.pow(3 * PX, 2);                                   // detector noise: 3 mm, as a variance in px^2

TRK.run = function (fps, opts) {
  opts = opts || {};
  var method = opts.method || 'line', motion = opts.motion || 'belt', K = opts.k || 3, M = opts.m || 3;
  var frames = opts.frames || TRK.detect(fps), dt = 1 / fps, step = V * dt * PX;
  var Q = motion === 'belt' ? Math.pow(0.03 * step, 2) + 1 : Math.pow(step, 2);   // how much the prediction can be off
  var tracks = [], live = [], snaps = [], nextId = 1, count = 0, perFrame = 0, owner = TRK.PARCELS.map(function () { return []; });
  frames.forEach(function (fr, f) {
    perFrame += fr.dets.length;
    if (method === 'frame') return;
    /* 1. predict: every live track moves with the belt (or stays put), and grows less sure of itself */
    live.forEach(function (tr) {
      if (motion === 'belt') tr.cx += step;
      tr.P += Q;
      tr.pred = [tr.cx - tr.w / 2, tr.cy - tr.h / 2, tr.cx + tr.w / 2, tr.cy + tr.h / 2];
    });
    /* 2. match: cost = 1 - IoU between prediction and detection; best one-to-one matching; no match below IoU 0.2 */
    var cost = live.map(function (tr) { return fr.dets.map(function (d) { return 1 - TRK.iou(tr.pred, d.box); }); });
    var asg = TRK.hungarian(cost), usedDet = fr.dets.map(function () { return false; });
    /* 3. update: blend prediction and detection by how much we trust each (a one-number Kalman step) */
    live.forEach(function (tr, i) {
      var j = asg[i];
      if (j >= 0 && cost[i][j] <= 0.8) {
        var d = fr.dets[j].box, zx = (d[0] + d[2]) / 2, zy = (d[1] + d[3]) / 2, gain = tr.P / (tr.P + R_MEAS);
        tr.cx += gain * (zx - tr.cx); tr.cy += gain * (zy - tr.cy); tr.P *= 1 - gain;
        tr.w = d[2] - d[0]; tr.h = d[3] - d[1];
        tr.hits++; tr.misses = 0; usedDet[j] = true; tr.pts.push([fr.t, tr.cx, fr.dets[j].of]);
        if (!tr.confirmed && tr.hits >= K) { tr.confirmed = true; tr.tConf = fr.t; }
        if (fr.dets[j].of >= 0 && !fr.dets[j].merged) owner[fr.dets[j].of].push([f, tr.id]);
        if (tr.confirmed && !tr.counted && tr.firstCx < LINE && tr.cx >= LINE) { tr.counted = true; tr.tCount = fr.t; if (method === 'line') count++; }
      } else { tr.misses++; tr.pts.push([fr.t, tr.cx, -2]); }
    });
    /* track rules: a tentative track dies on its first miss, a confirmed one after M misses in a row */
    live = live.filter(function (tr) { var keep = tr.confirmed ? tr.misses < M : tr.misses === 0; if (!keep) tr.tEnd = fr.t; return keep; });
    fr.dets.forEach(function (d, j) {
      if (usedDet[j]) return;
      var b = d.box, tr = { id: nextId++, cx: (b[0] + b[2]) / 2, cy: (b[1] + b[3]) / 2, w: b[2] - b[0], h: b[3] - b[1], P: R_MEAS,
        hits: 1, misses: 0, confirmed: K <= 1, tBirth: fr.t, tConf: K <= 1 ? fr.t : null, counted: false, pts: [[fr.t, (b[0] + b[2]) / 2, d.of]], firstOf: d.of };
      tr.firstCx = tr.cx;
      if (d.of >= 0 && !d.merged) owner[d.of].push([f, tr.id]);
      tracks.push(tr); live.push(tr);
    });
    snaps[f] = live.map(function (tr) { return { id: tr.id, cx: tr.cx, cy: tr.cy, w: tr.w, h: tr.h, confirmed: tr.confirmed, coast: tr.misses > 0, counted: tr.counted }; });
  });
  var confirmed = tracks.filter(function (tr) { return tr.confirmed; });
  if (method === 'tracks') count = confirmed.length;
  if (method === 'frame') count = perFrame;
  // ID switches (CLEAR MOT): a parcel's detections change track id between consecutive matched frames
  var idsw = 0;
  owner.forEach(function (seq) { for (var q = 1; q < seq.length; q++) if (seq[q][1] !== seq[q - 1][1]) idsw++; });
  // ghosts: confirmed tracks that most of the time followed no parcel
  var ghosts = confirmed.filter(function (tr) {
    var real = tr.pts.filter(function (p) { return p[2] >= 0; }).length, fake = tr.pts.filter(function (p) { return p[2] === -1; }).length;
    return fake >= real;
  }).length;
  // confirmation lag: first sight of each parcel -> its first confirmed track
  var lags = [];
  TRK.PARCELS.forEach(function (p, i) {
    var first = null;
    frames.some(function (fr) { return fr.dets.some(function (d) { return d.of === i; }) ? (first = fr.t, true) : false; });
    var conf = confirmed.filter(function (tr) { return tr.firstOf === i; }).map(function (tr) { return tr.tConf; });
    if (first !== null && conf.length) lags.push(Math.min.apply(null, conf) - first);
  });
  var lag = lags.length ? lags.reduce(function (s, x) { return s + x; }, 0) / lags.length : 0;
  return { frames: frames, tracks: tracks, count: count, truth: TRK.PARCELS.length, idsw: method === 'frame' ? null : idsw,
    ghosts: method === 'frame' ? null : ghosts, lag: lag, perFrame: perFrame, confirmed: confirmed.length, fps: fps, snaps: snaps };
};

if (typeof module !== 'undefined' && module.exports) module.exports = TRK;
root.TRK = TRK;
})(typeof window !== 'undefined' ? window : globalThis);
