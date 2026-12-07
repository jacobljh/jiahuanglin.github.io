#!/usr/bin/env node
/* checks_3d/02.js — recompute every computed number in 02_calibrating_the_camera.html and assert the widget readouts that
 * its "What to try" paragraph quotes.  The fit itself is re-checked independently: the reprojection RMS the widget prints is
 * recomputed here from the widget's own fitted numbers with a separate projection.  Run: node tools/vision_qa/checks_3d/02.js */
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
// independent camera model (does not use flatland or l02_calib)
const T = { f: 612, cx: 652, k1: -0.12 };
const dist = (x, k1) => x * (1 + k1 * x * x);
function undist(xd, k1) { let x = xd; for (let i = 0; i < 60; i++) x -= (dist(x, k1) - xd) / (1 + 3 * k1 * x * x); return x; }
const proj = (c, X, Z) => c.cx + c.f * dist(X / Z, c.k1);
function range(c, s, xl, xr, z) { const ul = proj(T, xl, z) * s, ur = proj(T, xr, z) * s; return (xr - xl) / (undist((ur - c.cx) / c.f, c.k1) - undist((ul - c.cx) / c.f, c.k1)); }
const xB = 2 * Math.tan(40 * Math.PI / 180);
// §2
expect('f px = 1.92 mm / 3 um', 1.92 / 0.003, 640, 1e-9);
expect('f px with 1.5 um pixels', 1.92 / 0.0015, 1280, 1e-9);
expect('nominal HFOV (deg)', 2 * Math.atan(640 / 640) * 180 / Math.PI, 90, 1e-9);
// §1 opening (datasheet numbers)
const NOM = { f: 640, cx: 640, k1: 0 };
expect('datasheet: marker A (m)', range(NOM, 1, -0.15, 0.15, 2), 2.09, 0.005);
expect('datasheet: marker B (m)', range(NOM, 1, xB - 0.15, xB + 0.15, 2), 2.80, 0.005);
expect('marker B width in image (px)', proj(T, xB + 0.15, 2) - proj(T, xB - 0.15, 2), 68.5, 0.05);
expect('pinhole f=640 width at 2 m (px)', 640 * 0.3 / 2, 96);
// §3 distortion
expect('slope 0.3 pulled in (px)', T.f * 0.3 - T.f * dist(0.3, T.k1), 1.98, 0.01);
expect('slope 0.9 pulled in (px)', T.f * 0.9 - T.f * dist(0.9, T.k1), 53.5, 0.05);
expect('slope 0.3 angle (deg)', Math.atan(0.3) * 180 / Math.PI, 16.7, 0.05);
expect('slope 0.9 angle (deg)', Math.atan(0.9) * 180 / Math.PI, 42.0, 0.05);
expect('local squeeze at 0.9: 1 + 3 k1 x^2', 1 + 3 * T.k1 * 0.81, 0.708, 0.001);
// §4 counting
expect('unknowns for 12 views', 3 + 3 * 12, 39);
expect('corners for 12 views', 12 * 11, 132);
// §5 verify
expect('error per px at 2 m, f 612, W 0.3 (m)', 4 / (612 * 0.3), 0.0218, 0.0001);
// §6 resize / crop
expect('half f', 612 / 2, 306); expect('half cx', 652 / 2, 326); expect('crop 100 cx', 652 - 100, 552);
expect('old numbers, resized: A (m)', range(T, 0.5, -0.15, 0.15, 2), 3.56, 0.005);
expect('old numbers, resized: B (m)', range(T, 0.5, xB - 0.15, xB + 0.15, 2), 5.32, 0.005);
expect('ratio at centre', range(T, 0.5, -0.15, 0.15, 2) / 2, 1.78, 0.005);
expect('ratio at edge', range(T, 0.5, xB - 0.15, xB + 0.15, 2) / 2, 2.66, 0.005);
// check yourself
const crop = (1920 - 1440) / 2, sc = 640 / 1440;
expect('cy-crop: left cut', crop, 240); expect('cy-crop: cx after crop', 960 - crop, 720);
expect('scale', sc, 0.4444, 0.0001); expect('scale (rows)', 480 / 1080, sc, 1e-12);
expect('fx after', 1400 * sc, 622.2, 0.05); expect('cx after', 720 * sc, 320, 1e-9); expect('cy after', 540 * sc, 240, 1e-9);
expect('marker Z, new f (m)', 1400 * sc * 0.3 / 128, 1.46, 0.005);
expect('marker Z, stale f (m)', 1400 * 0.3 / 128, 3.28, 0.005);
expect('stale / new', 1400 / (1400 * sc), 2.25, 1e-9);
// prompts
expect('4 mm / 2 um (px)', 4 / 0.002, 2000, 1e-9);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/02_calibrating_the_camera.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
expect('open: f', rd('w02-f'), '640.0 (datasheet)');
expect('open: A', rd('w02-a'), '2.09 m');
expect('open: B', rd('w02-b'), '2.80 m');
expect('open: RMS', rd('w02-rms'), '—');
page.set('w02-n', 1);
expect('good 1: f', rd('w02-f'), '586.0'); expect('good 1: RMS', rd('w02-rms'), '0.10 px'); expect('good 1: B', rd('w02-b'), '0.97 m');
page.set('w02-n', 2);
expect('good 2: B', rd('w02-b'), '2.01 m');
page.set('w02-n', 12);
expect('good 12: f', rd('w02-f'), '612.5'); expect('good 12: cx', rd('w02-cx'), '653.1'); expect('good 12: k1', rd('w02-k1'), '−0.120');
expect('good 12: RMS', rd('w02-rms'), '0.17 px'); expect('good 12: A', rd('w02-a'), '2.00 m'); expect('good 12: B', rd('w02-b'), '2.01 m');
// independent re-check of the good fit: recompute its RMS from the widget's own numbers and poses
const W = page.win, F = W.CAL.fit((function () { const o = []; for (let v = 0; v < 12; v++) o.push(W.CAL.detect('good', v)); return o; })());
let ss = 0, n = 0;
for (let v = 0; v < 12; v++) {
  const det = W.CAL.detect('good', v), p = F.poses[v], c = Math.cos(p.a), s = Math.sin(p.a), r = Math.SQRT1_2;
  const pts = []; for (let k = 5; k >= 1; k--) pts.push([-k * 0.05 * r, -k * 0.05 * r]); pts.push([0, 0]); for (let k = 1; k <= 5; k++) pts.push([k * 0.05 * r, -k * 0.05 * r]);
  pts.forEach((q, j) => { const X = p.x + c * q[0] - s * q[1], Z = p.z + s * q[0] + c * q[1], e = proj(F.cam, X, Z) - det[j]; ss += e * e; n++; });
}
expect('independent RMS of the good fit (px)', Math.sqrt(ss / n), 0.168, 0.0015);
expect('good fit f near truth (px)', F.cam.f, 612, 1.0);
expect('good fit k1 near truth', F.cam.k1, -0.12, 0.002);
let maxErr = 0; for (let u = 0; u <= 1280; u += 8) maxErr = Math.max(maxErr, Math.abs(W.CAL.rayError(F.cam, 1, u)));
expect('good fit: max ray error (deg)', maxErr, 0.13, 0.03);
page.set('w02-plan', 'centre');
expect('centre 12: RMS', rd('w02-rms'), '0.16 px'); expect('centre 12: B', rd('w02-b'), '1.93 m');
page.set('w02-plan', 'lazy');
expect('lazy 12: RMS', rd('w02-rms'), '0.15 px'); expect('lazy 12: B', rd('w02-b'), '2.20 m');
const FL = W.CAL.fit((function () { const o = []; for (let v = 0; v < 12; v++) o.push(W.CAL.detect('lazy', v)); return o; })());
let maxL = 0; for (let u = 0; u <= 1280; u += 8) maxL = Math.max(maxL, Math.abs(W.CAL.rayError(FL.cam, 1, u)));
expect('lazy fit: max ray error (deg)', maxL, 3.0, 0.1);
page.set('w02-plan', 'good'); page.set('w02-img', 'old');
expect('resized, old numbers: A', rd('w02-a'), '3.56 m'); expect('resized, old numbers: B', rd('w02-b'), '5.32 m');
page.set('w02-img', 'scaled');
expect('resized, scaled: A', rd('w02-a'), '2.00 m'); expect('resized, scaled: B', rd('w02-b'), '2.01 m');
expect('resized, scaled: f used', rd('w02-f'), '306.3');
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
