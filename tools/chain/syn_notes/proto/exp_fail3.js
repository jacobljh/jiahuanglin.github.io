const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const B = require('./exp_bank2.js');
const C=SV.CAM,W=C.W,H=C.H,HW=W*H, dim=2*B.NF+2;
function samples(s, rng){ const fm=B.featureMap(s.x); const nu=fm.nu,nv=fm.nv; const cells=[], near=new Uint8Array(nu*nv);
  for(let jv=0;jv<nv;jv++)for(let iu=0;iu<nu;iu++){ const u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); if(s.cov[v*W+u]>0.05||s.cov[Math.max(0,v-1)*W+u]>0.05){ for(let d=-2;d<=2;d++)for(let e=-2;e<=2;e++){const a=iu+d,b=jv+e; if(a>=0&&a<nu&&b>=0&&b<nv) near[b*nu+a]=1;} } }
  for(let c=0;c<nu*nv;c++) if(near[c]) cells.push(c); for(let k=0;k<16;k++){ const c2=Math.floor(rng()*nu*nv); if(!near[c2]){near[c2]=1;cells.push(c2);} }
  const F=new Float32Array(cells.length*dim),Y=new Uint8Array(cells.length); cells.forEach((ci,i)=>{ for(let j=0;j<dim;j++) F[i*dim+j]=fm.F[ci*dim+j]; const iu=ci%nu,jv=(ci/nu)|0,u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); Y[i]=Math.max(s.cov[v*W+u],s.cov[Math.max(0,v-1)*W+u])>=0.5?1:0; }); return {F,Y,n:cells.length}; }
const p=SV.clone(SV.REAL); p.scene.clutter=1.0; p.scene.pRed=0; p.scene.pEmerge=0.35; p.scene.z=[8,24]; p.scene.r=[0.2,0.28]; p.scene.h=[1.5,1.9]; p.look.sunEl=[12,65]; p.look.sunAz=[-150,150]; p.look.amb=[0.2,0.5]; p.look.lum=[0.35,1]; p.look.windows=0.3; p.scene.pTree=0;
const tr=SV.makeSet(p,1500,1), te=SV.makeSet(p,800,800000), rng=SV.rng(5);
const m=SV.fitHead(tr.map(s=>samples(s,rng)),dim,{lam:1,iters:6});
const scoreOf=s=>{ const fm=B.featureMap(s.x); let best=-1e9,bc=0; for(let c=0;c<fm.nu*fm.nv;c++){ let z=m.w[dim]; for(let j=0;j<dim;j++) z+=m.w[j]*(fm.F[c*dim+j]-m.mu[j])/m.sd[j]; if(z>best){best=z;bc=c;} } return {s:best,c:bc,nu:fm.nu}; };
const rs=te.map(scoreOf);
const negs=te.map((s,i)=>({s,r:rs[i]})).filter(x=>!x.s.y).sort((a,b)=>b.r.s-a.r.s);
const tally={}; for(const {s,r} of negs.slice(0,60)){ const iu=r.c%r.nu,jv=(r.c/r.nu)|0,u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); const id=s.id[v*W+u]; const cls=id>=0?s.scene.insts[id].cls:(v<9?'sky':'ground'); tally[cls]=(tally[cls]||0)+1; } console.log('top-60 false alarm classes', tally);
const posS=te.map((s,i)=>({s,r:rs[i]})).filter(x=>x.s.y); const negThr=negs[Math.floor(negs.length*0.05)].r.s;
const big=posS.filter(x=>x.s.area>=15); console.log('large positives',big.length,'recall@5%fpr',(big.filter(x=>x.r.s>negThr).length/big.length).toFixed(2));
// among large positives that fail: describe
const fails=big.filter(x=>x.r.s<=negThr).slice(0,400); const fx={ dark:0, lowc:0, dusk:0, far:0, noisy:0 };
let zs=[],ls=[],ws=[]; fails.forEach(x=>{ zs.push(x.s.scene.ped.parts[0].z); ls.push(x.s.look.lum); });
const med=a=>a.sort((u,v)=>u-v)[Math.floor(a.length/2)];
console.log('failed large positives n',fails.length,'median z',med(zs).toFixed(1),'median lum',med(ls).toFixed(2));
const ok=big.filter(x=>x.r.s>negThr); console.log('ok large median z', med(ok.map(x=>x.s.scene.ped.parts[0].z)).toFixed(1),'median lum', med(ok.map(x=>x.s.look.lum)).toFixed(2));
