// exp_scene.js — price each component of the scene stage: start from the program with the street's light, camera and label (abbb) and give it ONE component of the street's scene.
//   node exp_scene.js <components> [seed]     components: comma list of  emerge,dist,body,van,clutter  or  none | all
const path = require('path');
const lab = require(path.join(__dirname, '../../verify/engine/syn_lab.js'));
const SV = lab.SV;
const comp = (process.argv[2] || 'none'), seed = +process.argv[3] || 1, N = +process.argv[4] || 1600;
const pipe = SV.hybrid(SV.SIM0, SV.REAL, { scene: 'a', look: 'b', sensor: 'b', label: 'b' });
const R = SV.REAL.scene, S = pipe.scene;
const list = comp === 'all' ? ['emerge', 'dist', 'body', 'van', 'clutter'] : comp === 'none' ? [] : comp.split(',');
list.forEach((c) => {
  if (c === 'emerge') S.pEmerge = R.pEmerge;
  if (c === 'dist') S.z = R.z.slice();
  if (c === 'body') { S.r = R.r.slice(); S.h = R.h.slice(); }
  if (c === 'van') { S.van = JSON.parse(JSON.stringify(R.van)); S.pVan = R.pVan; }
  if (c === 'clutter') { S.clutter = R.clutter; S.pRed = R.pRed; }
});
const r = lab.canonPipe(pipe, N, seed, comp).result;
console.log(JSON.stringify({ comp: comp, seed: seed, N: N, realMiss: r.realMiss, missOpen: r.missOpen, missEmerge: r.missEmerge, auc: r.realAUC, logs: r.logsAlarm }));
