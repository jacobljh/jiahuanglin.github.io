const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(root + '/street.js'); require(root + '/tables.js'); const L = require(root + '/l07_labels.js');
const rd = (n) => JSON.parse(fs.readFileSync(__dirname + '/jobs/' + n + '.json', 'utf8'));
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length; const f1 = (x) => (100 * x).toFixed(1);
const P = rd('ped'), c = P.cols, n = c.i.length;
const thr = SV.TABLES.models['swap@bbba'].thrReal, sc = P.existing['swap@bbba'].sc.map(Number);
const found = sc.map((s) => s > thr);
// readers: area, full
const rd2 = { lab: [c.a, c.f], fine: [c.a8, c.f8], ray: [c.a1, c.f], thr: [c.aT, c.f], filter: [c.aB, c.f] };
for (const [name, [A, F]] of Object.entries(rd2)) {
  let cnt = 0, miss = 0, flip = 0, flipIn = 0, flipOut = 0;
  for (let k = 0; k < n; k++) {
    const exam = c.a[k] >= 6 && c.a[k] >= 0.15 * c.f[k], me = A[k] >= 6 && A[k] >= 0.15 * F[k];
    if (me) { cnt++; if (!found[k]) miss++; }
    if (exam !== me) { flip++; if (me) flipIn++; else flipOut++; }
  }
  console.log(name.padEnd(7), 'counted', cnt, 'miss', f1(miss / cnt), 'flips', flip, '(in', flipIn, 'out', flipOut + ')');
}
// a few stats: share of exam peds with area8 vs area2 relative diff
let nE = 0, s = 0, mx = 0; for (let k = 0; k < n; k++) if (c.a[k] >= 6 && c.a[k] >= 0.15 * c.f[k]) { nE++; const d = Math.abs(c.a8[k] - c.a[k]); s += d; mx = Math.max(mx, d); }
console.log('exam peds', nE, 'mean |a8-a2|', (s / nE).toFixed(2), 'max', mx.toFixed(2));
// distance bins
let ch = 0, nn = 0, closeD = 0, closeR = 0;
for (let k = 0; k < n; k++) if (c.a[k] >= 6 && c.a[k] >= 0.15 * c.f[k]) { nn++; const r = L.footRange(c.x[k], c.z[k]); if (L.binOf(r) !== L.binOf(c.z[k])) ch++; if (c.z[k] < 12) closeD++; if (r < 12) closeR++; }
console.log('bin changes', ch, 'of', nn, f1(ch / nn), '%; close<12 by depth', closeD, 'by range', closeR);
// IoU
const ex = []; for (let k = 0; k < n; k++) if (c.a[k] >= 6 && c.a[k] >= 0.15 * c.f[k]) ex.push(k);
console.log('mean iou05', f1(mean(ex.map((k) => c.iou05[k]))), 'share <0.5', f1(ex.filter((k) => c.iou05[k] < 0.5).length / ex.length), ' iou10', f1(mean(ex.map((k) => c.iou10[k]))), 'share <0.5', f1(ex.filter((k) => c.iou10[k] < 0.5).length / ex.length));
// foot row error: z from jb
const zOfRow = (jb) => SV.CAM.f * SV.CAM.hc / (jb + 0.75 - SV.CAM.V0);
let e = 0, em = 0; ex.forEach((k) => { const z1 = zOfRow(c.jb[k]), z2 = zOfRow(c.jb05[k]); const d = Math.abs(z2 - z1) / z1; e += d; if (c.jb[k] !== c.jb05[k]) em++; });
console.log('foot row: mean |dz|/z', f1(e / ex.length), 'share with changed foot row', f1(em / ex.length));
// hidden count and amodal
console.log('area==0:', c.a.filter((v) => v === 0).length, ' a8==0:', c.a8.filter((v) => v === 0).length, ' a1==0:', c.a1.filter((v) => v === 0).length, 'f<6', c.f.filter((v) => v < 6).length);
// the 'sliver' by resolution: area2 vs area8 flips for ≥6 rule (a>=6 only)
let f6 = 0; for (let k = 0; k < n; k++) if ((c.a[k] >= 6) !== (c.a8[k] >= 6)) f6++; console.log('>=6 flips 2x2 vs 8x8:', f6, ' among peds with a in [3,10):', c.a.filter((v) => v >= 3 && v < 10).length);
