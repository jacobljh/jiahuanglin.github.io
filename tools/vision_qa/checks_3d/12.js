#!/usr/bin/env node
/* checks_3d/12.js — recompute every computed number in 12_networks_for_point_clouds.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  Independent checks: the beam geometry, IoU and timing by plain arithmetic; the stored heads and
 * recall table of l12_points.js retrained from scratch (checks_3d/12_fit.js) and compared.  Run: node tools/vision_qa/checks_3d/12.js */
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
const tand = (a) => Math.tan(a * Math.PI / 180);
// §2 and check yourself: beam geometry (mount 1.2 m)
expect('+1° beam height at 28.6 m', 1.2 + 28.6 * tand(1), 1.70, 0.005);
expect('tan 1°', tand(1), 0.0175, 0.00005);
expect('+1° clears 1.7 m beyond (m)', 0.5 / tand(1), 28.6, 0.05);
expect('+2° clears 1.7 m beyond (m)', 0.5 / tand(2), 14.3, 0.05);
expect('-15° reaches the floor at (m)', 1.2 / tand(15), 4.48, 0.005);
expect('30 cm parcel under -15° within (m)', 0.9 / tand(15), 3.36, 0.005);
expect('30 cm parcel under -14° within (m)', 0.9 / tand(14), 3.61, 0.005);
expect('1.5 m person loses +1° beyond (m)', 0.3 / tand(1), 17.2, 0.05);
expect('warning 16 beams (s)', (0.5 / tand(1)) / 4.5, 6.4, 0.05); expect('warning 8 beams (s)', (0.5 / tand(2)) / 4.5, 3.2, 0.05);
expect('closing per sweep (m)', 4.5 * 0.1, 0.45, 1e-12); expect('27 m of warning (s)', 27 / 4.5, 6.0, 1e-9);
// §3, §4, §5 arithmetic
expect('three-point max', Math.max(0.4, 1.6, 1.1), 1.6, 0); expect('same max reordered', Math.max(1.1, 0.4, 1.6), 1.6, 0);
expect('PointPillars 62 Hz in ms', 1000 / 62, 16, 0.2);
const iou = (i, a, b) => i / (a + b - i);
expect('forklift box volume', 1.1 * 2.4 * 2.2, 5.81, 0.005); expect('forklift overlap', 1.1 * 2.1 * 2.2, 5.08, 0.005);
expect('forklift IoU (0.3 m slide)', iou(1.1 * 2.1 * 2.2, 1.1 * 2.4 * 2.2, 1.1 * 2.4 * 2.2), 0.78, 0.005);
expect('person IoU (0.2 m slide)', iou(0.4 * 0.6 * 1.8, 0.6 * 0.6 * 1.8, 0.6 * 0.6 * 1.8), 0.50, 0.005);
expect('person 1.7 m at 30 m in camera (px)', 612 * 1.7 / 30, 35, 0.5); expect('person 0.5 m wide at 30 m (px)', 612 * 0.5 / 30, 10, 0.5);
expect('midpoint of 30 and 60 cm (the squared-error answer)', (30 + 60) / 2, 45, 0);
expect('lane width robot 0.6 + margin', 2 * 0.5, 1.0, 1e-12);

// ── the engine ──
global.FL = require(path.join(ROOT, 'all_lessons/computer_vision_3d/flatland.js'));
const L12 = require(path.join(ROOT, 'all_lessons/computer_vision_3d/l12_points.js'));
function personPts(d, beams) { const sc = L12.scene({ d }), P = L12.sweep(sc, beams || 16), pid = sc.shapes.length - 1; let n = 0; for (let i = 0; i < P.n; i++) if (P.id[i] === pid) n++; return { n, P }; }
[[5, 290], [10, 60], [20, 21], [28, 10], [30, 5]].forEach(([d, n]) => expect('points on person at ' + d + ' m', personPts(d).n, n, 0));
expect('person alone at 25 m (points above 15 cm)', L12.personAlone(25, 0, 1.7, 16, 0).idx.length, 12, 0);
expect('sweep size, person at 2 m', personPts(2).P.n, 16550, 0); expect('sweep size, person at 30 m', personPts(30).P.n, 16416, 0);
const P10 = personPts(10).P; let occ = new Set(), occ3 = new Set();
for (let i = 0; i < P10.n; i++) { if (P10.y[i] < 0.15 || Math.abs(P10.x[i]) > 3 || P10.z[i] < -1 || P10.z[i] > 31) continue; occ.add(Math.floor(P10.x[i] / 0.2) + ',' + Math.floor(P10.z[i] / 0.2)); occ3.add(Math.floor(P10.x[i] / 0.2) + ',' + Math.floor(P10.z[i] / 0.2) + ',' + Math.floor(P10.y[i] / 0.2)); }
expect('occupied 20 cm floor cells (share of 30 x 160)', occ.size / 4800, 0.033, 0.0005);
expect('occupied 20 cm voxels', occ3.size, 996, 0); expect('voxel grid size 30 x 160 x 13', 30 * 160 * 13, 62400, 0);
expect('occupied voxel share', occ3.size / 62400, 0.016, 0.0005); expect('sparse saving 1 / occupancy', 62400 / occ3.size, 63, 0.5);
// stored heads and recall table = a fresh training run
const fit = require('./12_fit.js'), R = fit();
let maxd = 0; [[R.W, L12.W], [R.WL, L12.WL]].forEach(([a, b]) => a.forEach((row, k) => row.forEach((v, m) => { maxd = Math.max(maxd, Math.abs(v - b[k][m]) / (1 + Math.abs(v))); })));
expect('stored weights = fresh training (max rel diff)', maxd, 0, 1e-10);
expect('training objects', R.tr.length, 2000, 0); expect('test objects', R.te.length, 800, 0);
expect('PointNet head, test accuracy', R.accWt, 0.955, 0.0005);
expect('list net, test accuracy (sensor order)', R.accLt, 0.88, 0.005); expect('list net, test accuracy (shuffled)', R.accLs, 0.27, 0.005);
const shuffledPN = L12.accuracy(L12.W, R.te.map((s) => L12.expand(s.f)), R.te.map((s) => s.y));
expect('PointNet head, test accuracy (pool is order-free)', shuffledPN, R.accWt, 0);
const RT = fit.recallTable();
expect('recall table = fresh computation', JSON.stringify(RT) === JSON.stringify(L12.RECALL) ? 1 : 0, 1, 0);
expect('recall 16 beams at 30 m', L12.RECALL[16][28], 0.444, 0.001); expect('recall 8 beams at 15 m', L12.RECALL[8][13], 0.444, 0.001);
let last16 = 0; for (let d = 2; d <= 30; d++) if (L12.RECALL[16][d - 2] === 1) last16 = d;
expect('16 beams: last distance with every person found', last16, 27, 0);
let zero8 = 99; for (let d = 30; d >= 2; d--) if (L12.RECALL[8][d - 2] === 0) zero8 = d; else break;
expect('8 beams: zero recall from (m)', zero8, 21, 0);
expect('16 beams: lowest recall 2-27 m', Math.min(...L12.RECALL[16].slice(0, 26)), 0.889, 0.001);
// the forklift blobs at 10 m
const B10 = L12.detect(P10), fk = B10.filter((b) => b.cls === 'forklift'), oth = B10.filter((b) => b.cls === 'other');
expect('forklift blob points', fk[0].idx.length, 160, 0); expect('forklift blob p', +fk[0].p[1].toFixed(2), 0.95, 0);
expect('stray side blob points', oth[0].idx.length, 4, 0);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/12_networks_for_point_clouds.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
expect('open: points', rd('w12-pts'), '5 on 1 ring'); expect('open: top', rd('w12-top'), '0.68 m');
expect('open: detector', rd('w12-det'), 'other 0.61, person missed'); expect('open: recall', rd('w12-rec'), '44% of 27');
page.set('w12-d', 28); expect('28 m: points', rd('w12-pts'), '10 on 2 rings'); expect('28 m: top', rd('w12-top'), '1.69 m'); expect('28 m: detector', rd('w12-det'), 'person 0.86, found');
page.set('w12-d', 10); expect('10 m: points', rd('w12-pts'), '60 on 5 rings'); expect('10 m: detector', rd('w12-det'), 'person 0.79, found');
expect('10 m: list net, sensor order', rd('w12-list'), '0.65'); expect('10 m: max-pool net', rd('w12-pn'), '0.791');
page.set('w12-order', '1'); expect('shuffled A: list net', rd('w12-list'), '0.95'); expect('shuffled A: max-pool net', rd('w12-pn'), '0.791');
page.set('w12-order', '2'); expect('shuffled B: list net', rd('w12-list'), '0.05'); expect('shuffled B: max-pool net', rd('w12-pn'), '0.791');
page.set('w12-order', '0'); page.set('w12-beams', '8');
expect('8 beams 10 m: points', rd('w12-pts'), '42 on 3 rings'); expect('8 beams 10 m: detector', rd('w12-det'), 'person 0.84, found');
page.set('w12-d', 14); expect('8 beams 14 m: points', rd('w12-pts'), '20 on 2 rings'); expect('8 beams 14 m: detector', rd('w12-det'), 'person 0.90, found');
page.set('w12-d', 15); expect('8 beams 15 m: points', rd('w12-pts'), '9 on 1 ring'); expect('8 beams 15 m: detector', rd('w12-det'), 'other 0.57, person missed');
expect('8 beams 15 m: recall', rd('w12-rec'), '44% of 27');
page.set('w12-beams', '16'); page.set('w12-d', 3); expect('3 m: safety', rd('w12-safe'), 'SLOW (357 pts in lane)');
page.set('w12-d', 2); expect('2 m: safety', rd('w12-safe'), 'STOP (706 pts in lane)');
if (bad) { console.log(bad + ' mismatch(es)'); process.exit(1); }
console.log('all numbers check');
