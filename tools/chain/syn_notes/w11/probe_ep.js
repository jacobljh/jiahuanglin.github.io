'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js'));
require(path.join(root, 'tables.js')); require(path.join(root, 'l06_rare.js')); require(path.join(root, 'l06_data.js'));
const L = require(path.join(root, 'l11_episode.js')); require(path.join(root, 'l11_data.js'));
const D = SV.L11;
let calls = 0; const fm = SV.featureMap; SV.featureMap = function (x) { calls++; return fm.apply(this, arguments); };
const world = L.programWorld('bbba'), sh = L.shuttle(), m = D.models.bbba, M = { dim: SV.DIM, w: m.w, mu: m.mu, sd: m.sd, thr: m.thr };
console.log('DIM', SV.DIM, 'CAM', JSON.stringify(SV.CAM));
for (const z of [14, 20, 30]) {
  const seed = D.live[z][0]; let t = Date.now(); const sit = L.situation(world, seed, sh); const t1 = Date.now() - t;
  t = Date.now(); calls = 0; const ep = L.episode(world, M, { thr: M.thr, m: 2, n: 3 }, seed, { sit, sh, full: true }); const t2 = Date.now() - t, c2 = calls;
  t = Date.now(); calls = 0; const ep2 = L.episode(world, M, { thr: M.thr, m: 2, n: 3 }, seed, { sit, sh, full: true }); const t3 = Date.now() - t, c3 = calls;
  console.log('z', z, 'situation ms', t1, '| episode full first', t2, 'ms,', c2, 'featureMaps | again', t3, 'ms,', c3, '| frames', ep.scores.length, 'z0', sit.z0.toFixed(1));
}
