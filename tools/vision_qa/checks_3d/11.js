#!/usr/bin/env node
/* checks_3d/11.js — recompute every computed number in 11_learned_depth_and_priors.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  Independent checks: the least-squares example and the floor rule by plain arithmetic; the widget's
 * fit refitted here from the engine's anchors and raw output.  Run: node tools/vision_qa/checks_3d/11.js */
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
const D2R = Math.PI / 180;
// §1 ring gaps (lesson 4's LiDAR: rings 2° apart)
expect('ring gap at 5 m (m)', 5 * Math.tan(2 * D2R), 0.17, 0.005);
expect('ring gap at 25 m (m)', 25 * Math.tan(2 * D2R), 0.87, 0.005);
// §2 table and ratio
expect('30 cm carton at 3 m, f 612 (px)', 612 * 0.30 / 3, 61, 0.5);
expect('pillar / shelf distance ratio', 16.25 / 2.64, 6.2, 0.05);
// §3 least squares
const p = [0.10, 0.40, 0.90], Z = [3.0, 9.1, 18.9];
const mp = p.reduce((a, b) => a + b) / 3, mz = Z.reduce((a, b) => a + b) / 3;
let sxy = 0, sxx = 0; for (let i = 0; i < 3; i++) { sxy += (p[i] - mp) * (Z[i] - mz); sxx += (p[i] - mp) ** 2; }
const s = sxy / sxx, t = mz - s * mp;
expect('p mean', mp, 0.467, 0.0005); expect('Z mean', mz, 10.33, 0.005);
expect('top sum', sxy, 6.48, 0.005); expect('bottom sum', sxx, 0.327, 0.0005);
expect('s (m)', s, 19.8, 0.05); expect('t (m)', t, 1.07, 0.005);
[0.06, -0.09, 0.03].forEach((r, i) => expect('residual ' + (i + 1) + ' (m)', s * p[i] + t - Z[i], r, 0.005));
expect('worst residual (m), under 0.10', Math.max(...[0, 1, 2].map(i => Math.abs(s * p[i] + t - Z[i]))), 0.09, 0.005);
expect('p = 0.25 (m)', s * 0.25 + t, 6.03, 0.005);
// §3 floor rule
const floorZ = (v, tilt) => 1.0 / Math.tan(Math.atan((v - 480) / 612) + (tilt || 0) * D2R);
expect('row 633 (m)', floorZ(633), 4.00, 0.005); expect('row 541 (m)', floorZ(541), 10.03, 0.005);
expect('row 541, 1° tilt (m)', floorZ(541, 1), 8.52, 0.005); expect('row 633, 1° tilt (m)', floorZ(633, 1), 3.72, 0.005);
expect('tilt error at 10 m (share)', 1 - floorZ(541, 1) / floorZ(541), 0.15, 0.005);
expect('tilt error at 4 m (share)', 1 - floorZ(633, 1) / floorZ(633), 0.07, 0.005);
// §6
expect('AbsRel 0.018 at 10 m (m)', 0.018 * 10, 0.18, 1e-9);
// check yourself
const a1 = 612 / 153, a2 = 612 / 61, s1 = (a2 - a1) / 0.30, t1 = a1 - s1 * 0.10, z1 = s1 * 0.25 + t1;
expect('cy (a) 4.00', a1, 4.00, 0.005); expect('cy (a) 10.03', a2, 10.03, 0.005);
expect('cy (b) s', s1, 20.1, 0.05); expect('cy (b) t', t1, 1.99, 0.005); expect('cy (c) parcel', z1, 7.02, 0.005);
const b1 = floorZ(633, 1), b2 = floorZ(541, 1), s2 = (b2 - b1) / 0.30, t2 = b1 - s2 * 0.10, z2 = s2 * 0.25 + t2;
expect('cy (d) s', s2, 16.0, 0.05); expect('cy (d) t', t2, 2.12, 0.005); expect('cy (d) parcel', z2, 6.12, 0.005);
expect('cy (d) error (m), about 0.9', z1 - z2, 0.9, 0.01); expect('cy (d) error share', (z1 - z2) / z2, 0.15, 0.005);

// ── the engine, independently refitted ──
global.FL = require(path.join(ROOT, 'all_lessons/computer_vision_3d/flatland.js'));
const L11 = require(path.join(ROOT, 'all_lessons/computer_vision_3d/l11_mono.js'));
expect('pillar column 652 + 612/16.25', 652 + 612 / 16.25, 690, 0.5);
const R3 = L11.run('open', 3), A = R3.A, P = R3.p;
let m1 = 0, m2 = 0, q1 = 0, q2 = 0; A.forEach((a) => { m1 += P[a.u] / 3; m2 += a.Z / 3; });
A.forEach((a) => { q1 += (P[a.u] - m1) * (a.Z - m2); q2 += (P[a.u] - m1) ** 2; });
expect('refit s (open, 3)', q1 / q2, R3.fit.s, 1e-9); expect('refit t (open, 3)', m2 - (q1 / q2) * m1, R3.fit.t, 1e-9);
expect('anchor 1 (m)', A[0].Z, 2.66, 0.005); expect('anchor 2 (m)', A[1].Z, 2.64, 0.005); expect('anchor 3 (m)', A[2].Z, 19.49, 0.005);
expect('worst column truth (shelf end, m)', R3.score.worstTrue, 14.0, 0.05);
expect('far wall behind (m)', L11.look('open').truth[R3.score.worstU - 1] > 19 ? 19.5 : 0, 19.5, 1e-9);
expect('open n=2 scale negative', L11.run('open', 2).fit.s < 0 ? 1 : 0, 1, 0);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/11_learned_depth_and_priors.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
expect('open: fit', rd('w11-fit'), 'raw 0…1, no units');
expect('open: AbsRel', rd('w11-abs'), '0.977 (97.7%)');
expect('open: within 25%', rd('w11-del'), '0.0%');
expect('open: pillar', rd('w11-pil'), '0.81 m (true 16.25)');
page.set('w11-n', 1); expect('1 anchor: pillar', rd('w11-pil'), '56.23 m (true 16.25)'); expect('1 anchor: fit', rd('w11-fit'), 's 69.4 m, shift forced to 0');
page.set('w11-n', 2); expect('2 anchors: pillar', rd('w11-pil'), '0.74 m (true 16.25)'); expect('2 anchors: fit', rd('w11-fit'), 's -2.48 m, t 2.75 m');
page.set('w11-n', 3);
expect('3 anchors: fit', rd('w11-fit'), 's 17.75 m, t 1.92 m'); expect('3 anchors: AbsRel', rd('w11-abs'), '0.018 (1.8%)');
expect('3 anchors: within 25%', rd('w11-del'), '99.6%'); expect('3 anchors: pillar', rd('w11-pil'), '16.30 m (true 16.25)');
expect('3 anchors: worst', rd('w11-worst'), '2.51 m (col 717)');
page.set('w11-n', 8); expect('8 anchors: AbsRel', rd('w11-abs'), '0.018 (1.8%)');
page.set('w11-n', 3); page.set('w11-kind', 'glass');
expect('glass: pillar', rd('w11-pil'), '16.30 m (true 8.00)'); expect('glass: AbsRel', rd('w11-abs'), '0.182 (18.2%)'); expect('glass: within 25%', rd('w11-del'), '85.0%');
page.set('w11-kind', 'mirror'); expect('mirror: pillar', rd('w11-pil'), '19.06 m (true 8.00)');
if (bad) { console.log(bad + ' mismatch(es)'); process.exit(1); }
console.log('all numbers check');
