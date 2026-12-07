// probe_bg.js — one-seed probes: components of the scene stage on top of abba (label rule a).  node probe_bg.js <comp,comp|none|all> [seed] [N]
const path = require('path');
const lab = require(path.join(__dirname, '../../verify/engine/syn_lab.js'));
const SV = lab.SV;
const comp = (process.argv[2] || 'none'), seed = +process.argv[3] || 1, N = +process.argv[4] || 1600;
const pipe = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'a', look: 'b', sensor: 'b', label: 'a' });
const R = SV.REAL.scene, S = pipe.scene;
const list = comp === 'all' ? ['emerge', 'dist', 'body', 'van', 'clutter'] : comp === 'none' ? [] : comp.split(',');
list.forEach((c) => {
  if (c === 'emerge') S.pEmerge = R.pEmerge;
  if (c === 'dist') S.z = R.z.slice();
  if (c === 'body') { S.r = R.r.slice(); S.h = R.h.slice(); }
  if (c === 'van') { S.van = JSON.parse(JSON.stringify(R.van)); S.pVan = R.pVan; }
  if (c === 'clutter') { S.clutter = R.clutter; S.pRed = R.pRed; }
  if (c.indexOf('lam:') === 0) S.clutter = +c.slice(4);
  if (c.indexOf('red:') === 0) S.pRed = +c.slice(4);
});
const t0 = Date.now();
const r = lab.canonPipe(pipe, N, seed, comp).result;
console.log(JSON.stringify({ comp: comp, seed: seed, N: N, realMiss: r.realMiss, missOpen: r.missOpen, missEmerge: r.missEmerge, auc: r.realAUC, logs: r.logsAlarm, sec: +((Date.now() - t0) / 1000).toFixed(0) }));
