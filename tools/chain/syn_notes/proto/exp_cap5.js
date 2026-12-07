const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const src = require('fs').readFileSync('./exp_cap3.js','utf8');
const prelude = src.split("function mk(f)")[0];
eval(prelude);
function mk(f){ const p=SV.clone(SV.REAL); f(p); return p; }
const mild = p=>{
  p.scene.clutter=1.0; p.scene.pRed=0.1; p.scene.pEmerge=0.35; p.scene.z=[8,24]; p.scene.r=[0.2,0.28]; p.scene.h=[1.5,1.9];
  p.look.sunEl=[12,65]; p.look.sunAz=[-150,150]; p.look.amb=[0.2,0.5]; p.look.lum=[0.35,1]; p.look.windows=0.3;
};
const variants = {
  'REAL-mild': p=>{ mild(p); },
  ' no clutter': p=>{ mild(p); p.scene.clutter=0; },
  ' no emerge': p=>{ mild(p); p.scene.pEmerge=0; },
  ' ideal sensor': p=>{ mild(p); p.sensor.ideal=true; },
  ' bright palette': p=>{ mild(p); p.look.pedPalette='bright'; },
  ' fixed light': p=>{ mild(p); p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; },
};
console.log('variant'.padEnd(22),'AUC   rec@5%fpr by visible area [1,6) [6,15) [15,30) [30+)');
for (const [name,f] of Object.entries(variants)) { const r=run(mk(f)); console.log(name.padEnd(22), r.auc.toFixed(3), '  ', r.r1, r.r2, r.r3, r.r4); }
