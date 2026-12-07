// pilot 2: the weight of a real frame in the mixture (seed 1): CF at M = 200 and 800, F at M = 200; exam on the lab's big sets
const path = require('path'); const D = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const lab = require('../../verify/engine/syn_lab.js'); const SV = lab.SV; require(D + '/evidence.js');
const L3 = require(D + '/l03_camera.js'), L4 = require(D + '/l04_light.js'), L5 = require(D + '/l05_cases.js'); require(D + '/l05_data.js');
const L = require(D + '/l10_reality.js');
const R = lab.real();
function exam(model) {
  const sT = SV.scoreSet(model, R.test), sV = SV.scoreSet(model, R.val);
  const thr = SV.thrAtFPR(sV.filter((_, i) => !R.val[i].y), SV.EXAM.fa);
  return SV.exam(R.test, sT, { thr }).miss;
}
const s = 1, r = 0, N = 1600, out = (k, o) => console.log(k, JSON.stringify(o));
const jobs = [['CF', 200, [1, 4, 8, 32, 128]], ['CF', 800, [0.5, 1, 2, 8, 32]], ['F', 200, [8, 32, 128]]];
for (const [kind, M, ws] of jobs) {
  const ev = L.evidence(r, M), cal = L.calibrate(ev);
  const real = ev.labelled;
  const syn = kind === 'CF' ? SV.makeSet(cal.pipe, N, L.SEED.train) : SV.makeSet(SV.SIM0, N, L.SEED.train);
  const res = {};
  for (const w of ws) res['w=' + w] = +(100 * exam(L.trainMix(syn, real, { seed: s, wReal: w }))).toFixed(1);
  out(kind + ' M=' + M + ' (balance w=' + (N / M) + ')', res);
}
