#!/usr/bin/env node
/* checks_3d/09.js — recompute every computed number in 09_from_points_to_a_map.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  The engine's maps are re-checked independently where it is cheap: the log-odds arithmetic, the
 * memory, and the carton's true faces.  Run: node tools/vision_qa/checks_3d/09.js */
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
const p = (L) => 1 / (1 + Math.exp(-L));
// §1
expect('scans (19 up + 19 back)', 19 + 19, 38);
expect('beams = 38 x 720', 38 * 720, 27360);
// §2 log-odds (OctoMap values)
expect('p(0.85)', p(0.85), 0.70, 0.005);
expect('p(3.5) cap', p(3.5), 0.97, 0.005);
expect('p(-2) floor', p(-2), 0.12, 0.005);
expect('3 hits: L', 3 * 0.85, 2.55, 1e-9); expect('3 hits: p', p(2.55), 0.93, 0.005);
expect('then one miss: L', 2.55 - 0.4, 2.15, 1e-9); expect('then one miss: p', p(2.15), 0.90, 0.005);
expect('13 hits uncapped: L', 13 * 0.85, 11.05, 1e-9);
expect('misses to clear from 11.05', Math.floor(11.05 / 0.4) + 1, 28);
expect('misses to clear from cap 3.5', Math.floor(3.5 / 0.4) + 1, 9);
expect('corridor 3 - 2 x 0.3 (m)', 3 - 2 * 0.3, 2.4, 1e-12);
expect('carton face from centre line (m)', 0.75 - 0.20, 0.55, 1e-12);
expect('inflated face from centre line (m)', 0.55 - 0.3, 0.25, 1e-12);
// §3
expect('12 cells x 5 cm (m)', 12 * 0.05, 0.60, 1e-12);
expect('worked mean of +3,+1,-2,+2 cm', (3 + 1 - 2 + 2) / 4, 1);
expect('crossing fraction 1/(1+4)', 1 / (1 + 4), 0.2);
expect('crossing depth (cm) = 0.2 x 5', 0.2 * 5, 1, 1e-12);
expect('2 cm / sqrt(16) (cm)', 2 / Math.sqrt(16), 0.5);
expect('2^4 sign patterns', 2 ** 4, 16); expect('2^8 sign patterns', 2 ** 8, 256);
// §4 memory
const V = 60 * 40 * 3;
expect('building volume (m3)', V, 7200);
expect('voxels at 5 cm (M)', V / 0.05 ** 3 / 1e6, 57.6, 1e-6);
expect('MB at 5 cm, 8 B', 8 * V / 0.05 ** 3 / 1e6, 460.8, 1e-6);
expect('GB at 2 cm, 8 B', 8 * V / 0.02 ** 3 / 1e9, 7.2, 1e-6);
expect('GB at 1 cm, 8 B', 8 * V / 0.01 ** 3 / 1e9, 57.6, 1e-6);
expect('MB at 4 cm', 8 * V / 0.04 ** 3 / 1e6, 900, 1e-6);
expect('MB at 10 cm', 8 * V / 0.1 ** 3 / 1e6, 57.6, 1e-6);
expect('GB at 2.5 cm (prompt)', 8 * V / 0.025 ** 3 / 1e9, 3.69, 0.005);
// field table: beam spacing
expect('beam spacing at 10 m, 0.5 deg (cm)', 100 * 10 * 0.5 * Math.PI / 180, 8.73, 0.005);
expect('beam spacing at 10 m, 0.2 deg (cm)', 100 * 10 * 0.2 * Math.PI / 180, 3.49, 0.005);
expect('truncation floor 3 x 2 cm (cm)', 3 * 2, 6, 1e-9);
expect('half the carton width 0.40 m (cm)', 100 * 0.40 / 2, 20, 1e-9);
// the ghost: the busiest person cell after the first pass, uncapped (engine), and the margin's edge
{
  const M9 = require(path.join(ROOT, 'all_lessons/computer_vision_3d/l09_map.js'));
  const G = M9.occupancy(M9.scans('leaves').slice(0, 19), 0.05, false); let mx = -1e9;
  for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) { const x = M9.WIN.x0 + (i + 0.5) * 0.05, z = (j + 0.5) * 0.05; if (Math.hypot(x - M9.PERSON.x, z - M9.PERSON.z) < 0.35) mx = Math.max(mx, G.L[j * G.nx + i]); }
  expect('busiest person cell after pass 1: hits', mx / 0.85, 13, 1e-4);
  const G2 = M9.occupancy(M9.scans('none'), 0.05, true), I = M9.inflate(G2, 0.3); let mn = 9;
  for (let j = 0; j < G2.nz; j++) for (let i = 0; i < G2.nx; i++) { const x = M9.WIN.x0 + i * 0.05, z = (j + 0.5) * 0.05; if (z > 5.8 && z < 7.2 && x > -0.01 && x < 1.3 && I[j * G2.nx + i]) mn = Math.min(mn, x); }
  expect('margin edge from the centre line at 5 cm (m)', mn, 0.2, 1e-6);
}
// check yourself
const v2 = 12 * 8 * 2.5;
expect('packing area volume (m3)', v2, 240);
expect('voxels at 2 cm (M)', v2 / 0.02 ** 3 / 1e6, 30, 1e-6); expect('MB at 2 cm', 8 * v2 / 0.02 ** 3 / 1e6, 240, 1e-6);
expect('voxels at 4 cm (M)', v2 / 0.04 ** 3 / 1e6, 3.75, 1e-6); expect('MB at 4 cm', 8 * v2 / 0.04 ** 3 / 1e6, 30, 1e-6);
expect('3.5 - 9 x 0.4', 3.5 - 9 * 0.4, -0.1, 1e-12);
expect('ln(0.2/0.8)', Math.log(0.2 / 0.8), -1.386, 0.0005);
expect('passes to 20%: (3.5 + 1.39)/0.4', (3.5 + 1.39) / 0.4, 12.2, 0.03);
expect('L after 13 passes', 3.5 - 13 * 0.4, -1.7, 1e-12); expect('p after 13 passes', p(-1.7), 0.15, 0.005);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/09_from_points_to_a_map.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id);
// independent: the carton's true length and the engine's beams
const M9 = page.win.M9;
expect('engine: beams per scan', M9.BEAMS, 720); expect('engine: scans', M9.scans('none').length, 38);
expect('engine: carton length (m)', M9.PARCEL.d, 0.5);
const npts = M9.points(M9.scans('none')).length;
expect('points (about 25,000)', npts, 25000, 1500);
expect('open: cells', rd('w09-cells'), '104 × 260 = 27,040');
expect('open: memory', rd('w09-mem'), '57.6 M cells · 461 MB');
expect('open: path', rd('w09-path'), "can't tell · 说不清");
expect('open: farthest points', rd('w09-lp'), '0.60 m');
page.set('w09-view', 'occ');
expect('occ: aisle shares', rd('w09-aisle'), '98.8 / 0.8 / 0.4 %');
expect('occ: cells length', rd('w09-lc'), '0.60 m (12 cells)');
page.set('w09-view', 'infl');
expect('infl: path', rd('w09-path'), 'clear · 通畅');
page.set('w09-person', 'stays');
expect('stays: path', rd('w09-path'), 'blocked · 不通 (9 occupied/margin, 39 unknown)');
page.set('w09-person', 'leaves');
expect('leaves: path', rd('w09-path'), 'clear · 通畅');
page.set('w09-cap', 'off');
expect('leaves, no cap: path blocked', /^blocked/.test(rd('w09-path')) ? 1 : 0, 1);
page.set('w09-cap', 'on'); page.set('w09-person', 'none'); page.set('w09-view', 'tsdf');
expect('tsdf: surface length', rd('w09-ls'), '0.498 m');
expect('tsdf: rms', rd('w09-rms'), 'points 1.5 cm · surface 0.6 cm');
page.set('w09-h', 4);
expect('4 cm: surface', rd('w09-ls'), '0.500 m'); expect('4 cm: memory', rd('w09-mem'), '112.5 M cells · 900 MB');
page.set('w09-h', 10);
expect('10 cm: surface', rd('w09-ls'), '0.535 m'); expect('10 cm: memory', rd('w09-mem'), '7.2 M cells · 58 MB');
page.set('w09-h', 20);
expect('20 cm: surface', rd('w09-ls'), '0.725 m');
// independent check of the TSDF truncation at 20 cm: wider than half the carton's 0.40 m width
expect('20 cm: mu = 2h (m)', M9.MU(0.2), 0.4, 1e-12);
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
