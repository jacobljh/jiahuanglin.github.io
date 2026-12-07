#!/usr/bin/env node
/* checks_3d/14.js — recompute every computed number in 14_a_world_that_moves.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  The Kalman filter is re-run independently here in scalar form (x and z decouple when the
 * covariance starts diagonal), so the engine's matrix version is checked against it.  Run: node tools/vision_qa/checks_3d/14.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision_3d');
const { loadPage } = require('../../chain/dom_probe.js');
const FL = require(path.join(DIR, 'flatland.js')); global.FL = FL;
const T14 = require(path.join(DIR, 'l14_track.js'));
let bad = 0;
function show(label, v, d) { console.log(label.padEnd(64) + (typeof v === 'number' ? v.toFixed(d === undefined ? 3 : d) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); } else show(label, got);
}
// §1 the scene
expect('sweeps in 0.8 s at 10 Hz (inclusive)', T14.detections().length, 9);
expect('forklift now: x', T14.truth(0).x, -5.4, 1e-12);
expect('front-face spacing between sweeps (m) = 3 x 0.1', T14.V * T14.DT, 0.3, 1e-12);
const zIn = T14.LANE - (T14.FORK.hz + T14.ROBOT.hz) - T14.ROBOT.z;
expect('robot in the forklift lane after (s)', zIn / T14.ROBOT.v, 0.8, 1e-9);
const gap = (T14.ROBOT.x - T14.ROBOT.hx) - (T14.truth(0).x + T14.FORK.hx);
expect('gap: forklift front to robot side (m)', gap, 3.9, 1e-9);
expect('time to contact from truth: 3.9 / 3 (s)', gap / T14.V, 1.3, 1e-9);
expect('time to contact from truth (engine, s)', T14.contact(6, { k: 0, truth: true }), 1.3, 0.011);
// §3 tiny gain example
expect('gain 0.2 vs 0.15: k', 0.04 / (0.04 + 0.0225), 0.64, 0.001);
// §3 independent scalar Kalman filter on x (diagonal start, same Q model)
{
  const d = T14.detections(), r = T14.SIG_M ** 2, q = T14.SIG_A ** 2, dt = T14.DT;
  let x = [d[0].x, 0], P = [[r, 0], [0, T14.SIG_V0 ** 2]], k0 = 1;
  for (let i = 1; i < d.length; i++) {
    x = [x[0] + dt * x[1], x[1]];
    P = [[P[0][0] + 2 * dt * P[0][1] + dt * dt * P[1][1] + q * dt ** 4 / 4, P[0][1] + dt * P[1][1] + q * dt ** 3 / 2],
         [P[0][1] + dt * P[1][1] + q * dt ** 3 / 2, P[1][1] + q * dt * dt]];
    const S = P[0][0] + r, K = [P[0][0] / S, P[1][0] / S], y = d[i].x - x[0];
    x = [x[0] + K[0] * y, x[1] + K[1] * y];
    P = [[(1 - K[0]) * P[0][0], (1 - K[0]) * P[0][1]], [P[1][0] - K[1] * P[0][0], P[1][1] - K[1] * P[0][1]]];
    k0 = K[0];
  }
  const f = T14.kf();
  expect('scalar KF x == engine x', f.x[0], x[0], 1e-9);
  expect('scalar KF vx == engine vx', f.x[2], x[1], 1e-9);
  expect('final gain (scalar KF)', k0, f.hist[f.hist.length - 1].k, 1e-9);
}
const f = T14.kf();
expect('first gain', f.hist[0].k, 1);
expect('final gain', f.hist[f.hist.length - 1].k, 0.38, 0.005);
expect('speed estimate (m/s)', Math.hypot(f.x[2], f.x[3]), 2.89, 0.005);
expect('speed 1-sd after 9 sweeps (m/s)', Math.sqrt(f.P[10]), 0.21, 0.005);
expect('position 1-sd now (m)', Math.sqrt(f.P[0]), 0.09, 0.005);
// §4 prediction
expect('forklift in 2 s at 3 m/s (m)', 3 * 2, 6);
expect('person in 2 s at 1.4 m/s (m)', 1.4 * 2, 2.8, 1e-12);
const sdAt = H => { const p = T14.predict(f, H); return Math.sqrt(Math.max(p.P[0], p.P[5])); };
expect('sd at 0.5 s (m)', sdAt(0.5), 0.20, 0.005);
expect('sd at 1.0 s (m)', sdAt(1.0), 0.38, 0.005);
expect('sd at 2.0 s (m)', sdAt(2.0), 1.12, 0.005);
expect('sd at 3.0 s (m)', sdAt(3.0), 2.36, 0.005);
expect('speed term at 2 s: 0.21 x 2 (m)', 0.21 * 2, 0.42, 1e-12);
expect('acceleration term at 2 s: 0.5 x 0.5 x 4 (m)', 0.5 * 0.5 * 4, 1.0, 1e-12);
expect('rough total sqrt(0.09^2 + 0.42^2 + 1^2) (m)', Math.sqrt(0.09 ** 2 + 0.42 ** 2 + 1), 1.09, 0.01);
const p2 = T14.predict(f, 2), t2 = T14.truth(2);
expect('predicted x at 2 s (m right of centre line)', p2.x[0], 0.42, 0.005);
expect('predicted travel in 2 s (m)', Math.hypot(p2.x[0] - f.x[0], p2.x[1] - f.x[1]), 5.8, 0.05);
expect('prediction error at 2 s (m)', Math.hypot(p2.x[0] - t2.x, p2.x[1] - t2.z), 0.53, 0.005);
expect('time to contact (tracked, s)', T14.contact(6, { k: 0 }), 1.34, 1e-9);
expect('decision at 0.5 s', T14.decide(0.5), 'go');
expect('decision at 1.0 s', T14.decide(1.0), 'go');
expect('decision at 1.1 s', T14.decide(1.1), 'yield');
expect('latency 0.3 s at 3 m/s (m)', 0.3 * 3, 0.9, 1e-12);
// map
const Gs = T14.map(false), Gr = T14.map(true), ms = T14.marked(Gs), mr = T14.marked(Gr);
expect('static map: cells from forklift returns', ms.n, 130);
expect('static map: stale cells', ms.stale, 65);
expect('moving points kept out: cells', mr.n, 0);
// §5 one camera
expect('angular rate 3 m/s at 6 m (rad/s)', 3 / 6, 0.5, 1e-12);
expect('angular rate 1.5 m/s at 3 m (rad/s)', 1.5 / 3, 0.5, 1e-12);
const fam = T14.mono(0);
expect('camera family: slowest (m/s)', fam[0].speed, 1.44, 0.005);
expect('camera family: fastest (m/s)', fam[fam.length - 1].speed, 5.77, 0.005);
// bearing invariance: every member gives the same bearing to the forklift at every sweep
{ let worst = 0; T14.S.forEach(s => f.hist.forEach(hh => { const b1 = T14.bearing(hh.x[0], hh.x[1]), b2 = T14.bearing(T14.CAM.x + s * (hh.x[0] - T14.CAM.x), T14.CAM.z + s * (hh.x[1] - T14.CAM.z)); worst = Math.max(worst, Math.abs(b1 - b2)); }));
  expect('camera family: largest bearing difference (rad)', worst, 0, 1e-12); }
const tCross = -f.x[0] / f.x[2];
expect('crosses straight ahead in (s)', tCross, 1.85, 0.005);
const zc = s => s * (f.x[1] + f.x[3] * tCross - T14.CAM.z);
expect('crossing distance ahead of the camera, s = 0.5 (m)', zc(0.5), 0.44, 0.005);
expect('crossing distance ahead of the camera, s = 2 (m)', zc(2), 1.76, 0.005);
// time to contact from image growth: w / (dw/dt) = Z / closing speed (instantaneous)
{ const fpx = 612, W = 2.4, Z = 12, vz = 4, w = fpx * W / Z, dw = fpx * W * vz / (Z * Z); expect('expansion TTC example: w / dw (s) == Z / v', w / dw, Z / vz, 1e-12); }
{ const fpx = 612, W = 2.4, Z = 6, vz = 2, w = fpx * W / Z, dw = fpx * W * vz / (Z * Z); expect('page example 6 m at 2 m/s: w / dw (s)', w / dw, 3, 1e-12); }
// Check yourself
expect('check: travel in 2 s (m)', 3.0 * 2, 6.0, 1e-12);
expect('check: front from path after 2 s (m)', 7.5 - 6.0, 1.5, 1e-12);
expect('check: sd at 2 s (m)', Math.sqrt((0.3 * 2) ** 2 + (0.5 * 0.5 * 4) ** 2), 1.17, 0.005);
expect('check: 2 sd (m)', 2 * Math.sqrt((0.3 * 2) ** 2 + 1), 2.3, 0.05);
expect('check: time to contact 7.5 / 3 (s)', 7.5 / 3, 2.5, 1e-12);
expect('check: latency 3 x 0.3 (m)', 0.9, 0.9);
expect('prompt: 4.5 m at 3 m/s (s)', 4.5 / 3, 1.5, 1e-12);
// the page
const page = loadPage(path.join(DIR, '14_a_world_that_moves.html'));
expect('page: speed', page.text('w14-speed'), '2.89 m/s');
expect('page: opening ttc', page.text('w14-ttc'), '1.34 s');
expect('page: opening decision', page.text('w14-dec'), 'go');
expect('page: opening map cells', page.text('w14-cells'), '130 (65 stale)');
page.set('w14-map', 'split'); expect('page: kept out cells', page.text('w14-cells'), '0 (0 stale)'); page.set('w14-map', 'static');
page.set('w14-h', 0.5); expect('page: 0.5 s sd', page.text('w14-sd'), '0.20 m'); expect('page: 0.5 s decision', page.text('w14-dec'), 'go');
page.set('w14-h', 1.0); expect('page: 1.0 s sd', page.text('w14-sd'), '0.38 m'); expect('page: 1.0 s decision', page.text('w14-dec'), 'go');
page.set('w14-h', 1.1); expect('page: 1.1 s decision', page.text('w14-dec'), 'yield');
page.set('w14-h', 2.0); expect('page: 2.0 s sd', page.text('w14-sd'), '1.12 m'); expect('page: 2.0 s error', page.text('w14-err'), '0.53 m');
page.set('w14-h', 3.0); expect('page: 3.0 s sd', page.text('w14-sd'), '2.36 m');
page.set('w14-sensor', 'mono'); expect('page: camera speed range', page.text('w14-speed'), '1.4–5.8 m/s?'); expect('page: camera ttc', page.text('w14-ttc'), 'unknown');
expect('page: camera decision', page.text('w14-dec'), 'wait (cannot tell)');
if (bad) { console.log(bad + ' mismatch(es)'); process.exit(1); }
console.log('all numbers check');
