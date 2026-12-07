const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
function evalSet(model,set){ const sc=SV.scoreSet(model,set); return {sc, auc:auc(set,sc)}; }
function recallAt(set, sc, thr){ let k=0,n=0; set.forEach((s,i)=>{ if(s.y){ n++; if(sc[i]>thr)k++; }}); return k/n; }
function fprAt(set, sc, thr){ let k=0,n=0; set.forEach((s,i)=>{ if(!s.y){ n++; if(sc[i]>thr)k++; }}); return k/n; }
const simTest = SV.makeSet(SV.SIM0, 1500, 900000), realTest = SV.makeSet(SV.REAL, 2500, 800000);
const simVal = SV.makeSet(SV.SIM0, 1500, 700000), realVal=SV.makeSet(SV.REAL, 1500, 600000);
console.log('N     sim->sim AUC | sim->real AUC  rec@simthr fpr@simthr | real->real AUC rec@1%');
for (const N of [50,100,200,500,1000,2000,4000]) {
  const tr = SV.makeSet(SV.SIM0, N, 1);
  const m = SV.train(tr);
  const a = evalSet(m, simTest), b = evalSet(m, realTest);
  const vs = SV.scoreSet(m, simVal); const thr = SV.thrAtFPR(vs.filter((_,i)=>!simVal[i].y), 0.01);
  const trr = SV.makeSet(SV.REAL, N, 1);
  const mr = SV.train(trr); const c = evalSet(mr, realTest);
  const vr = SV.scoreSet(mr, realVal); const thr2 = SV.thrAtFPR(vr.filter((_,i)=>!realVal[i].y), 0.01);
  console.log(String(N).padEnd(5), a.auc.toFixed(3), '      |', b.auc.toFixed(3), '        ', recallAt(realTest,b.sc,thr).toFixed(3), '    ', fprAt(realTest,b.sc,thr).toFixed(3), '  |', c.auc.toFixed(3), '   ', recallAt(realTest,c.sc,thr2).toFixed(3), 'fpr', fprAt(realTest,c.sc,thr2).toFixed(3));
}
