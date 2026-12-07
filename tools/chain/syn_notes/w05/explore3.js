// explore3.js — pool statistics: population values of the ruler's case table, error vs n, the rare case
const path = require('path');
const dir = path.join(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); const L = require(path.join(dir, 'l05_cases.js'));
const t0 = Date.now(); const POOL = 24000;
const rec = [];            // per frame: ruler (or null), exam flag, close flag
for (let i = 0; i < POOL; i++) {
  const fr = SV.sample(SV.REAL, 15000000 + i);
  const R = L.ruler(L.labelSample(fr));
  rec.push({ R: R, close: L.isClose(fr.scene), ped: !!fr.scene.ped, ztrue: fr.scene.ped ? fr.scene.ped.parts[0].z : 0, mode: fr.mode, exam: fr.y && fr.area >= 6, area: fr.area });
}
console.log('pool', POOL, 'frames in', ((Date.now() - t0) / 1000).toFixed(1), 's');
const T = L.tally(rec.map((r) => r.R));
console.log('population (ruler) share per cell', T.share.map((x) => (100 * x).toFixed(1)).join(' '), ' n exam', T.n);
console.log('beyond16', (100 * L.beyond(T.share)).toFixed(1), 'step', (100 * L.stepShare(T.share)).toFixed(1));
const closeFrames = rec.filter((r) => r.close).length, closeExam = rec.filter((r) => r.close && r.exam).length;
console.log('close step-out frames', closeFrames, '=> 1 in', (POOL / closeFrames).toFixed(0), ' counted by the exam', closeExam);
// program q
function progQ(pipe, n, seed0) { const fr = SV.makeSet(pipe, n, seed0); return L.tally(L.rulers(fr)); }
const q0 = progQ(SV.hybrid(SV.SIM0, SV.REAL, { scene: 'a', look: 'a', sensor: 'a', label: 'a' }), 6000, 15100000);
console.log('q abba', q0.share.map((x) => (100 * x).toFixed(1)).join(' '), 'n', q0.n);
console.log('coverage(floor 1%)', (100 * L.coverage(T.share, q0.share, 0.01)).toFixed(1), ' exact truth (open & z<=16) from pool:', (100 * rec.filter((r) => r.exam && r.mode === 'open' && r.ztrue <= 16).length / T.n).toFixed(1));
// error vs n using disjoint blocks
const ns = [25, 50, 100, 200, 400, 800];
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const quant = (a, p) => { const s = a.slice().sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
ns.forEach((n) => {
  const K = Math.floor(POOL / n), cov = [], bey = [], stp = [], zh = [], zl = [], absent = 0; let ab = 0, nfound = [];
  for (let k = 0; k < K; k++) {
    const blk = rec.slice(k * n, (k + 1) * n), t = L.tally(blk.map((r) => r.R));
    cov.push(L.coverage(t.share, q0.share, 0.01)); bey.push(L.beyond(t.share)); stp.push(L.stepShare(t.share));
    const est = L.estimate(blk.map((r) => r.R), { bias: -0.225, kappa: 0.7 }); zh.push(est.zhi); zl.push(est.zlo);
    const c = blk.filter((r) => r.close).length; nfound.push(c); if (c === 0) ab++;
  }
  console.log('n', String(n).padStart(3), 'K', K, ' cover mean', (100 * mean(cov)).toFixed(1), 'sd', (100 * sd(cov)).toFixed(1), '10-90', (100 * quant(cov, 0.1)).toFixed(0) + '-' + (100 * quant(cov, 0.9)).toFixed(0),
    '| beyond sd', (100 * sd(bey)).toFixed(1), '| step mean', (100 * mean(stp)).toFixed(1), 'sd', (100 * sd(stp)).toFixed(1), '| zhi mean', mean(zh).toFixed(1), 'q10', quant(zh, 0.1).toFixed(1), '| zlo mean', mean(zl).toFixed(1),
    '| P(no close step-out)', (ab / K).toFixed(3), 'formula', Math.pow(1 - closeFrames / POOL, n).toFixed(3));
});
