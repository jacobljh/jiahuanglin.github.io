const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const C=SV.CAM,W=C.W,H=C.H,HW=W*H;
const p=SV.clone(SV.REAL); p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8];
const tr=SV.makeSet(p,1500,1), te=SV.makeSet(p,600,800000);
const m=SV.train(tr); const sc=SV.scoreSet(m,te);
const pos=te.map((s,i)=>[i,sc[i]]).filter(([i])=>te[i].y).sort((a,b)=>a[1]-b[1]);
const neg=te.map((s,i)=>[i,sc[i]]).filter(([i])=>!te[i].y).sort((a,b)=>b[1]-a[1]);
console.log('score quantiles pos', [0.05,0.25,0.5,0.75].map(q=>pos[Math.floor(q*pos.length)][1].toFixed(2)).join(' '), ' neg top', neg.slice(0,5).map(x=>x[1].toFixed(2)).join(' '), 'neg median', neg[Math.floor(neg.length/2)][1].toFixed(2));
function show(s,tag){ console.log(tag,'area',s.area.toFixed(1)); for(let j=0;j<H;j++){ let a='',mk=''; for(let i=0;i<W;i++){ const q=j*W+i; const v=(s.x[q]+s.x[HW+q]+s.x[2*HW+q])/3; a+=' .:-=+*#%@'[Math.min(9,Math.floor(v*9.99))]; mk+= s.cov[q]>0.5?'P':(s.id[q]>=0?s.scene.insts[s.id[q]].cls[0]:' ');} console.log(a.slice(20,80)+'  '+mk.slice(20,80)); } }
for (let k=0;k<2;k++){ const [i,sv]=pos[k]; show(te[i],'FAILED POS score '+sv.toFixed(2)+' shirt '+te[i].look.col[te[i].scene.ped.parts[1].pid].map(v=>v.toFixed(2))); }
const [i2,sv2]=neg[0]; show(te[i2],'TOP NEG score '+sv2.toFixed(2));
