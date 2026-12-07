// pilot: R, F, C, CF at a few M for seed 1 (shape of the curves)
const path = require('path'); const D = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const lab = require('../../verify/engine/syn_lab.js'); const SV = lab.SV; require(D + '/evidence.js');
const L3 = require(D + '/l03_camera.js'), L4 = require(D + '/l04_light.js'), L5 = require(D + '/l05_cases.js'); require(D + '/l05_data.js');
const R = lab.real(); const cb = SV.L05.calib;
function exam(model) {
  const sT = SV.scoreSet(model, R.test), sV = SV.scoreSet(model, R.val);
  const thr = SV.thrAtFPR(sV.filter((_, i) => !R.val[i].y), SV.EXAM.fa);
  return SV.exam(R.test, sT, { thr }).miss;
}
const BASE = SV.SIM0;
function calibrated(M, s) {
  const kit = L3.kit(1, 40 + s), est = L3.calibrate(kit.flats, kit.edges, kit.logs);
  const logs = SV.evidence.logs(1000, 20100000 + 10000 * s), le = L4.estimate(logs);
  const pipe = { name: 'C', scene: SV.clone(SV.SIM0.scene), look: L4.estimatedLook(le, ['lum']), sensor: L3.camOf(est), label: SV.clone(SV.SIM0.label) };
  if (M > 0) {
    const fr = SV.real.labeled(M, 20200000 + 10000 * s), rs = L5.rulers(fr), e = L5.estimate(rs, { bias: cb.bias, kappa: cb.kappa });
    pipe.scene.z = [e.zlo, e.zhi]; pipe.scene.pEmerge = Math.round(1e6 * Math.min(1, e.pEmerge / pipe.scene.pVan)) / 1e6;
  }
  return pipe;
}
const s = 1, N = 1600;
const synBase = SV.makeSet(BASE, N, 20300000);
for (const M of [50, 200, 800]) {
  const real = SV.real.labeled(M, 20200000 + 10000 * s);
  const t0 = Date.now();
  const out = {};
  out.R = exam(SV.train(real, { seed: s }));
  const wF = N / M;
  out.F = exam(SV.train(synBase.concat(real), { seed: s, weights: synBase.map(() => 1).concat(real.map(() => wF)) }));
  out.F1 = exam(SV.train(synBase.concat(real), { seed: s }));
  const pipe = calibrated(M, s), synC = SV.makeSet(pipe, N, 20300000);
  out.C = exam(SV.train(synC, { seed: s }));
  out.CF = exam(SV.train(synC.concat(real), { seed: s, weights: synC.map(() => 1).concat(real.map(() => wF)) }));
  console.log('M', M, JSON.stringify(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, +(100 * v).toFixed(1)]))), 'z', pipe.scene.z.map(x => +x.toFixed(1)), 'pE', pipe.scene.pEmerge, 'sec', ((Date.now() - t0) / 1000).toFixed(0));
}
