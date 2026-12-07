const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const auc=(set,sc)=>SV.auc(sc.filter((_,i)=>set[i].y), sc.filter((_,i)=>!set[i].y));
function variant(name, f){ const p = SV.clone(SV.REAL); f(p); p.name=name; return p; }
const bright = p=>{ p.look.pedPalette='bright'; };
const V = [
  variant('REAL', p=>{}),
  variant('bright palette', bright),
  variant('open only', p=>{ p.scene.pEmerge=0; }),
  variant('ideal sensor', p=>{ p.sensor.ideal=true; }),
  variant('fixed light', p=>{ p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; }),
  variant('no clutter', p=>{ p.scene.clutter=0; }),
  variant('open+ideal+fixedlight', p=>{ p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; }),
];
const area = (set,sc,thr,lo,hi)=>{ let k=0,n=0; set.forEach((s,i)=>{ if(s.y&&s.area>=lo&&s.area<hi){n++; if(sc[i]>thr)k++;} }); return (k/Math.max(1,n)).toFixed(2)+'('+n+')'; };
for (const p of V) {
  const t0=Date.now();
  const tr = SV.makeSet(p, 1500, 1), te = SV.makeSet(p, 1200, 800000);
  const m = SV.train(tr); const sc = SV.scoreSet(m, te);
  const neg = sc.filter((_,i)=>!te[i].y), thr = SV.thrAtFPR(neg, 0.05);
  console.log(p.name.padEnd(26),'AUC',auc(te,sc).toFixed(3),' rec@5%fpr by area [1,4) [4,10) [10,25) [25+):', area(te,sc,thr,1,4), area(te,sc,thr,4,10), area(te,sc,thr,10,25), area(te,sc,thr,25,1e9), ((Date.now()-t0)/1000).toFixed(1)+'s');
}
