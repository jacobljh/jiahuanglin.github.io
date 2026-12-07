'use strict';
/* probe 2: the regime without a detector: coast collision, and "perfect perception" (decide at the first frame with >= 6 px^2 visible), by stratum, for several (v0, a, tau). */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l11_episode.js'));
const N = +(process.argv[2] || 300), world = L.programWorld('bbba'), mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const cfgs = JSON.parse(process.argv[3] || '[[5,3,0.4],[6,3,0.4],[7,3,0.4],[8,3,0.4],[6,2.5,0.4],[8,3,0.4]]');
for (const [v0, a, tau] of cfgs) {
  const sh = L.shuttle({ v0, a, tau }), rows = [[], [], [], []], t0 = Date.now();
  for (let i = 0; i < N; i++) {
    const sit = L.situation(world, 21000000 + i, sh), kEnd = Math.floor((sit.z0 - sit.r) / v0 / 0.1), ks = L.firstSeen(sit, kEnd);
    const c = L.outcome(sit, Infinity, sh), p = L.outcome(sit, ks < 0 ? Infinity : ks * 0.1 + tau, sh);
    rows[L.binOf(sit.z0)].push({ coast: +c.collision, perfect: +p.collision, seen: ks >= 0, ks, dl: L.deadline(sit, sh) });
  }
  const all = [].concat(...rows);
  console.log(JSON.stringify({ v0, a, tau, dStop: +L.dStop(sh).toFixed(1), coast: +mean(all.map((e) => e.coast)).toFixed(3), perfect: +mean(all.map((e) => e.perfect)).toFixed(3),
    rows: rows.map((r) => ({ n: r.length, coast: +mean(r.map((e) => e.coast)).toFixed(2), perfect: +mean(r.map((e) => e.perfect)).toFixed(2), ks: +mean(r.filter((e) => e.ks >= 0).map((e) => e.ks)).toFixed(1), dl: +mean(r.map((e) => e.dl)).toFixed(2) })), sec: (Date.now() - t0) / 1000 }));
}
