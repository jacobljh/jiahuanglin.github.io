const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
function t(label, f){ const t0=process.hrtime.bigint(); const r=f(); const ms=Number(process.hrtime.bigint()-t0)/1e6; console.log(label.padEnd(36), ms.toFixed(0)+' ms'); return r; }
// look at a few strips
for (const [name,pipe] of [['SIM0',SV.SIM0],['REAL',SV.REAL]]) {
  for (let i=0;i<3;i++){
    const s = SV.sample(pipe, 100+i);
    const W=128; let line='';
    for (let u=0;u<W;u+=2){ const v=(s.x[u]+s.x[W+u]+s.x[2*W+u])/3; line += ' .:-=+*#%@'[Math.min(9,Math.floor(v*9.99))]; }
    let mk=''; for (let u=0;u<W;u+=2) mk += (s.cov[u]>0.5||s.cov[u+1]>0.5)?'P':(s.id[u]>=0&&s.scene.objs[s.id[u]]&&s.scene.objs[s.id[u]].cls==='van'?'v':'.');
    console.log(name, 'y=',s.y, 'wvis=',s.wvis.toFixed(2),'mode=',s.mode,'objs=',s.scene.objs.map(o=>o.cls).join(','));
    console.log(' ', line); console.log(' ', mk);
  }
}
const real = t('makeSet REAL 500', ()=>SV.makeSet(SV.REAL,500,1000));
const sim = t('makeSet SIM0 500', ()=>SV.makeSet(SV.SIM0,500,1));
const m = t('train SIM0 500', ()=>SV.train(sim));
const ssim = t('score SIM0 held 500', ()=>{const h=SV.makeSet(SV.SIM0,500,50000); return {h, sc:SV.scoreSet(m,h)};});
const sreal = t('score REAL 500', ()=>SV.scoreSet(m, real));
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
console.log('AUC sim->sim', auc(ssim.h, ssim.sc).toFixed(3), ' AUC sim->real', auc(real, sreal).toFixed(3));
