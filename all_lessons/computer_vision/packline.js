/* packline.js — the running world of "Computer Vision, from the packing line up".
 *
 * One fixed colour camera hangs 1.0 m above a dark-grey conveyor belt and looks straight down. The engine renders
 * what that camera writes down, procedurally and deterministically: the belt, parcels (cardboard, tape, a white
 * shipping label with a barcode, optional damage), blue totes holding items, loose items, the warehouse lights and
 * the afternoon sun from the dock door, and then a simple physical sensor (exposure, gain, motion blur, shot and read
 * noise, clipping, the sRGB tone curve, 8-bit numbers). Every render also returns the ground truth: an object-id map,
 * a damage map and a box per object, so detection, segmentation and tracking lessons need no other renderer.
 *
 * ── Conventions (every lesson relies on these) ─────────────────────────────────────────────────────────────────
 *   Belt coordinates are millimetres on the belt surface. x runs ALONG the belt (the belt moves towards +x, which is
 *   to the right in the image); y runs ACROSS the belt (down in the image). The camera's full view is the window
 *   x 0..800, y 0..600 mm (PL.SPEC.fovMm), its optical centre is the point (400, 300) under the lens.
 *   Image coordinates: pixel (x, y) with x = column to the right, y = row DOWN, origin at the top-left pixel.
 *   The full camera is 1280 x 960 px = 1.6 px per mm. Widgets render small images (160 x 120 = 0.2 px/mm); say so.
 *   A thing whose top is h mm above the belt looks bigger: its top face is magnified by k = 1000 / (1000 - h) about
 *   the optical centre (a pinhole 1000 mm up). Its side faces show between its footprint and its top.
 *   Angles are in degrees; angle 0 = the object's length runs along the belt; a positive angle turns it clockwise on
 *   screen (because image y points down).
 *   Motion blur uses the belt-level scale for every pixel (strictly, the top of a tall parcel moves k times faster in
 *   the image); lessons quote belt-level numbers (4 ms at 0.5 m/s = 2 mm = 3.2 px at full resolution).
 *   Colours: albedo (how much light a surface sends back) per channel, linear, 0..1. Image arrays are row-major.
 *   Deterministic: no Math.random, no Date. Same scene + same options + same seed = identical bytes.
 *
 * ── API ───────────────────────────────────────────────────────────────────────────────────────────────────────
 *   PL.SPEC                      {fovMm:[800,600], centreMm:[400,300], cameraHeightMm:1000, fullW:1280, fullH:960,
 *                                 pxPerMmFull:1.6, beltSpeed:0.5 (m/s), exposureMs:4, beltWidthMm:600}
 *   PL.rng(seed) -> f()          mulberry32 generator, uniform [0,1).       PL.randn(rng) -> N(0,1) sample.
 *   PL.hashInt(n) -> uint32      integer hash (seeds per SKU, per object).
 *
 *   Presets (the story so far; use them so every lesson sees the same station) --------------------------------------
 *   PL.sunAt(hour) -> sun spec or null   lesson 1's afternoon sun through the west dock door (14:00-18:30).
 *   PL.CEILING_FLICKER = {depth 0.2, hz 100, phase 0.6}   the warehouse ceiling lamps.
 *   PL.STATION = {light: {overhead 4, ambient 0.2, falloff 0.04}, sensor: {exposureMs 1.25, gain 1, beltSpeed 0.5}}
 *                the inspection station after lesson 2: enclosed, LED bar at 4x the ceiling light (flicker-free),
 *                manual 1.25 ms shutter (1 px of smear). Lessons 3+ render with these unless they vary them on purpose:
 *                PL.render(PL.scene({objects: o, light: PL.STATION.light}), {w, h, sensor: PL.STATION.sensor}).
 *
 *   Scene ---------------------------------------------------------------------------------------------------------
 *   PL.scene({belt, light, objects}) -> scene with every default filled in (call it; never hand-build scenes).
 *     belt:  {shade 0.040, grain 0.10, offset 0 (mm the belt has travelled), seamEvery 0 (mm; 0 = no seams),
 *             marks 0 (scuffs per metre), seed 11, y0 0, y1 600 (belt edges; outside = steel side rail)}
 *     light: {ambient 0.08, overhead 1.0, falloff 0.12 (centre-to-edge drop of the ceiling light),
 *             color [1,1,1] (ceiling light colour; a night shift under other lamps changes it),
 *             sun: null | {strength, angle 20 (deg of the band), pos 400 (mm, band centre along its normal),
 *                          width 350 (mm), soft 60 (mm edge), color [1,0.84,0.66]},
 *             flicker: null | {depth 0.2 (±fraction), hz 100 (twice the mains frequency), phase 0 (rad at frame start)}}
 *       Light units: the ceiling light = 1. A white label under it, exposed 4 ms at gain 1, gives linear signal 0.6.
 *     objects: array of
 *       {type:'parcel', id, x, y, angle 0, h 150, l 300 (along), w 200 (across), seed, tone 0 (-1..1 colour shift),
 *        tape true, label true | false | {u, v, angle 0|90, w 100, l 150, module 1.25 (narrowest bar, mm), seed},
 *        gloss 0 (0..1, glossy cardboard: a ceiling-lamp highlight), damage null | {type:'crush'|'tear'|'stain',
 *        size (mm; defaults 70 / 80 / 50), where (0..1: corner, position along the edge, or stain spot), seed}}
 *       {type:'tote', id, x, y, angle 0, l 600, w 400, h 150, wall 20, color [0.03,0.16,0.50],
 *        items: [{sku, x, y, angle}]  (positions relative to the tote centre, in the tote's frame)}
 *       {type:'item', id, sku, x, y, angle 0}            (loose on the belt; shape and colours come from the sku)
 *     ids: give stable ids (1..65535) for tracking; missing ids are numbered 1, 2, 3 ... in list order.
 *   PL.skuLook(sku) -> {shape:'box'|'can'|'pouch'|'bottle'|'tube', l, w, h, base, accent, pattern, scale}
 *                       a deterministic function of the integer sku (10,000 products in the warehouse).
 *   PL.randomParcel(rng, opts) -> parcel object (opts: {x, y, damage: null|'random'|'crush'|'tear'|'stain', minSide 150,
 *                       maxSide 600, maxH 400}).
 *   PL.randomScene(seed, opts) -> scene   (opts: {parcels 1, totes 0, items 0, damage null|'random'|type, light, belt})
 *   PL.advance(scene, dtMs, speed) -> new scene, every object and the belt moved speed (m/s = mm/ms) x dtMs along +x.
 *   PL.labelInfo(scene, objIndex) -> where a parcel's label and barcode appear: {cx, cy (belt-equivalent mm),
 *                       angle, w, l, module (all magnified by the parcel's height), guardMm:[from,to] along the bars}
 *
 *   Render -------------------------------------------------------------------------------------------------------
 *   PL.radiance(scene, opts) -> rad   opts: {w 160, h 120, view {x0 0, y0 0, w 800, h 600} (mm), ss 2 (ss x ss
 *                       samples per pixel)}. rad = {w, h, view, pxPerMm, art, sun (Float32Array w*h*3: light from the
 *                       lamps and from the sun, kept apart so flicker hits only the lamps), ids (Uint16Array: 0 belt,
 *                       else object id; the majority of the pixel's samples), damage (Uint8Array: 0 none, 1 crush,
 *                       2 tear, 3 stain), objects [{id, type, sku, damage, bbox:[x0,y0,x1,y1] inclusive px or null,
 *                       area px}], light}
 *   PL.expose(rad, sensor) -> frame   sensor: {exposureMs 4, gain 1, beltSpeed 0.5 (m/s; motion blur), noise true,
 *                       seed 1, readNoise 4 (e-), fullWell 4000 (e-), photonsPerMs 667 (e- per ms per unit
 *                       radiance; white under the ceiling light: 0.9 x 4 ms x 667 = 2,400 e-), vignette 0.10,
 *                       ae false, aeTarget 0.18 (linear mean), aeRegion [x,y,w,h] px, aeMinMs 0.05, aeMaxMs 30,
 *                       wb [1,1,1], autoWB false (grey-world), dust null | {amount 0..1, seed}}
 *                       frame = {w, h, data (Uint8ClampedArray RGBA), lin (Float32Array w*h*3, the linear signal
 *                       0..1 after gain and clipping, before the tone curve), ids, damage, objects, exposureMs (the
 *                       one actually used, after auto-exposure), gain, blurPx, flicker (light factor used), clipped
 *                       (fraction of pixels with a channel at 255), pxPerMm, view}
 *   PL.render(scene, opts) -> frame   = PL.expose(PL.radiance(scene, opts), opts.sensor)
 *   PL.sequence(scene, n, dtMs, opts) -> [frame...]  objects advance by opts.sensor.beltSpeed (default 0.5 m/s);
 *                       the noise seed changes per frame; ids stay the same, so tracks can be scored.
 *
 *   Sensor arithmetic ---------------------------------------------------------------------------------------------
 *   PL.srgbEncode(lin) / PL.srgbDecode(v)   exact sRGB curve, both in 0..1.
 *   PL.to8(lin) -> 0..255 integer (exact rounding of 255*srgbEncode, by table lookup).
 *   PL.smearPx(speed m/s, exposureMs, pxPerMm) = speed x exposureMs x pxPerMm (m/s = mm/ms).
 *   PL.blurWeights(len) -> {R, w}  the motion-blur kernel for a smear of len px (w[k+R] for offsets -R..R). The row
 *                       is treated as piecewise linear between pixel centres: len 0 = no change, len 1 = 1/8, 3/4, 1/8.
 *   PL.flickerFactor(depth, hz, phase, exposureMs) -> mean light over the exposure, for lamp light 1 + depth sin(...)
 *   PL.flickerSwing(depth, hz, exposureMs) -> the ± fraction by which frame brightness can swing between frames.
 *
 *   Image helpers (an "image" is a frame {w,h,data RGBA} or a grey image {w,h,data Float32Array, gray:true}) ------
 *   PL.gray(img) -> grey image, 0.299 R + 0.587 G + 0.114 B (the common luma weights), float 0..255.
 *   PL.channel(img, c) -> grey image of channel c (0 R, 1 G, 2 B).
 *   PL.pixel(img, x, y) -> [R,G,B] (or [v] for grey).      PL.regionMean(img, x, y, w, h, c) (c: 'gray'|0|1|2).
 *   PL.regionStats(img, x, y, w, h, c) -> {mean, sd, min, max, n}.
 *   PL.histogram(img, c, bins 256) -> Uint32Array.          PL.noiseSigma(imgA, imgB, x, y, w, h) -> noise sd per
 *                       frame from two frames of a still scene: sd(A - B) / sqrt 2 (grey levels).
 *   PL.convolve(grey, kernel, opts) -> grey   kernel: array of rows (e.g. [[1,2,1],[0,0,0],[-1,-2,-1]]); applied as a
 *                       sliding weighted sum (correlation: the kernel is NOT flipped). opts.border 'clamp' | 'zero'.
 *   PL.crop(img, x, y, w, h) -> image of the same kind.
 *
 *   Drawing (browser only; harmless no-ops without a DOM) --------------------------------------------------------
 *   PL.setupCanvas(canvas, cssHeight) -> {ctx, w, h}   DPR-aware; w, h in CSS px.
 *   PL.drawImage(ctx, img, x, y, w, h)       nearest-neighbour upscale (each pixel a crisp square). Grey ok.
 *   PL.drawZoom(ctx, img, cx, cy, cols, rows, x, y, w, h, opts)  a grid of pixels centred on (cx, cy), each cell
 *                       painted in its colour and printed with its numbers. opts: {mode 'rgb'|'gray'|0|1|2, font 10,
 *                       axes true (column x across the top, row y down the side)}.
 *   PL.drawHistogram(ctx, hist, x, y, w, h, opts)  opts: {color, clipColor '#dc2626', log false, label}.
 */
(function (root, Math, Float32Array, Float64Array, Uint8ClampedArray, Uint8Array, Uint16Array, Uint32Array, JSON, Object) {
'use strict';
/* the globals arrive as parameters: inside a sandboxed context (the headless page probe) every global lookup is slow,
   and the render loops make millions of them */
var PL = {};
var D2R = Math.PI / 180;

PL.SPEC = { fovMm: [800, 600], centreMm: [400, 300], cameraHeightMm: 1000, fullW: 1280, fullH: 960, pxPerMmFull: 1.6,
  beltSpeed: 0.5, exposureMs: 4, beltWidthMm: 600 };

/* ───────────────────────────── random numbers ───────────────────────────── */
PL.rng = function (seed) {                       // mulberry32
  var a = (seed >>> 0) || 1;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    var t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
PL.randn = function (rng) {                      // Box–Muller
  var u = 0;
  while (u === 0) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
};
PL.hashInt = function (n) {
  var h = (n | 0) ^ 0x9E3779B9;
  h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B);
  h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35);
  return (h ^ (h >>> 16)) >>> 0;
};
function hash2(ix, iy, s) {
  var h = (Math.imul(ix | 0, 374761393) + Math.imul(iy | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
function vnoise(x, y, s) {                       // smooth value noise, 0..1, feature size 1
  var ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  var a = hash2(ix, iy, s), b = hash2(ix + 1, iy, s), c = hash2(ix, iy + 1, s), d = hash2(ix + 1, iy + 1, s);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}
function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
function smooth(e0, e1, x) { var t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
function assign(dst) { for (var i = 1; i < arguments.length; i++) { var s = arguments[i]; if (s) for (var k in s) if (Object.prototype.hasOwnProperty.call(s, k) && s[k] !== undefined) dst[k] = s[k]; } return dst; }

/* ───────────────────────────── sRGB and 8-bit ───────────────────────────── */
PL.srgbEncode = function (l) { l = clamp(l, 0, 1); return l <= 0.0031308 ? 12.92 * l : 1.055 * Math.pow(l, 1 / 2.4) - 0.055; };
PL.srgbDecode = function (v) { v = clamp(v, 0, 1); return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
var EDGES = new Float64Array(255);               // linear value where the 8-bit code steps from k to k+1
for (var ek = 0; ek < 255; ek++) EDGES[ek] = PL.srgbDecode((ek + 0.5) / 255);
PL.to8 = function (l) {                          // = Math.round(255 * srgbEncode(l)), exactly, by binary search
  if (!(l > 0)) return 0;
  if (l >= 1) return 255;
  var lo = 0, hi = 255;
  while (lo < hi) { var mid = (lo + hi) >> 1; if (l < EDGES[mid]) hi = mid; else lo = mid + 1; }
  return lo;
};
PL.smearPx = function (speed, exposureMs, pxPerMm) { return speed * exposureMs * pxPerMm; };
PL.flickerFactor = function (depth, hz, phase, exposureMs) {
  if (!depth) return 1;
  var w = 2 * Math.PI * hz / 1000, T = exposureMs;           // rad per ms
  if (T <= 0) return 1 + depth * Math.sin(phase);
  return 1 + depth * (Math.cos(phase) - Math.cos(w * T + phase)) / (w * T);
};
PL.flickerSwing = function (depth, hz, exposureMs) {
  if (!depth) return 0;
  var x = Math.PI * hz * exposureMs / 1000;
  return x < 1e-9 ? depth : depth * Math.abs(Math.sin(x)) / x;
};

/* ───────────────────────────── presets ───────────────────────────── */
PL.sunAt = function (hour) {
  if (hour <= 14 || hour >= 18.5) return null;
  return { strength: 2.2 * Math.sin(Math.PI * (hour - 14) / 4.5), pos: 220 * (hour - 14), width: 480, angle: 20, soft: 90 };
};
PL.CEILING_FLICKER = { depth: 0.2, hz: 100, phase: 0.6 };
PL.STATION = { light: { overhead: 4, ambient: 0.2, falloff: 0.04 }, sensor: { exposureMs: 1.25, gain: 1, beltSpeed: 0.5 } };

/* ───────────────────────────── SKU looks ───────────────────────────── */
var SHAPES = ['box', 'box', 'can', 'pouch', 'bottle', 'tube'];
var PATTERNS = ['plain', 'stripes', 'band', 'dots', 'logo'];
function hsv(h, s, v) {                          // -> linear rgb
  var i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s), r, g, b;
  switch (((i % 6) + 6) % 6) { case 0: r = v; g = t; b = p; break; case 1: r = q; g = v; b = p; break; case 2: r = p; g = v; b = t; break;
    case 3: r = p; g = q; b = v; break; case 4: r = t; g = p; b = v; break; default: r = v; g = p; b = q; }
  return [PL.srgbDecode(r) * 0.92, PL.srgbDecode(g) * 0.92, PL.srgbDecode(b) * 0.92];
}
PL.skuLook = function (sku) {
  var r = PL.rng(PL.hashInt(sku * 7919 + 13));
  var shape = SHAPES[Math.floor(r() * SHAPES.length)];
  var l = 60 + Math.round(160 * r()), w = 40 + Math.round(Math.min(l - 40, 110) * r()), h = 20 + Math.round(150 * r());
  if (shape === 'can' || shape === 'bottle') { w = l = 50 + Math.round(70 * r()); }
  if (shape === 'tube') { w = 30 + Math.round(25 * r()); l = Math.max(l, 3 * w); h = w; }
  if (shape === 'pouch') h = Math.min(h, 40);
  var hue = r(), base = hsv(hue, 0.35 + 0.55 * r(), 0.35 + 0.55 * r());
  var accent = r() < 0.3 ? [0.80, 0.80, 0.78] : r() < 0.4 ? [0.03, 0.03, 0.03] : hsv((hue + 0.35 + 0.3 * r()) % 1, 0.7, 0.85);
  return { sku: sku, shape: shape, l: l, w: w, h: h, base: base, accent: accent,
    pattern: PATTERNS[Math.floor(r() * PATTERNS.length)], scale: 8 + Math.round(22 * r()), seed: PL.hashInt(sku) & 0xffff };
};

/* ───────────────────────────── scene ───────────────────────────── */
var PARCEL_DEF = { type: 'parcel', x: 400, y: 300, angle: 0, h: 150, l: 300, w: 200, seed: 1, tone: 0, tape: true, label: true, gloss: 0, damage: null };
var TOTE_DEF = { type: 'tote', x: 400, y: 300, angle: 0, l: 600, w: 400, h: 150, wall: 20, color: [0.03, 0.16, 0.50], items: [] };
var ITEM_DEF = { type: 'item', x: 400, y: 300, angle: 0, sku: 1 };
PL.scene = function (o) {
  o = o || {};
  var light = assign({ ambient: 0.08, overhead: 1, falloff: 0.12, color: [1, 1, 1], sun: null, flicker: null }, o.light);
  if (light.sun) light.sun = assign({ strength: 0, angle: 20, pos: 400, width: 350, soft: 60, color: [1, 0.84, 0.66] }, light.sun);
  if (light.flicker) light.flicker = assign({ depth: 0.2, hz: 100, phase: 0 }, light.flicker);
  var belt = assign({ shade: 0.040, grain: 0.10, offset: 0, seamEvery: 0, marks: 0, seed: 11, y0: 0, y1: 600 }, o.belt);
  var used = {}, objs = (o.objects || []).map(function (ob) {
    var d = ob.type === 'tote' ? TOTE_DEF : ob.type === 'item' ? ITEM_DEF : PARCEL_DEF;
    var c = assign({}, d, ob);
    if (c.type === 'tote') c.items = (ob.items || []).map(function (it) { return assign({ x: 0, y: 0, angle: 0, sku: 1 }, it); });
    if (c.damage) c.damage = assign({ type: 'crush', size: c.damage.type === 'tear' ? 80 : c.damage.type === 'stain' ? 50 : 70, where: 0, seed: (c.seed || 1) + 101 }, c.damage);
    if (c.id) used[c.id] = 1;
    return c;
  });
  var next = 1;
  objs.forEach(function (c) { if (!c.id) { while (used[next]) next++; c.id = next; used[next] = 1; } });
  return { belt: belt, light: light, objects: objs };
};
PL.advance = function (scene, dtMs, speed) {
  var dx = (speed === undefined ? PL.SPEC.beltSpeed : speed) * dtMs;
  var s = JSON.parse(JSON.stringify(scene));
  s.belt.offset += dx;
  s.objects.forEach(function (o) { o.x += dx; });
  return s;
};
PL.randomParcel = function (rng, opts) {
  opts = opts || {};
  var mn = opts.minSide || 150, mx = opts.maxSide || 600;
  var a = mn + (mx - mn) * rng() * rng(), b = mn + (Math.min(a, 450) - mn) * rng();
  var p = { type: 'parcel', x: opts.x !== undefined ? opts.x : 200 + 400 * rng(), y: opts.y !== undefined ? opts.y : 220 + 160 * rng(),
    angle: Math.round((rng() - 0.5) * 50), l: Math.round(a), w: Math.round(Math.max(b, mn)), h: Math.round(80 + (opts.maxH || 400 - 80) * rng() * 0.8),
    seed: 1 + Math.floor(rng() * 1e6), tone: rng() * 2 - 1, label: rng() < 0.97, tape: rng() < 0.95 };
  var dm = opts.damage;
  if (dm === 'random') dm = ['crush', 'tear', 'stain'][Math.floor(rng() * 3)];
  if (dm) p.damage = { type: dm, where: rng(), seed: 1 + Math.floor(rng() * 1e6) };
  return p;
};
PL.randomScene = function (seed, opts) {
  opts = opts || {};
  var r = PL.rng(seed), objs = [], i, n = opts.parcels === undefined ? 1 : opts.parcels;
  for (i = 0; i < n; i++) objs.push(PL.randomParcel(r, { x: n > 1 ? 120 + (560 * (i + 0.5)) / n : undefined, damage: opts.damage, maxSide: n > 1 ? 300 : 600 }));
  for (i = 0; i < (opts.totes || 0); i++) {
    var items = [], k = 1 + Math.floor(r() * 8);
    for (var j = 0; j < k; j++) items.push({ sku: 1 + Math.floor(r() * 10000), x: (r() - 0.5) * 380, y: (r() - 0.5) * 220, angle: Math.round(r() * 180) });
    objs.push({ type: 'tote', x: 400 + (r() - 0.5) * 80, y: 300 + (r() - 0.5) * 40, angle: Math.round((r() - 0.5) * 16), items: items });
  }
  for (i = 0; i < (opts.items || 0); i++) objs.push({ type: 'item', sku: 1 + Math.floor(r() * 10000), x: 120 + 560 * r(), y: 120 + 360 * r(), angle: Math.round(r() * 180) });
  return PL.scene({ objects: objs, light: opts.light, belt: assign({ seed: 11 + (seed % 97) }, opts.belt) });
};

/* ───────────────────────────── geometry helpers ───────────────────────────── */
var CX = 400, CY = 300, HCAM = 1000;
function magnify(h) { return HCAM / (HCAM - Math.min(h, 900)); }
function hull(pts) {                              // monotone chain, returns CCW polygon
  pts = pts.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  var lo = [], up = [], i;
  for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
  for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
  up.pop(); lo.pop();
  return lo.concat(up);
}
function inPoly(P, x, y) {                       // convex CCW polygon
  for (var i = 0, n = P.length; i < n; i++) {
    var a = P[i], b = P[(i + 1) % n];
    if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < 0) return false;
  }
  return true;
}
function outline(shape, l, w) {                  // footprint outline in local coords
  var pts = [], i;
  if (shape === 'can' || shape === 'bottle') { for (i = 0; i < 16; i++) pts.push([l / 2 * Math.cos(i * Math.PI / 8), l / 2 * Math.sin(i * Math.PI / 8)]); }
  else pts = [[l / 2, w / 2], [-l / 2, w / 2], [-l / 2, -w / 2], [l / 2, -w / 2]];
  return pts;
}
/* prepare an object for fast hit tests: magnification, trig, side-face hull, bbox (belt-equivalent mm) */
function prep(o) {
  var P = { o: o, type: o.type, id: o.id, c: Math.cos((o.angle || 0) * D2R), s: Math.sin((o.angle || 0) * D2R) };
  var l, w, h, shape;
  if (o.type === 'parcel') { l = o.l; w = o.w; h = o.h; shape = 'box'; }
  else if (o.type === 'tote') { l = o.l; w = o.w; h = o.h; shape = 'box'; }
  else { P.look = PL.skuLook(o.sku); l = P.look.l; w = P.look.w; h = o.h !== undefined ? o.h : P.look.h; shape = P.look.shape; }
  P.l = l; P.w = w; P.h = h; P.shape = shape; P.k = magnify(h);
  P.z0 = o.z0 || 0; P.k0 = magnify(P.z0);
  var loc = outline(shape, l, w), pts = [];
  [P.k0, P.k].forEach(function (k) {
    loc.forEach(function (q) {
      var X = o.x + P.c * q[0] - P.s * q[1], Y = o.y + P.s * q[0] + P.c * q[1];
      pts.push([CX + (X - CX) * k, CY + (Y - CY) * k]);
    });
  });
  P.hull = hull(pts);
  P.bb = [Infinity, Infinity, -Infinity, -Infinity];
  P.hull.forEach(function (q) { P.bb[0] = Math.min(P.bb[0], q[0]); P.bb[1] = Math.min(P.bb[1], q[1]); P.bb[2] = Math.max(P.bb[2], q[0]); P.bb[3] = Math.max(P.bb[3], q[1]); });
  if (o.type === 'parcel') prepParcel(P);
  if (o.type === 'tote') {
    P.kf = magnify(15);
    P.items = o.items.map(function (it) {
      var X = o.x + P.c * it.x - P.s * it.y, Y = o.y + P.s * it.x + P.c * it.y;
      var lk = PL.skuLook(it.sku);
      var ip = prep({ type: 'item', sku: it.sku, x: X, y: Y, angle: (o.angle || 0) + (it.angle || 0), id: o.id, h: 15 + Math.min(lk.h, o.h - 25), z0: 15 });
      return ip;
    });
    P.items.sort(function (a, b) { return b.h - a.h; });
  }
  return P;
}
/* belt-equivalent point -> local coords of a face at magnification k */
function toLocal(P, X, Y, k, out) {
  var qx = CX + (X - CX) / k - P.o.x, qy = CY + (Y - CY) / k - P.o.y;
  out[0] = P.c * qx + P.s * qy; out[1] = -P.s * qx + P.c * qy;
}

/* ───────────────────────────── parcels ───────────────────────────── */
function prepParcel(P) {
  var o = P.o, r = PL.rng(o.seed * 31 + 7);
  var t = o.tone || 0;
  P.card = [0.42 + 0.05 * t, 0.29 + 0.035 * t, 0.165 + 0.02 * t];
  P.tapeCol = [0.50 + 0.04 * t, 0.34 + 0.03 * t, 0.17];
  if (o.label) {
    var L = typeof o.label === 'object' ? o.label : {};
    var rot = L.angle === 90;
    var lw = Math.min(L.w || 100, (rot ? o.l : o.w) - 16), ll = Math.min(L.l || 150, (rot ? o.w : o.l) - 16);
    var halfU = (rot ? lw : ll) / 2, halfV = (rot ? ll : lw) / 2;
    var vMax = o.w / 2 - halfV - 6, uMax = o.l / 2 - halfU - 6;
    var u = L.u !== undefined ? L.u : (r() - 0.5) * 2 * Math.max(0, uMax);
    var v = L.v !== undefined ? L.v : clamp(o.w / 4 + 6, -Math.max(0, vMax), Math.max(0, vMax)) * (r() < 0.5 ? 1 : -1);
    var lr = PL.rng((L.seed || o.seed) * 17 + 3), mod = L.module || 1.25;
    var bars = [], b0 = -ll / 2 + 10, nMod = Math.floor((ll - 20) / mod), i = 0;
    for (; i < 10; i++) bars.push(i % 2 === 0 ? 1 : 0);              // guard: five 1-module bars, the narrowest detail
    while (bars.length < nMod - 4) { var bw = 1 + Math.floor(lr() * 3.2), sp = 1 + Math.floor(lr() * 3.2), j; for (j = 0; j < bw; j++) bars.push(1); for (j = 0; j < sp; j++) bars.push(0); }
    bars.length = Math.min(bars.length, nMod - 4);
    while (bars.length < nMod) bars.push(bars.length % 2 === 0 ? 1 : 0);
    var text = []; for (i = 0; i < 5; i++) text.push(0.35 + 0.6 * lr());
    P.label = { u: u, v: v, rot: rot, w: lw, l: ll, mod: mod, b0: b0, bars: bars, text: text };
  }
  if (o.damage) {
    var dm = o.damage, dr = PL.rng(dm.seed * 13 + 5);
    var D = { type: dm.type, size: dm.size, seed: dm.seed & 0xffff };
    if (dm.type === 'crush') { var ci = Math.floor(clamp(dm.where, 0, 0.999) * 4); D.cu = (ci === 0 || ci === 3 ? 1 : -1) * o.l / 2; D.cv = (ci < 2 ? 1 : -1) * o.w / 2; D.code = 1; }
    if (dm.type === 'tear') { D.u0 = (clamp(dm.where, 0, 1) - 0.5) * (o.l - 60); D.side = dr() < 0.5 ? 1 : -1; D.len = Math.min(dm.size, o.w * 0.45); D.gap = 6 + 4 * dr(); D.code = 2; }
    if (dm.type === 'stain') { D.su = (clamp(dm.where, 0, 1) - 0.5) * (o.l - 2 * dm.size); D.sv = (dr() - 0.5) * Math.max(0, o.w - 2 * dm.size); D.code = 3; }
    P.dmg = D;
  }
}
var LOC = [0, 0];
/* writes albedo into A[0..2]; returns 0 (miss), 1 (top face), 2 (side); sets HIT.dmg */
var HIT = { dmg: 0 };
function parcelHit(P, X, Y, A) {
  var o = P.o, D = P.dmg;
  toLocal(P, X, Y, P.k, LOC);
  var u = LOC[0], v = LOC[1], hl = o.l / 2, hw = o.w / 2;
  HIT.dmg = 0;
  var inTop = u >= -hl && u <= hl && v >= -hw && v <= hw;
  var dent = 0;
  if (inTop && D && D.type === 'crush') {
    var du = u - D.cu, dv = v - D.cv, d = Math.sqrt(du * du + dv * dv), R = D.size;
    if (d < R) {
      var th = Math.atan2(dv, du), rc = 0.45 * R * (0.7 + 0.6 * vnoise(th * 6 + 3, 0.5, D.seed));
      HIT.dmg = 1;
      if (d < rc * 0.55) return 0;                                  // the corner is pushed in: the outline breaks
      dent = d < rc ? 2 : 1 - (d - rc) / (R - rc);                  // 2 = crumpled, below the top face
    }
  }
  if (dent === 2) {
    var cf = 0.30 + 0.22 * Math.abs(Math.sin(Math.atan2(v - D.cv, u - D.cu) * 11 + 5 * vnoise(u * 0.08, v * 0.08, D.seed)));
    A[0] = P.card[0] * cf; A[1] = P.card[1] * cf; A[2] = P.card[2] * cf;
    return 1;
  }
  if (!inTop) {
    if (!inPoly(P.hull, X, Y)) { HIT.dmg = 0; return 0; }
    var f = 0.52 + 0.06 * vnoise(X * 0.05, Y * 0.05, o.seed);
    A[0] = P.card[0] * f; A[1] = P.card[1] * f; A[2] = P.card[2] * f;
    if (HIT.dmg === 1) { A[0] *= 0.75; A[1] *= 0.75; A[2] *= 0.75; }
    return 2;
  }
  // cardboard: fibres along u plus soft blotches
  var g = 0.92 + 0.10 * vnoise(u * 0.6, v * 0.04, o.seed) + 0.06 * vnoise(u * 0.03, v * 0.03, o.seed + 9) - 0.05;
  var r0 = P.card[0] * g, g0 = P.card[1] * g, b0 = P.card[2] * g;
  if (o.tape && Math.abs(v) < 24) { var tg = 0.96 + 0.08 * vnoise(u * 0.02, v * 0.3, o.seed + 4); r0 = P.tapeCol[0] * tg; g0 = P.tapeCol[1] * tg; b0 = P.tapeCol[2] * tg; if (Math.abs(Math.abs(v) - 24) < 0.8) { r0 *= 0.85; g0 *= 0.85; b0 *= 0.85; } }
  var Lb = P.label;
  if (Lb) {
    var a = u - Lb.u, b = v - Lb.v, la, lb;
    if (Lb.rot) { la = -a; lb = b; } else { la = b; lb = a; }        // la across the label, lb along it (the bars run along lb)
    if (Math.abs(la) <= Lb.w / 2 && Math.abs(lb) <= Lb.l / 2) {
      var wv = 0.85 + 0.02 * vnoise(la * 0.2, lb * 0.2, o.seed + 5);
      r0 = wv; g0 = wv; b0 = wv * 0.98;
      var ax = la + Lb.w / 2;                                        // 0..w across
      if (ax > Lb.w * 0.52 && ax < Lb.w - 8) {                      // barcode
        var mi = Math.floor((lb - Lb.b0) / Lb.mod);
        if (mi >= 0 && mi < Lb.bars.length && Lb.bars[mi]) { r0 = 0.035; g0 = 0.035; b0 = 0.035; }
      } else if (ax > 7 && ax < Lb.w * 0.45) {                       // address lines
        var row = Math.floor((ax - 7) / 7), inRow = (ax - 7) - row * 7;
        if (row < Lb.text.length && inRow > 2 && inRow < 5 && (lb + Lb.l / 2) / Lb.l < Lb.text[row] && lb > -Lb.l / 2 + 8) {
          if (vnoise(lb * 0.5, row * 3, o.seed) > 0.25) { r0 = 0.10; g0 = 0.10; b0 = 0.10; }
        }
      }
    }
  }
  if (D) {
    if (D.type === 'crush' && dent > 0) {
      var ang = Math.atan2(v - D.cv, u - D.cu);
      var crease = 0.5 + 0.5 * Math.sin(ang * 9 + 4 * vnoise(u * 0.06, v * 0.06, D.seed));
      var sh = 1 - dent * (0.25 + 0.35 * crease);
      r0 *= sh; g0 *= sh; b0 *= sh;
    } else if (D.type === 'tear') {
      var t = D.side > 0 ? hw - v : v + hw;
      if (t >= 0 && t <= D.len) {
        var uc = D.u0 + 22 * (vnoise(t / 25, 1.5, D.seed) - 0.5), half = D.gap / 2 * (1 - 0.65 * t / D.len) * (0.7 + 0.6 * vnoise(t / 8, 4.5, D.seed));
        var du2 = Math.abs(u - uc);
        if (du2 < half) { r0 = 0.045; g0 = 0.032; b0 = 0.02; HIT.dmg = 2; }
        else if (du2 < half + 1.6) { r0 = 0.62; g0 = 0.55; b0 = 0.45; HIT.dmg = 2; }
      }
    } else if (D.type === 'stain') {
      var su = u - D.su, sv = v - D.sv, sd = Math.sqrt(su * su + sv * sv), sth = Math.atan2(sv, su);
      var Rr = D.size * (0.8 + 0.45 * vnoise(Math.cos(sth) * 1.6 + 2, Math.sin(sth) * 1.6 + 2, D.seed));
      if (sd < Rr) {
        var rim = sd > Rr - 3 ? 0.78 : 1;
        r0 *= 0.60 * rim; g0 *= 0.55 * rim; b0 *= 0.50 * rim; HIT.dmg = 3;
      }
    }
  }
  A[0] = r0; A[1] = g0; A[2] = b0;
  return 1;
}

/* ───────────────────────────── items and totes ───────────────────────────── */
function itemHit(P, X, Y, A) {
  var lk = P.look;
  toLocal(P, X, Y, P.k, LOC);
  var u = LOC[0], v = LOC[1], inside, rr = 0;
  if (lk.shape === 'can' || lk.shape === 'bottle') { rr = Math.sqrt(u * u + v * v) / (lk.l / 2); inside = rr <= 1; }
  else if (lk.shape === 'pouch' || lk.shape === 'tube') {
    var rad = lk.shape === 'tube' ? lk.w / 2 : 12, qx = Math.max(Math.abs(u) - (lk.l / 2 - rad), 0), qy = Math.max(Math.abs(v) - (lk.w / 2 - rad), 0);
    inside = qx * qx + qy * qy <= rad * rad;
  } else inside = Math.abs(u) <= lk.l / 2 && Math.abs(v) <= lk.w / 2;
  if (!inside) {
    if (!inPoly(P.hull, X, Y)) return 0;
    A[0] = lk.base[0] * 0.5; A[1] = lk.base[1] * 0.5; A[2] = lk.base[2] * 0.5;
    return 2;
  }
  var c = lk.base, s = lk.scale, acc = false;
  switch (lk.pattern) {
    case 'stripes': acc = Math.sin(u / s * Math.PI) > 0.3; break;
    case 'band': acc = Math.abs(v) < lk.w * 0.18; break;
    case 'dots': { var gx = u / s - Math.round(u / s), gy = v / s - Math.round(v / s); acc = gx * gx + gy * gy < 0.09; break; }
    case 'logo': acc = Math.abs(u) < lk.l * 0.22 && Math.abs(v - lk.w * 0.1) < lk.w * 0.16; break;
  }
  if (lk.shape === 'bottle' && rr < 0.35) acc = true;
  if (acc) c = lk.accent;
  var shade = lk.shape === 'can' || lk.shape === 'bottle' ? 1 - 0.25 * rr * rr : lk.shape === 'pouch' ? 0.9 + 0.12 * vnoise(u * 0.08, v * 0.08, lk.seed) : 1;
  A[0] = c[0] * shade; A[1] = c[1] * shade; A[2] = c[2] * shade;
  return 1;
}
function toteHit(P, X, Y, A) {
  var o = P.o, wl = o.wall, hl = o.l / 2, hw = o.w / 2, col = o.color;
  toLocal(P, X, Y, P.k, LOC);
  var u = LOC[0], v = LOC[1];
  var inOuter = Math.abs(u) <= hl && Math.abs(v) <= hw, inInner = Math.abs(u) <= hl - wl && Math.abs(v) <= hw - wl;
  if (inOuter && !inInner) {                                            // the rim
    var rf = 1.25 + 0.05 * vnoise(u * 0.1, v * 0.1, o.id);
    A[0] = col[0] * rf; A[1] = col[1] * rf; A[2] = col[2] * rf; return 1;
  }
  if (inInner) {
    for (var i = 0; i < P.items.length; i++) { if (itemHit(P.items[i], X, Y, A)) return 1; }
    toLocal(P, X, Y, P.kf, LOC);
    var fu = LOC[0], fv = LOC[1];
    if (Math.abs(fu) <= hl - wl && Math.abs(fv) <= hw - wl) { var ff = 0.8 + 0.06 * vnoise(fu * 0.05, fv * 0.05, o.id + 3); A[0] = col[0] * ff; A[1] = col[1] * ff; A[2] = col[2] * ff; return 1; }
    A[0] = col[0] * 0.6; A[1] = col[1] * 0.6; A[2] = col[2] * 0.6; return 1;    // inner wall
  }
  if (!inPoly(P.hull, X, Y)) return 0;
  A[0] = col[0] * 0.55; A[1] = col[1] * 0.55; A[2] = col[2] * 0.55; return 2;  // outer wall
}

/* ───────────────────────────── belt and light ───────────────────────────── */
function beltAlbedo(B, X, Y, A) {
  if (Y < B.y0 || Y > B.y1) {                                           // steel side rail
    var m = 0.22 + 0.03 * vnoise(X * 0.02, Y * 0.2, 5);
    A[0] = m; A[1] = m; A[2] = m * 1.03; return;
  }
  var bx = X - B.offset;                                                 // belt texture moves with the belt
  var g = 1 + B.grain * (vnoise(bx * 0.45, Y * 0.45, B.seed) - 0.5) * 2 * 0.6 + B.grain * (vnoise(bx * 0.04, Y * 0.04, B.seed + 1) - 0.5);
  if (B.seamEvery > 0) { var sp = ((bx % B.seamEvery) + B.seamEvery) % B.seamEvery; if (sp < 4) g *= 0.55; }
  if (B.marks > 0) {
    var cell = Math.floor(bx / 250), cr = PL.rng(PL.hashInt(cell * 7 + B.seed));
    if (cr() < B.marks * 0.25) {
      var mx = cell * 250 + 250 * cr(), my = B.y0 + (B.y1 - B.y0) * cr(), mr = 15 + 40 * cr(), dx = bx - mx, dy = Y - my;
      if (dx * dx + dy * dy < mr * mr * (0.7 + 0.6 * vnoise(dx * 0.1, dy * 0.1, cell))) g *= 1.45;
    }
  }
  var s = B.shade * g;
  A[0] = s; A[1] = s; A[2] = s * 1.04;
}
function sunMask(S, X, Y) {
  var d = X * Math.cos(S.angle * D2R) + Y * Math.sin(S.angle * D2R) - S.pos, h = S.width / 2;
  return smooth(-h - S.soft / 2, -h + S.soft / 2, d) * (1 - smooth(h - S.soft / 2, h + S.soft / 2, d));
}

/* ───────────────────────────── radiance render ───────────────────────────── */
PL.radiance = function (scene, opts) {
  opts = opts || {};
  var W = opts.w || 160, H = opts.h || 120, V = assign({ x0: 0, y0: 0, w: 800, h: 600 }, opts.view), ss = opts.ss || 2;
  var Lt = scene.light, B = scene.belt, S = Lt.sun && Lt.sun.strength > 0 ? Lt.sun : null;
  var preps = scene.objects.map(prep).sort(function (a, b) { return b.h - a.h; });
  var art = new Float32Array(W * H * 3), sun = new Float32Array(W * H * 3), ids = new Uint16Array(W * H), dmg = new Uint8Array(W * H);
  var A = [0, 0, 0], sx = V.w / W, sy = V.h / H, n = ss * ss, oc = Lt.color;
  var votes = [], vd = [], gl = [];
  preps.forEach(function (P) { gl.push(P.o.gloss || 0); });
  for (var py = 0; py < H; py++) {
    for (var px = 0; px < W; px++) {
      var ar = 0, ag = 0, ab = 0, sr = 0, sg = 0, sb = 0, nv = 0;
      votes.length = 0; vd.length = 0;
      for (var j = 0; j < ss; j++) for (var i = 0; i < ss; i++) {
        var X = V.x0 + (px + (i + 0.5) / ss) * sx, Y = V.y0 + (py + (j + 0.5) / ss) * sy;
        var hitId = 0, hitD = 0, spec = 0;
        if (X >= -400 && X <= 1200) {
          for (var q = 0; q < preps.length; q++) {
            var P = preps[q];
            if (X < P.bb[0] || X > P.bb[2] || Y < P.bb[1] || Y > P.bb[3]) continue;
            var r = P.type === 'parcel' ? parcelHit(P, X, Y, A) : P.type === 'tote' ? toteHit(P, X, Y, A) : itemHit(P, X, Y, A);
            if (r) {
              hitId = P.id; hitD = P.type === 'parcel' ? HIT.dmg : 0;
              if (r === 1 && gl[q] > 0) { var ddx = (X - CX) / 260, ddy = (Y - CY) / 200; spec = gl[q] * 0.9 * Math.exp(-(ddx * ddx + ddy * ddy) * 3); }
              break;
            }
          }
        }
        if (!hitId) beltAlbedo(B, X, Y, A);
        var rx = (X - CX) / 500, ry = (Y - CY) / 500;
        var E = Lt.ambient + Lt.overhead * (1 - Lt.falloff * (rx * rx + ry * ry));
        ar += (A[0] + spec) * E * oc[0]; ag += (A[1] + spec) * E * oc[1]; ab += (A[2] + spec) * E * oc[2];
        if (S) { var m = S.strength * sunMask(S, X, Y); sr += A[0] * m * S.color[0]; sg += A[1] * m * S.color[1]; sb += A[2] * m * S.color[2]; }
        votes.push(hitId); vd.push(hitD); nv++;
      }
      var o = (py * W + px), o3 = o * 3;
      art[o3] = ar / n; art[o3 + 1] = ag / n; art[o3 + 2] = ab / n;
      sun[o3] = sr / n; sun[o3 + 1] = sg / n; sun[o3 + 2] = sb / n;
      // majority vote (ties go to the later, i.e. lower-right, sample's owner order: highest object first)
      var best = votes[0], bc = 0, bestD = 0;
      for (var a1 = 0; a1 < nv; a1++) { var c1 = 0; for (var a2 = 0; a2 < nv; a2++) if (votes[a2] === votes[a1]) c1++; if (c1 > bc || (c1 === bc && votes[a1] > best)) { bc = c1; best = votes[a1]; } }
      var dc = [0, 0, 0, 0]; for (a1 = 0; a1 < nv; a1++) if (votes[a1] === best) dc[vd[a1]]++;
      for (a1 = 1; a1 < 4; a1++) if (dc[a1] * 2 > bc && dc[a1] > dc[bestD]) bestD = a1;
      ids[o] = best; dmg[o] = best ? bestD : 0;
    }
  }
  // ground-truth boxes from the id map
  var objs = scene.objects.map(function (ob) { return { id: ob.id, type: ob.type, sku: ob.sku, damage: ob.damage ? ob.damage.type : null, bbox: null, area: 0 }; });
  var byId = {}; objs.forEach(function (ob) { byId[ob.id] = ob; });
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var id = ids[y * W + x]; if (!id) continue;
    var ob = byId[id]; ob.area++;
    if (!ob.bbox) ob.bbox = [x, y, x, y];
    else { if (x < ob.bbox[0]) ob.bbox[0] = x; if (x > ob.bbox[2]) ob.bbox[2] = x; if (y < ob.bbox[1]) ob.bbox[1] = y; if (y > ob.bbox[3]) ob.bbox[3] = y; }
  }
  return { w: W, h: H, view: V, pxPerMm: W / V.w, art: art, sun: sun, ids: ids, damage: dmg, objects: objs, light: Lt };
};

/* ───────────────────────────── the sensor ───────────────────────────── */
function hatInt(a, b) {                           // integral of the hat max(0, 1-|t|) over [a, b]
  function F(t) { t = t < -1 ? -1 : t > 1 ? 1 : t; return t < 0 ? 0.5 * (1 + t) * (1 + t) : 1 - 0.5 * (1 - t) * (1 - t); }
  return F(b) - F(a);
}
/* motion blur: the scene slides len px along +x while the shutter is open, so each pixel averages the image over a
 * window of length len. The row is treated as a piecewise-linear signal between pixel centres, which makes the blur
 * continuous in len (0 -> no change, 1 px -> weights 1/8, 3/4, 1/8). Centred: the ground truth is at mid-exposure. */
PL.blurWeights = function (len) {
  if (len <= 1e-9) return { R: 0, w: [1] };
  var half = len / 2, R = Math.ceil(half + 1), w = [], k;
  for (k = -R; k <= R; k++) w.push(hatInt(-half - k, half - k) / len);
  return { R: R, w: w };
};
function blurRows(src, W, H, len) {               // centred motion blur of length len (px) along x, edges clamped
  if (len <= 1e-6) return src;
  var bw = PL.blurWeights(len), R = bw.R, wts = bw.w, k;
  var out = new Float32Array(src.length);
  for (var y = 0; y < H; y++) {
    var row = y * W * 3;
    for (var x = 0; x < W; x++) {
      var r = 0, g = 0, b = 0;
      for (k = -R; k <= R; k++) {
        var wk = wts[k + R]; if (!wk) continue;
        var xx = x + k; xx = xx < 0 ? 0 : xx >= W ? W - 1 : xx;
        var p = row + xx * 3; r += wk * src[p]; g += wk * src[p + 1]; b += wk * src[p + 2];
      }
      var q = row + x * 3; out[q] = r; out[q + 1] = g; out[q + 2] = b;
    }
  }
  return out;
}
PL.expose = function (rad, sensor) {
  var s = assign({ exposureMs: 4, gain: 1, beltSpeed: PL.SPEC.beltSpeed, noise: true, seed: 1, readNoise: 4, fullWell: 4000,
    photonsPerMs: 667, vignette: 0.10, ae: false, aeTarget: 0.18, aeRegion: null, aeMinMs: 0.05, aeMaxMs: 30, wb: [1, 1, 1], autoWB: false, dust: null }, sensor);
  var W = rad.w, H = rad.h, n = W * H, i, c;
  var F = rad.light.flicker ? rad.light.flicker : null;
  var t = s.exposureMs, g = s.gain, K = s.photonsPerMs / s.fullWell;
  var L = new Float32Array(n * 3);
  function fill(tt) {
    var ff = F ? PL.flickerFactor(F.depth, F.hz, F.phase, tt) : 1;
    for (i = 0; i < n * 3; i++) L[i] = rad.art[i] * ff + rad.sun[i];
    return ff;
  }
  var ffUsed = fill(t);
  // lens fall-off (vignetting) depends on where the pixel sits in the FULL camera view
  var vig = new Float32Array(n), V = rad.view;
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var X = V.x0 + (x + 0.5) * V.w / W, Y = V.y0 + (y + 0.5) * V.h / H, rx = (X - CX) / 500, ry = (Y - CY) / 500;
    vig[y * W + x] = 1 - s.vignette * (rx * rx + ry * ry);
  }
  if (s.ae) {                                     // meter mean linear green over the region, pick t to hit the target
    var R0 = s.aeRegion || [0, 0, W, H], sum = 0, cnt = 0;
    for (var yy = R0[1]; yy < R0[1] + R0[3]; yy++) for (var xx = R0[0]; xx < R0[0] + R0[2]; xx++) { var pi = yy * W + xx; sum += L[pi * 3 + 1] * vig[pi]; cnt++; }
    var mean = sum / Math.max(1, cnt);
    t = clamp(mean > 0 ? s.aeTarget / (mean * K * g) : s.aeMaxMs, s.aeMinMs, s.aeMaxMs);
    ffUsed = fill(t);
  }
  var blur = PL.smearPx(s.beltSpeed, t, rad.pxPerMm);
  var Lb = blurRows(L, W, H, blur);
  var rng = PL.rng((s.seed >>> 0) * 2654435761 + 12345), spare = 0, hasSpare = false;
  function gauss() {                               // Box–Muller, both outputs used
    if (hasSpare) { hasSpare = false; return spare; }
    var u = 0; while (u === 0) u = rng();
    var rr = Math.sqrt(-2 * Math.log(u)), th = 2 * Math.PI * rng();
    spare = rr * Math.sin(th); hasSpare = true;
    return rr * Math.cos(th);
  }
  var lin = new Float32Array(n * 3), data = new Uint8ClampedArray(n * 4), clipped = 0;
  var dust = s.dust && s.dust.amount > 0 ? s.dust : null, dspots = [];
  if (dust) { var dr = PL.rng(dust.seed || 3); for (i = 0; i < 6; i++) dspots.push([dr() * W, dr() * H, (0.06 + 0.1 * dr()) * W]); }
  var wb = s.wb.slice();
  var raw = new Float32Array(n * 3), haze = 0;
  if (dust) { var tot = 0; for (i = 0; i < n * 3; i++) tot += Lb[i]; haze = tot / (n * 3); }
  for (i = 0; i < n; i++) {
    var vf = vig[i], px = i % W, py = (i / W) | 0, dm = 1;
    if (dust) {
      dm = 1 - 0.25 * dust.amount;
      for (var k = 0; k < dspots.length; k++) { var ex = px - dspots[k][0], ey = py - dspots[k][1]; dm *= 1 - 0.35 * dust.amount * Math.exp(-(ex * ex + ey * ey) / (dspots[k][2] * dspots[k][2])); }
    }
    for (c = 0; c < 3; c++) {
      var Lv = Lb[i * 3 + c] * vf;
      if (dust) Lv = Lv * dm + haze * 0.25 * dust.amount;
      var N = Lv * t * s.photonsPerMs;                 // electrons
      if (s.noise) N += Math.sqrt(N > 0 ? N : 0) * gauss() + s.readNoise * gauss();
      if (N < 0) N = 0;
      if (N > s.fullWell) N = s.fullWell;
      raw[i * 3 + c] = N * g / s.fullWell;
    }
  }
  if (s.autoWB) {                                  // grey world: make the frame average grey
    var m = [0, 0, 0];
    for (i = 0; i < n; i++) for (c = 0; c < 3; c++) m[c] += Math.min(1, raw[i * 3 + c]);
    for (c = 0; c < 3; c++) wb[c] = m[c] > 0 ? (m[1] / m[c]) : 1;
  }
  for (i = 0; i < n; i++) {
    var clip = false;
    for (c = 0; c < 3; c++) {
      var v = raw[i * 3 + c] * wb[c];
      if (v >= 1) { v = 1; clip = true; }
      lin[i * 3 + c] = v;
      data[i * 4 + c] = PL.to8(v);
    }
    data[i * 4 + 3] = 255;
    if (clip) clipped++;
  }
  return { w: W, h: H, data: data, lin: lin, ids: rad.ids, damage: rad.damage, objects: rad.objects, exposureMs: t, gain: g,
    blurPx: blur, flicker: ffUsed, clipped: clipped / n, pxPerMm: rad.pxPerMm, view: rad.view, wb: wb };
};
PL.render = function (scene, opts) { opts = opts || {}; return PL.expose(PL.radiance(scene, opts), opts.sensor); };
PL.sequence = function (scene, n, dtMs, opts) {
  opts = opts || {};
  var sens = assign({}, opts.sensor), speed = sens.beltSpeed === undefined ? PL.SPEC.beltSpeed : sens.beltSpeed, out = [], sc = scene;
  for (var f = 0; f < n; f++) {
    var o2 = assign({}, opts, { sensor: assign({}, sens, { seed: (sens.seed || 1) + f }) });
    var fr = PL.render(sc, o2); fr.t = f * dtMs; out.push(fr);
    sc = PL.advance(sc, dtMs, speed);
  }
  return out;
};
PL.labelInfo = function (scene, idx) {
  var o = scene.objects[idx], P = prep(o);
  if (!P.label) return null;
  var Lb = P.label, k = P.k;
  var X = o.x + P.c * Lb.u - P.s * Lb.v, Y = o.y + P.s * Lb.u + P.c * Lb.v;
  var cx = CX + (X - CX) * k, cy = CY + (Y - CY) * k;
  var along = (o.angle || 0) + (Lb.rot ? 90 : 0);
  return { cx: cx, cy: cy, angle: along, w: Lb.w * k, l: Lb.l * k, module: Lb.mod * k, k: k,
    guardMm: [Lb.b0 * k, (Lb.b0 + 10 * Lb.mod) * k], barsAcross: [(0.52 * Lb.w - Lb.w / 2) * k, (Lb.w / 2 - 8) * k] };
};

/* ───────────────────────────── image helpers ───────────────────────────── */
function isRGBA(img) { return img.data.length === img.w * img.h * 4; }
PL.gray = function (img) {
  var n = img.w * img.h, out = new Float32Array(n), d = img.data;
  if (!isRGBA(img)) { out.set(d); return { w: img.w, h: img.h, data: out, gray: true }; }
  for (var i = 0; i < n; i++) out[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  return { w: img.w, h: img.h, data: out, gray: true };
};
PL.channel = function (img, c) {
  var n = img.w * img.h, out = new Float32Array(n);
  for (var i = 0; i < n; i++) out[i] = img.data[i * 4 + c];
  return { w: img.w, h: img.h, data: out, gray: true };
};
PL.pixel = function (img, x, y) {
  x = clamp(x | 0, 0, img.w - 1); y = clamp(y | 0, 0, img.h - 1);
  var i = y * img.w + x;
  return isRGBA(img) ? [img.data[i * 4], img.data[i * 4 + 1], img.data[i * 4 + 2]] : [img.data[i]];
};
function valAt(img, i, c) {
  if (!isRGBA(img)) return img.data[i];
  var d = img.data;
  return c === 'gray' || c === undefined ? 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2] : d[i * 4 + c];
}
PL.regionStats = function (img, x, y, w, h, c) {
  var s = 0, s2 = 0, n = 0, mn = Infinity, mx = -Infinity;
  for (var yy = Math.max(0, y); yy < Math.min(img.h, y + h); yy++) for (var xx = Math.max(0, x); xx < Math.min(img.w, x + w); xx++) {
    var v = valAt(img, yy * img.w + xx, c); s += v; s2 += v * v; n++; if (v < mn) mn = v; if (v > mx) mx = v;
  }
  var mean = n ? s / n : 0;
  return { mean: mean, sd: n ? Math.sqrt(Math.max(0, s2 / n - mean * mean)) : 0, min: mn, max: mx, n: n };
};
PL.regionMean = function (img, x, y, w, h, c) { return PL.regionStats(img, x, y, w, h, c).mean; };
PL.histogram = function (img, c, bins) {
  bins = bins || 256;
  var hst = new Uint32Array(bins), n = img.w * img.h;
  for (var i = 0; i < n; i++) { var v = valAt(img, i, c === undefined ? 'gray' : c); hst[clamp(Math.floor(v * bins / 256 + 1e-9), 0, bins - 1)]++; }
  return hst;
};
PL.noiseSigma = function (a, b, x, y, w, h) {
  var s = 0, s2 = 0, n = 0;
  for (var yy = y; yy < y + h; yy++) for (var xx = x; xx < x + w; xx++) {
    var i = yy * a.w + xx, d = valAt(a, i, 'gray') - valAt(b, i, 'gray'); s += d; s2 += d * d; n++;
  }
  var m = s / n;
  return Math.sqrt(Math.max(0, s2 / n - m * m)) / Math.SQRT2;
};
PL.convolve = function (img, kernel, opts) {
  opts = opts || {};
  var G = img.gray ? img : PL.gray(img), W = G.w, H = G.h, kh = kernel.length, kw = kernel[0].length, cy = (kh - 1) >> 1, cx = (kw - 1) >> 1;
  var out = new Float32Array(W * H), zero = opts.border === 'zero';
  for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
    var s = 0;
    for (var j = 0; j < kh; j++) {
      var yy = y + j - cy;
      if (yy < 0 || yy >= H) { if (zero) continue; yy = yy < 0 ? 0 : H - 1; }
      for (var i = 0; i < kw; i++) {
        var xx = x + i - cx;
        if (xx < 0 || xx >= W) { if (zero) continue; xx = xx < 0 ? 0 : W - 1; }
        s += kernel[j][i] * G.data[yy * W + xx];
      }
    }
    out[y * W + x] = s;
  }
  return { w: W, h: H, data: out, gray: true };
};
PL.crop = function (img, x, y, w, h) {
  var rgba = isRGBA(img), ch = rgba ? 4 : 1, out = rgba ? new Uint8ClampedArray(w * h * 4) : new Float32Array(w * h);
  for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
    var sx = clamp(x + xx, 0, img.w - 1), sy = clamp(y + yy, 0, img.h - 1);
    for (var c = 0; c < ch; c++) out[(yy * w + xx) * ch + c] = img.data[(sy * img.w + sx) * ch + c];
  }
  return rgba ? { w: w, h: h, data: out } : { w: w, h: h, data: out, gray: true };
};

/* ───────────────────────────── drawing ───────────────────────────── */
PL.setupCanvas = function (canvas, cssHeight) {
  if (cssHeight) canvas.style.height = cssHeight + 'px';
  var dpr = Math.min((typeof window !== 'undefined' && window.devicePixelRatio) || 1, 3);
  var w = Math.max(280, canvas.clientWidth || 640), h = Math.max(120, canvas.clientHeight || cssHeight || 300);
  var rw = Math.round(w * dpr), rh = Math.round(h * dpr);
  if (canvas.width !== rw || canvas.height !== rh) { canvas.width = rw; canvas.height = rh; }
  var ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  return { ctx: ctx, w: w, h: h };
};
var OFF = null;
PL.drawImage = function (ctx, img, x, y, w, h) {
  if (typeof document === 'undefined' || !ctx) return;
  if (!OFF) OFF = document.createElement('canvas');
  if (OFF.width !== img.w || OFF.height !== img.h) { OFF.width = img.w; OFF.height = img.h; }
  var octx = OFF.getContext('2d'), id = octx.createImageData(img.w, img.h), n = img.w * img.h, i;
  if (isRGBA(img)) id.data.set(img.data);
  else for (i = 0; i < n; i++) { var v = clamp(Math.round(img.data[i]), 0, 255); id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v; id.data[i * 4 + 3] = 255; }
  octx.putImageData(id, 0, 0);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(OFF, x, y, w, h);
  ctx.restore();
};
PL.drawZoom = function (ctx, img, cx, cy, cols, rows, x, y, w, h, opts) {
  opts = assign({ mode: 'rgb', font: 10, axes: true }, opts);
  var ax = opts.axes ? 22 : 0, ay = opts.axes ? 14 : 0, cw = (w - ax) / cols, chh = (h - ay) / rows;
  var x0 = Math.round(cx - (cols - 1) / 2), y0 = Math.round(cy - (rows - 1) / 2), rgba = isRGBA(img);
  ctx.save();
  ctx.font = opts.font + 'px "SF Mono", Menlo, Consolas, monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) {
    var px = x0 + i, py = y0 + j, X = x + ax + i * cw, Y = y + ay + j * chh;
    if (px < 0 || py < 0 || px >= img.w || py >= img.h) { ctx.fillStyle = '#f1f3f7'; ctx.fillRect(X, Y, cw - 1, chh - 1); continue; }
    var p = PL.pixel(img, px, py), r = p[0], g = rgba ? p[1] : p[0], b = rgba ? p[2] : p[0];
    var gv = 0.299 * r + 0.587 * g + 0.114 * b, show;
    if (opts.mode === 'gray') { var q = Math.round(gv); r = g = b = q; show = [String(q)]; }
    else if (opts.mode === 0 || opts.mode === 1 || opts.mode === 2) { var cv = p[opts.mode]; r = opts.mode === 0 ? cv : 0; g = opts.mode === 1 ? cv : 0; b = opts.mode === 2 ? cv : 0; show = [String(cv)]; gv = cv * 0.6; }
    else show = rgba ? [String(r), String(g), String(b)] : [String(r)];
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    ctx.fillRect(X, Y, cw - 1, chh - 1);
    ctx.fillStyle = gv > 120 ? '#111' : '#fff';
    var lh = Math.min(opts.font + 1, chh / (show.length + 0.4));
    for (var k = 0; k < show.length; k++) {
      if (show.length === 3) ctx.fillStyle = gv > 120 ? ['#7f1d1d', '#14532d', '#1e3a8a'][k] : ['#fecaca', '#bbf7d0', '#bfdbfe'][k];
      ctx.fillText(show[k], X + cw / 2, Y + chh / 2 + (k - (show.length - 1) / 2) * lh);
    }
  }
  if (opts.axes) {
    ctx.fillStyle = '#5b6573';
    for (i = 0; i < cols; i++) ctx.fillText(String(x0 + i), x + ax + (i + 0.5) * cw, y + ay / 2);
    ctx.textAlign = 'right';
    for (j = 0; j < rows; j++) ctx.fillText(String(y0 + j), x + ax - 3, y + ay + (j + 0.5) * chh);
  }
  ctx.restore();
  return { x0: x0, y0: y0, cw: cw, ch: chh, ax: ax, ay: ay };
};
PL.drawHistogram = function (ctx, hist, x, y, w, h, opts) {
  opts = assign({ color: '#64748b', clipColor: '#dc2626', log: false, label: '' }, opts);
  var n = hist.length, mx = 1, i;
  for (i = 0; i < n; i++) mx = Math.max(mx, opts.log ? Math.log(1 + hist[i]) : hist[i]);
  ctx.save();
  ctx.fillStyle = '#f7f8fa'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#dde2ea'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  var bw = w / n;
  for (i = 0; i < n; i++) {
    var v = opts.log ? Math.log(1 + hist[i]) : hist[i];
    if (!v) continue;
    var bh = Math.max(1, (h - 4) * v / mx);
    ctx.fillStyle = (i === 0 || i === n - 1) ? opts.clipColor : opts.color;
    ctx.fillRect(x + i * bw, y + h - bh, (i === 0 || i === n - 1) ? Math.max(3, bw) : Math.max(1, bw), bh);
  }
  ctx.fillStyle = '#5b6573'; ctx.font = '10px "SF Mono", Menlo, Consolas, monospace'; ctx.textBaseline = 'top';
  ctx.textAlign = 'left'; ctx.fillText('0', x + 2, y + h + 2);
  ctx.textAlign = 'right'; ctx.fillText('255', x + w - 2, y + h + 2);
  if (opts.label) { ctx.textAlign = 'left'; ctx.fillText(opts.label, x + 4, y + 3); }
  ctx.restore();
};

/* ───────────────────────────── additions: neighbourhoods and templates (lesson 3) ─────────────────────────────
 *   PL.gaussRow(k) -> Float64Array(k)    1-D Gaussian weights for a k-wide window (k odd), sigma = k/4, summing to 1;
 *                       k = 1 gives [1] (no blur). The 2-D Gaussian is the outer product of this row with itself.
 *   PL.boxRow(k) -> Float64Array(k)      k equal weights 1/k (the k x k box average, done separably).
 *   PL.blurSep(grey, row) -> grey        rows then columns with the same 1-D weights, clamped border: identical (to
 *                       float rounding) to PL.convolve with the k x k outer product, for 2k instead of k^2 multiplies.
 *   PL.sobel(grey) -> {gx, gy, mag}      Sobel differences (gx: left-to-right, gy: top-to-bottom) and the edge
 *                       strength sqrt(gx^2 + gy^2), all grey images; clamped border.
 *   PL.matchTemplate(grey, tmpl) -> {w, h, data, best, bx, by}   normalised cross-correlation of the template at every
 *                       position where it fits; data[y*w + x] is the score (-1..1) with the template's top-left corner
 *                       at (x, y); best/bx/by is the highest score and where. A flat window scores 0.
 * Added functions only; nothing above changed. */
PL.gaussRow = function (k) {
  k = Math.max(1, k | 0); var r = (k - 1) / 2, out = new Float64Array(k), s = 0, sig = k / 4, i;
  if (k === 1) { out[0] = 1; return out; }
  for (i = 0; i < k; i++) { out[i] = Math.exp(-(i - r) * (i - r) / (2 * sig * sig)); s += out[i]; }
  for (i = 0; i < k; i++) out[i] /= s;
  return out;
};
PL.boxRow = function (k) { k = Math.max(1, k | 0); var out = new Float64Array(k); for (var i = 0; i < k; i++) out[i] = 1 / k; return out; };
PL.blurSep = function (img, row) {
  var G = img.gray ? img : PL.gray(img), W = G.w, H = G.h, k = row.length, r = (k - 1) >> 1, src = G.data;
  var tmp = new Float32Array(W * H), out = new Float32Array(W * H), x, y, i, s, xx, yy;
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    s = 0;
    for (i = 0; i < k; i++) { xx = x + i - r; xx = xx < 0 ? 0 : xx >= W ? W - 1 : xx; s += row[i] * src[y * W + xx]; }
    tmp[y * W + x] = s;
  }
  for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
    s = 0;
    for (i = 0; i < k; i++) { yy = y + i - r; yy = yy < 0 ? 0 : yy >= H ? H - 1 : yy; s += row[i] * tmp[yy * W + x]; }
    out[y * W + x] = s;
  }
  return { w: W, h: H, data: out, gray: true };
};
PL.sobel = function (img) {
  var G = img.gray ? img : PL.gray(img), W = G.w, H = G.h, d = G.data;
  var gx = new Float32Array(W * H), gy = new Float32Array(W * H), mag = new Float32Array(W * H);
  for (var y = 0; y < H; y++) {
    var ym = (y > 0 ? y - 1 : 0) * W, y0 = y * W, yp = (y < H - 1 ? y + 1 : H - 1) * W;
    for (var x = 0; x < W; x++) {
      var xm = x > 0 ? x - 1 : 0, xp = x < W - 1 ? x + 1 : W - 1;
      var a = d[ym + xm], b = d[ym + x], c = d[ym + xp], e = d[y0 + xm], f = d[y0 + xp], g = d[yp + xm], h = d[yp + x], q = d[yp + xp];
      var sx = (c + 2 * f + q) - (a + 2 * e + g), sy = (g + 2 * h + q) - (a + 2 * b + c);
      gx[y0 + x] = sx; gy[y0 + x] = sy; mag[y0 + x] = Math.sqrt(sx * sx + sy * sy);
    }
  }
  return { gx: { w: W, h: H, data: gx, gray: true }, gy: { w: W, h: H, data: gy, gray: true }, mag: { w: W, h: H, data: mag, gray: true } };
};
PL.matchTemplate = function (img, tmpl) {
  var G = img.gray ? img : PL.gray(img), W = G.w, H = G.h, d = G.data, tw = tmpl.w, th = tmpl.h, n = tw * th, i, j, x, y;
  var tz = new Float64Array(n), tm = 0, ts = 0;
  for (i = 0; i < n; i++) tm += tmpl.data[i];
  tm /= n;
  for (i = 0; i < n; i++) { tz[i] = tmpl.data[i] - tm; ts += tz[i] * tz[i]; }
  ts = Math.sqrt(ts);
  var ow = W - tw + 1, oh = H - th + 1, out = new Float32Array(Math.max(0, ow * oh)), best = -2, bx = 0, by = 0;
  for (y = 0; y < oh; y++) for (x = 0; x < ow; x++) {
    var s = 0, s1 = 0, s2 = 0;
    for (j = 0; j < th; j++) {
      var r = (y + j) * W + x, q = j * tw;
      for (i = 0; i < tw; i++) { var v = d[r + i]; s += v * tz[q + i]; s1 += v; s2 += v * v; }
    }
    var ss = s2 - s1 * s1 / n, sc = ss > 1e-6 && ts > 0 ? s / (Math.sqrt(ss) * ts) : 0;
    out[y * ow + x] = sc;
    if (sc > best) { best = sc; bx = x; by = y; }
  }
  return { w: ow, h: oh, data: out, best: best, bx: bx, by: by };
};

/* ───────────────────────────── additions: harmless print on parcels (lesson 5) ─────────────────────────────
 *   Real parcels carry print that is not damage: a maker's logo, lines of printed text, a hand-written marker note, a
 *   coloured sticker. They matter because they are dark, sharp-edged things on cardboard, exactly what a damage rule
 *   looks for. They are painted into a radiance map (before PL.expose), so blur, noise and the tone curve apply.
 *   PL.randomMarks(seed, scene, idx, n, kinds) -> marks   0..n marks (n default 3, each count equally likely) at random
 *                       places on parcel idx's top face, kept clear of its shipping label and of each other; kinds
 *                       (default all four) limits the choice, e.g. ['logo', 'text', 'marker']. A mark: {kind 'logo'|'text'|'marker'|'sticker', u, v (mm from
 *                       the top-face centre, u along the parcel's length), angle (deg), size (mm), seed}.
 *   PL.inkMarks(rad, scene, idx, marks) -> rad   multiplies the radiance under each mark (only on that parcel's own
 *                       pixels, only on its top face) by the ink's per-channel factor; 3 x 3 sub-samples per pixel give
 *                       soft edges. In place; returns rad. ids and damage maps are untouched (print is not damage).
 *   Usage: var rad = PL.radiance(sc, o); PL.inkMarks(rad, sc, 0, PL.randomMarks(seed, sc, 0)); PL.expose(rad, sensor).
 * Added functions only; nothing above changed. */
var INKS = { logo: [0.16, 0.17, 0.22], text: [0.20, 0.20, 0.22], marker: [0.10, 0.10, 0.13], sticker: null };
var STICKER_INKS = [[1.25, 0.32, 0.30], [1.55, 1.55, 0.55], [0.35, 0.75, 1.30]];
function markParts(m) {                            // the mark as a list of rectangles {u, v, hu, hv, a} in parcel mm
  var r = PL.rng(m.seed || 1), parts = [], i, a = m.angle || 0, s = m.size;
  function rect(du, dv, hu, hv) {
    var c = Math.cos(a * D2R), sn = Math.sin(a * D2R);
    parts.push({ u: m.u + c * du - sn * dv, v: m.v + sn * du + c * dv, hu: hu, hv: hv, a: a });
  }
  if (m.kind === 'logo') {                         // a solid emblem plus a word beside it
    rect(-s * 0.3, 0, s * 0.2, s * 0.2);
    rect(s * 0.25, 0, s * 0.3, s * 0.08);
  } else if (m.kind === 'text') {                  // 2-4 lines of small print, words with gaps
    var lines = 2 + Math.floor(r() * 3), lh = 4 + 2 * r();
    for (i = 0; i < lines; i++) {
      var x = -s / 2, y = (i - (lines - 1) / 2) * lh * 2.2;
      while (x < s / 2) { var wl = 6 + 14 * r(); if (x + wl > s / 2) wl = s / 2 - x; if (wl > 3) rect(x + wl / 2, y, wl / 2, lh / 2); x += wl + 4; }
    }
  } else if (m.kind === 'marker') {                // a hand-written scrawl: a wandering stroke of short segments
    var px = -s / 2, py = 0, dir = 0;
    for (i = 0; i < 9; i++) {
      dir += (r() - 0.5) * 1.6; var len = s / 7, nx = px + Math.cos(dir) * len, ny = py + Math.sin(dir) * len * 2.2;
      var c2 = Math.cos(a * D2R), s2 = Math.sin(a * D2R), mu = (px + nx) / 2, mv = (py + ny) / 2, ang = Math.atan2(ny - py, nx - px) / D2R;
      parts.push({ u: m.u + c2 * mu - s2 * mv, v: m.v + s2 * mu + c2 * mv, hu: Math.hypot(nx - px, ny - py) / 2 + 1.5, hv: 2, a: a + ang });
      px = nx; py = Math.max(-s * 0.3, Math.min(s * 0.3, ny));
    }
  } else {                                         // sticker: one coloured rectangle
    rect(0, 0, s / 2, s * 0.35);
  }
  return parts;
}
PL.randomMarks = function (seed, scene, idx, n, kinds) {
  var o = scene.objects[idx], r = PL.rng(PL.hashInt(seed * 977 + 5)), out = [], L = PL.labelInfo(scene, idx), tries = 0;
  var k = magnify(o.h), c = Math.cos((o.angle || 0) * D2R), s = Math.sin((o.angle || 0) * D2R);
  var lu = 0, lv = 0, lr = 0;
  if (L) {                                         // the label's centre back in parcel mm, and a keep-out radius
    var Xb = CX + (L.cx - CX) / k, Yb = CY + (L.cy - CY) / k;
    lu = c * (Xb - o.x) + s * (Yb - o.y); lv = -s * (Xb - o.x) + c * (Yb - o.y); lr = Math.hypot(L.l, L.w) / (2 * k) + 8;
  }
  var want = Math.floor(r() * ((n === undefined ? 3 : n) + 1));
  kinds = kinds || ['logo', 'text', 'marker', 'sticker'];
  while (out.length < want && tries++ < 60) {
    var kind = kinds[Math.floor(r() * kinds.length)], size = kind === 'sticker' ? 40 + 30 * r() : kind === 'text' ? 50 + 40 * r() : 40 + 40 * r();
    var u = (r() - 0.5) * Math.max(0, o.l - size - 30), v = (r() - 0.5) * Math.max(0, o.w - size - 30);
    if (L && Math.hypot(u - lu, v - lv) < lr + size / 2) continue;
    var clash = false; out.forEach(function (q) { if (Math.hypot(u - q.u, v - q.v) < (size + q.size) / 2 + 6) clash = true; });
    if (clash) continue;
    var m = { kind: kind, u: Math.round(u), v: Math.round(v), angle: Math.round((r() - 0.5) * 30), size: Math.round(size), seed: 1 + Math.floor(r() * 1e5) };
    if (kind === 'sticker') m.ink = Math.floor(r() * 3);
    out.push(m);
  }
  return out;
};
PL.inkMarks = function (rad, scene, idx, marks) {
  var o = scene.objects[idx], k = magnify(o.h), c = Math.cos((o.angle || 0) * D2R), s = Math.sin((o.angle || 0) * D2R);
  var V = rad.view, W = rad.w, H = rad.h, sx = V.w / W, sy = V.h / H, hl = o.l / 2 - 3, hw = o.w / 2 - 3;
  (marks || []).forEach(function (m) {
    var ink = m.kind === 'sticker' ? STICKER_INKS[(m.ink || 0) % 3] : INKS[m.kind] || INKS.text;
    markParts(m).forEach(function (p) {
      var ca = Math.cos(p.a * D2R), sa = Math.sin(p.a * D2R), R = Math.hypot(p.hu, p.hv);
      /* the part's centre on screen, to bound the pixel loop */
      var X = o.x + c * p.u - s * p.v, Y = o.y + s * p.u + c * p.v, Xs = CX + (X - CX) * k, Ys = CY + (Y - CY) * k, Rs = R * k;
      var x0 = Math.max(0, Math.floor((Xs - Rs - V.x0) / sx)), x1 = Math.min(W - 1, Math.ceil((Xs + Rs - V.x0) / sx));
      var y0 = Math.max(0, Math.floor((Ys - Rs - V.y0) / sy)), y1 = Math.min(H - 1, Math.ceil((Ys + Rs - V.y0) / sy));
      for (var py = y0; py <= y1; py++) for (var px = x0; px <= x1; px++) {
        var i = py * W + px; if (rad.ids[i] !== o.id) continue;
        var cov = 0;
        for (var j = 0; j < 3; j++) for (var q = 0; q < 3; q++) {
          var Xm = V.x0 + (px + (q + 0.5) / 3) * sx, Ym = V.y0 + (py + (j + 0.5) / 3) * sy;
          var Xb = CX + (Xm - CX) / k - o.x, Yb = CY + (Ym - CY) / k - o.y;
          var u = c * Xb + s * Yb, v = -s * Xb + c * Yb;
          if (u < -hl || u > hl || v < -hw || v > hw) continue;
          var du = u - p.u, dv = v - p.v, a1 = ca * du + sa * dv, a2 = -sa * du + ca * dv;
          if (a1 >= -p.hu && a1 <= p.hu && a2 >= -p.hv && a2 <= p.hv) cov++;
        }
        if (!cov) continue;
        cov /= 9;
        for (var ch = 0; ch < 3; ch++) { var f = 1 + cov * (ink[ch] - 1); rad.art[3 * i + ch] *= f; rad.sun[3 * i + ch] *= f; }
      }
    });
  });
  return rad;
};

/* ───────────────────────────── additions: one owner per item inside a tote (lesson 9) ─────────────────────────────
 *   The render gives every pixel of a tote, items included, the tote's id: right for "is there a tote", wrong for
 *   "how many items are in it". PL.partIds gives the per-item ground truth that detection (lesson 9) and instance
 *   segmentation (lesson 10) need, with the same hit tests, the same item order and the same sampling as PL.radiance.
 *   PL.partIds(scene, opts) -> {w, h, view, ids (Uint16Array: 0 belt, else n = 1-based index into parts),
 *                       parts [{n, id (the scene object's id), type 'parcel'|'item'|'tote', item (index into the tote's
 *                       items, -1 otherwise), sku, bbox [x0,y0,x1,y1] inclusive px or null, area px}]}
 *                       opts as PL.radiance: {w 160, h 120, view, ss 2}. A tote's own part is its rim, walls and floor;
 *                       each item in it is a separate part (its top and visible sides). Item ids are not invented:
 *                       identify an item by (id, item).
 * Added functions only; nothing above changed. */
PL.partIds = function (scene, opts) {
  opts = opts || {};
  var W = opts.w || 160, H = opts.h || 120, V = assign({ x0: 0, y0: 0, w: 800, h: 600 }, opts.view), ss = opts.ss || 2;
  var preps = scene.objects.map(prep).sort(function (a, b) { return b.h - a.h; });
  var parts = [], A = [0, 0, 0];
  preps.forEach(function (P) {
    P.part = parts.length + 1;
    parts.push({ n: P.part, id: P.id, type: P.type, item: -1, sku: P.o.sku, bbox: null, area: 0 });
    if (P.type === 'tote') {
      P.itemPart = P.items.map(function (ip) {                         // P.items is sorted by height: map back to the list
        var k = -1;
        for (var j = 0; j < P.o.items.length && k < 0; j++) {
          var it = P.o.items[j], X = P.o.x + P.c * it.x - P.s * it.y, Y = P.o.y + P.s * it.x + P.c * it.y;
          if (it.sku === ip.o.sku && Math.abs(X - ip.o.x) < 1e-9 && Math.abs(Y - ip.o.y) < 1e-9) k = j;
        }
        parts.push({ n: parts.length + 1, id: P.id, type: 'item', item: k, sku: ip.o.sku, bbox: null, area: 0 });
        return parts.length;
      });
    }
  });
  var ids = new Uint16Array(W * H), sx = V.w / W, sy = V.h / H, votes = [], nv;
  for (var py = 0; py < H; py++) for (var px = 0; px < W; px++) {
    votes.length = 0; nv = 0;
    for (var j = 0; j < ss; j++) for (var i = 0; i < ss; i++) {
      var X = V.x0 + (px + (i + 0.5) / ss) * sx, Y = V.y0 + (py + (j + 0.5) / ss) * sy, hit = 0;
      if (X >= -400 && X <= 1200) {
        for (var q = 0; q < preps.length && !hit; q++) {
          var P = preps[q];
          if (X < P.bb[0] || X > P.bb[2] || Y < P.bb[1] || Y > P.bb[3]) continue;
          var r = P.type === 'parcel' ? parcelHit(P, X, Y, A) : P.type === 'tote' ? toteHit(P, X, Y, A) : itemHit(P, X, Y, A);
          if (!r) continue;
          hit = P.part;
          if (P.type === 'tote') {                                       // the same test toteHit makes, to learn which item
            toLocal(P, X, Y, P.k, LOC);
            var o = P.o, hl = o.l / 2 - o.wall, hw = o.w / 2 - o.wall;
            if (Math.abs(LOC[0]) <= hl && Math.abs(LOC[1]) <= hw) {
              for (var t = 0; t < P.items.length; t++) if (itemHit(P.items[t], X, Y, A)) { hit = P.itemPart[t]; break; }
            }
          }
        }
      }
      votes.push(hit); nv++;
    }
    var best = votes[0], bc = 0;
    for (var a1 = 0; a1 < nv; a1++) { var c1 = 0; for (var a2 = 0; a2 < nv; a2++) if (votes[a2] === votes[a1]) c1++; if (c1 > bc || (c1 === bc && votes[a1] > best)) { bc = c1; best = votes[a1]; } }
    ids[py * W + px] = best;
    if (best) {
      var pt = parts[best - 1]; pt.area++;
      if (!pt.bbox) pt.bbox = [px, py, px, py];
      else { if (px < pt.bbox[0]) pt.bbox[0] = px; if (px > pt.bbox[2]) pt.bbox[2] = px; if (py < pt.bbox[1]) pt.bbox[1] = py; if (py > pt.bbox[3]) pt.bbox[3] = py; }
    }
  }
  return { w: W, h: H, view: V, ids: ids, parts: parts };
};

if (typeof module !== 'undefined' && module.exports) module.exports = PL;
root.PL = PL;
})(typeof window !== 'undefined' ? window : this, Math, Float32Array, Float64Array, Uint8ClampedArray, Uint8Array, Uint16Array, Uint32Array, JSON, Object);
