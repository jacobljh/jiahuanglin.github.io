const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
const p=SV.clone(SV.REAL); p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8];
const te=SV.makeSet(p,800,800000);
for (const N of [300,1500,5000]) {
  const tr=SV.makeSet(p,N,1);
  for (const [label,o] of [['lam1 nneg12',{}],['lam0.1 nneg30',{lam:0.1,nneg:30}],['bank96',{bank:SV.bank(11,[[3,3],[7,3],[11,3],[5,5],[11,5],[15,3],[9,9],[15,7]],12)}]]) {
    const t0=Date.now(); const m=SV.train(tr,o); const sc=SV.scoreSet(m,te);
    console.log('N',N,label.padEnd(16),'AUC',auc(te,sc).toFixed(3),((Date.now()-t0)/1000).toFixed(1)+'s');
  }
}
