const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
function variant(name, f){ const p = SV.clone(SV.REAL); f(p); p.name=name; return p; }
const V = [
  variant('REAL', p=>{}),
  variant('no windows', p=>{ p.look.wallPalette='plain'; p.scene.wallWindows=false; }),
  variant('ideal sensor', p=>{ p.sensor.ideal=true; }),
  variant('no noise (blur only)', p=>{ p.sensor.read=0; p.sensor.ev=1e7; }),
  variant('no clutter', p=>{ p.scene.clutter=0; }),
  variant('bright palette', p=>{ p.look.pedPalette='bright'; }),
  variant('fixed light', p=>{ p.look.amb=[0.5,0.5]; p.look.lum=[1,1]; p.look.az=[0,0]; }),
  variant('open only', p=>{ p.scene.mix={open:1,emerge:0}; }),
  variant('open+plain+ideal', p=>{ p.scene.mix={open:1,emerge:0}; p.look.wallPalette='plain'; p.sensor.ideal=true; }),
  variant('open+plain+ideal+bright+nolight', p=>{ p.scene.mix={open:1,emerge:0}; p.look.wallPalette='plain'; p.sensor.ideal=true; p.look.pedPalette='bright'; p.look.amb=[0.5,0.5]; p.look.lum=[1,1]; p.look.az=[0,0]; p.scene.clutter=0; }),
];
for (const p of V) {
  const tr = SV.makeSet(p, 2000, 1), te = SV.makeSet(p, 1500, 800000);
  const m = SV.train(tr); const sc = SV.scoreSet(m, te);
  const neg = sc.filter((_,i)=>!te[i].y), thr = SV.thrAtFPR(neg, 0.05);
  let k=0,n=0; te.forEach((s,i)=>{ if(s.y&&s.wvis>=3){n++; if(sc[i]>thr)k++;} });
  console.log(p.name.padEnd(36),'AUC',auc(te,sc).toFixed(3),' rec@5%fpr (wvis>=3)',(k/n).toFixed(2));
}
