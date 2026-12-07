const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const C=SV.CAM, W=C.W, H=C.H, HW=W*H;
function t(label, f){ const t0=process.hrtime.bigint(); const r=f(); const ms=Number(process.hrtime.bigint()-t0)/1e6; console.log(label.padEnd(40), ms.toFixed(0)+' ms'); return r; }
function show(s){ // ascii luminance + mask
  for (let j=0;j<H;j++){ let a='', m=''; for(let i=0;i<W;i++){ const q=j*W+i; const v=(s.x[q]+s.x[HW+q]+s.x[2*HW+q])/3; a+=' .:-=+*#%@'[Math.min(9,Math.floor(v*9.99))]; const id=s.id[q]; const cls=id>=0?s.scene.insts[id].cls:'-'; m+= s.cov[q]>0.5?'P':({van:'v',wall:'w',pole:'|',tree:'t','-':' '}[cls]||(cls==='ped'?'p':'.')); } console.log(a+'  '+m); }
}
for (const [name,pipe,seed] of [['SIM0',SV.SIM0,3],['REAL',SV.REAL,5],['REAL emerge',SV.REAL,9]]) {
  const want = name==='REAL emerge'?{ped:true,mode:'emerge'}:undefined;
  const s=SV.sample(pipe,seed,want); console.log(name,'y',s.y,'area',s.area.toFixed(1),'mode',s.mode,'insts',s.scene.insts.map(o=>o.cls).join(',')); show(s);
}
const real = t('makeSet REAL 400', ()=>SV.makeSet(SV.REAL,400,1000));
const sim = t('makeSet SIM0 400', ()=>SV.makeSet(SV.SIM0,400,1));
const m = t('train SIM0 400', ()=>SV.train(sim));
const sc1 = t('score SIM0-heldout 400', ()=>{const h=SV.makeSet(SV.SIM0,400,50000); return {h, sc:SV.scoreSet(m,h)};});
const sc2 = t('score REAL 400', ()=>SV.scoreSet(m, real));
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
console.log('AUC sim->sim', auc(sc1.h, sc1.sc).toFixed(3), ' AUC sim->real', auc(real, sc2).toFixed(3));
