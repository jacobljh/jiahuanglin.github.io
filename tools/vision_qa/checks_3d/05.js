#!/usr/bin/env node
/* checks_3d/05.js — recompute every computed number in 05_poses_and_frames.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  The 2D pose algebra is re-done here with plain arithmetic (no flatland se2), and the 3D
 * rotations with hand-written matrices (no geom3).  Run: node tools/vision_qa/checks_3d/05.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require('../../chain/dom_probe.js');
let bad = 0;
function show(label, v, d) { console.log(label.padEnd(60) + (typeof v === 'number' ? v.toFixed(d === undefined ? 3 : d) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); } else show(label, got);
}
const D = Math.PI / 180;
// independent 2D pose: map = robot + a·(cos, sin) + b·(−sin, cos)
const toMap = (r, a, b) => [r.x + a * Math.cos(r.t) - b * Math.sin(r.t), r.y + a * Math.sin(r.t) + b * Math.cos(r.t)];
const fromMap = (r, p) => { const dx = p[0] - r.x, dy = p[1] - r.y; return [Math.cos(r.t) * dx + Math.sin(r.t) * dy, -Math.sin(r.t) * dx + Math.cos(r.t) * dy]; };
const R = { x: 0, y: 5, t: 90 * D };
// §1
expect('30° turn moves a point 5 m away by (m)', 2 * 5 * Math.sin(15 * D), 2.59, 0.005);
// §3 worked example (LiDAR pretended at centre)
let p = toMap(R, 3, -1.5); expect('§3 worked x', p[0], 1.5, 1e-9); expect('§3 worked y', p[1], 8, 1e-9);
// §4 chain with the 0.30 m mount
p = toMap(R, 3.3, -1.5); expect('§4 chain x', p[0], 1.5, 1e-9); expect('§4 chain y', p[1], 8.3, 1e-9);
let back = fromMap(R, p); expect('§4 inverse round trip a', back[0], 3.3, 1e-9); expect('§4 inverse round trip b', back[1], -1.5, 1e-9);
// inverse used: T_base_map applied to (3.3, −1.5)
const inv = fromMap(R, [3.3, -1.5]); expect('§4 inverse bug x', inv[0], -6.5, 1e-9); expect('§4 inverse bug y', inv[1], -3.3, 1e-9);
expect('§4 inverse bug distance (m)', Math.hypot(inv[0] - 1.5, inv[1] - 8.3), 14.1, 0.01);
const ord = toMap(R, 3, -1.5).map((v, i) => v + (i === 0 ? 0.3 : 0)); expect('§4 order bug x', ord[0], 1.8, 1e-9); expect('§4 order bug y', ord[1], 8.0, 1e-9);
expect('§4 order bug distance (m)', Math.hypot(ord[0] - 1.5, ord[1] - 8.3), 0.42, 0.005);
expect('order bug at 180° (m) = 2·0.3', 2 * 0.3 * Math.sin(90 * D), 0.60, 1e-9);
// §5
expect('yaw 30 cos', Math.cos(30 * D), 0.866, 0.0005); expect('yaw 30 sin', Math.sin(30 * D), 0.5, 1e-9);
expect('q yaw 30: w', Math.cos(15 * D), 0.966, 0.0005); expect('q yaw 30: z', Math.sin(15 * D), 0.259, 0.0005);
expect('stretch from |q| = 1.01', 1.01 * 1.01, 1.02, 0.0005);
// §6
expect('90 rad in degrees, whole turns removed', (90 / D) % 360, 116.6, 0.05);
expect('average of 359 and 1 (wrapped)', (359 + 0.5 * 2) % 360, 0, 1e-9);
// optical (1, 0.3, 5) → base (z, −x, −y)
const opt = [1, 0.3, 5], baseP = [opt[2], -opt[0], -opt[1]]; expect('optical→base x', baseP[0], 5); expect('optical→base y', baseP[1], -1); expect('optical→base z', baseP[2], -0.3);
// rules
expect('1° mount yaw at 10 m (m)', 10 * Math.tan(1 * D), 0.17, 0.005);
// check yourself
const R2 = { x: 2, y: 6, t: 30 * D };
const cy = toMap(R2, 4.3, 1.0); expect('CY right x', cy[0], 5.22, 0.005); expect('CY right y', cy[1], 9.02, 0.005);
const cw = toMap(R2, 4.0, 1.0); expect('CY wrong turned x', cw[0], 4.96, 0.005); expect('CY wrong turned y', cw[1], 8.87, 0.005);
expect('CY wrong order x', cw[0] + 0.3, 5.26, 0.005);
expect('CY wrong-order distance (m)', Math.hypot(cw[0] + 0.3 - cy[0], cw[1] - cy[1]), 0.155, 0.0005);
expect('2·0.30·sin15°', 2 * 0.3 * Math.sin(15 * D), 0.155, 0.0005);
// independent 3D: R = Rz(y)·Ry(p)·Rx(r) vs Rx(r)·Ry(p)·Rz(y), angle between = acos((tr(AᵀB) − 1)/2)
const mul = (A, B) => A.map((row, i) => B[0].map((_, j) => row.reduce((s, _v, k) => s + A[i][k] * B[k][j], 0)));
const Rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]];
const Ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]];
const Rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
const angleBetween = (A, B) => { let tr = 0; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) tr += A[k][i] * B[k][i]; return Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))) / D; };
const two = (y, pp, r) => angleBetween(mul(Rz(y * D), mul(Ry(pp * D), Rx(r * D))), mul(Rx(r * D), mul(Ry(pp * D), Rz(y * D))));
expect('orders apart, yaw 90 pitch 0 roll 90 (deg)', two(90, 0, 90), 120.0, 0.05);
expect('orders apart, yaw 90 pitch 90 roll 90 (deg)', two(90, 90, 90), 180.0, 0.05);
expect('pitch 90: yaw 90 roll 90 same as yaw 0 roll 0 (deg)', angleBetween(mul(Rz(90 * D), mul(Ry(90 * D), Rx(90 * D))), Ry(90 * D)), 0, 1e-6);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/05_poses_and_frames.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
expect('open: bug', page.value('w05-bug'), 'inv');
expect('open: A lidar', rd('w05-al'), '(3.50, 0.81)');
expect('open: A map', rd('w05-am'), '(−4.19, −3.80)');
expect('open: A error', rd('w05-ae'), '13.05 m');
expect('open: mean', rd('w05-me'), '9.61 m');
page.set('w05-bug', 'ok');
expect('correct: A map', rd('w05-am'), '(−0.81, 8.80)'); expect('correct: A error', rd('w05-ae'), '0.00 m'); expect('correct: mean', rd('w05-me'), '0.00 m');
for (const h of [-180, -95, 0, 45, 135, 180]) { page.set('w05-h', h); expect('correct at ' + h + '°: mean', rd('w05-me'), '0.00 m'); }
page.set('w05-h', 90); page.set('w05-bug', 'order'); expect('order at 90: mean', rd('w05-me'), '0.42 m');
page.set('w05-h', 0); expect('order at 0: mean', rd('w05-me'), '0.00 m');
page.set('w05-h', 180); expect('order at 180: mean', rd('w05-me'), '0.60 m');
page.set('w05-h', 90); page.set('w05-bug', 'deg'); expect('deg at 90: mean', rd('w05-me'), '1.53 m');
page.set('w05-h', 0); expect('deg at 0: mean', rd('w05-me'), '0.00 m');
page.set('w05-bug', 'inv'); page.set('w05-h', 180); expect('inverse at 180: mean', rd('w05-me'), '0.00 m');
page.set('w05-h', 90); page.set('w05-bug', 'mirror'); expect('mirror at 90: A map', rd('w05-am'), '(0.81, 8.80)'); expect('mirror at 90: A error', rd('w05-ae'), '1.62 m');
// independent check of the widget's A point at 90°: the LiDAR at (0, 5.30) sees A at (3.50, 0.81) → map (−0.81, 8.80)
page.set('w05-bug', 'ok');
const al = rd('w05-al').match(/[−-]?\d+\.\d+/g).map(s => +s.replace('−', '-')); const am = toMap(R, 0.3 + al[0], al[1]);
expect('A by hand from its lidar reading: x', am[0], -0.81, 0.006); expect('A by hand from its lidar reading: y', am[1], 8.80, 0.006);
// boxes
expect('box open: orders apart', rd('w05-ord'), '120.0°'); expect('box open: axes apart', rd('w05-gl'), '90.0°'); expect('box open: quaternion', rd('w05-q'), '0.500, 0.500, 0.500, 0.500');
page.set('w05-pitch', 90); expect('pitch 90: orders apart', rd('w05-ord'), '180.0°'); expect('pitch 90: axes apart', rd('w05-gl'), '0.0° (gimbal lock)');
const q9090 = rd('w05-q'); page.set('w05-yaw', 0); page.set('w05-roll', 0); expect('pitch 90: yaw 0 roll 0 same quaternion as yaw 90 roll 90', rd('w05-q'), q9090);
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
