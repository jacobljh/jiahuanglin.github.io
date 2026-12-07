'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'});
const S = +process.argv[2] || 200, NS = 4, DET = process.argv[3] !== 'nodet';
for (const seed of [1, 2, 3]) {
  const t0 = Date.now(); const items = L.withFeat(L.siblings(pipe, S, NS, 19600000 + seed * 100000)); const tg = Date.now() - t0; let line = 'seed ' + seed + ' frames ' + items.length + ' gen ' + tg + 'ms | ';
  for (const kind of ['random', 'lineage']) { const sp = L.split(items, kind, seed); line += kind + ' [train ' + sp.train.length + ' test ' + sp.test.length + ']: ';
    for (const lr of L.LEARNERS) { if (lr === 'detector' && !DET) continue; const t1 = Date.now(); const a = L.leakAUC(items, sp, lr, seed); line += lr + ' ' + a.toFixed(3) + ' (' + (Date.now() - t1) + 'ms)  '; } line += '| '; }
  console.log(line);
}
