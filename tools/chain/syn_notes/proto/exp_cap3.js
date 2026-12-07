const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const B = require('./exp_bank2.js');
const C=SV.CAM,W=C.W,H=C.H;
function run(p, Ntr=1200, Nte=800){
  const tr=SV.makeSet(p,Ntr,1), te=SV.makeSet(p,Nte,800000), rng=SV.rng(5), dim=2*B.NF+2;
  const parts=tr.map(s=>{ const fm=B.featureMap(s.x); const nu=fm.nu,nv=fm.nv; const cells=[], near=new Uint8Array(nu*nv);
    for(let jv=0;jv<nv;jv++)for(let iu=0;iu<nu;iu++){ const u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); if(s.cov[v*W+u]>0.05||s.cov[Math.max(0,v-1)*W+u]>0.05){ for(let d=-3;d<=3;d++)for(let e=-3;e<=3;e++){const a=iu+d,b=jv+e; if(a>=0&&a<nu&&b>=0&&b<nv) near[b*nu+a]=1;} } }
    for(let c=0;c<nu*nv;c++) if(near[c]) cells.push(c); for(let k=0;k<16;k++){ const c2=Math.floor(rng()*nu*nv); if(!near[c2]){near[c2]=1;cells.push(c2);} }
    const F=new Float32Array(cells.length*dim),Y=new Uint8Array(cells.length); cells.forEach((ci,i)=>{ for(let j=0;j<dim;j++) F[i*dim+j]=fm.F[ci*dim+j]; const iu=ci%nu,jv=(ci/nu)|0,u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); Y[i]=Math.max(s.cov[v*W+u],s.cov[Math.max(0,v-1)*W+u])>=0.5?1:0; }); return {F,Y,n:cells.length}; });
  const m=SV.fitHead(parts,dim,{lam:1});
  const sc=te.map(s=>{ const fm=B.featureMap(s.x); let best=-1e9; for(let c=0;c<fm.nu*fm.nv;c++){ let z=m.w[dim]; for(let j=0;j<dim;j++) z+=m.w[j]*(fm.F[c*dim+j]-m.mu[j])/m.sd[j]; if(z>best)best=z; } return best; });
  const neg=sc.filter((_,i)=>!te[i].y), thr=SV.thrAtFPR(neg,0.05);
  const rec=(lo,hi)=>{ let k=0,n=0; te.forEach((s,i)=>{ if(s.y&&s.area>=lo&&s.area<hi){n++; if(sc[i]>thr)k++;} }); return (k/Math.max(1,n)).toFixed(2); };
  return {auc:SV.auc(sc.filter((_,i)=>te[i].y),neg), r1:rec(1,6), r2:rec(6,15), r3:rec(15,30), r4:rec(30,1e9)};
}
function mk(f){ const p=SV.clone(SV.REAL); f(p); return p; }
const easy = p=>{ p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8]; };
const dials = {
  'easy': p=>{ easy(p); },
  '+ clutter 2.4': p=>{ easy(p); p.scene.clutter=2.4; },
  '+ depth 8-26': p=>{ easy(p); p.scene.z=[8,26]; },
  '+ body size': p=>{ easy(p); p.scene.r=[0.18,0.3]; p.scene.h=[1.35,1.95]; },
  '+ light': p=>{ easy(p); p.look.sunEl=[5,65]; p.look.sunAz=[-180,180]; p.look.amb=[0.15,0.5]; p.look.lum=[0.18,1]; },
  '+ sky varied': p=>{ easy(p); p.look.sky='varied'; },
  '+ windows': p=>{ easy(p); p.look.windows=0.4; },
  '+ sensor noise/blur': p=>{ easy(p); p.sensor.ideal=false; },
  '+ emerge .45': p=>{ easy(p); p.scene.pEmerge=0.45; },
  '+ van variety': p=>{ easy(p); p.look.vanPalette='mixed'; p.scene.van={ x: [2.3, 3.3], z: [5, 18], hx: [0.85, 1.1], hz: [1.8, 3.6], h: [1.9, 2.6] }; },
  'REAL': p=>{},
};
console.log('variant'.padEnd(22),'AUC   rec@5%fpr by visible area [1,6) [6,15) [15,30) [30+)');
for (const [name,f] of Object.entries(dials)) { const r=run(mk(f)); console.log(name.padEnd(22), r.auc.toFixed(3), '  ', r.r1, r.r2, r.r3, r.r4); }
