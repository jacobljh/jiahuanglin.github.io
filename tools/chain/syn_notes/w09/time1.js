'use strict';
const path = require('path');
const root = '/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV = require(path.join(root, 'street.js'));
const pipes = { aaaa: SV.hybrid(SV.SIM0, SV.REAL, {scene:'a',look:'a',sensor:'a',label:'a'}), bbba: SV.hybrid(SV.SIM0, SV.REAL, {scene:'b',look:'b',sensor:'b',label:'a'}), real: SV.REAL };
for (const k of Object.keys(pipes)) {
  const t0 = process.hrtime.bigint();
  const n = 200;
  let ped = 0;
  for (let i = 0; i < n; i++) { const r = SV.sample(pipes[k], 19000000 + i); if (r.y) ped++; }
  console.log(k, 'ms/frame', (Number(process.hrtime.bigint() - t0) / 1e6 / n).toFixed(2), 'ped', ped / n);
}
const t0 = process.hrtime.bigint();
const set = SV.makeSet(pipes.bbba, 160, 19100000);
const m = SV.train(set, {seed: 1});
console.log('train160 incl render ms', Number(process.hrtime.bigint() - t0) / 1e6);
const t1 = process.hrtime.bigint(); for (let i = 0; i < 100; i++) SV.score(m, set[i].x); console.log('score ms', Number(process.hrtime.bigint() - t1) / 1e6 / 100);
