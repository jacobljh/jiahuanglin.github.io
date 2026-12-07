#!/usr/bin/env node
/* checks_3d/08.js — recompute every computed number in 08_drift_and_loop_closure.html and assert the widget readouts that
 * its "What to try" paragraph quotes.  Run from the repo root:  node tools/vision_qa/checks_3d/08.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const DIR = path.join(ROOT, 'all_lessons/computer_vision_3d');
const { loadPage } = require('../../chain/dom_probe.js');
const PG = require(path.join(DIR, 'l08_posegraph.js'));
let bad = 0;
function show(label, v, digits) { console.log(label.padEnd(62) + (typeof v === 'number' ? v.toFixed(digits === undefined ? 3 : digits) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); }
  else show(label, typeof got === 'number' ? got : String(got), 3);
}
const rad = Math.PI / 180;
// §1, §2
expect('lap drift 3 m / 200 m (%)', 3 / 200 * 100, 1.5);
expect('random walk: 100 steps of 1 cm (cm)', 1 * Math.sqrt(100), 10);
expect('1 deg in radians', 1 * rad, 0.0175, 0.00005);
expect('1 deg over 50 m, sideways (m)', 50 * Math.sin(1 * rad), 0.87, 0.005);
expect('clearance each side, 3 m aisle, 0.6 m robot (m)', (3 - 0.6) / 2, 1.2, 1e-12);
// the route
const R = PG.route();
expect('lap length (m)', R.length, 200); expect('graph nodes', R.nodes.length, 101);
expect('unknowns (node 0 fixed)', 3 * (R.nodes.length - 1), 300);
expect('twin node A: x', R.nodes[PG.TWIN.i].x, 56); expect('twin node A: z', R.nodes[PG.TWIN.i].z, 28);
expect('twin node B: x', R.nodes[PG.TWIN.j].x, 20); expect('twin node B: z', R.nodes[PG.TWIN.j].z, 28);
expect('true distance between the twin nodes (m)', Math.hypot(R.nodes[PG.TWIN.i].x - R.nodes[PG.TWIN.j].x, R.nodes[PG.TWIN.i].z - R.nodes[PG.TWIN.j].z), 36);
expect('distance driven between the twin visits (m)', (PG.TWIN.j - PG.TWIN.i) * PG.STEP, 68);
expect('drift budget for the twin closure (m)', 3 * 0.015 * 68 + 0.5, 3.56, 1e-9);
expect('drift budget for the dock closure (m)', 3 * 0.015 * 200 + 0.5, 9.5, 1e-9);
expect('node 42 is this far into the lap (m)', 42 * PG.STEP, 84);
// §7 bundle adjustment size
expect('BA unknowns, 100 keyframes + 5000 points', 100 * 6 + 5000 * 3, 15600);
// check yourself
expect('0.5 deg in rad', 0.5 * rad, 0.0087, 0.00005);
expect('(a) sideways over 40 m (m)', 40 * 0.5 * rad, 0.35, 0.005);
expect('(b) candidate 1 allowed (m)', 3 * 0.015 * 120 + 0.5, 5.9, 1e-9);
expect('(b) candidate 2 allowed (m)', 3 * 0.015 * 30 + 0.5, 1.85, 1e-9);
expect('(c) 0.5 cm x sqrt 400 (cm)', 0.5 * Math.sqrt(400), 10);

// ── the engine, independent of the page ──
PG.SEED = 165;
const o1 = PG.odometry(1, 'both'), e1 = PG.errors(o1.dead, o1.truth);
show('engine: end error at x1 (m)', e1.end, 3);
const r1 = PG.optimize(o1.dead, o1.edges, PG.closures({ dock: true }), 15), a1 = PG.errors(r1.poses, o1.truth);
show('engine: after the dock closure, end (m)', a1.end, 3); show('engine: worst node after (m)', a1.max, 3); show('engine: worst node index', a1.maxAt, 0);

// ── the widget ──
const page = loadPage(path.join(DIR, '08_drift_and_loop_closure.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = function (id) { return page.text(id); };
function click(id) { page.click(id); }
expect('open: noise label', rd('w08-n-v'), '×1.00');
expect('open: end error odometry only', rd('w08-end0'), '3.01 m (1.5 %)');
expect('open: optimised end', rd('w08-end1'), '—');
page.set('w08-n', 2); expect('x2: end error', rd('w08-end0'), '5.98 m (3.0 %)');
page.set('w08-n', 3); expect('x3: end error', rd('w08-end0'), '8.89 m (4.4 %)');
page.set('w08-n', 1);
page.set('w08-src', 'heading'); expect('heading only: end error', rd('w08-end0'), '2.81 m (1.4 %)');
page.set('w08-src', 'distance'); expect('distance only: end error', rd('w08-end0'), '0.31 m (0.2 %)');
page.set('w08-src', 'both');
click('w08-close');
expect('closed: Gauss–Newton', rd('w08-gn'), '3 · 3663 → 7.6');
expect('closed: end error', rd('w08-end1'), '0.01 m');
expect('closed: worst before · after', rd('w08-max'), '3.01 m · 1.68 m');
expect('closed: stretched spring', rd('w08-sp'), '0.5 σ');
page.check('w08-twin', true);
expect('false closure: worst before · after', rd('w08-max'), '3.01 m · 35.70 m');
expect('false closure: stretched spring', rd('w08-sp'), '34.2 σ');
page.check('w08-gate', true);
expect('gated: closures', rd('w08-cl'), 'dock · twin aisles rejected (gap 36.0 m > 3.6 m)');
expect('gated: worst before · after', rd('w08-max'), '3.01 m · 1.68 m');
const g = PG.gate(o1.dead, PG.closures({ dock: true })[0]);
expect('dock closure gap (m)', g.gap, 3.0, 0.05); expect('dock closure allowed (m)', g.allowed, 9.5, 1e-9);
page.set('w08-n', 3);
const o3 = PG.odometry(3, 'both'), g3 = PG.gate(o3.dead, PG.closures({ dock: true })[0]);
expect('x3: dock closure gap (m), prose 8.9', g3.gap, 8.9, 0.05);
expect('x3 gated: closures', rd('w08-cl'), 'dock · twin aisles rejected (gap 35.8 m > 3.6 m)');
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
