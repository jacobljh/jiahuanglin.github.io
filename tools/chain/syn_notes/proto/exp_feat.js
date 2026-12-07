// How much of the 194-dim feature set matters?  Train on REAL (N=800) with column subsets; AUC + full-recall on REAL test.
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const dimFull=SV.DIM, NF=SV.NFILT;
// feature layout: for c in 0..2, si in 0..3, li in 0..3: bar (2 cols), step (2 cols) ; then 2 position cols
const colsOf=(pred)=>{ const cols=[]; let f=0; for(let c=0;c<3;c++) for(let si=0;si<4;si++) for(let li=0;li<4;li++){ for(const t of ['bar','step']){ if(pred(c,si,li,t)){ cols.push(2*f,2*f+1); } f++; } } cols.push(2*NF,2*NF+1); return cols; };
const variants={ 'all 194':()=>true, 'bars only':(c,si,li,t)=>t==='bar', 'lum only':(c)=>c===0, 'no L=3':(c,si,li)=>li>0, 'sig{0.8,1.8,2.7} L{3,11,15}':(c,si,li)=>[0,2,3].includes(si)&&[0,2,3].includes(li), 'sig{1.2,2.7} L{7,15}':(c,si,li)=>[1,3].includes(si)&&[1,3].includes(li) };
const tr=SV.makeSet(SV.REAL,800,1), te=SV.makeSet(SV.REAL,1000,800000), val=SV.makeSet(SV.REAL,600,600000);
// monkeypatch: train with column subset by wrapping featureMap
const origFM=SV.featureMap;
for (const [name,pred] of Object.entries(variants)) {
  const cols=colsOf(pred); const dimS=cols.length;
  SV.featureMap=function(x){ const keep=SV.DIM; SV.DIM=dimFull; const fm=origFM(x); SV.DIM=keep; const n=fm.nu*fm.nv, F=new Float32Array(n*dimS); for(let c=0;c<n;c++) for(let j=0;j<dimS;j++) F[c*dimS+j]=fm.F[c*dimFull+cols[j]]; return {F,nu:fm.nu,nv:fm.nv}; };
  const saveDIM=SV.DIM; SV.DIM=dimS;
  const t0=Date.now(); const m=SV.train(tr); const t1=Date.now();
  const sc=SV.scoreSet(m,te), sv=SV.scoreSet(m,val); const thr=SV.thrAtFPR(sv.filter((_,i)=>!val[i].y),0.05);
  let k=0,n=0; te.forEach((s,i)=>{ if(s.y&&s.area>=15){n++; if(sc[i]>thr)k++;} });
  console.log(name.padEnd(30),'dim',dimS,'AUC',SV.auc(sc.filter((_,i)=>te[i].y),sc.filter((_,i)=>!te[i].y)).toFixed(3),'full recall',(k/n).toFixed(2),'train',((t1-t0)/1000).toFixed(1)+'s');
  SV.DIM=saveDIM; SV.featureMap=origFM;
}
