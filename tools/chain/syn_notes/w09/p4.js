'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const W = 96, H = 24;
function stat(rec, sh, sv, wmin) {
  const cov = rec.cov, id = rec.id, ped = rec.pedId; const pm = new Uint8Array(W*H), cs = new Uint8Array(W*H); let nP = 0; const rowP = new Int32Array(H);
  for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const q = v*W+u; if (id[q] === ped) { pm[q] = 1; rowP[v]++; nP++; } const us = u - sh, vs = v - sv; if (us >= 0 && us < W && vs >= 0 && vs < H && cov[vs*W+us] > 0) cs[q] = 1; }
  if (!nP) return null; let bad = 0, rowsUsed = 0;
  for (let v = 0; v < H; v++) { if (rowP[v] < wmin) continue; rowsUsed++;
    for (let u = 0; u < W; u++) { const q = v*W+u; if (pm[q] && !cs[q]) bad++; if (cs[q]) { let near = 0; for (let a = Math.max(0, v-1); a <= Math.min(H-1, v+1) && !near; a++) for (let b = Math.max(0, u-1); b <= Math.min(W-1, u+1); b++) if (pm[a*W+b]) { near = 1; break; } if (!near) bad++; } } }
  return { bad, rowsUsed };
}
for (const wmin of [2, 3]) for (const name of ['aaaa', 'bbba']) {
  const pipe = SV.hybrid(SV.SIM0, SV.REAL, name === 'aaaa' ? {scene:'a',look:'a',sensor:'a',label:'a'} : {scene:'b',look:'b',sensor:'b',label:'a'});
  let cleanBad = 0, tot = 0, used = 0, nped = 0, det = { r1: 0, d1: 0, r2: 0 }, N = 0;
  for (let i = 0; i < 9000; i++) { const rec = L.make(pipe, L.seedsOf(19000000 + i)); N++; if (rec.pedId < 0) continue; nped++; const c0 = stat(rec, 0, 0, wmin); if (!c0) continue; if (c0.rowsUsed === 0) continue; used++; if (c0.bad > 0) cleanBad++;
    const r1 = stat(rec, 1, 0, wmin), d1 = stat(rec, 0, 1, wmin), r2 = stat(rec, 2, 0, wmin); if (r1.bad > 0) det.r1++; if (d1.bad > 0) det.d1++; if (r2.bad > 0) det.r2++; }
  console.log('wmin', wmin, name, 'frames', N, 'ped', nped, 'checkable', used, '(' + (used / N).toFixed(3) + ' of frames)', 'clean FA', cleanBad, 'detect right1', (det.r1/used).toFixed(3), 'down1', (det.d1/used).toFixed(3), 'right2', (det.r2/used).toFixed(3), 'c per frame right1', (det.r1/N).toFixed(3));
}
