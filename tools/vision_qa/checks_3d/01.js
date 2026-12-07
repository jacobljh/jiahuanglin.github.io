#!/usr/bin/env node
/* checks_3d/01.js — recompute every computed number in 01_a_photo_has_no_distance.html and assert the widget readouts
 * that its "What to try" paragraph quotes.  Run from the repo root:  node tools/vision_qa/checks_3d/01.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require('../../chain/dom_probe.js');
let bad = 0;
function show(label, v, digits) { console.log(label.padEnd(58) + (typeof v === 'number' ? v.toFixed(digits === undefined ? 3 : digits) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); }
  else show(label, typeof got === 'number' ? got : String(got), 3);
}
const f = 640, Wimg = 1280;
// §2 pinhole
expect('HFOV deg = 2 atan(640/640)', 2 * Math.atan(Wimg / 2 / f) * 180 / Math.PI, 90, 1e-9);
expect('x for X=0.30, Z=1.5 (px)', f * 0.30 / 1.5, 128);
expect('x for X=0.60, Z=3 (px)', f * 0.60 / 3, 128);
expect('w 30 cm @ 1.5 m', f * 0.30 / 1.5, 128);
expect('w 60 cm @ 3 m', f * 0.60 / 3, 128);
expect('w 15 cm @ 0.75 m', f * 0.15 / 0.75, 128);
// §1 story: plan to stop 0.5 m before the parcel; 30 cm assumption
const est = f * 0.30 / 128;                       // 1.5 m for every 128 px box
expect('estimate for any 128 px box (m)', est, 1.5);
expect('60 cm @ 3 m: robot stops this far from it (m)', 3 - (est - 0.5), 2.0);
expect('15 cm @ 0.75 m: drives (m) vs box at (m): overshoot', (est - 0.5) - 0.75, 0.25);
// §4 known size
expect('Z = f W / w, 128 px, 30 cm', f * 0.30 / 128, 1.5);
[[1.5, 128, 1.488, 1.512, 0.0117], [2, 96, 1.979, 2.021, 0.0208], [4, 48, 3.918, 4.085, 0.0833], [8, 24, 7.68, 8.35, 0.333]].forEach(function (r) {
  const Z = r[0], w = f * 0.30 / Z;
  expect('table w @ ' + Z + ' m', w, r[1]);
  expect('table +1 px @ ' + Z + ' m', f * 0.30 / (w + 1), r[2], 0.0006);
  expect('table -1 px @ ' + Z + ' m', f * 0.30 / (w - 1), r[3], 0.003);
  expect('table Z^2/(fW) @ ' + Z + ' m', Z * Z / (f * 0.30), r[4], 0.0005);
});
expect('marker >=100 px out to (m)', f * 0.30 / 100, 1.92, 1e-9);
// §5 parallax, b = 0.10 m
expect('shift 1.5 m (px)', f * 0.10 / 1.5, 42.67, 0.005);
expect('shift 3 m (px)', f * 0.10 / 3, 21.33, 0.005);
expect('shift pillar 16.25 m (px)', f * 0.10 / 16.25, 3.94, 0.005);
expect('pillar from 4 px (m)', f * 0.10 / 4, 16.0);
expect('forward drive: shelf corner before (px)', f * 1.5 / 6, 160);
expect('forward drive: shelf corner after 1.5 m (px)', f * 1.5 / 4.5, 213.3, 0.05);
expect('rule: b for 10 px at 10 m (m)', 10 * 10 / f, 0.156, 0.0005);
expect('rule: 0.25 px of 10 px', 0.25 / 10, 0.025);
// check yourself
expect('pallet Z (m)', f * 1.2 / 96, 8.0);
expect('pallet 98 px (m)', f * 1.2 / 98, 7.84, 0.005);
expect('pallet 94 px (m)', f * 1.2 / 94, 8.17, 0.005);
expect('pallet Z^2/(fW) per px (m)', 64 / (f * 1.2), 0.0833, 0.0001);
expect('pallet shift for 0.2 m (px)', f * 0.2 / 8, 16);
expect('1 px of 16 px', 1 / 16, 0.0625);
// prompts
expect('marker 6 m width (px)', f * 0.30 / 6, 32);
expect('marker 6 m error per px (m)', 36 / (f * 0.30), 0.1875);
expect('marker size for 2 cm at 5 m (m)', 25 / (f * 0.02), 1.953, 0.001);
expect('marker size for 2 cm at 2 m (m)', 4 / (f * 0.02), 0.3125);
// "where next": resize to 640 px wide with the old f
expect('resized width (px)', 128 / 2, 64);
expect('old f on resized image (m)', f * 0.30 / 64, 3.0);
// turn by 3 deg: on-axis f tan 3
show('turn 3 deg, on-axis shift f tan(3) (px)', f * Math.tan(3 * Math.PI / 180), 2);
const t = 3 * Math.PI / 180, phiP = Math.atan(-0.2), phiQ = Math.atan(1.25 / 16.25);
show('turn 3 deg, parcel left edge exact (px)', f * (Math.tan(phiP) - Math.tan(phiP - t)), 2);
show('turn 3 deg, pillar right edge exact (px)', f * (Math.tan(phiQ) - Math.tan(phiQ - t)), 2);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/01_a_photo_has_no_distance.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
function rd(id) { return page.text(id); }
// opening state
expect('open: true distance', rd('w01-rz'), '3.00 m');
expect('open: true width', rd('w01-rw'), '0.60 m');
expect('open: width in image', rd('w01-rpx'), '128 px');
expect('open: changed', rd('w01-rch'), '0 / 1280 px');
expect('open: 30 cm guess', rd('w01-rg'), '1.50 m');
// sweep the ray: nothing changes in the picture
[1.0, 1.5, 2.4, 4.0, 5.5, 7.0].forEach(function (Z) {
  page.set('w01-z', Z);
  expect('ray mode Z=' + Z + ': changed', rd('w01-rch'), '0 / 1280 px');
  expect('ray mode Z=' + Z + ': guess', rd('w01-rg'), '1.50 m');
  expect('ray mode Z=' + Z + ': width', rd('w01-rpx'), '128 px');
});
// fixed 30 cm
page.set('w01-mode', 'fixed'); page.set('w01-z', 3);
expect('fixed 3.0: width', rd('w01-rpx'), '64 px');
expect('fixed 3.0: guess', rd('w01-rg'), '3.00 m');
page.set('w01-z', 7);
expect('fixed 7.0: width', rd('w01-rpx'), '28 px');
expect('fixed 7.0: guess', rd('w01-rg'), '6.86 m');
expect('fixed 7.0: exact width (px)', f * 0.30 / 7, 27.43, 0.005);
expect('fixed 7.0: cost (m)', 7 - f * 0.30 / 28, 0.14, 0.003);
// parallax
page.set('w01-mode', 'ray'); page.set('w01-z', 3); page.set('w01-b', 0.10);
expect('slide 10 cm @3: parcel shift', rd('w01-rp'), '21 px');
expect('slide 10 cm @3: pillar shift', rd('w01-rq'), '4 px');
expect('slide 10 cm @3: f b / d', rd('w01-rd'), '3.05 m · 16.0 m');
page.set('w01-z', 1.5);
expect('slide 10 cm @1.5: changed', rd('w01-rch'), '0 / 1280 px');
expect('slide 10 cm @1.5: parcel shift', rd('w01-rp'), '43 px');
expect('slide 10 cm @1.5: f b / d (parcel part)', rd('w01-rd').split(' · ')[0], '1.49 m');
// turn
page.set('w01-move', 'turn'); page.set('w01-b', 0.30);
[1.5, 3, 6.2].forEach(function (Z) {
  page.set('w01-z', Z);
  expect('turn 3.0 deg Z=' + Z + ': parcel shift', rd('w01-rp'), '35 px');
  expect('turn 3.0 deg Z=' + Z + ': pillar shift', rd('w01-rq'), '33 px');
});
expect('turn label', rd('w01-b-v'), '3.0°');
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
