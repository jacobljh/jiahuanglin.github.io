'use strict';
/* w04 prototype 3: where does the program's own miss rate come from at s = 1.5?  By lum and CNR bins, using the seed-1 model of the sweep. */
const fs = require('fs'), path = require('path');
const dir = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(dir, 'street.js')); require(path.join(dir, 'evidence.js')); const L = require(path.join(dir, 'l04_light.js'));
const s = +process.argv[2] || 1.5, n = +process.argv[3] || 500;
const res = JSON.parse(fs.readFileSync(path.join(__dirname, 'results', 'width-' + s + '-1.json'), 'utf8')), model = res.model, thr = res.thrOwn;
const pipe = L.program(L.scaleLook(SV.REAL.look, s));
const rows = [], neg = [];
for (let i = 0; i < n; i++) {
  const f = L.relight(pipe, 700000 + i, 700000 + i, 700000 + i);                                   // the simVal seeds: the same frames the lab's own exam uses
  const sc = SV.score(model, f.x).s;
  if (f.y && f.area >= 6) rows.push({ lum: f.look.lum, cnr: L.cnr(f), sc, miss: sc <= thr, area: f.area });
  else if (!f.y) neg.push({ lum: f.look.lum, sc });
}
const bin = (arr, key, edges, lab) => edges.slice(0, -1).map((e, k) => { const a = arr.filter((r) => r[key] >= e && r[key] < edges[k + 1]); return lab + '[' + e + ',' + edges[k + 1] + '): n=' + a.length + ' miss=' + (a.length ? (100 * a.filter((r) => r.miss).length / a.length).toFixed(0) : '-') + '%'; });
console.log('s', s, 'thrOwn', thr, 'ped n', rows.length, 'own miss', (100 * rows.filter((r) => r.miss).length / rows.length).toFixed(1) + '%', 'table ownMiss', (100 * res.ownMiss).toFixed(1));
console.log(bin(rows, 'lum', [0, 0.05, 0.1, 0.2, 0.4, 0.8, 3], 'lum').join('\n'));
console.log(bin(rows, 'cnr', [0, 3.6, 8, 15, 30, 60, 1000], 'cnr').join('\n'));
const fa = (e0, e1) => { const a = neg.filter((r) => r.lum >= e0 && r.lum < e1); return 'neg lum[' + e0 + ',' + e1 + ') n=' + a.length + ' alarm=' + (a.length ? (100 * a.filter((r) => r.sc > thr).length / a.length).toFixed(0) : '-') + '%'; };
console.log([[0, 0.05], [0.05, 0.1], [0.1, 0.2], [0.2, 0.4], [0.4, 0.8], [0.8, 3]].map((e) => fa(e[0], e[1])).join('\n'));
