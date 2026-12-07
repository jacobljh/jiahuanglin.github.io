#!/usr/bin/env node
/* checks_3d/06.js — recompute every computed number in 06_lining_up_scans_icp.html and assert the widget readouts that its
 * "What to try" paragraph quotes.  The closed form is re-done by hand; the default ICP run is re-done by an independent
 * brute-force point-to-point ICP (own nearest neighbour, own atan2 solve, own trimming) on the widget's own scans.
 * Run: node tools/vision_qa/checks_3d/06.js */
'use strict';
const path = require('path');
const ROOT = path.resolve(__dirname, '../../..');
const { loadPage } = require('../../chain/dom_probe.js');
let bad = 0;
function show(label, v, d) { console.log(label.padEnd(64) + (typeof v === 'number' ? v.toFixed(d === undefined ? 3 : d) : v)); }
function expect(label, got, want, tol) {
  const ok = typeof want === 'string' ? got === want : Math.abs(got - want) <= (tol === undefined ? 1e-9 : tol);
  if (!ok) { bad++; console.log('MISMATCH ' + label + ': got ' + got + ', want ' + want); } else show(label, got);
}
const DEG = Math.PI / 180;
// closed form by hand
function align(P, Q) {
  const n = P.length, pc = [0, 0], qc = [0, 0];
  P.forEach(p => { pc[0] += p[0] / n; pc[1] += p[1] / n; }); Q.forEach(q => { qc[0] += q[0] / n; qc[1] += q[1] / n; });
  let dot = 0, cross = 0;
  for (let i = 0; i < n; i++) { const a = [P[i][0] - pc[0], P[i][1] - pc[1]], b = [Q[i][0] - qc[0], Q[i][1] - qc[1]]; dot += a[0] * b[0] + a[1] * b[1]; cross += a[0] * b[1] - a[1] * b[0]; }
  const th = Math.atan2(cross, dot), c = Math.cos(th), s = Math.sin(th);
  return { pc, qc, dot, cross, th, t: [qc[0] - (c * pc[0] - s * pc[1]), qc[1] - (s * pc[0] + c * pc[1])] };
}
// §1
expect('odometry distance reported (m)', Math.hypot(-0.15, 2.30), 2.3, 0.01);
expect('true distance driven (m)', Math.hypot(-0.15, 2.0), 2.0, 0.01);
expect('6° at 5 m (m)', 5 * Math.tan(6 * DEG), 0.53, 0.005);
// §2 worked example
const P = [[2, 1], [4, 1], [3, 4]], Q = [[2.0, 2.5], [3.6, 3.7], [1.0, 5.5]];
Q.forEach((q, i) => { const p = P[i]; expect('q' + (i + 1) + ' = R p + t (x)', 0.8 * p[0] - 0.6 * p[1] + 1, q[0], 1e-9); expect('q' + (i + 1) + ' = R p + t (y)', 0.6 * p[0] + 0.8 * p[1] + 0.5, q[1], 1e-9); });
let A = align(P, Q);
expect('p centroid x', A.pc[0], 3, 1e-12); expect('p centroid y', A.pc[1], 2, 1e-12); expect('q centroid x', A.qc[0], 2.2, 1e-12); expect('q centroid y', A.qc[1], 3.9, 1e-12);
expect('sum dot', A.dot, 6.4, 1e-12); expect('sum cross', A.cross, 4.8, 1e-12); expect('angle (deg)', A.th / DEG, 36.87, 0.005);
expect('turned centroid x', 0.8 * 3 - 0.6 * 2, 1.2, 1e-12); expect('turned centroid y', 0.6 * 3 + 0.8 * 2, 3.4, 1e-12);
expect('shift x', A.t[0], 1.0, 1e-9); expect('shift y', A.t[1], 0.5, 1e-9);
// check yourself
A = align([[1, 0], [3, 0], [2, 3]], [[4, 2], [4, 4], [1, 3]]);
expect('CY sum dot', A.dot, 0, 1e-12); expect('CY sum cross', A.cross, 8, 1e-12); expect('CY angle (deg)', A.th / DEG, 90, 1e-9);
expect('CY shift x', A.t[0], 4, 1e-9); expect('CY shift y', A.t[1], 1, 1e-9);
// §5
expect('OS1 points/s 128x2048x20', 128 * 2048 * 20, 5242880); expect('points per sweep at 20 Hz', 128 * 2048, 262144);

// ── the widget ──
const page = loadPage(path.join(ROOT, 'all_lessons/computer_vision_3d/06_lining_up_scans_icp.html'), { console: { log() {}, warn() {}, error() {} } });
if (page.problems.length) { bad++; console.log('page problems: ' + page.problems.join(' | ')); }
const rd = (id) => page.text(id), W = page.win;
expect('open: iteration', rd('w06-it'), '0 / 30');
expect('open: error now', rd('w06-err'), '30.0 cm, 6.00°'); expect('open: residual', rd('w06-rms'), '22.0 cm'); expect('open: overlap', rd('w06-ovl'), '30%');
page.set('w06-k', 10); expect('it 10: error', rd('w06-err').split(',')[0], '10.7 cm');
page.set('w06-k', 30); expect('it 30: error', rd('w06-err'), '0.6 cm, 0.07°'); expect('it 30: overlap', rd('w06-ovl'), '85%'); expect('it 30: residual', rd('w06-rms'), '4.5 cm');
expect('it 30: not stopped', rd('w06-it'), '30 / 30');
// independent brute-force ICP (point-to-point, best 90% of pairs) from the same start on the widget's own scans
{
  const Wd = W.L6.world('aisle', false), src = Wd.src, mod = Wd.mod, S0 = W.L6.start(Wd, 6, 0.30);
  let T = { a: S0.a, x: S0.x, z: S0.z };
  for (let it = 0; it < 30; it++) {
    const c = Math.cos(T.a), s = Math.sin(T.a), pairs = [];
    for (let i = 0; i < src.n; i++) {
      const qx = c * src.x[i] - s * src.z[i] + T.x, qz = s * src.x[i] + c * src.z[i] + T.z;
      let best = -1, bd = Infinity;
      for (let j = 0; j < mod.n; j++) { const d = (mod.x[j] - qx) ** 2 + (mod.z[j] - qz) ** 2; if (d < bd) { bd = d; best = j; } }
      pairs.push({ i, j: best, d: bd });
    }
    pairs.sort((u, v) => u.d - v.d || u.i - v.i);
    const keep = pairs.slice(0, Math.max(3, Math.round(0.9 * pairs.length)));
    const r = align(keep.map(p => [src.x[p.i], src.z[p.i]]), keep.map(p => [mod.x[p.j], mod.z[p.j]]));
    const dT = Math.hypot(r.t[0] - T.x, r.t[1] - T.z), dA = Math.abs(r.th - T.a);
    T = { a: r.th, x: r.t[0], z: r.t[1] };
    if (dT < 1e-4 && dA < 1e-4) break;
  }
  const dt = Math.hypot(T.x - Wd.Ts.x, T.z - Wd.Ts.z), da = Math.abs(T.a - Wd.Ts.a);
  expect('independent ICP, 30 rounds: error (cm)', dt * 100, 0.6, 0.05); expect('independent ICP, 30 rounds: error (deg)', da / DEG, 0.07, 0.005);
  expect('truth: heading change (deg)', Wd.Ts.a / DEG, 10, 1e-9);
}
page.set('w06-metric', 'p2l'); expect('p2l: iteration', rd('w06-it'), '11 / 11 (stopped)'); expect('p2l: end', rd('w06-end'), '0.0 cm, 0.03°');
page.set('w06-metric', 'p2p'); page.set('w06-rot', 60); expect('rot 60: end ok', +rd('w06-end').split(' ')[0] < 5 ? 'ok' : rd('w06-end'), 'ok');
page.set('w06-rot', 65); expect('rot 65: end', rd('w06-end'), '127.4 cm, 59.49°'); expect('rot 65: residual', rd('w06-rms'), '115.7 cm'); expect('rot 65: overlap', rd('w06-ovl'), '7%');
page.set('w06-rot', 6); page.check('w06-trim', false); expect('untrimmed p2p: end', rd('w06-end').split(',')[0], '16.2 cm');
page.set('w06-metric', 'p2l'); page.check('w06-fork', true); expect('untrimmed p2l + forklift: end', rd('w06-end'), '6.0 cm, 3.07°');
expect('forklift beams in scan 2', W.L6.world('aisle', true).s2.filter(b => b.ok && b.id === W.L6.world('aisle', true).forkId).length, 22);
page.check('w06-trim', true); expect('trimmed p2l + forklift: end', rd('w06-end').split(',')[0], '0.4 cm');
page.check('w06-fork', false); page.set('w06-metric', 'p2p'); expect('aisle: weakest', rd('w06-weak'), 'along the aisle · 1.5%');
page.set('w06-scene', 'corridor');
expect('corridor: end', rd('w06-end').split(',')[0], '30.5 cm'); expect('corridor: residual', rd('w06-rms'), '4.2 cm'); expect('corridor: overlap', rd('w06-ovl'), '86%');
expect('corridor: weakest', rd('w06-weak'), 'along the aisle · 0.014%');
// basin edges (p2p, trimmed, 0.30 m): −70 … +60 succeed, −71 and +61 do not
const ok = (rot, m) => { const Wd = W.L6.world('aisle', false), r = W.L6.run(Wd, rot, 0.3, m, 0.9), e = r.err[r.err.length - 1]; return e.dt < 0.05 && e.da < 1 * DEG; };
expect('basin: -70 ok', ok(-70, 'p2p') ? 'yes' : 'no', 'yes'); expect('basin: -71 fails', ok(-71, 'p2p') ? 'yes' : 'no', 'no');
expect('basin: +60 ok', ok(60, 'p2p') ? 'yes' : 'no', 'yes'); expect('basin: +61 fails', ok(61, 'p2p') ? 'yes' : 'no', 'no');
const rr = (W.L6.weakest(W.L6.world('aisle', false), W.L6.world('aisle', false).Ts).ratio) / (W.L6.weakest(W.L6.world('corridor', false), W.L6.world('corridor', false).Ts).ratio);
expect('aisle / corridor weakest-direction ratio (about 100×)', rr, 100, 15);
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
