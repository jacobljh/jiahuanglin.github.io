const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const B = require('./exp_bank2.js');
const C=SV.CAM,W=C.W,H=C.H, dim=2*B.NF+2;
function samples(s, rng){ const fm=B.featureMap(s.x); const nu=fm.nu,nv=fm.nv; const cells=[], near=new Uint8Array(nu*nv);
  for(let jv=0;jv<nv;jv++)for(let iu=0;iu<nu;iu++){ const u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); if(s.cov[v*W+u]>0.05||s.cov[Math.max(0,v-1)*W+u]>0.05){ for(let d=-2;d<=2;d++)for(let e=-2;e<=2;e++){const a=iu+d,b=jv+e; if(a>=0&&a<nu&&b>=0&&b<nv) near[b*nu+a]=1;} } }
  for(let c=0;c<nu*nv;c++) if(near[c]) cells.push(c); for(let k=0;k<16;k++){ const c2=Math.floor(rng()*nu*nv); if(!near[c2]){near[c2]=1;cells.push(c2);} }
  const F=new Float32Array(cells.length*dim),Y=new Uint8Array(cells.length); cells.forEach((ci,i)=>{ for(let j=0;j<dim;j++) F[i*dim+j]=fm.F[ci*dim+j]; const iu=ci%nu,jv=(ci/nu)|0,u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); Y[i]=Math.max(s.cov[v*W+u],s.cov[Math.max(0,v-1)*W+u])>=0.5?1:0; }); return {F,Y,n:cells.length}; }
const p=SV.REAL; const te=SV.makeSet(p,800,800000);
const teF=te.map(s=>B.featureMap(s.x));
const rng=SV.rng(5); let parts=[]; let made=0;
for (const N of [300,600,1200,2400,4800]) {
  const t0=Date.now();
  while(made<N){ parts.push(samples(SV.sample(p,1+made),rng)); made++; }
  // subsample for the fit
  let tot=parts.reduce((a,q)=>a+q.n,0), use=parts;
  const m=SV.fitHead(use,dim,{lam:1,iters:6});
  const sc=teF.map(fm=>{ let best=-1e9; for(let c=0;c<fm.nu*fm.nv;c++){ let z=m.w[dim]; for(let j=0;j<dim;j++) z+=m.w[j]*(fm.F[c*dim+j]-m.mu[j])/m.sd[j]; if(z>best)best=z; } return best; });
  console.log('N',N,'samples',tot,'AUC',SV.auc(sc.filter((_,i)=>te[i].y),sc.filter((_,i)=>!te[i].y)).toFixed(3), ((Date.now()-t0)/1000).toFixed(0)+'s');
}
