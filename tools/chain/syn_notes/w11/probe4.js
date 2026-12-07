'use strict';
/* probe 4: the human-driver logs: naive vs stratified vs the truth. node probe4.js '{"n":2000,"v0":7}' */
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js'));
const L = require(path.join(root, 'l11_episode.js'));
const spec = JSON.parse(process.argv[2] || '{}'), n = spec.n || 2000, sh = L.shuttle(spec);
if (spec.A) { L.HUMAN.aMin = spec.A[0]; L.HUMAN.aMax = spec.A[1]; } if (spec.tauH) L.HUMAN.tau = spec.tauH;
const world = L.programWorld('bbba'), t0 = Date.now();
const logs = L.humanLogs(world, n, 23000000, { v0: sh.v0, a: sh.a, tau: sh.tau });
const mean = (a) => a.reduce((x, y) => x + y, 0) / (a.length || 1);
const br = logs.filter((e) => e.braked), nb = logs.filter((e) => !e.braked);
const out = { sec: (Date.now() - t0) / 1000, n, braked: br.length, naive: { braked: +mean(br.map((e) => +e.collision)).toFixed(3), notBraked: +mean(nb.map((e) => +e.collision)).toFixed(3) } };
out.naive.diff = +(out.naive.braked - out.naive.notBraked).toFixed(3);
out.bins = [0, 1, 2, 3].map((b) => {
  const x = logs.filter((e) => L.binOf(e.z0) === b), xb = x.filter((e) => e.braked), xn = x.filter((e) => !e.braked);
  return { b, n: x.length, pBraked: +(xb.length / x.length).toFixed(3), colB: xb.length ? +mean(xb.map((e) => +e.collision)).toFixed(3) : null, colN: xn.length ? +mean(xn.map((e) => +e.collision)).toFixed(3) : null,
    truthBrake: +mean(x.map((e) => +(e.braked ? e.collision : false))).toFixed(3), allBrakeCol: null, coast: +mean(x.map((e) => +e.coast)).toFixed(3), vB: +mean(xb.map((e) => e.vImpact)).toFixed(2), vC: +mean(xb.map((e) => e.coastV)).toFixed(2) };
});
// the truth: brake everybody (the human schedule) vs nobody, per situation; needs counterfactual onsets for non-braking drivers
const truth = { saved: 0, caused: 0, same: 0 };
const sh2 = L.shuttle(spec);
let cb = [[], [], [], []];
for (let i = 0; i < n; i++) {
  const sit = L.situation(world, 23000000 + i, sh2), drv = L.humanDriver(23000000 + i);
  const all = L.humanEpisode(sit, { A: 0, tau: drv.tau }, sh2);      // everybody notices
  const b = L.binOf(sit.z0); cb[b].push([+all.collision, +all.coast, all.vImpact, all.coastV]);
  if (all.collision && !all.coast) truth.caused++; else if (!all.collision && all.coast) truth.saved++; else truth.same++;
}
out.truth = truth;
out.truthBins = cb.map((x) => ({ n: x.length, allBrake: +mean(x.map((e) => e[0])).toFixed(3), coast: +mean(x.map((e) => e[1])).toFixed(3), effect: +(mean(x.map((e) => e[0])) - mean(x.map((e) => e[1]))).toFixed(3), vB: +mean(x.map((e) => e[2])).toFixed(2), vC: +mean(x.map((e) => e[3])).toFixed(2) }));
console.log(JSON.stringify(out));
