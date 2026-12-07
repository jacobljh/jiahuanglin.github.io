#!/usr/bin/env node
/* checks_3d/10.js — recompute every computed number in 10_photoreal_capture.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  Independent checks: the three-sample ray and the check-yourself ray by plain arithmetic; the
 * widget's term-by-term walk against the engine's own renderer; one stored fit refitted from scratch (the fits are real outputs
 * of l10_capture.js, made by checks_3d/10_fits.js).  Run: node tools/vision_qa/checks_3d/10.js */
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
function ray(samples, bg) {           // [[c, a], ...] front to back → {C, T[], w[]}
  let T = 1, C = 0; const Ts = [], ws = [];
  for (const [c, a] of samples) { Ts.push(T); ws.push(T * a); C += T * a * c; T *= 1 - a; }
  return { C: C + T * (bg || 0), Ts, ws, Tend: T };
}
// §2 worked ray
const r1 = ray([[0.5, 0.2], [0.9, 0.5], [0.6, 1.0]]);
expect('T2', r1.Ts[1], 0.8, 1e-12); expect('T3', r1.Ts[2], 0.4, 1e-12);
expect('w1', r1.ws[0], 0.2, 1e-12); expect('w2', r1.ws[1], 0.4, 1e-12); expect('w3', r1.ws[2], 0.4, 1e-12);
expect('c1 w1', 0.5 * r1.ws[0], 0.10, 1e-12); expect('c2 w2', 0.9 * r1.ws[1], 0.36, 1e-12); expect('c3 w3', 0.6 * r1.ws[2], 0.24, 1e-12);
expect('pixel', r1.C, 0.70, 1e-12); expect('T_end', r1.Tend, 0, 1e-12);
expect('alpha for sigma 2/m over 0.1 m', 1 - Math.exp(-2 * 0.1), 0.18, 0.002);
// §4 table ratios (3DGS paper Table 1)
expect('render speed ratio 134 / 0.06', 134 / 0.06, 2233, 1);
expect('size ratio 734 / 8.6', 734 / 8.6, 85.3, 0.1);
expect('Instant-NGP 5 min 37 s in minutes', 5 + 37 / 60, 5.6, 0.02);
expect('3DGS 41 min 33 s in minutes', 41 + 33 / 60, 42, 0.5);
// §5 PSNR
const rmsAt = (db) => Math.pow(10, -db / 20);
expect('RMS at 20 dB', rmsAt(20), 0.1, 1e-12); expect('RMS at 30 dB', rmsAt(30), 0.0316, 0.0001);
expect('+10 dB = MSE ratio', Math.pow(10, 10 / 10), 10, 1e-12);
// check yourself
const r2 = ray([[0.8, 0.1], [0.3, 0.6], [0.5, 1.0]]);
expect('cy T2', r2.Ts[1], 0.9, 1e-12); expect('cy T3', r2.Ts[2], 0.36, 1e-12);
expect('cy w', r2.ws[1], 0.54, 1e-12); expect('cy w3', r2.ws[2], 0.36, 1e-12); expect('cy pixel', r2.C, 0.422, 1e-12);
expect('RMS at 34 dB', rmsAt(34), 0.020, 0.0005); expect('RMS at 22 dB', rmsAt(22), 0.079, 0.0005);
expect('ratio', rmsAt(22) / rmsAt(34), 3.98, 0.01);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/10_photoreal_capture.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id), W = page.win, C10 = W.C10, FL = W.FL;
expect('open: photos', rd('w10-n-v'), '16');
expect('open: held-out', rd('w10-ho'), '27.1 dB'); expect('open: grey mesh', rd('w10-gm'), '20.7 dB');
expect('open: pixel 38 of camera 6', rd('w10-pix'), '14 blobs → 0.29 (photo 0.29)');
// independent: the walk's sum equals the engine's renderer at that pixel, and its shares are the quoted ones
const S16 = C10.unpack(C10.FITS['clean|16']), H = C10.heldCams(), wk = C10.walk(S16, H.cams[6], 38.5), rend = FL.gs.render(S16, H.cams[6]);
expect('walk = FL.gs.render (red, pixel 38)', wk.C[0], rend.r[38], 1e-6);
['0.35', '0.19', '0.23', '0.14'].forEach((s, i) => expect('share ' + (i + 1), wk.terms[i].w.toFixed(2), s));
page.set('w10-n', 2); expect('8 photos: held-out', rd('w10-ho'), '24.5 dB');
page.set('w10-n', 1); expect('4 photos: held-out', rd('w10-ho'), '20.7 dB');
page.set('w10-n', 0); expect('2 photos: held-out', rd('w10-ho'), '15.6 dB'); expect('2 photos: training', rd('w10-tr'), '41.2 dB');
page.set('w10-n', 3);
page.set('w10-mode', 'pose'); expect('pose: held-out', rd('w10-ho'), '20.6 dB');
page.set('w10-mode', 'exposure'); expect('exposure: held-out', rd('w10-ho'), '22.4 dB');
page.set('w10-mode', 'person'); expect('person: held-out', rd('w10-ho'), '20.3 dB'); expect('person: mid-air', rd('w10-air'), '5.3 %');
page.set('w10-n', 1); expect('person, 4 photos: mid-air (a fifth)', rd('w10-air'), '19.5 %');
// story numbers of the capture modes
expect('pose shift max (cm)', 100 * 0.04, 4, 1e-12); expect('exposure swing max (%)', 30, 30);
// the stored fits are real: refit one case from scratch with the engine and compare with the stored numbers
const C10n = require(path.join(ROOT, 'all_lessons/computer_vision_3d/l10_capture.js'));
const ref = C10n.pack(C10n.fit(C10n.views('clean', 4))), stored = C10.FITS['clean|4'];
let maxd = 0; for (let i = 0; i < ref.length; i++) maxd = Math.max(maxd, Math.abs(ref[i] - stored[i]));
expect('refit clean|4: same length', ref.length, stored.length); expect('refit clean|4: max difference', maxd, 0, 1e-9);
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
