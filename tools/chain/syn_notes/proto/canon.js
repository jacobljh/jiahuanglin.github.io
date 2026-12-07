// canon.js — the canonical experiment: train on a (hybrid) pipeline, grade on REAL.
//   node canon.js '{"pick":"aaaa","N":1600,"seed":1}'      pick = 4 letters for scene,look,sensor,label: a = SIM0, b = REAL
//   prints one JSON line.   NT = real test size (default 3000), NV = real val size (default 1500)
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const spec = JSON.parse(process.argv[2]);
const N = spec.N || 1600, seed = spec.seed || 1, NT = spec.NT || 3000, NV = spec.NV || 1500;
const pick = {}; ['scene', 'look', 'sensor', 'label'].forEach((k, i) => pick[k] = (spec.pick || 'aaaa')[i]);
const trainPipe = SV.hybrid(SV.SIM0, SV.REAL, pick);
const t0 = Date.now();
const train = SV.makeSet(trainPipe, N, SV.SEEDS.train + seed * 100000);
const m = SV.train(train, { seed: seed });
const tTrain = Date.now() - t0;
const realTest = SV.real.test(NT), realVal = SV.real.val(NV);
const sT = SV.scoreSet(m, realTest), sV = SV.scoreSet(m, realVal);
const exam = SV.exam(realTest, sT, { thr: SV.thrAtFPR(sV.filter((_, i) => !realVal[i].y), SV.EXAM.fa) });   // threshold from REAL val (10% FA)
// operating point carried over from the training domain's own validation set
const own = SV.makeSet(trainPipe, 800, SV.SEEDS.simVal), ownS = SV.scoreSet(m, own);
const thrOwn = SV.thrAtFPR(ownS.filter((_, i) => !own[i].y), SV.EXAM.fa);
const ownTest = SV.makeSet(trainPipe, 1500, SV.SEEDS.simTest), ownTS = SV.scoreSet(m, ownTest);
const ownExam = SV.exam(ownTest, ownTS, { thr: thrOwn });                                              // on its own domain, same threshold rule
const carried = SV.exam(realTest, sT, { thr: thrOwn });                                                 // the same threshold, on real
const logs = SV.real.logs(1000), sL = SV.scoreSet(m, logs), logsAlarm = SV.rate(sL, thrOwn);                // unlabelled frames: how often does the training-domain threshold alarm?
const byMode = (mode) => { let k = 0, n = 0; realTest.forEach((s, i) => { if (s.y && s.area >= SV.EXAM.minArea && s.mode === mode) { n++; if (sT[i] > exam.thr) k++; } }); return n ? 1 - k / n : null; };
console.log(JSON.stringify({ pick: spec.pick || 'aaaa', N: N, seed: seed,
  realMiss: +exam.miss.toFixed(4), realMissFull: +exam.missFull.toFixed(4), realMissPartial: +exam.missPartial.toFixed(4), realN: exam.n, realAUC: +exam.auc.toFixed(4), realFA: +exam.fa.toFixed(4),
  ownMiss: +ownExam.miss.toFixed(4), ownAUC: +ownExam.auc.toFixed(4), ownN: ownExam.n,
  carriedFA: +carried.fa.toFixed(4), logsAlarm: +logsAlarm.toFixed(4), missOpen: +byMode('open').toFixed(4), missEmerge: +byMode('emerge').toFixed(4), carriedMiss: +carried.miss.toFixed(4), secTrain: +(tTrain / 1000).toFixed(1), secAll: +((Date.now() - t0) / 1000).toFixed(1) }));
