#!/usr/bin/env node
/* checks_3d/03.js: recompute every computed number in 03_stereo_two_eyes.html and assert the widget readouts that its
 * "What to try" paragraph and sections 5–6 quote.  Run from the repo root: node tools/vision_qa/checks_3d/03.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require('../../chain/dom_probe.js');
let bad = 0;
function show(label, v, d) { console.log(label.padEnd(62) + (typeof v === 'number' ? v.toFixed(d === undefined ? 3 : d) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); } else show(label, got);
}
const f = 700, b = 0.12, fb = f * b, sd = 0.25;
const sZ = (Z, bb, s) => Z * Z * (s === undefined ? sd : s) / (f * (bb || b));
// §1: front camera f 612, carton face 0.5 m wide at 3.8 m
expect('carton width in front image (px)', 612 * 0.5 / 3.8, 80.5, 0.05);
expect('80 px: 25 cm carton at (m)', 612 * 0.25 / 80.5, 1.90, 0.005);
expect('80 px: 1 m carton at (m)', 612 * 1.0 / 80.5, 7.60, 0.01);
// §2
expect('f*b', fb, 84, 1e-9);
expect('slope at 2 m', 0.12 / 2, 0.06, 1e-12);
expect('d at 2 m (px)', fb / 2, 42, 1e-9);
expect('slope at 10 m', 0.12 / 10, 0.012, 1e-12);
expect('d at 10 m (px)', fb / 10, 8.4, 1e-9);
expect('d 21 px -> Z (m)', fb / 21, 4, 1e-9);
// §3
expect('window width (px)', 2 * 6 + 1, 13);
expect('d 8 instead of 8.4 -> Z (m)', fb / 8, 10.5, 1e-9);
// §4
expect('2 m, d - 0.25 -> Z', fb / 41.75, 2.012, 0.0005);
expect('10 m, d - 0.25 -> Z', fb / 8.15, 10.31, 0.005);
[[1, 84, 0.0030], [2, 42, 0.0119], [5, 16.8, 0.0744], [10, 8.4, 0.298], [20, 4.2, 1.19]].forEach(function (r) {
  expect('table: d at ' + r[0] + ' m', fb / r[0], r[1], 1e-9);
  expect('table: sigmaZ at ' + r[0] + ' m', sZ(r[0]), r[2], r[2] * 0.01 + 0.0001);
});
expect('speed error, 0.1 s apart (m/s)', Math.SQRT2 * 0.30 / 0.1, 4.24, 0.01);
expect('speed error, 0.5 s apart (m/s)', Math.SQRT2 * 0.30 / 0.5, 0.85, 0.005);
expect('closing in 0.5 s at 3 + 1 m/s (m)', 0.5 * (3 + 1), 2);
// §5
expect('sigmaZ at 10 m, b 0.24', sZ(10, 0.24), 0.149, 0.001);
expect('Zmin b 0.12 (m)', fb / 128, 0.656, 0.001);
expect('Zmin b 0.24 (m)', f * 0.24 / 128, 1.3125, 1e-9);
expect('edge band at 2 m (px)', fb / 2, 42); expect('edge band at 0.5 m (px)', fb / 0.5, 168, 1e-9);
// §6
const turn = 0.15 * Math.PI / 180;
expect('30 deg/s x 5 ms (deg)', 30 * 0.005, 0.15, 1e-12);
expect('0.15 deg shift (px)', f * Math.tan(turn), 1.83, 0.005);
expect('5 m, d - 1.83 -> Z', fb / (16.8 - f * Math.tan(turn)), 5.61, 0.005);
expect('5 m, d + 1.83 -> Z', fb / (16.8 + f * Math.tan(turn)), 4.51, 0.005);
const tw = f * Math.tan(0.1 * Math.PI / 180);
expect('0.1 deg twist (px)', tw, 1.22, 0.005);
expect('10 m with +1.22 px -> Z', fb / (8.4 + tw), 8.73, 0.005);
expect('10 m with -1.22 px -> Z', fb / (8.4 - tw), 11.70, 0.01);
expect('tote period at 3 m (px)', f * 0.16 / 3.0, 37.3, 0.05);
// rules: compute budget
expect('ops per row (million)', 128 * 1280 * 13 / 1e6, 2.13, 0.005);
// check yourself
const bNeed = 100 * 0.25 / (700 * 0.10);
expect('needed baseline (m)', bNeed, 0.357, 0.001);
expect('Zmin with b 0.36 (m)', 700 * 0.36 / 128, 1.97, 0.03);
expect('Zmin with b 0.36, rounded as quoted (1.95 m uses b 0.357)', 700 * bNeed / 128, 1.95, 0.005);
expect('edge band at Zmin (px)', 700 * bNeed / (700 * bNeed / 128), 128, 1e-9);
expect('Zmin with 256 px search (m)', 700 * bNeed / 256, 0.98, 0.005);
// prompts: 15% short at 10 m ~ offset of 1.5 px
expect('15% short at 10 m: Z with +1.5 px', fb / (8.4 + 1.5), 8.48, 0.01);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/03_stereo_two_eyes.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
expect('open: d', rd('w03-d'), '22.50 px');
expect('open: Z', rd('w03-z'), '3.73 m');
expect('open: true Z', rd('w03-zt'), '3.80 m');
expect('open: error bar', rd('w03-sz'), '± 0.041 m');
expect('open: checks', rd('w03-why'), 'valid');
expect('open: valid pixels', rd('w03-nv'), '630 / 1280');
expect('84 / 22.50', fb / 22.5, 3.733, 0.0005);
page.set('w03-u', 640);
expect('carton col 640: checks', rd('w03-why'), 'rejected: blank');
expect('carton col 640: true Z', rd('w03-zt'), '19.50 m');
page.set('w03-u', 700);
page.set('w03-scene', 'wall');
expect('wall: d at 700', rd('w03-d'), '85.89 px');
expect('wall: Z at 700', rd('w03-z'), '0.98 m');
expect('wall: checks', rd('w03-why'), 'rejected: blank');
expect('wall: valid pixels', rd('w03-nv'), '0 / 1280');
page.set('w03-scene', 'repeat');
page.set('w03-u', 640);
expect('repeat 640: d', rd('w03-d'), '103.01 px');
expect('repeat 640: Z', rd('w03-z'), '0.82 m');
expect('repeat 640: true Z', rd('w03-zt'), '3.00 m');
expect('repeat 640: checks', rd('w03-why'), 'rejected: ambiguous');
page.set('w03-u', 700);
page.set('w03-scene', 'wrap');
expect('wrap 700: true Z', rd('w03-zt'), '2.65 m');
expect('wrap 700: Z reads ~13 m', page.num('w03-z'), 13, 0.5);
page.set('w03-scene', 'carton');
page.set('w03-light', 0.1);
expect('light 10%: valid pixels', rd('w03-nv'), '26 / 1280');
page.set('w03-light', 1);
page.set('w03-b', 0.24);
expect('b 0.24: d at 700', page.num('w03-d'), 44.0, 0.05);
expect('b 0.24: valid pixels', rd('w03-nv'), '462 / 1280');
expect('b 0.24: error bar halves (sigma at 3.8 m)', sZ(84 * 2 / 44.03, 0.24) / sZ(3.733), 0.5, 0.03);
// how much the checks help on the carton scene (quoted qualitatively): wrong among raw vs among valid
page.set('w03-b', 0.12);

// §6: how many pixels that pass the checks are still wrong (> 1 px), recomputed with the engines outside the page
{
  const FLm = require(path.join(ROOT, 'all_lessons/computer_vision_3d/flatland.js'));
  const STm = require(path.join(ROOT, 'all_lessons/computer_vision_3d/l03_stereo.js'));
  const WHm = FLm.warehouse, pose = { x: 0, z: -0.35, a: Math.PI / 2 };
  const tex = (sc) => { sc.shapes.forEach((s) => { if ((s.mat === 'card' || s.mat === 'tote') && s.name !== 'outer rack' && s.name !== 'dropped carton') s.stripes *= 4; }); return sc; };
  const mk = {
    carton: () => [FLm.scenes.warehouse({ parcels: [{ x: 0.25, z: 4.0, w: 0.5, d: 0.4, name: 'dropped carton', stripes: 7, sp: 1.3 }] }), null],
    repeat: () => { const sc = FLm.scenes.warehouse({}), p = WHm.tag(FLm.box(0, 3.1, 1.44, 0.1, WHm.COL.tote, { name: 'row of totes' }), 'tote'); p.checker = 0.08; p.col2 = [0.10, 0.16, 0.26]; sc.shapes.push(p); return [sc, 'row of totes']; },
    wrap: () => { const sc = FLm.scenes.warehouse({}); sc.shapes.push(WHm.tag(FLm.box(0.1, 3.15, 0.6, 0.5, WHm.COL.wrap, { name: 'shrink-wrapped pallet' }), 'wrap')); return [sc, 'shrink-wrapped pallet']; }
  };
  const want = { carton: [630, 68], repeat: [198, 32], wrap: [106, 73] };
  Object.keys(mk).forEach((k) => {
    const r = mk[k](), sc = tex(r[0]), P = FLm.robot.stereo(pose);
    const iL = STm.glints(FLm.renderCam(sc, P.L, { ss: 2 }), P.L, sc), iR = STm.glints(FLm.renderCam(sc, P.R, { ss: 2 }), P.R, sc);
    const row = STm.row(STm.grey(iL, 1, STm.noise(1280, 0.01, 11)), STm.grey(iR, 1, STm.noise(1280, 0.01, 12)), 128, 6);
    let v = 0, vb = 0;
    for (let u = 0; u < 1280; u++) {
      if (r[1] && !(sc.shapes[iL.id[u]] && sc.shapes[iL.id[u]].name === r[1])) continue;
      if (!row.why[u]) { v++; if (!(Math.abs(row.d[u] - 84 / iL.depth[u]) <= 1)) vb++; }
    }
    expect(k + ': pixels passing the checks', v, want[k][0]); expect(k + ': of those, wrong by > 1 px', vb, want[k][1]);
  });
}
console.log(bad ? 'FAIL: ' + bad + ' mismatches' : 'OK: all numbers match');
process.exit(bad ? 1 : 0);
