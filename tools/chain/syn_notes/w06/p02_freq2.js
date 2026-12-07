'use strict';
// close step-out frequency with the same scene stream SV.sample uses; then render those frames to see how many "count".
const path = require('path');
const SV = require(path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new/street.js'));
const cfg = SV.REAL.scene;
const N = 1000000, S0 = 10000000;
const seeds = [];
let t0 = Date.now();
for (let i = 0; i < N; i++) {
  const sc = SV.drawScene(cfg, SV.stream(S0 + i, 'scene'));
  if (sc.ped && sc.mode === 'emerge' && sc.ped.parts[0].z < 12) seeds.push(S0 + i);
}
console.log('scene-level R:', seeds.length, 'one in', (N / seeds.length).toFixed(1), 'ms', Date.now() - t0);
let y1 = 0, a6 = 0, a1 = 0, rel = 0, both = 0; const areas = [], fr = [];
for (const s of seeds) {
  const f = SV.sample(SV.REAL, s);
  if (f.y) y1++;
  if (f.area >= 6) a6++;
  if (f.area >= 1) a1++;
  if (f.area >= 0.15 * f.full) rel++;
  if (f.y && f.area >= 6) both++;
  areas.push(f.area); fr.push(f.area / f.full);
}
areas.sort((a, b) => a - b); fr.sort((a, b) => a - b);
const q = (a, p) => a[Math.floor(p * (a.length - 1))];
console.log(JSON.stringify({ n: seeds.length, area_ge1: a1, area_ge6: a6, y_street: y1, frac_ge15: rel, exam: both,
  oneInExam: N / both, oneInY: N / y1, oneInA6: N / a6, oneInA1: N / a1,
  areaQ: [0.1, 0.25, 0.5, 0.75, 0.9].map((p) => +q(areas, p).toFixed(2)), fracQ: [0.1, 0.25, 0.5, 0.75, 0.9].map((p) => +q(fr, p).toFixed(3)), ms: Date.now() - t0 }));
