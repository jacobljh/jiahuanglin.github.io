#!/usr/bin/env node
/* test_packline.js — unit tests for all_lessons/computer_vision/packline.js.
 *   node tools/vision_qa/engine_tests/test_packline.js        (light; no lock needed)
 * Exits non-zero on the first failed group. Prints one line per check.
 */
'use strict';
const path = require('path');
const PL = require(path.resolve(__dirname, '../../../all_lessons/computer_vision/packline.js'));
let fails = 0;
function ok(cond, msg) { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; }
function same(a, b) { if (a.length !== b.length) return false; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }

const SCENE = PL.scene({
  objects: [
    { type: 'parcel', x: 250, y: 300, angle: 10, l: 360, w: 260, h: 250, seed: 3, damage: { type: 'crush', where: 0.1 } },
    { type: 'parcel', x: 620, y: 200, angle: -20, l: 220, w: 160, h: 120, seed: 5, damage: { type: 'tear', where: 0.5 } },
    { type: 'parcel', x: 640, y: 470, angle: 35, l: 200, w: 180, h: 100, seed: 8, damage: { type: 'stain', where: 0.5 } }],
  belt: { seamEvery: 700, marks: 2 }, light: { sun: { strength: 2, pos: 300 }, flicker: { depth: 0.2 } } });
const OPTS = { w: 160, h: 120, sensor: { seed: 7 } };

/* 1. determinism */
const a = PL.render(SCENE, OPTS), b = PL.render(SCENE, OPTS), c = PL.render(SCENE, { w: 160, h: 120, sensor: { seed: 8 } });
ok(same(a.data, b.data) && same(a.ids, b.ids) && same(a.damage, b.damage), 'same scene + same seed -> identical bytes, ids and damage map');
ok(!same(a.data, c.data) && same(a.ids, c.ids), 'another noise seed changes the pixels but not the ground truth');
const t1 = PL.render(PL.randomScene(4, { parcels: 0, totes: 1 }), OPTS), t2 = PL.render(PL.randomScene(4, { parcels: 0, totes: 1 }), OPTS);
ok(same(t1.data, t2.data), 'random scenes are reproducible from their seed (tote with items)');
ok(JSON.stringify(PL.skuLook(1234)) === JSON.stringify(PL.skuLook(1234)) && JSON.stringify(PL.skuLook(1234)) !== JSON.stringify(PL.skuLook(1235)), 'skuLook is a deterministic function of the sku');
const shapes = {}; for (let s = 1; s <= 300; s++) shapes[PL.skuLook(s).shape] = 1;
ok(Object.keys(shapes).length === 5, 'skuLook covers all five shapes over 300 skus: ' + Object.keys(shapes).join(','));

/* 2. ground truth: boxes match masks */
let boxOK = true, dmgOK = true;
a.objects.forEach(function (o) {
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1, n = 0;
  for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (a.ids[y * a.w + x] === o.id) { n++; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (!o.bbox || n !== o.area || o.bbox[0] !== x0 || o.bbox[1] !== y0 || o.bbox[2] !== x1 || o.bbox[3] !== y1) boxOK = false;
  let nd = 0; for (let i = 0; i < a.ids.length; i++) if (a.ids[i] === o.id && a.damage[i]) nd++;
  if (o.damage && nd === 0) dmgOK = false;
});
for (let i = 0; i < a.ids.length; i++) if (a.damage[i] && !a.ids[i]) dmgOK = false;
ok(boxOK, 'every object box equals the min/max of its pixels in the id map, and area = pixel count');
ok(dmgOK, 'every damaged parcel has damage pixels, and damage pixels always belong to an object');
const flat = PL.render(PL.scene({ objects: [{ type: 'parcel', x: 400, y: 300, l: 300, w: 200, h: 1 }] }), { w: 160, h: 120, sensor: { noise: false } });
const fb = flat.objects[0].bbox;
ok(Math.abs(fb[2] - fb[0] + 1 - 60) <= 1 && Math.abs(fb[3] - fb[1] + 1 - 40) <= 1, 'a flat 300 x 200 mm parcel at 0.2 px/mm has a 60 x 40 px box: ' + (fb[2] - fb[0] + 1) + ' x ' + (fb[3] - fb[1] + 1));
const tall = PL.render(PL.scene({ objects: [{ type: 'parcel', x: 400, y: 300, l: 300, w: 200, h: 200 }] }), { w: 160, h: 120, sensor: { noise: false } });
const tb = tall.objects[0].bbox;
ok(Math.abs(tb[2] - tb[0] + 1 - 75) <= 1, 'a 200 mm tall parcel under the lens looks k = 1000/800 = 1.25 x bigger: ' + (tb[2] - tb[0] + 1) + ' px (expect 75)');

/* 3. motion blur length = speed x exposure x px/mm */
function impulse(speed, t, pxPerMm) {
  const W = 64, H = 1, art = new Float32Array(W * 3), sun = new Float32Array(W * 3);
  art[32 * 3] = art[32 * 3 + 1] = art[32 * 3 + 2] = 1;
  const rad = { w: W, h: H, view: { x0: 400 - 32 / pxPerMm, y0: 300, w: W / pxPerMm, h: 1 / pxPerMm }, pxPerMm: pxPerMm, art: art, sun: sun, ids: new Uint16Array(W), damage: new Uint8Array(W), objects: [], light: {} };
  const f = PL.expose(rad, { exposureMs: t, beltSpeed: speed, noise: false, vignette: 0, gain: 1 });
  let s = 0, cen = 0, v2 = 0; const w = [];
  for (let x = 0; x < W; x++) { const v = f.lin[x * 3 + 1]; w.push(v); s += v; cen += x * v; }
  cen /= s; for (let x = 0; x < W; x++) v2 += w[x] * (x - cen) * (x - cen);
  return { sd: Math.sqrt(v2 / s), centre: cen, blurPx: f.blurPx, w: w.map(function (v) { return v / s; }) };
}
/* a smear of B px (a box of length B) on a row interpolated linearly between pixel centres has spread
   sqrt(B^2/12 + 1/6) px when B >= 1 (the box contributes B^2/12, the interpolation 1/6); below one pixel only the two
   neighbours get weight B/8 each, so the spread is sqrt(B/4). Both give 0.5 at B = 1. */
[[0.5, 4, 1.6, 3.2], [0.5, 1.25, 1.6, 1.0], [0.5, 4, 0.2, 0.4], [1.0, 3, 1.6, 4.8]].forEach(function (q) {
  const r = impulse(q[0], q[1], q[2]), want = q[3] >= 1 ? Math.sqrt(q[3] * q[3] / 12 + 1 / 6) : Math.sqrt(q[3] / 4);
  ok(Math.abs(r.blurPx - q[3]) < 1e-9 && Math.abs(r.sd - want) / want < 0.02 && Math.abs(r.centre - 32) < 1e-6,
    'blur ' + q[0] + ' m/s x ' + q[1] + ' ms x ' + q[2] + ' px/mm = ' + q[3] + ' px; impulse spread ' + r.sd.toFixed(3) + ' px vs ' + want.toFixed(3) + ', centred');
});
const w1 = PL.blurWeights(1).w.filter(function (v) { return v > 1e-12; });
ok(w1.length === 3 && Math.abs(w1[0] - 0.125) < 1e-12 && Math.abs(w1[1] - 0.75) < 1e-12, 'a 1 px smear mixes neighbours 1/8, 3/4, 1/8');
const w0 = PL.blurWeights(0).w;
ok(w0.length === 1 && w0[0] === 1, 'no motion, no blur');
ok(Math.abs(PL.smearPx(0.5, 4, 1.6) - 3.2) < 1e-12 && Math.abs(PL.smearPx(0.5, 1.25, 1.6) - 1) < 1e-12, 'smearPx: 4 ms -> 3.2 px, 1.25 ms -> 1.0 px at full resolution');
ok(Math.abs(a.blurPx - 0.4) < 1e-12, 'a default 160 x 120 render smears 0.4 px (2 mm at 0.2 px/mm)');

/* 4. sRGB and 8-bit */
let rt = true, r8 = true;
for (let v = 0; v <= 255; v++) if (PL.to8(PL.srgbDecode(v / 255)) !== v) rt = false;
const rr = PL.rng(99);
for (let i = 0; i < 20000; i++) { const l = rr(); if (PL.to8(l) !== Math.round(255 * PL.srgbEncode(l))) r8 = false; }
ok(rt, 'sRGB round trip: to8(decode(v/255)) = v for every v in 0..255');
ok(r8, 'to8(l) equals round(255 * encode(l)) on 20,000 random linear values');
ok(Math.abs(PL.srgbEncode(PL.srgbDecode(0.5)) - 0.5) < 1e-12 && PL.to8(0.5) === 188 && PL.to8(0.18) === 118, 'half the light is code 188, 18% grey is code 118');

/* 5. noise follows sqrt(N) */
function flatNoise(radVal, t) {
  const W = 200, H = 100, n = W * H, art = new Float32Array(n * 3).fill(radVal), sun = new Float32Array(n * 3);
  const rad = { w: W, h: H, view: { x0: 0, y0: 0, w: 800, h: 600 }, pxPerMm: 0.25, art: art, sun: sun, ids: new Uint16Array(n), damage: new Uint8Array(n), objects: [], light: {} };
  const f = PL.expose(rad, { exposureMs: t, beltSpeed: 0, vignette: 0, seed: 5 });
  let s = 0, s2 = 0; for (let i = 0; i < n; i++) { const e = f.lin[i * 3 + 1] * 4000; s += e; s2 += e * e; }
  const m = s / n; return { mean: m, sd: Math.sqrt(s2 / n - m * m) };
}
[[0.04, 4], [0.9, 4], [0.04, 1.25]].forEach(function (q) {
  const N = q[0] * q[1] * 667, r = flatNoise(q[0], q[1]), want = Math.sqrt(N + 16);
  ok(Math.abs(r.mean - N) / N < 0.01 && Math.abs(r.sd - want) / want < 0.03, 'radiance ' + q[0] + ' for ' + q[1] + ' ms: ' + N.toFixed(0) + ' e-, measured sd ' + r.sd.toFixed(1) + ' vs sqrt(N + 4^2) = ' + want.toFixed(1));
});

/* 6. auto-exposure meters to its target; flicker integrates */
const ae = PL.render(PL.scene({}), { w: 160, h: 120, sensor: { ae: true, noise: false } });
let gm = 0; for (let i = 0; i < 160 * 120; i++) gm += ae.lin[i * 3 + 1]; gm /= 160 * 120;
ok(Math.abs(gm - 0.18) < 0.005 && ae.exposureMs > 4, 'auto-exposure brings the mean linear green of an empty belt to 0.18 (t = ' + ae.exposureMs.toFixed(1) + ' ms)');
ok(Math.abs(PL.flickerFactor(0.2, 100, 0.3, 10) - 1) < 1e-12 && Math.abs(PL.flickerSwing(0.2, 100, 10)) < 1e-12, 'a 10 ms exposure averages one whole 100 Hz flicker cycle');
ok(Math.abs(PL.flickerSwing(0.2, 100, 4) - 0.2 * Math.sin(0.4 * Math.PI) / (0.4 * Math.PI)) < 1e-12, 'flicker swing at 4 ms = 0.2 sin(0.4 pi)/(0.4 pi) = ' + PL.flickerSwing(0.2, 100, 4).toFixed(4));

/* 7. sequences move objects at belt speed */
const seq = PL.sequence(PL.scene({ objects: [{ type: 'parcel', id: 42, x: 200, y: 300, l: 200, w: 150, h: 1 }] }), 3, 200, { w: 160, h: 120, sensor: { noise: false } });
const xs = seq.map(function (f) { return (f.objects[0].bbox[0] + f.objects[0].bbox[2]) / 2; });
ok(seq[2].objects[0].id === 42 && Math.abs(xs[1] - xs[0] - 20) <= 0.5 && Math.abs(xs[2] - xs[1] - 20) <= 0.5, '200 ms at 0.5 m/s = 100 mm = 20 px per frame at 0.2 px/mm: ' + xs.join(', '));

/* 8. helpers */
const g = PL.gray({ w: 1, h: 1, data: new Uint8ClampedArray([200, 100, 50, 255]) });
ok(Math.abs(g.data[0] - (0.299 * 200 + 0.587 * 100 + 0.114 * 50)) < 1e-4, 'gray uses 0.299 R + 0.587 G + 0.114 B');
const k3 = PL.convolve({ w: 3, h: 3, gray: true, data: new Float32Array([1, 2, 3, 4, 5, 6, 7, 8, 9]) }, [[0, 0, 0], [0, 0, 1], [0, 0, 0]]);
ok(k3.data[4] === 6 && k3.data[5] === 6, 'convolve is a sliding weighted sum (not flipped), borders clamped');
const hst = PL.histogram(a, 'gray');
let hs = 0; for (let i = 0; i < 256; i++) hs += hst[i];
ok(hs === 160 * 120, 'histogram counts every pixel once');

/* 8b. presets */
ok(PL.sunAt(12) === null && PL.sunAt(19) === null && Math.abs(PL.sunAt(16).pos - 440) < 1e-9 && Math.abs(PL.sunAt(16).strength - 2.2 * Math.sin(Math.PI * 2 / 4.5)) < 1e-12, 'sunAt: no sun before 14:00 or after 18:30; at 16:00 the band is at 440 mm');
ok(Math.abs(PL.smearPx(PL.STATION.sensor.beltSpeed, PL.STATION.sensor.exposureMs, PL.SPEC.pxPerMmFull) - 1) < 1e-12, 'the station preset smears exactly 1 px at full resolution');
const st = PL.render(PL.scene({ objects: [{ type: 'parcel', x: 400, y: 300 }], light: PL.STATION.light }), { w: 160, h: 120, sensor: PL.STATION.sensor });
ok(st.clipped === 0, 'the station preset does not clip a parcel with a white label');

/* 9. speed */
const LIVE = PL.scene({ objects: [{ type: 'parcel', x: 400, y: 300, l: 360, w: 260, h: 250, seed: 3, damage: { type: 'tear' } }], light: { sun: { strength: 2 } } });
for (let i = 0; i < 15; i++) PL.render(LIVE, { w: 160, h: 120, sensor: { seed: i } });
/* best of three runs of CPU time; on an overloaded machine (load average above the core count) a slow result is
   reported as a warning, because then it says more about the other processes than about the engine */
let best = Infinity;
for (let rep = 0; rep < 3; rep++) {
  const C0 = process.cpuUsage();
  for (let i = 0; i < 20; i++) PL.render(LIVE, { w: 160, h: 120, sensor: { seed: i, beltSpeed: 0.5, exposureMs: 4 } });
  const cu = process.cpuUsage(C0); best = Math.min(best, (cu.user + cu.system) / 1000 / 20);
}
const os = require('os'), busy = os.loadavg()[0] > os.cpus().length;
if (best >= 20 && busy) console.log('WARN 160 x 120 render: ' + best.toFixed(1) + ' ms of CPU, but the load average (' + os.loadavg()[0].toFixed(0) + ') exceeds the ' + os.cpus().length + ' cores; rerun when the machine is quiet');
else ok(best < 20, '160 x 120 render with noise and blur: ' + best.toFixed(1) + ' ms of CPU, best of 3 (must stay well under 20)');

console.log(fails ? fails + ' FAILED' : 'all packline tests passed');
process.exit(fails ? 1 : 0);
