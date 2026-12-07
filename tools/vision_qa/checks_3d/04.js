#!/usr/bin/env node
/* checks_3d/04.js: recompute every computed number in 04_sensors_that_measure_distance.html and assert the widget readouts
 * that its "What to try" paragraph quotes.  Run from the repo root: node tools/vision_qa/checks_3d/04.js */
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
const c = 299792458, deg = Math.PI / 180;
// §1 (from lesson 3)
expect('speed error, 0.1 s apart (m/s)', Math.SQRT2 * 0.30 / 0.1, 4.24, 0.01);
// §3 time of flight
expect('1 ns round trip (cm)', c * 1e-9 / 2 * 100, 15.0, 0.02);
expect('10 m round trip (ns)', 2 * 10 / c * 1e9, 66.7, 0.05);
expect('1 cm round trip (ps)', 2 * 0.01 / c * 1e12, 66.7, 0.05);
expect('period at 20 MHz (ns)', 1 / 20e6 * 1e9, 50);
expect('unambiguous range c/(2 fmod) at 20 MHz (m)', c / (2 * 20e6), 7.5, 0.01);
expect('half period (m)', c / (4 * 20e6), 3.75, 0.01);
expect('9 m wraps to (m)', 9 - c / (2 * 20e6), 1.5, 0.01);
const k = 4 * Math.PI * 20e6 / c, I = Math.cos(k * 3) + 0.3 * Math.cos(k * 3.6), Q = Math.sin(k * 3) + 0.3 * Math.sin(k * 3.6);
let ph = Math.atan2(Q, I); if (ph < 0) ph += 2 * Math.PI;
expect('multipath: 3.0 m + 30% at 3.6 m reads (m)', ph / k, 3.14, 0.005);
expect('ToF f = 160 / tan 35 deg (px)', 160 / Math.tan(35 * deg), 228.5, 0.05);
expect('black vs brown return', 0.05 / 0.5, 0.1, 1e-12);
expect('ToF black carton limit sqrt(0.05/0.004) (m)', Math.sqrt(0.05 / 0.004), 3.54, 0.005);
// §4 LiDAR
expect('points per second', 1800 * 16 * 10, 288000);
expect('ring spacing (deg)', 30 / 15, 2);
expect('crossover Z* (m)', Math.sqrt(0.02 * 84 / 0.25), 2.59, 0.005);
expect('stereo/LiDAR at 10 m', (100 * 0.25 / 84) / 0.02, 14.9, 0.05);
expect('beam spacing at 5 m (cm)', 5 * Math.tan(0.2 * deg) * 100, 1.75, 0.005);
expect('beam spacing at 25 m (cm)', 25 * Math.tan(0.2 * deg) * 100, 8.73, 0.005);
expect('ring spacing at 5 m (cm)', 5 * Math.tan(2 * deg) * 100, 17.5, 0.05);
expect('ring spacing at 25 m (cm)', 25 * Math.tan(2 * deg) * 100, 87.3, 0.05);
expect('columns on 0.5 m person at 5 m', 0.5 / (5 * Math.tan(0.2 * deg)), 28.6, 0.05);
expect('rings on 1.7 m person at 5 m', 1.7 / (5 * Math.tan(2 * deg)), 9.7, 0.05);
expect('columns at 25 m', 0.5 / (25 * Math.tan(0.2 * deg)), 5.7, 0.05);
expect('rings at 25 m', 1.7 / (25 * Math.tan(2 * deg)), 1.95, 0.005);
expect('LiDAR black-carton range 30*(0.05/0.8)^0.3 (m)', 30 * Math.pow(0.05 / 0.8, 0.3), 13.06, 0.01);
expect('OS1 10% / 80% range', 90 / 170, 0.53, 0.005);
expect('sweep skew 1.0 m/s (m)', 1.0 * 0.1, 0.1, 1e-12); expect('sweep skew 1.5 m/s (m)', 1.5 * 0.1, 0.15, 1e-12);
// §6
expect('back-projection X, u 250, Z 2 (m)', (250 - 160) * 2 / 228.5, 0.79, 0.005);
expect('ray / Z at the 35 deg edge', Math.sqrt(1 + Math.pow(160 / 228.5, 2)), 1.22, 0.005);
expect('1 deg at 10 m (cm)', 10 * Math.tan(1 * deg) * 100, 17.5, 0.05);
expect('20 ms at 1.5 m/s (cm)', 0.02 * 1.5 * 100, 3, 1e-9);
expect('30 deg/s x 20 ms (deg)', 30 * 0.02, 0.6, 1e-12);
expect('0.6 deg at 10 m (cm)', 10 * 0.6 * deg * 100, 10.5, 0.05);
// check yourself
expect('(a) X (m)', 90 * 1.6 / 228.5, 0.630, 0.0005);
expect('(b) slope', 90 / 228.5, 0.394, 0.0005);
expect('(b) sqrt(1+s^2)', Math.sqrt(1 + Math.pow(90 / 228.5, 2)), 1.075, 0.0005);
expect('(b) depth used (m)', 1.6 / Math.sqrt(1 + Math.pow(90 / 228.5, 2)), 1.49, 0.005);
expect('(b) error (cm)', (1.6 - 1.6 / Math.sqrt(1 + Math.pow(90 / 228.5, 2))) * 100, 11.1, 0.05);
expect('(c) angle (deg)', 30 * 0.025, 0.75, 1e-12);
expect('(c) rad', 0.75 * deg, 0.0131, 0.00005);
expect('(c) shift at 4 m (cm)', 0.75 * deg * 4 * 100, 5.24, 0.005);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/04_sensors_that_measure_distance.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
expect('open (stereo, wall, 3 m): returns', rd('w04-n'), '12 / 560');
page.set('w04-sensor', 'tof');
expect('ToF wall 3 m: returns', rd('w04-n'), '182 / 182'); expect('ToF wall 3 m: error', rd('w04-e'), '0.4 cm');
page.set('w04-sensor', 'lidar');
expect('LiDAR wall 3 m: returns', rd('w04-n'), '198 / 198'); expect('LiDAR wall 3 m: error', rd('w04-e'), '1.6 cm');
page.set('w04-sensor', 'tof');
page.set('w04-d', 9);
expect('ToF wall 9 m: returns', rd('w04-n'), '60 / 60'); expect('ToF wall 9 m: reads', rd('w04-z'), '1.52 m');
page.set('w04-d', 3);
page.set('w04-sun', 0.25); expect('ToF wall 3 m, sun 25%: error', rd('w04-e'), '5.8 cm');
page.set('w04-sun', 0.5); expect('ToF wall 3 m, sun 50%: returns', rd('w04-n'), '0 / 182');
page.set('w04-sun', 0);
page.set('w04-target', 'black');
expect('ToF black 3 m', rd('w04-n'), '44 / 46');
page.set('w04-d', 4); expect('ToF black 4 m', rd('w04-n'), '0 / 34');
page.set('w04-sensor', 'lidar');
page.set('w04-d', 12); expect('LiDAR black 12 m', rd('w04-n'), '14 / 14');
page.set('w04-d', 14); expect('LiDAR black 14 m', rd('w04-n'), '0 / 12');
page.set('w04-d', 3);
page.set('w04-target', 'glass');
expect('LiDAR glass 3 m: reads', rd('w04-z'), '7.72 m'); expect('LiDAR glass 3 m: phantoms', rd('w04-ph'), '43');
page.set('w04-target', 'moving');
expect('LiDAR moving 3 m: error', rd('w04-e'), '11.1 cm');
page.set('w04-target', 'deskew');
expect('LiDAR de-skewed 3 m: error', rd('w04-e'), '1.6 cm');
// the split face: the two halves of the carton face differ by the 0.15 m the robot moves in one sweep
{
  const W = page.win, S = W.SN.scene('moving', 3), r = W.SN.lidar(S, {});
  const L = [], R = [];
  r.px.forEach((p) => { if (p.ok && p.id === S.target) (p.t < 0.05 ? L : R).push(p.z); });
  const m = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  expect('moving: early half minus late half (m)', m(L) - m(R), 0.15, 0.02);
}
console.log(bad ? 'FAIL: ' + bad + ' mismatches' : 'OK: all numbers match');
process.exit(bad ? 1 : 0);
