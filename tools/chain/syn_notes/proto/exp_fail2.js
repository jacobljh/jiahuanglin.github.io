const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const C=SV.CAM,W=C.W,H=C.H,HW=W*H;
const p=SV.clone(SV.REAL); p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8];
const tr=SV.makeSet(p,1500,1), te=SV.makeSet(p,600,800000);
const m=SV.train(tr); 
const tally={};
const negs=te.filter(s=>!s.y).map(s=>({s,r:SV.score(m,s.x,m.bank)})).sort((a,b)=>b.r.s-a.r.s).slice(0,40);
for(const {s,r} of negs){ const lg=SV.logits(m,s.x,m.bank); const iu=r.cell%lg.nu, jv=(r.cell/lg.nu)|0; const u=Math.min(W-1,iu*2+1), v=Math.min(H-1,jv*2+1); const id=s.id[v*W+u]; const cls=id>=0?s.scene.insts[id].cls:(v<9?'sky':'ground'); tally[cls+'@row'+v]=(tally[cls+'@row'+v]||0)+1; }
console.log(tally);
// also: fraction of positives whose peak lies on the pedestrian
let on=0,n=0; for(const s of te.filter(s=>s.y)){ const r=SV.score(m,s.x,m.bank); const lg=SV.logits(m,s.x,m.bank); const iu=r.cell%lg.nu,jv=(r.cell/lg.nu)|0; const u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); n++; if(s.cov[v*W+u]>0.2||s.cov[Math.max(0,v-1)*W+u]>0.2) on++; } console.log('positives whose argmax is on the pedestrian', (on/n).toFixed(2));
