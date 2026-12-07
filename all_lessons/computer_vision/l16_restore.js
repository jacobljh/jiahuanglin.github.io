/* l16_restore.js — lesson 16's restoration bench ("Making and repairing pictures"). Global R16; require-able in node.
 *
 * The scene is lesson 02's parcel (420 x 300 x 100 mm, seed 12, label module 1.125 mm, which the 100 mm height
 * magnifies to 1.25 mm = 2 px at full resolution). We render ONE scan line across its barcode at full resolution
 * (1.6 px/mm) through the locked station (PL.STATION): 100 mm from the start of the guard bars = 160 px = 80 modules.
 * That noise-free line is the truth. A frame = truth + seeded Gaussian noise of sd sigma grey levels, clipped and
 * rounded to 8 bits (a dark frame brightened by gain looks like this; lesson 02).
 * Two restorers:
 *   smooth(row)  a plain Gaussian blur (PL.gaussRow(3), sigma 0.75 px): averages neighbours, invents nothing, and
 *                shows doubt as grey.
 *   snap(row)    a strong barcode prior: it decides every 2-px module black or white so that every bar and every
 *                space is 1 to 4 modules wide (the label printer's rule), picking the most probable pattern given the
 *                pixels (Viterbi over (colour, run length) states). The output is always a crisp, valid-looking
 *                barcode, right or wrong.
 * The true module pattern is the label printer's own (re-derived below exactly as packline draws it; checks_cv/16.js
 * asserts it agrees with the rendered line). In this warehouse the printed label image travels with the parcel
 * (lesson 04), so here, unusually, we can score a restorer against the truth.
 *
 * API
 *   R16.truth() -> {clean: Float64Array(160) grey, mods: Uint8Array(80) 1 = bar, levels: {w, b}}
 *   R16.frame(sigma, f) -> Float64Array(160)   frame f (1..8) of the noisy line; R16.average(sigma) = mean of frames 1..8
 *   R16.smooth(row), R16.snap(row, sigma) -> {row, mods}
 *   R16.psnr(row), R16.runs(mods) -> [{c, s, n}], R16.score(mods) -> {right, nTrue, invented, wrong}
 *   R16.run({sigma, f, avg}) -> every readout the page shows
 */
(function (root, Math, Float64Array, Uint8Array) {
'use strict';
var PL = root.PL || (typeof require !== 'undefined' ? require('./packline.js') : null);
var R16 = {};
var N = 160, M = 80, MOD = 2;
R16.N = N; R16.M = M;
R16.PARCEL = { type: 'parcel', x: 400, y: 300, angle: 0, l: 420, w: 300, h: 100, seed: 12, label: { u: 30, v: -70, module: 1.125 } };

/* the label printer's bar pattern, exactly as packline lays it out (guard = five 1-module bars, then runs of 1-4) */
function printedBars(o) {
  var L = o.label, mod = L.module, ll = Math.min(L.l || 150, o.l - 16), nMod = Math.floor((ll - 20) / mod);
  var lr = PL.rng((L.seed || o.seed) * 17 + 3), bars = [], i, j;
  for (i = 0; i < 10; i++) bars.push(i % 2 === 0 ? 1 : 0);
  while (bars.length < nMod - 4) { var bw = 1 + Math.floor(lr() * 3.2), sp = 1 + Math.floor(lr() * 3.2); for (j = 0; j < bw; j++) bars.push(1); for (j = 0; j < sp; j++) bars.push(0); }
  bars.length = Math.min(bars.length, nMod - 4);
  while (bars.length < nMod) bars.push(bars.length % 2 === 0 ? 1 : 0);
  return bars;
}
R16.printedBars = printedBars;
var T = null;
R16.truth = function () {
  if (T) return T;
  var scene = PL.scene({ objects: [R16.PARCEL], light: PL.STATION.light }), lab = PL.labelInfo(scene, 0);
  var g0 = lab.cx + lab.guardMm[0], ymid = lab.cy + (lab.barsAcross[0] + lab.barsAcross[1]) / 2;
  var view = { x0: g0, y0: ymid - 1.25, w: N / 1.6, h: 2.5 };
  var fr = PL.render(scene, { w: N, h: 4, view: view, sensor: { exposureMs: PL.STATION.sensor.exposureMs, gain: 1, beltSpeed: 0.5, noise: false } });
  var gr = PL.gray(fr), clean = new Float64Array(N), x;
  for (x = 0; x < N; x++) clean[x] = gr.data[2 * N + x];
  var bars = printedBars(R16.PARCEL), mods = new Uint8Array(M), sw = 0, nw = 0, sb = 0, nb = 0, m;
  for (m = 0; m < M; m++) {
    mods[m] = bars[m];
    var e = (clean[2 * m] + clean[2 * m + 1]) / 2;
    if (mods[m]) { sb += e; nb++; } else { sw += e; nw++; }
  }
  T = { clean: clean, mods: mods, levels: { w: sw / nw, b: sb / nb }, view: view };
  return T;
};

/* frames: truth + seeded noise, clipped, 8-bit */
var FR = {};
R16.frame = function (sigma, f) {
  var key = sigma + '|' + f; if (FR[key]) return FR[key];
  var c = R16.truth().clean, r = PL.rng(7000 + 97 * f), out = new Float64Array(N);
  for (var x = 0; x < N; x++) { var v = Math.round(c[x] + sigma * PL.randn(r)); out[x] = v < 0 ? 0 : v > 255 ? 255 : v; }
  return (FR[key] = out);
};
R16.average = function (sigma) {
  var out = new Float64Array(N), f, x;
  for (f = 1; f <= 8; f++) { var fr = R16.frame(sigma, f); for (x = 0; x < N; x++) out[x] += fr[x] / 8; }
  return out;
};

/* restorer 1: plain smoothing */
var G5 = null;
R16.smooth = function (row) {
  G5 = G5 || PL.gaussRow(3);
  var R = (G5.length - 1) / 2, out = new Float64Array(N), x, k;
  for (x = 0; x < N; x++) { var s = 0; for (k = -R; k <= R; k++) { var xx = x + k < 0 ? 0 : x + k >= N ? N - 1 : x + k; s += G5[k + R] * row[xx]; } out[x] = s; }
  return { row: out, mods: decide(out) };
};
function decide(row) {                           // module colour by threshold halfway between the two levels
  var L = R16.truth().levels, mid = (L.w + L.b) / 2, mods = new Uint8Array(M);
  for (var m = 0; m < M; m++) mods[m] = (row[2 * m] + row[2 * m + 1]) / 2 < mid ? 1 : 0;
  return mods;
}

/* restorer 2: the strong prior. Most probable module pattern whose bars and spaces are all 1-4 modules wide. */
var RUNP = [0.3125, 0.3125, 0.3125, 0.0625];     // how often the printer makes runs of 1, 2, 3, 4 modules
var HAZ = [];                                    // chance a run ends at length r, given it reached r
(function () { var left = 1; for (var r = 0; r < 4; r++) { HAZ.push(RUNP[r] / left); left -= RUNP[r]; } })();
R16.snap = function (row, sigma) {
  var L = R16.truth().levels, s2 = sigma * sigma / MOD + 144;     // noise of a 2-px mean, plus 12 grey levels of slack
  var INF = 1e18, m, c, r, cost = [], back = [];
  function data(m, c) { var e = (row[2 * m] + row[2 * m + 1]) / 2 - (c ? L.b : L.w); return e * e / (2 * s2); }
  var cur = new Float64Array(8); for (c = 0; c < 2; c++) for (r = 0; r < 4; r++) cur[c * 4 + r] = r === 0 ? data(0, c) : INF;
  for (m = 1; m < M; m++) {
    var nxt = new Float64Array(8).fill(INF), bk = new Int8Array(8).fill(-1);
    for (c = 0; c < 2; c++) for (r = 0; r < 4; r++) {
      var v = cur[c * 4 + r]; if (v >= INF) continue;
      if (r < 3) { var a = v - Math.log(1 - HAZ[r]); if (a < nxt[c * 4 + r + 1]) { nxt[c * 4 + r + 1] = a; bk[c * 4 + r + 1] = c * 4 + r; } }   // the run goes on
      var b = v - Math.log(HAZ[r]), t = (1 - c) * 4; if (b < nxt[t]) { nxt[t] = b; bk[t] = c * 4 + r; }                                          // the run ends, colour flips
    }
    for (var q = 0; q < 8; q++) if (nxt[q] < INF) nxt[q] += data(m, q >> 2);
    back.push(bk); cur = nxt;
  }
  var best = 0; for (q = 1; q < 8; q++) if (cur[q] < cur[best]) best = q;
  var mods = new Uint8Array(M), st = best;
  for (m = M - 1; m >= 0; m--) { mods[m] = st >> 2; if (m > 0) st = back[m - 1][st]; }
  var out = new Float64Array(N);
  for (m = 0; m < M; m++) out[2 * m] = out[2 * m + 1] = mods[m] ? L.b : L.w;   // painted crisp at the station's levels
  return { row: out, mods: mods };
};

R16.psnr = function (row) {
  var c = R16.truth().clean, se = 0;
  for (var x = 0; x < N; x++) { var d = row[x] - c[x]; se += d * d; }
  return 10 * Math.log10(255 * 255 / (se / N));
};
R16.runs = function (mods) {
  var out = [], s = 0;
  for (var m = 1; m <= M; m++) if (m === M || mods[m] !== mods[s]) { out.push({ c: mods[s], s: s, n: m - s }); s = m; }
  return out;
};
/* bars right = printed bars reproduced exactly (same start, same width); invented = output bars that match no printed bar */
R16.score = function (mods) {
  var tr = R16.runs(R16.truth().mods).filter(function (b) { return b.c === 1; }), out = R16.runs(mods).filter(function (b) { return b.c === 1; });
  var key = {}; tr.forEach(function (b) { key[b.s + ':' + b.n] = true; });
  var ok = {}; out.forEach(function (b) { ok[b.s + ':' + b.n] = true; });
  var right = tr.filter(function (b) { return ok[b.s + ':' + b.n]; }).length;
  var invented = out.filter(function (b) { return !key[b.s + ':' + b.n]; }).length;
  var wrong = 0, T0 = R16.truth().mods; for (var m = 0; m < M; m++) if (mods[m] !== T0[m]) wrong++;
  return { right: right, nTrue: tr.length, invented: invented, nOut: out.length, wrong: wrong };
};
R16.unsure = function (row) {                    // modules a reader could not call: within the middle half of the range
  var L = R16.truth().levels, mid = (L.w + L.b) / 2, q = (L.w - L.b) / 4, n = 0;
  for (var m = 0; m < M; m++) if (Math.abs((row[2 * m] + row[2 * m + 1]) / 2 - mid) < q) n++;
  return n;
};
R16.run = function (o) {
  var sigma = o.sigma, f = o.f || 1, avg = !!o.avg;
  var cam = avg ? R16.average(sigma) : R16.frame(sigma, f);
  var eff = avg ? sigma / Math.sqrt(8) : sigma;
  var sm = R16.smooth(cam), sn = R16.snap(cam, eff);
  return { sigma: sigma, eff: eff, f: f, avg: avg, cam: cam, smooth: sm, snap: sn,
    psnrCam: R16.psnr(cam), psnrSmooth: R16.psnr(sm.row), psnrSnap: R16.psnr(sn.row),
    scoreSnap: R16.score(sn.mods), scoreSmooth: R16.score(sm.mods), unsureSmooth: R16.unsure(sm.row), unsureCam: R16.unsure(cam) };
};

if (typeof module !== 'undefined' && module.exports) module.exports = R16;
root.R16 = R16;
})(typeof window !== 'undefined' ? window : this, Math, Float64Array, Uint8Array);
