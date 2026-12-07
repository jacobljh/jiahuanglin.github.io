#!/usr/bin/env node
/* engine_tests/flatland_3d.js — tests for the flatland.js additions of the 3D rewrite (FL.lens, FL.rayHit, FL.renderCam,
 * FL.runs, FL.diffCount, FL.warehouse, FL.robot, FL.outline).  Run from the repo root: node tools/vision_qa/engine_tests/flatland_3d.js */
'use strict';
const path = require('path');
const FL = require(path.resolve(__dirname, '../../../all_lessons/computer_vision_3d/flatland.js'));
let bad = 0;
function ok(cond, msg) { if (!cond) { bad++; console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }
const PI = Math.PI;
// lens: with cx = W/2 and no distortion it is exactly the old pinhole
const cam = FL.camera({ x: 0.3, z: -0.2, a: 1.2, f: 640, W: 1280 }), lc = FL.lens.camera({ x: 0.3, z: -0.2, a: 1.2, f: 640, W: 1280 });
let d = 0; for (let u = 0.5; u < 1280; u += 31) { const a = FL.pixelRay(cam, u), b = FL.lens.ray(lc, u); d = Math.max(d, Math.abs(a.dx - b.dx) + Math.abs(a.dz - b.dz)); }
ok(d < 1e-12, 'lens.ray == pixelRay when cx = W/2, k = 0');
ok(Math.abs(FL.project(cam, 1.1, 3.4).u - FL.lens.project(lc, 1.1, 3.4).u) < 1e-9, 'lens.project == project when cx = W/2, k = 0');
let e = 0; for (let x = -1.3; x <= 1.3; x += 0.05) e = Math.max(e, Math.abs(FL.lens.undistort(FL.lens.distort(x, -0.12, 0.01), -0.12, 0.01) - x));
ok(e < 1e-10, 'undistort inverts distort over the usable field');
const dc = FL.lens.camera({ x: 0, z: 0, a: PI / 2, f: 612, W: 1280, cx: 652, k1: -0.12 });
let rt = 0; for (let u = 5; u < 1280; u += 40) { const r = FL.lens.ray(dc, u); rt = Math.max(rt, Math.abs(FL.lens.project(dc, r.dx * 3, r.dz * 3).u - u)); }
ok(rt < 1e-8, 'lens.project(lens.ray(u)) returns u (distorted camera)');
ok(FL.lens.moved(dc, 0.1, 0, 0).k1 === -0.12 && FL.lens.moved(dc, 0.1, 0, 0).cx === 652, 'lens.moved keeps cx and k1');
// exact ray casting agrees with sphere tracing
const sc = FL.scenes.warehouse();
let mism = 0, dz = 0;
for (let k = 0; k < 400; k++) {
  const a = PI / 2 - 0.7 + 1.4 * k / 399, h1 = FL.rayHit(sc, 0, 0, Math.cos(a), Math.sin(a)), h2 = FL.raycast(sc, 0, 0, Math.cos(a), Math.sin(a));
  if (h1.id !== h2.id) mism++; else if (h1.hit) dz = Math.max(dz, Math.abs(h1.t - h2.t));
}
ok(mism <= 4, 'rayHit and raycast hit the same shape (' + mism + ' edge disagreements of 400)');
ok(dz < 0.03, 'rayHit and raycast agree on distance (max ' + dz.toFixed(4) + ' m, sphere tracing is approximate)');
const hb = FL.rayHit({ shapes: [FL.box(0, 5, 1, 0.5, [1, 1, 1])] }, 0, 0, 0, 1);
ok(Math.abs(hb.t - 4.5) < 1e-12 && hb.nz === -1, 'box hit: exact distance and outward face normal');
const hc = FL.rayHit({ shapes: [FL.circle(0, 5, 1, [1, 1, 1])] }, 0, 0, 0, 1);
ok(Math.abs(hc.t - 4) < 1e-12 && Math.abs(hc.nz + 1) < 1e-12, 'circle hit: exact distance and normal');
// the scale invariance lesson 1 relies on: a box scaled about the camera centre paints identical pixels
const mk = (Z) => FL.renderCam(FL.scenes.warehouse({ parcels: [{ x: -0.1 * Z, z: Z + 0.1 * Z, w: 0.2 * Z, d: 0.2 * Z, name: 'p' }] }), lc.a === 1.2 ? FL.lens.camera({ x: 0, z: 0, a: PI / 2, f: 640, W: 1280 }) : lc, { ss: 2 });
const A = mk(1.5);
ok([1.0, 3.0, 6.5].every((Z) => FL.diffCount(A, mk(Z)) === 0), 'a parcel scaled along its ray changes 0 pixels');
const runs = FL.runs(A, FL.warehouse.find(FL.scenes.warehouse({ parcels: [{ x: 0, z: 1, w: 0.1, name: 'p' }] }), 'p'));
ok(runs.length === 1 && runs[0].i0 === 512 && runs[0].i1 === 640, 'runs: the parcel spans pixels 512..639');
// warehouse layout
ok(FL.warehouse.find(sc, 'pillar') >= 0 && FL.warehouse.find(sc, 'charging dock') >= 0, 'warehouse has a pillar and a dock');
ok(sc.shapes.every((s) => !!s.mat), 'every warehouse shape has a material tag');
ok(sc.shapes.every((s) => s.type !== 'box' || FL.sdf({ shapes: [s] }, 0, 0.5) > 0), 'nothing overlaps the aisle start (0, 0.5)');
let inAisle = 0; for (const s of sc.shapes) if (s.type === 'box' && Math.abs(s.x) < 1.45 && s.z > 1.9 && s.z < 14) inAisle++;
ok(inAisle === 0, 'the main aisle |x| < 1.5 is clear between the racks');
const sc2 = FL.scenes.warehouse({ person: { x: 0.5, z: 6 }, forklift: { x: -0.5, z: 10 }, parcels: [{ x: 0, z: 3, w: 0.3 }] });
ok(sc2.shapes.length === sc.shapes.length + 3, 'options add a person, a forklift and a parcel');
// robot
const fc = FL.robot.front({ x: 0, z: -0.35, a: PI / 2 });
ok(Math.abs(fc.x) < 1e-12 && Math.abs(fc.z) < 1e-12 && fc.f === 640 && fc.W === 1280, 'front camera at the front edge, f 640, W 1280');
const st = FL.robot.stereo({ x: 0, z: 0, a: PI / 2 });
ok(Math.abs(st.R.x - st.L.x - 0.12) < 1e-12 && st.L.f === 700, 'stereo pair: right camera 0.12 m to the right, f 700');
const cp = FL.robot.camPose(fc);
ok(Math.abs(cp.z + 0.35) < 1e-12, 'camPose inverts front');
// outlines
const ob = FL.outline(FL.box(1, 2, 0.5, 0.25, [1, 1, 1]), 12);
ok(ob.every((p) => Math.abs(FL.sdfShape(FL.box(1, 2, 0.5, 0.25, [1, 1, 1]), p.x, p.z)) < 1e-12), 'outline points lie on the box boundary');
console.log(bad ? 'FAIL ' + bad : 'OK');
process.exit(bad ? 1 : 0);
