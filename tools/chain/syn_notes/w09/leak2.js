'use strict';
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(root + '/street.js'); const L = require(root + '/l09_factory.js');
const pipe = L.program('bbba');
const S = +process.argv[2] || 600, NS = +process.argv[3] || 4, KS = [1, 3, 10, 30, 100];
const acc = {};
for (const seed of [1, 2, 3]) {
  const items = L.withFeat(L.siblings(pipe, S, NS, 19700000 + seed * 10000));
  for (const kind of ['random', 'lineage']) { const sp = L.split(items, kind, seed); const tr = sp.train.map(i => ({ f: items[i].f, y: items[i].rec.y })), te = sp.test.map(i => items[i]);
    for (const k of KS) { const sc = L.knn(tr, te.map(t => ({ f: t.f })), k); const pos = [], neg = []; te.forEach((t, i) => (t.rec.y ? pos : neg).push(sc[i])); (acc[k + kind] = acc[k + kind] || []).push(SV.auc(pos, neg)); } }
  console.log('seed', seed, 'done');
}
const m = a => a.reduce((x, y) => x + y, 0) / a.length;
for (const k of KS) console.log('k', String(k).padStart(3), 'random', m(acc[k + 'random']).toFixed(3), 'lineage', m(acc[k + 'lineage']).toFixed(3), 'gap', (m(acc[k + 'random']) - m(acc[k + 'lineage'])).toFixed(3), 'per-seed gaps', acc[k + 'random'].map((a, i) => (a - acc[k + 'lineage'][i]).toFixed(2)).join(' '));
