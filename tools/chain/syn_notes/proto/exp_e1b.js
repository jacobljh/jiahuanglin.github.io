// E1b: learning curves, domain-calibrated thresholds (5% false alarms on each test domain's own negatives), miss rate of full pedestrians
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const [,, Nstr, seedStr] = process.argv; const N=+Nstr, seed=+seedStr||1;
const simTest=SV.makeSet(SV.SIM0,800,900000), realTest=SV.makeSet(SV.REAL,1200,800000);
const missAt=(set,sc,minA)=>{ const neg=sc.filter((_,i)=>!set[i].y), thr=SV.thrAtFPR(neg,0.05); let k=0,n=0; set.forEach((s,i)=>{ if(s.y&&s.area>=minA){n++; if(sc[i]>thr)k++;} }); return +(1-k/n).toFixed(3); };
const auc=(set,sc)=>+SV.auc(sc.filter((_,i)=>set[i].y),sc.filter((_,i)=>!set[i].y)).toFixed(3);
const m=SV.train(SV.makeSet(SV.SIM0,N,seed*1000+1)); const a=SV.scoreSet(m,simTest), b=SV.scoreSet(m,realTest);
console.log(JSON.stringify({N,seed,simMiss:missAt(simTest,a,1),simAUC:auc(simTest,a),realMiss:missAt(realTest,b,15),realAUC:auc(realTest,b)}));
