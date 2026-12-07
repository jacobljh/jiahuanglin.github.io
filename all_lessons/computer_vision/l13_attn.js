/* l13_attn.js — lesson 13's patch-attention explorer (global A13; also require-able in node). Needs packline.js.
 *
 * One station frame (PL.STATION) of two parcels: a big one with a torn flap and its label, a smaller one with a wet
 * stain. It is rendered once at 320 x 240 (2.5 mm per pixel), standing for the 1280 x 960 camera.
 * "Input size" is what a vision transformer with 16-pixel patches would be fed: the frame shrunk to W x 3W/4 and cut
 * into 16 x 16 squares, so one patch covers 12,800 / W mm of belt (50 mm at 256 px wide, 10 mm at 1280).
 * Each patch gets a hand-set description of four numbers, standing for what a trained model learns:
 *   brightness (mean grey), texture (spread of grey), darkness (share of very dark pixels), colourfulness,
 * each rescaled across the frame to mean 0 and spread 1. Attention for one query patch:
 *   score_j = (description_q · description_j) / 2  [− (distance in 10-cm steps)², if position is added]
 *   weight_j = softmax(score)_j  (every weight positive, all of them adding up to 1).
 *
 *   A13.SIZES                       [{w, h, ps (patch in render px), mm}] for the five input sizes
 *   A13.frame()                     the rendered frame (cached)
 *   A13.patches(ps)                 {P: [{r, c, f[4], dmg[4] (share of pixels: none, crush, tear, stain), label, kind}], cols, rows}
 *                                   kind: 'tear' | 'stain' | 'label' | 'belt' | 'edge' | 'cardboard' (for the canvas table)
 *   A13.attend(G, q, usePos, ps)    {w: Float64Array weights, s: Float64Array scores}
 *   A13.queryIndex(G, kind)         the patch for 'tear' | 'stain' | 'label' | 'cardboard' | 'belt'
 *   A13.cost(n)                     {pairs: n², bytes: 4 n²}  (one head, one layer, 32-bit numbers)
 */
(function (root, Math, Float64Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var A13 = {};
var RW = 320, RH = 240, MM_PER_PX = 2.5;
A13.RW = RW; A13.RH = RH;
A13.SIZES = [256, 320, 512, 640, 1280].map(function (w) {
  return { w: w, h: w * 3 / 4, ps: RW * 16 / w, mm: 12800 / w };
});
A13.OBJECTS = [
  { type: 'parcel', id: 1, x: 300, y: 310, l: 440, w: 330, h: 150, angle: 0, seed: 31, label: { u: 90, v: 70, seed: 5 },
    damage: { type: 'tear', size: 130, where: 0.35, seed: 4 } },
  { type: 'parcel', id: 2, x: 655, y: 300, l: 230, w: 260, h: 120, angle: 0, seed: 44, label: false,
    damage: { type: 'stain', size: 60, where: 0.5, seed: 2 } }
];
var FR = null, GR = null, LAB = null;
A13.frame = function () {
  if (FR) return FR;
  var sc = PL.scene({ objects: A13.OBJECTS, light: PL.STATION.light });
  var sensor = {}, k;
  for (k in PL.STATION.sensor) sensor[k] = PL.STATION.sensor[k];
  sensor.seed = 1;
  FR = PL.render(sc, { w: RW, h: RH, sensor: sensor });
  GR = PL.gray(FR);
  LAB = PL.labelInfo(sc, 0);
  return FR;
};

A13.patches = function (ps) {
  var fr = A13.frame(), g = GR.data, d = fr.data, dm = fr.damage, cols = RW / ps, rows = RH / ps, P = [], r, c, x, y, k;
  var lx = LAB.cx / MM_PER_PX, ly = LAB.cy / MM_PER_PX, lhw = LAB.l / 2 / MM_PER_PX, lhh = LAB.w / 2 / MM_PER_PX;
  for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
    var s = 0, s2 = 0, dk = 0, sat = 0, n = 0, h = [0, 0, 0, 0];
    for (y = r * ps; y < (r + 1) * ps; y++) for (x = c * ps; x < (c + 1) * ps; x++) {
      var i = y * RW + x, v = g[i];
      s += v; s2 += v * v; if (v < 75) dk++;
      var R = d[4 * i], G = d[4 * i + 1], B = d[4 * i + 2], mx = Math.max(R, G, B), mn = Math.min(R, G, B);
      sat += mx ? (mx - mn) / mx : 0; h[dm[i]]++; n++;
    }
    var m = s / n, sdv = Math.sqrt(Math.max(0, s2 / n - m * m)), cx = (c + 0.5) * ps, cy = (r + 0.5) * ps;
    var isLab = Math.abs(cx - lx) < lhw && Math.abs(cy - ly) < lhh;
    P.push({ r: r, c: c, f: [m / 255, sdv / 64, dk / n, sat / n],
      dmg: [h[0] / n, h[1] / n, h[2] / n, h[3] / n], label: isLab,
      kind: h[2] / n > 0.05 ? 'tear' : h[3] / n > 0.05 ? 'stain' : isLab ? 'label' : m < 80 ? 'belt' : sdv > 25 ? 'edge' : 'cardboard' });
  }
  for (k = 0; k < 4; k++) {                       // rescale each number across the frame: mean 0, spread 1
    var mu = 0, va = 0, j;
    for (j = 0; j < P.length; j++) mu += P[j].f[k];
    mu /= P.length;
    for (j = 0; j < P.length; j++) va += (P[j].f[k] - mu) * (P[j].f[k] - mu);
    var sd = Math.sqrt(va / P.length) || 1;
    for (j = 0; j < P.length; j++) P[j].f[k] = (P[j].f[k] - mu) / sd;
  }
  return { P: P, cols: cols, rows: rows, ps: ps };
};

/* attention for one query patch: a row of scores, turned into weights by softmax */
A13.attend = function (G, q, usePos, ps) {
  var P = G.P, n = P.length, s = new Float64Array(n), w = new Float64Array(n), fq = P[q].f, best = -1e9, j, k;
  var step = ps * MM_PER_PX / 100;                // one patch, in 10-cm steps
  for (j = 0; j < n; j++) {
    var dot = 0;
    for (k = 0; k < 4; k++) dot += fq[k] * P[j].f[k];
    s[j] = dot / 2;                                // divide by the square root of the 4 numbers
    if (usePos) { var dx = (P[j].c - P[q].c) * step, dy = (P[j].r - P[q].r) * step; s[j] -= dx * dx + dy * dy; }
    if (s[j] > best) best = s[j];
  }
  var Z = 0;
  for (j = 0; j < n; j++) { w[j] = Math.exp(s[j] - best); Z += w[j]; }
  for (j = 0; j < n; j++) w[j] /= Z;               // every weight positive, all adding up to 1
  return { w: w, s: s };
};

A13.queryIndex = function (G, kind) {
  var P = G.P, q = 0, j, best = -1, t;
  for (j = 0; j < P.length; j++) {
    var p = P[j];
    if (kind === 'tear') t = p.dmg[2];
    else if (kind === 'stain') t = p.dmg[3];
    else if (kind === 'label') t = p.label ? 1 - Math.abs(p.f[0]) * 0.01 - (p.r + p.c) * 1e-4 : -1;
    else if (kind === 'belt') t = (p.r === Math.floor(G.rows * 0.92) && p.c === Math.floor(G.cols * 0.5)) ? 1 : -1;
    else t = (p.r === Math.floor(G.rows * 0.62) && p.c === Math.floor(G.cols * 0.3)) ? 1 : -1;   // plain cardboard
    if (t > best) { best = t; q = j; }
  }
  return q;
};

A13.cost = function (n) { return { pairs: n * n, bytes: 4 * n * n }; };

if (typeof module !== 'undefined' && module.exports) module.exports = A13;
root.A13 = A13;
})(typeof window !== 'undefined' ? window : this, Math, Float64Array);
