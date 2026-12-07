const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const B = require('./exp_bank2.js');
const C=SV.CAM,W=C.W,H=C.H,HW=W*H, dim=2*B.NF+2;
function cellsFor(s){ const nu=Math.ceil(W/2), nv=Math.ceil(H/2); const near=new Uint8Array(nu*nv), lab=new Uint8Array(nu*nv);
  for(let jv=0;jv<nv;jv++)for(let iu=0;iu<nu;iu++){ const u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); const c=Math.max(s.cov[v*W+u],s.cov[Math.max(0,v-1)*W+u]); lab[jv*nu+iu]=c>=0.5?1:0; if(c>0.05){ for(let d=-2;d<=2;d++)for(let e=-2;e<=2;e++){const a=iu+d,b=jv+e; if(a>=0&&a<nu&&b>=0&&b<nv) near[b*nu+a]=1;} } }
  return {nu,nv,near,lab}; }
function initial(s, fm, rng){ const {nu,nv,near,lab}=cellsFor(s); const cells=[]; for(let c=0;c<nu*nv;c++) if(near[c]) cells.push(c); for(let k=0;k<16;k++){ const c2=Math.floor(rng()*nu*nv); if(!near[c2]){near[c2]=1;cells.push(c2);} } return {cells,lab}; }
function pack(fm,cells,lab){ const F=new Float32Array(cells.length*dim),Y=new Uint8Array(cells.length); cells.forEach((ci,i)=>{ for(let j=0;j<dim;j++) F[i*dim+j]=fm.F[ci*dim+j]; Y[i]=lab[ci]; }); return {F,Y,n:cells.length}; }
function cellScore(m,fm,c){ let z=m.w[dim]; for(let j=0;j<dim;j++) z+=m.w[j]*(fm.F[c*dim+j]-m.mu[j])/m.sd[j]; return z; }
function trainMined(tr, rounds, K){ const rng=SV.rng(5); const fms=[]; let parts=tr.map(s=>{ const fm=B.featureMap(s.x); const {cells,lab}=initial(s,fm,rng); return pack(fm,cells,lab); });
  let m=SV.fitHead(parts,dim,{lam:1,iters:6});
  for(let r=0;r<rounds;r++){ const extra=tr.map((s,i)=>{ const fm=B.featureMap(s.x); const {nu,nv,near}=cellsFor(s); const sc=[]; for(let c=0;c<nu*nv;c++) if(!near[c]) sc.push([cellScore(m,fm,c),c]); sc.sort((a,b)=>b[0]-a[0]); const cells=sc.slice(0,K).map(x=>x[1]); const lab=new Uint8Array(nu*nv); return pack(fm,cells,lab); });
    m=SV.fitHead(parts.concat(extra),dim,{lam:1,iters:6}); parts=parts.concat(extra); }
  return m; }
function evalModel(m,te){ const sc=te.map(s=>{ const fm=B.featureMap(s.x); let best=-1e9; for(let c=0;c<fm.nu*fm.nv;c++){ const z=cellScore(m,fm,c); if(z>best)best=z; } return best; });
  const neg=sc.filter((_,i)=>!te[i].y), thr=SV.thrAtFPR(neg,0.05); const rec=(lo,hi)=>{ let k=0,n=0; te.forEach((s,i)=>{ if(s.y&&s.area>=lo&&s.area<hi){n++; if(sc[i]>thr)k++;} }); return (k/Math.max(1,n)).toFixed(2); };
  return SV.auc(sc.filter((_,i)=>te[i].y),neg).toFixed(3)+'  '+[rec(1,6),rec(6,15),rec(15,30),rec(30,1e9)].join(' '); }
const mild = p=>{ p.scene.clutter=1.0; p.scene.pRed=0.1; p.scene.pEmerge=0.35; p.scene.z=[8,24]; p.scene.r=[0.2,0.28]; p.scene.h=[1.5,1.9]; p.look.sunEl=[12,65]; p.look.sunAz=[-150,150]; p.look.amb=[0.2,0.5]; p.look.lum=[0.35,1]; p.look.windows=0.3; };
const p=SV.clone(SV.REAL); mild(p);
const tr=SV.makeSet(p,1200,1), te=SV.makeSet(p,800,800000);
for (const [rounds,K] of [[0,0],[1,6],[2,6]]) { const t0=Date.now(); const m=trainMined(tr,rounds,K); console.log('rounds',rounds,'K',K,'AUC/rec', evalModel(m,te), ((Date.now()-t0)/1000).toFixed(0)+'s'); }
