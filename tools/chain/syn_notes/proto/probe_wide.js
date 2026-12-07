'use strict';
/* lead probe: does randomising the light wider than the street's range cost accuracy?  node probe_wide.js '{"s":2,"N":1600,"seed":1}' */
const path = require('path');
const L = require(path.resolve(__dirname, '../../verify/engine/syn_lab.js'));
const { SV, canonPipe } = L;
const spec = JSON.parse(process.argv[2]);
const s = spec.s, N = spec.N || 1600, seed = spec.seed || 1;
const pipe = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'a', look: 'b', sensor: 'b', label: 'a' });
const R = SV.REAL.look, lim = { sunEl: [0, 90], sunAz: [-180, 180], amb: [0.02, 0.95], lum: [0.01, 3], ground: [0.02, 0.9], stripe: [0, 0.8] };
['sunEl', 'sunAz', 'amb', 'lum', 'ground', 'stripe'].forEach((k) => {
  const lo = R[k][0], hi = R[k][1], c = (lo + hi) / 2, h = (hi - lo) / 2;
  let a = c - s * h, b = c + s * h;
  if (lim[k]) { a = Math.max(lim[k][0], a); b = Math.min(lim[k][1], b); }
  pipe.look[k] = [a, b];
});
const t0 = Date.now();
const r = canonPipe(pipe, N, seed, 'wide' + s).result;
console.log(JSON.stringify({ s, N, seed, look: pipe.look, realMiss: r.realMiss, realAUC: r.realAUC, ownMiss: r.ownMiss, logsAlarm: r.logsAlarm, domAUC: r.domAUC, sec: (Date.now() - t0) / 1000 }));
