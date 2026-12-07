#!/usr/bin/env node
/* checks_3d/07.js — recompute every computed number in 07_pose_from_pictures.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  Run from the repo root:  node tools/vision_qa/checks_3d/07.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision_3d');
const { loadPage } = require('../../chain/dom_probe.js');
const VO = require(path.join(DIR, 'l07_vo.js'));
let bad = 0;
function show(label, v, digits) { console.log(label.padEnd(62) + (typeof v === 'number' ? v.toFixed(digits === undefined ? 3 : digits) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); }
  else show(label, typeof got === 'number' ? got : String(got), 3);
}
// §3 tiny example: sideways stereo, E = [t]x with t = (1, 0, 0): x2' E x1 = y1 - y2
const E = [0, 0, 0, 0, 0, -1, 0, 1, 0], x1 = [0.3, 0.2, 1], x2 = [0.1, 0.2, 1];
const Ex1 = [E[0] * x1[0] + E[1] * x1[1] + E[2], E[3] * x1[0] + E[4] * x1[1] + E[5], E[6] * x1[0] + E[7] * x1[1] + E[8]];
expect('E x1 = (0, -1, y1): second entry', Ex1[1], -1); expect('E x1 third entry = y1', Ex1[2], 0.2);
expect('x2 . E x1 = y1 - y2 (same row -> 0)', x2[0] * Ex1[0] + x2[1] * Ex1[1] + Ex1[2], 0, 1e-12);
// §3 RANSAC trials
expect('N, w = 0.5, s = 8, p = 0.99', VO.trials(0.5, 8, 0.99), 1177);
expect('N, w = 0.5, s = 5, p = 0.99', VO.trials(0.5, 5, 0.99), 146);
expect('N, w = 0.75, s = 8, p = 0.99', VO.trials(0.75, 8, 0.99), 44);
show('a 100 px miss counts this many times a 1 px miss (squared)', 100 * 100 / 1, 0);
// §5 parallax after 1.0 m straight ahead, f = 612
expect('carton 10 m ahead, 1.5 m aside: shift (px)', 612 * (1.5 / 9 - 1.5 / 10), 10.2, 0.005);
expect('pillar point 16.25 m ahead, 0.25 m aside: shift (px)', 612 * (0.25 / 15.25 - 0.25 / 16.25), 0.62, 0.005);
expect('stereo sigma Z at 10 m (BIBLE)', 100 * 0.25 / 84, 0.30, 0.005);
// §6
expect('1.0 m/s at 30 frames/s: cm per frame', 100 / 30, 3.33, 0.005);
expect('lap drift 3 m / 200 m (%)', 3 / 200 * 100, 1.5);
expect('KITTI 2012 2.2 % over the 200 m lap (m)', 0.022 * 200, 4.4, 1e-9);
show('focus of expansion in image 2, u (px) = 652 + 612 tan 2.5 deg', 652 + 612 * Math.tan(2.5 * Math.PI / 180), 1);
// check yourself
const q8 = Math.pow(0.6, 8), q5 = Math.pow(0.6, 5);
expect('0.6^8', q8, 0.0168, 0.00005); expect('0.6^5', q5, 0.0778, 0.00005);
expect('N, w = 0.6, s = 8', VO.trials(0.6, 8, 0.99), 272); expect('N, w = 0.6, s = 5', VO.trials(0.6, 5, 0.99), 57);
expect('ms between frames at 30 fps', 1000 / 30, 33.3, 0.05);
expect('272 draws x 0.1 ms', 272 * 0.1, 27.2, 1e-9); expect('57 draws x 0.1 ms', 57 * 0.1, 5.7, 1e-9);

// ── the engine, independent of the page ──
const sc = VO.make('drive');
expect('features matched', sc.X.length, 120);
expect('chord of the 1 m left arc (m)', Math.hypot(sc.C2[0], sc.C2[2]), 1.0, 0.0005);
const P1 = VO.pixels(sc, 1);
let maxd = 0;
[0.5, 2, 3].forEach(function (s) { const Ps = VO.pixels(sc, s); P1.u1.forEach(function (u, k) { maxd = Math.max(maxd, Math.abs(u[0] - Ps.u1[k][0]), Math.abs(u[1] - Ps.u1[k][1]), Math.abs(P1.u2[k][0] - Ps.u2[k][0]), Math.abs(P1.u2[k][1] - Ps.u2[k][1])); }); });
expect('largest pixel change when the world is scaled (px)', maxd, 0, 1e-9);
const r0 = VO.solve(sc, VO.matches(sc, 1, 0), 'eight');
show('drive, 0 %, eight-point: turn error (deg)', r0.rot, 2); show('  direction error (deg)', r0.dir, 2); show('  heading of travel (deg left; truth 2.5)', r0.heading, 2);

// ── the widget ──
const page = loadPage(path.join(DIR, '07_pose_from_pictures.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = function (id) { return page.text(id); };
expect('open: scale label', rd('w07-s-v'), '×2.0');
expect('open: distance A · B', rd('w07-move'), '1.00 m · 2.00 m');
expect('open: pixel difference', rd('w07-pix'), '0.000 px');
expect('open: turn error', rd('w07-rot'), '0.21°');
expect('open: direction error', rd('w07-dir'), '1.13°');
expect('open: images say', rd('w07-say'), '1.5° left, length ?');
expect('open: kept', rd('w07-kept'), '120 / 120 (0 wrong)');
expect('open: in front', rd('w07-front'), '120 / 120');
[0.5, 1.3, 3].forEach(function (s) { page.set('w07-s', s); expect('scale ' + s + ': pixel difference', rd('w07-pix'), '0.000 px'); expect('scale ' + s + ': turn error unchanged', rd('w07-rot'), '0.21°'); });
expect('scale 3: distance A · B', rd('w07-move'), '1.00 m · 3.00 m');
page.set('w07-s', 2);
page.set('w07-o', 25);
expect('25 % wrong, all at once: turn error', rd('w07-rot'), '144°');
expect('25 % wrong, all at once: direction error', rd('w07-dir'), '142°');
page.set('w07-m', 'ransac');
expect('25 % wrong, RANSAC: draws (formula)', rd('w07-tr'), '37 (37)');
expect('25 % wrong, RANSAC: kept', rd('w07-kept'), '92 / 120 (3 wrong)');
expect('25 % wrong, RANSAC: turn error', rd('w07-rot'), '0.46°');
expect('25 % wrong, RANSAC: direction error', rd('w07-dir'), '2.50°');
page.set('w07-o', 50);
expect('50 % wrong, RANSAC: draws (formula)', rd('w07-tr'), '1401 (1177)');
expect('50 % wrong, RANSAC: turn error', rd('w07-rot'), '0.72°');
page.set('w07-o', 0);
page.set('w07-k', 'spin');
expect('spin: turn error', rd('w07-rot'), '0.19°');
expect('spin: in front of both cameras', rd('w07-front'), '64 / 120');
page.set('w07-k', 'wall');
expect('wall: turn error', rd('w07-rot'), '1.31°');
expect('wall: direction error', rd('w07-dir'), '7.87°');
expect('wall / aisle turn error ratio (prose: six times)', 1.31 / 0.21, 6.2, 0.1);
expect('wall / aisle direction error ratio (prose: seven times)', 7.87 / 1.13, 7.0, 0.1);
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
