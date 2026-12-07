'use strict';
// how often does the street draw a close step-out (emerge, z < 12 m)?  10^6 scene draws, no rendering.
const path = require('path');
const SV = require(path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new/street.js'));
const cfg = SV.REAL.scene;
const N = 1000000;
let ped = 0, em = 0, close = 0, t0 = Date.now();
const bins = [0, 8, 10, 12, 14, 16, 20, 24, 40]; const hist = new Array(bins.length).fill(0);
for (let i = 0; i < N; i++) {
  const rng = SV.rng(10000000 + i);
  const sc = SV.drawScene(cfg, rng);
  if (!sc.ped) continue;
  ped++;
  if (sc.mode === 'emerge') { em++; const z = sc.ped.parts[0].z; if (z < 12) close++; let b = 0; while (b + 1 < bins.length && z >= bins[b + 1]) b++; hist[b]++; }
}
console.log(JSON.stringify({ N, ped, em, close, pClose: close / N, oneIn: N / close, pCloseGivenEmerge: close / em, ms: Date.now() - t0 }));
console.log(bins.map((b, i) => b + ':' + hist[i]).join(' '));
