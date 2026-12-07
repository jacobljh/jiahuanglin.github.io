/* l10_seg.js — lesson 10 (segmentation): a full-resolution crop of a damaged parcel, its true damage mask, and the
 * answer a network of a given output stride could give, with or without a skip connection.
 * Needs PL (packline.js).
 *   SEG.KINDS                        the three defects the widget offers (a long tear, a short tear, a wet stain)
 *   SEG.frame(kind)                  -> full-resolution crop (208 x 156 px at 1.6 px/mm = 130 x 97.5 mm on the belt
 *                                       plane) centred on the defect, rendered at the station; frame.damage is the truth
 *   SEG.coarse(mask, w, h, s)        -> {cw, ch, data}: the fraction of each s x s cell that is defect, i.e. the best
 *                                       answer a map with one value per s x s block can hold
 *   SEG.predict(frame, s, skip)      -> {mask, up, coarse}: grow the coarse map back to full size (bilinear) and cut
 *                                       at 0.5; with skip, where the grown map says "maybe" (0.25..0.5) the fine layer
 *                                       adds the pixels that clearly differ from cardboard
 *   SEG.score(truth, pred)           -> {iou, dice, inter, truthPx, predPx}
 *   SEG.MM2_BELT = 0.390625          mm^2 per full-resolution pixel at belt height (0.625 mm per px, squared)
 *   SEG.mm2Top(h)                    mm^2 per pixel on top of a parcel h mm tall (closer to the camera, so smaller)
 * Not a trained network: the coarse map is an upper bound for its stride, and the fine layer is a fixed contrast rule
 * (cardboard reads about 138 grey at the station; a pixel counts as "different" beyond 20% of that). */
(function (root) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var SEG = {};
var W = 208, H = 156, CARD = 138, THR = 0.2;
SEG.W = W; SEG.H = H; SEG.MM2_BELT = 0.625 * 0.625;
SEG.mm2Top = function (h) { var mmPerPx = 0.625 * (1000 - h) / 1000; return mmPerPx * mmPerPx; };
SEG.KINDS = {
  tear: { label: 'tear, 80 mm', damage: { type: 'tear', where: 0.6, seed: 9 } },
  short: { label: 'short tear, 30 mm', damage: { type: 'tear', where: 0.6, seed: 9, size: 30 } },
  stain: { label: 'wet stain', damage: { type: 'stain', where: 0.5, seed: 4, size: 30 } }
};
SEG.parcel = function (kind) {
  return { type: 'parcel', id: 1, x: 400, y: 300, l: 400, w: 300, h: 150, seed: 31, label: { u: -50, v: -75, seed: 5 }, damage: SEG.KINDS[kind].damage };
};
SEG.frame = function (kind) {
  var sc = PL.scene({ objects: [SEG.parcel(kind)], light: PL.STATION.light });
  var R = PL.radiance(sc, { w: 160, h: 120, ss: 1 }), bb = [1e9, 1e9, -1, -1];
  for (var y = 0; y < 120; y++) for (var x = 0; x < 160; x++) if (R.damage[y * 160 + x]) {
    if (x < bb[0]) bb[0] = x; if (y < bb[1]) bb[1] = y; if (x > bb[2]) bb[2] = x; if (y > bb[3]) bb[3] = y;
  }
  var cx = (bb[0] + bb[2] + 1) / 2 * 5, cy = (bb[1] + bb[3] + 1) / 2 * 5;
  var view = { x0: Math.round(cx - 65), y0: Math.round(cy - 48.75), w: 130, h: 97.5 };
  var f = PL.render(sc, { w: W, h: H, view: view, sensor: PL.STATION.sensor });
  f.truth = new Uint8Array(W * H);
  for (var i = 0; i < W * H; i++) f.truth[i] = f.damage[i] ? 1 : 0;
  f.grey = PL.blurSep(PL.gray(f), PL.gaussRow(3));
  f.parcelH = 150;
  return f;
};
SEG.coarse = function (mask, w, h, s) {
  var cw = Math.ceil(w / s), ch = Math.ceil(h / s), C = new Float32Array(cw * ch);
  for (var cy = 0; cy < ch; cy++) for (var cx = 0; cx < cw; cx++) {
    var n = 0, t = 0;
    for (var y = cy * s; y < Math.min(h, cy * s + s); y++) for (var x = cx * s; x < Math.min(w, cx * s + s); x++) { n++; t += mask[y * w + x]; }
    C[cy * cw + cx] = t / n;
  }
  return { cw: cw, ch: ch, s: s, data: C };
};
SEG.predict = function (f, s, skip) {
  var C = SEG.coarse(f.truth, W, H, s), cw = C.cw, ch = C.ch, D = C.data;
  var mask = new Uint8Array(W * H), up = new Float32Array(W * H), g = f.grey.data;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    // grow back: bilinear between the centres of the four nearest cells
    var u = Math.max(0, Math.min(cw - 1, (x + 0.5) / s - 0.5)), v = Math.max(0, Math.min(ch - 1, (y + 0.5) / s - 0.5));
    var x0 = Math.floor(u), y0 = Math.floor(v), x1 = Math.min(cw - 1, x0 + 1), y1 = Math.min(ch - 1, y0 + 1), fx = u - x0, fy = v - y0;
    var p = (D[y0 * cw + x0] * (1 - fx) + D[y0 * cw + x1] * fx) * (1 - fy) + (D[y1 * cw + x0] * (1 - fx) + D[y1 * cw + x1] * fx) * fy;
    var i = y * W + x, yes = p >= 0.5;
    // the skip: where the coarse answer says "maybe" (above 0.25), the full-resolution layer adds the pixels that
    // clearly differ from cardboard
    if (skip && !yes && p > 0.25) yes = Math.abs(CARD - g[i]) / CARD > THR;
    up[i] = p; mask[i] = yes ? 1 : 0;
  }
  return { mask: mask, up: up, coarse: C };
};
SEG.score = function (a, b) {
  var I = 0, A = 0, B = 0;
  for (var i = 0; i < a.length; i++) { I += a[i] & b[i]; A += a[i]; B += b[i]; }
  return { iou: A + B - I ? I / (A + B - I) : 1, dice: A + B ? 2 * I / (A + B) : 1, inter: I, truthPx: A, predPx: B };
};
root.SEG = SEG;
if (typeof module !== 'undefined' && module.exports) module.exports = SEG;
})(typeof window !== 'undefined' ? window : this);
