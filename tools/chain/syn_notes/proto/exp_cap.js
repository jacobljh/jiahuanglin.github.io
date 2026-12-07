// What limits real->real?  Start from the easiest REAL-like world and add difficulty one dial at a time.
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
function mk(f){ const p=SV.clone(SV.REAL); f(p); return p; }
const easy = p=>{ p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8]; };
const dials = {
  'easy (wide palette only)': p=>{ easy(p); },
  '+ clutter 2.4': p=>{ easy(p); p.scene.clutter=2.4; },
  '+ depth 6-26': p=>{ easy(p); p.scene.z=[8,26]; },
  '+ body size': p=>{ easy(p); p.scene.r=[0.18,0.3]; p.scene.h=[1.35,1.95]; },
  '+ light': p=>{ easy(p); p.look.sunEl=[5,65]; p.look.sunAz=[-180,180]; p.look.amb=[0.15,0.5]; p.look.lum=[0.18,1]; },
  '+ sensor noise': p=>{ easy(p); p.sensor.ideal=false; },
  '+ emerge .45': p=>{ easy(p); p.scene.pEmerge=0.45; },
  '+ van variety': p=>{ easy(p); p.look.vanPalette='mixed'; p.scene.van={ x: [2.3, 3.3], z: [5, 18], hx: [0.85, 1.1], hz: [1.8, 3.6], h: [1.9, 2.6] }; },
};
for (const [name,f] of Object.entries(dials)) {
  const p=mk(f); const tr=SV.makeSet(p,1500,1), te=SV.makeSet(p,1000,800000);
  const m=SV.train(tr); const sc=SV.scoreSet(m,te);
  console.log(name.padEnd(28),'AUC',auc(te,sc).toFixed(3));
}
