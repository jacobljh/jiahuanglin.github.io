// E1: learning curves.  Train on SIM0 (and on REAL for reference), test on SIM0 and REAL.
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const slices = (te,sc,thr)=>{ const r=(lo,hi)=>{ let k=0,n=0; te.forEach((s,i)=>{ if(s.y&&s.area>=lo&&s.area<hi){n++; if(sc[i]>thr)k++;} }); return n?k/n:NaN; }; return {sliver:r(1,6), partial:r(6,15), full:r(15,1e9)}; };
const fa=(te,sc,thr)=>{ let k=0,n=0; te.forEach((s,i)=>{ if(!s.y){n++; if(sc[i]>thr)k++;} }); return k/n; };
const simTest=SV.makeSet(SV.SIM0,600,900000), realTest=SV.makeSet(SV.REAL,1000,800000), simVal=SV.makeSet(SV.SIM0,400,700000), realVal=SV.makeSet(SV.REAL,600,600000);
const thrOf=(m,val)=>SV.thrAtFPR(SV.scoreSet(m,val).filter((_,i)=>!val[i].y),0.05);
console.log('train  N  | sim->simTest AUC | sim->real AUC, thr@sim5%: full recall, FA | real-trained: AUC full recall @its thr');
for (const N of [100,200,400,800,1600]) {
  const t0=Date.now();
  const m=SV.train(SV.makeSet(SV.SIM0,N,1)); const a=SV.scoreSet(m,simTest), b=SV.scoreSet(m,realTest), thr=thrOf(m,simVal);
  const mr=SV.train(SV.makeSet(SV.REAL,N,1)); const c=SV.scoreSet(mr,realTest), thrr=thrOf(mr,realVal);
  const sl=slices(realTest,b,thr), slr=slices(realTest,c,thrr);
  console.log(String(N).padEnd(6),'| simAUC',SV.auc(a.filter((_,i)=>simTest[i].y),a.filter((_,i)=>!simTest[i].y)).toFixed(3),'| realAUC',SV.auc(b.filter((_,i)=>realTest[i].y),b.filter((_,i)=>!realTest[i].y)).toFixed(3),'full',sl.full.toFixed(2),'part',sl.partial.toFixed(2),'FA',fa(realTest,b,thr).toFixed(2),
   '| REAL-trained AUC',SV.auc(c.filter((_,i)=>realTest[i].y),c.filter((_,i)=>!realTest[i].y)).toFixed(3),'full',slr.full.toFixed(2),'part',slr.partial.toFixed(2),'FA',fa(realTest,c,thrr).toFixed(2), ((Date.now()-t0)/1000).toFixed(0)+'s');
}
