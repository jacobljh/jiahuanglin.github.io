// diagnostic: where does the fine-tuning gain of the calibrated program come from?  afternoon 1, M = 50
const path = require('path'); const D = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const lab = require('../../verify/engine/syn_lab.js'); const SV = lab.SV;
['evidence.js', 'l03_camera.js', 'l04_light.js', 'l05_cases.js', 'l05_data.js'].forEach((f) => require(D + '/' + f));
const L = require(D + '/l10_reality.js'); const R = lab.real();
function exam(model) { const sT = SV.scoreSet(model, R.test), sV = SV.scoreSet(model, R.val); const thr = SV.thrAtFPR(sV.filter((_, i) => !R.val[i].y), SV.EXAM.fa); const e = SV.exam(R.test, sT, { thr }); return +(100 * e.miss).toFixed(1); }
const r = +process.argv[3] || 0, M = +process.argv[2] || 50, N = 1600;
const ev = L.evidence(r, M), cal = L.calibrate(ev), syn = SV.makeSet(cal.pipe, N, L.SEED.train + L.SEED.step * r);
const real = ev.labelled, negs = real.filter((f) => !f.y), poss = real.filter((f) => f.y);
console.log('M', M, 'real', real.length, 'with pedestrian', poss.length, 'free', negs.length);
const out = {};
const mix = (extra, w) => SV.train(syn.concat(extra), { seed: 1, weights: syn.map(() => 1).concat(extra.map(() => w)) });
out.C = exam(SV.train(syn, { seed: 1 })); console.log(JSON.stringify(out));
out.CF_all = exam(mix(real, N / M)); console.log(JSON.stringify(out));
out.CF_negOnly = exam(mix(negs, N / M)); console.log(JSON.stringify(out));
out.CF_posOnly = exam(mix(poss, N / M)); console.log(JSON.stringify(out));
const logs = ev.logs.slice(0, 200).map((f) => ({ x: f.x, cov: new Float32Array(SV.CAM.W * SV.CAM.H), y: 0 }));
out.C_logs200_w1 = exam(mix(logs, 1)); console.log(JSON.stringify(out));
out.C_logs200_w8 = exam(mix(logs, 8)); console.log(JSON.stringify(out));
