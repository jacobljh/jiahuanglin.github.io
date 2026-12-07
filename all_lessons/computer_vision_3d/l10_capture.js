/* l10_capture.js — lesson 10, "Photoreal capture: NeRF and Gaussian splats".  A private engine on top of flatland.js (FL.gs, the splats).
 *
 * A staged load (three cartons and a tote) stands on the floor of the packing area; the robot circles it at 3 m and photographs it
 * with a small 64-pixel camera (one row of a camera image).  Soft blobs (FL.gs) are fitted to the photographs and judged on photographs
 * taken from 16 other places on the circle that the fit never saw.
 *   C10.scene(person)        the load (and, if person, someone standing beside it)
 *   C10.trainCams(n)         n photo positions spread evenly round the circle;  C10.heldCams() the 16 held-out positions between them
 *   C10.views(mode, n)       the training data [{cam, img}] for a capture mode:
 *                              'clean'    every photo sharp, same exposure, true poses
 *                              'pose'     the fit is told poses that are off (up to 4 cm and 1.5°, seeded), photos from the true poses
 *                              'exposure' auto exposure: each photo brighter or darker by up to 30 % (seeded)
 *                              'person'   someone stands beside the load in every third photo
 *   C10.fit(views, o)        fit splats: seed C10.K0 blobs at sparse surface points (what lesson 8's reconstruction gives), then Adam steps on
 *                            the photometric error with two rounds of densify (clone/split where the error pushes hardest) and prune;
 *                            returns the splat set S (FL.gs format)
 *   C10.pack(S) / C10.unpack(a)   a fitted splat set as a flat array of rounded numbers, and back (the page loads fits made by the check script)
 *   C10.score(S, views)      mean PSNR of the splats' renders against the training photos;  C10.heldScore(S) against the held-out photos
 *   C10.midAir(S)            the share of the blobs' opacity whose centre lies more than 0.15 m from every true surface ("floaters")
 *   C10.walk(S, cam, u)      volume rendering of one pixel, term by term: the blobs its ray meets front to back, each with
 *                            α (chance it stops the light here), T (chance light gets this far) and its colour; C = Σ c·T·α + T_end·bg
 *   C10.greyMesh(cam)        the held-out photo of lesson 9's grey mesh: the true shapes, one flat grey, same light
 * Conventions as flatland.js: x right, z up, metres; colours in [0, 1]; deterministic (seeded generators only).
 */
(function (root) {
'use strict';
var FL = root.FL || (typeof require === 'function' ? require('./flatland.js') : null);
var Mth = Math;
var C10 = {};
C10.F = 56; C10.W = 64; C10.R = 3; C10.HELD = 16; C10.K0 = 36; C10.START = 0.2;
C10.NS = [2, 4, 8, 16];                                 // the numbers of training photos the widget offers (fits stored in l10_fits.js)
C10.MODES = ['clean', 'pose', 'exposure', 'person'];
C10.PERSON = { x: 0.15, z: 1.25, r: 0.25 };
var WHC = FL.warehouse.COL;

var _sc = {};
C10.scene = function (person) {
  var key = person ? 'p' : 'n';
  if (_sc[key]) return _sc[key];
  var s = [
    FL.box(-0.38, -0.18, 0.26, 0.20, WHC.card, { stripes: 3, sp: 0.4, name: 'carton A' }),
    FL.box(0.30, -0.28, 0.20, 0.20, WHC.card2, { stripes: 4, sp: 1.3, name: 'carton B' }),
    FL.box(0.02, 0.36, 0.30, 0.19, WHC.tote, { stripes: 2, sp: 2.1, name: 'tote' }),
    FL.box(0.52, 0.30, 0.12, 0.12, WHC.white, { a: 0.4, stripes: 5, sp: 0.7, name: 'labelled carton' })
  ];
  if (person) s.push(FL.circle(C10.PERSON.x, C10.PERSON.z, C10.PERSON.r, WHC.person, { name: 'person' }));
  _sc[key] = { shapes: s, light: [0.35, -0.9], amb: 0.42, bg: [0.93, 0.94, 0.96], far: 30 };
  return _sc[key];
};
C10.trainCams = function (n) { return FL.orbit(n, C10.R, 0, 0, { f: C10.F, W: C10.W, start: C10.START }); };
var _held = null;
C10.heldCams = function () {
  if (!_held) {
    var cams = FL.orbit(C10.HELD, C10.R, 0, 0, { f: C10.F, W: C10.W, start: C10.START + Mth.PI / C10.HELD });
    _held = { cams: cams, imgs: cams.map(function (c) { return FL.renderCam(C10.scene(false), c, { ss: 2 }); }) };
  }
  return _held;
};
C10.views = function (mode, n) {
  var cams = C10.trainCams(n), rng = FL.rng(4100 + n), out = [];
  for (var v = 0; v < cams.length; v++) {
    var cam = cams[v], withP = mode === 'person' && v % 3 === 1;
    var img = FL.renderCam(C10.scene(withP), cam, { ss: 2 }), told = cam;
    if (mode === 'pose') {                                  // the pose the fit is given is off; the photo is not
      var ang = 2 * Mth.PI * rng(), sh = 0.04 * rng(), da = (rng() * 2 - 1) * 1.5 * Mth.PI / 180;
      told = FL.camera({ x: cam.x + sh * Mth.cos(ang), z: cam.z + sh * Mth.sin(ang), a: cam.a + da, f: cam.f, W: cam.W });
    }
    if (mode === 'exposure') {                              // auto exposure: a different brightness in every photo
      var gain = 1 + (v % 2 ? 1 : -1) * 0.3 * (0.4 + 0.6 * rng());
      for (var i = 0; i < img.W; i++) { img.r[i] = Mth.min(1, img.r[i] * gain); img.g[i] = Mth.min(1, img.g[i] * gain); img.b[i] = Mth.min(1, img.b[i] * gain); }
      img.gain = gain;
    }
    out.push({ cam: told, img: img, trueCam: cam, person: withP });
  }
  return out;
};
var logit = function (p) { p = Mth.min(0.995, Mth.max(0.005, p)); return Mth.log(p / (1 - p)); };
/* seed blobs at sparse surface points seen in the photos (jittered by 5 cm), coloured by the pixel that saw them */
C10.init = function (views, K0, seed) {
  var pts = [], v, i, k, rng = FL.rng(seed || 7);
  for (v = 0; v < views.length; v++) {
    var im = views[v].img;
    for (i = 0; i < im.W; i++) if (im.id[i] >= 0) pts.push({ x: im.hx[i], z: im.hz[i], c: [im.r[i], im.g[i], im.b[i]] });
  }
  var chosen = [];
  for (k = 0; k < K0; k++) { var p = pts[Mth.floor((k + 0.5) * pts.length / K0)]; chosen.push({ x: p.x + 0.05 * FL.randn(rng), z: p.z + 0.05 * FL.randn(rng), c: p.c }); }
  var S = FL.gs.fromPoints(chosen, { scale: 0.15, ol: 0, bg: C10.scene(false).bg }, rng);
  for (k = 0; k < K0; k++) for (i = 0; i < 3; i++) S.p[k * FL.gs.P + 6 + i] = logit(chosen[k].c[i]);
  return S;
};
/* the fit: 150 steps, densify + prune, 150 steps, densify + prune, 150 steps (450 Adam steps on the mean squared photo error) */
C10.fit = function (views, o) {
  o = o || {};
  var S = C10.init(views, o.K0 || C10.K0, o.seed || 7), rng = FL.rng(100 + (o.seed || 7)), plan = o.plan || [150, 150, 150], r, k;
  for (r = 0; r < plan.length; r++) {
    if (r) { FL.gs.densify(S, { frac: 0.4, big: 0.25, maxK: 160, rng: rng }); FL.gs.prune(S, { minOpacity: 0.02 }); }
    for (k = 0; k < plan[r]; k++) FL.gs.step(S, views, {});
  }
  return S;
};
C10.pack = function (S) { var a = [S.K]; for (var i = 0; i < S.K * FL.gs.P; i++) a.push(Mth.round(S.p[i] * 1000) / 1000); return a; };
C10.unpack = function (a) {
  var S = FL.gs.make(a[0]); S.bg = C10.scene(false).bg;
  for (var i = 0; i < a[0] * FL.gs.P; i++) S.p[i] = a[i + 1];
  return S;
};
C10.score = function (S, views) {
  var s = 0; for (var v = 0; v < views.length; v++) s += FL.psnr(views[v].img, FL.gs.render(S, views[v].cam));
  return s / views.length;
};
C10.heldScore = function (S) {
  var H = C10.heldCams(), s = 0; for (var v = 0; v < H.cams.length; v++) s += FL.psnr(H.imgs[v], FL.gs.render(S, H.cams[v]));
  return s / H.cams.length;
};
C10.midAir = function (S) {
  var sc = C10.scene(false), tot = 0, air = 0;
  for (var k = 0; k < S.K; k++) {
    var o = FL.gs.opacity(S, k), d = FL.sdf(sc, S.p[k * FL.gs.P], S.p[k * FL.gs.P + 1]);
    tot += o; if (d > 0.15) air += o;
  }
  return tot ? air / tot : 0;
};
/* one pixel, term by term, with exactly the engine's rule (FL.gs.render): blobs sorted near to far, α = min(0.99, o·exp(−(u−m)²/2v)) */
C10.walk = function (S, cam, u) {
  var terms = [], k, T = 1, C = [0, 0, 0];
  for (k = 0; k < S.K; k++) {
    var g = FL.gs.geom(S, k, cam);
    if (!g.ok) continue;
    var d = u - g.m;
    if (d * d > 24 * g.v) continue;
    var a = FL.gs.opacity(S, k) * Mth.exp(-d * d / (2 * g.v));
    if (a > 0.99) a = 0.99;
    if (a < 1e-5) continue;
    terms.push({ k: k, zc: g.zc, a: a, c: FL.gs.color(S, k) });
  }
  terms.sort(function (p, q) { return p.zc - q.zc; });
  var kept = [];
  for (k = 0; k < terms.length; k++) {
    var t = terms[k];
    t.T = T; t.w = T * t.a;
    C[0] += t.w * t.c[0]; C[1] += t.w * t.c[1]; C[2] += t.w * t.c[2];
    kept.push(t);
    T *= 1 - t.a;
    if (T < 1e-4) break;
  }
  var bg = S.bg;
  return { terms: kept, Tend: T, C: [C[0] + T * bg[0], C[1] + T * bg[1], C[2] + T * bg[2]] };
};
C10.greyMesh = function (cam) {
  var sc = C10.scene(false), g = { shapes: sc.shapes.map(function (sh) { var c = {}; for (var q in sh) c[q] = sh[q]; c.col = [0.6, 0.6, 0.6]; c.stripes = 0; return c; }),
    light: sc.light, amb: sc.amb, bg: sc.bg, far: sc.far };
  return FL.renderCam(g, cam, { ss: 2 });
};

if (typeof module !== 'undefined' && module.exports) module.exports = C10;
root.C10 = C10;
})(typeof window !== 'undefined' ? window : this);
