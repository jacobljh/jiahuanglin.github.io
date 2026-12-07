// real-only cells of afternoon 1 at several M, to compare with the weight sweep
const path = require('path'); const D = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const lab = require('../../verify/engine/syn_lab.js'); const SV = lab.SV;
const L = require(D + '/l10_reality.js'); const R = lab.real();
function exam(model) { const sT = SV.scoreSet(model, R.test), sV = SV.scoreSet(model, R.val); const thr = SV.thrAtFPR(sV.filter((_, i) => !R.val[i].y), SV.EXAM.fa); return SV.exam(R.test, sT, { thr }).miss; }
const out = {};
for (const M of [100, 200, 400, 800]) { const real = SV.real.labeled(M, L.SEED.labelled); out['R' + M] = +(100 * exam(SV.train(real, { seed: 1 }))).toFixed(1); console.log(JSON.stringify(out)); }
