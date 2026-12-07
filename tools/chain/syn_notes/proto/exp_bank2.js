// Prototype: a fixed bank of oriented bar/step filters on luminance + two chroma channels, separable, sampled on the stride-2 grid.
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const C=SV.CAM,W=C.W,H=C.H,HW=W*H;
function gauss1(sig, order, half){ const k=new Float64Array(2*half+1); let s=0, sa=0; for(let i=-half;i<=half;i++){ const g=Math.exp(-i*i/(2*sig*sig)); const v = order===0? g : order===1? -i/(sig*sig)*g : (i*i/(sig*sig*sig*sig)-1/(sig*sig))*g; k[i+half]=v; } 
  if(order===0){ let t=0; for(const v of k) t+=v; for(let i=0;i<k.length;i++) k[i]/=t; } else if(order===1){ let t=0; for(let i=0;i<k.length;i++) t+=Math.abs(k[i]); for(let i=0;i<k.length;i++) k[i]/=t; } else { // zero mean, unit L1
    let m=0; for(const v of k) m+=v; m/=k.length; for(let i=0;i<k.length;i++) k[i]-=m; let t=0; for(const v of k) t+=Math.abs(v); for(let i=0;i<k.length;i++) k[i]/=t; }
  return k; }
const SIG=[0.8,1.2,1.8,2.7], LEN=[3,7,11,15];
const hbars = SIG.map(s=>gauss1(s,2,Math.ceil(3*s)));       // bar profile across (2nd derivative of gaussian)
const hstep = SIG.map(s=>gauss1(s,1,Math.ceil(3*s)));       // step profile across (1st derivative)
const vbox = LEN.map(L=>{ const k=new Float64Array(L).fill(1/L); return k; });
function chans(x){ // lum, R-G, B-(R+G)/2
  const out=[new Float32Array(HW),new Float32Array(HW),new Float32Array(HW)];
  for(let i=0;i<HW;i++){ const r=x[i],g=x[HW+i],b=x[2*HW+i]; out[0][i]=(r+g+b)/3; out[1][i]=r-g; out[2][i]=b-(r+g)/2; } return out; }
function hconv(src,k){ const h=(k.length-1)>>1, out=new Float32Array(HW); for(let j=0;j<H;j++) for(let i=0;i<W;i++){ let t=0; for(let q=-h;q<=h;q++){ const a=Math.min(W-1,Math.max(0,i+q)); t+=k[q+h]*src[j*W+a]; } out[j*W+i]=t; } return out; }
function vconvAt(src,k,u,v){ const L=k.length, a0=v-((L-1)>>1); let t=0; for(let q=0;q<L;q++){ const b=Math.min(H-1,Math.max(0,a0+q)); t+=k[q]*src[b*W+u]; } return t; }
const NF = 3*(SIG.length*LEN.length*2); // channels x (bar,step) x sizes
function featureMap(x){ const ch=chans(x), nu=Math.ceil(W/2), nv=Math.ceil(H/2), dim=2*NF+2; const F=new Float32Array(nu*nv*dim);
  const hb=[],hs=[]; for(let c=0;c<3;c++){ hb.push(hbars.map(k=>hconv(ch[c],k))); hs.push(hstep.map(k=>hconv(ch[c],k))); }
  for(let jv=0;jv<nv;jv++) for(let iu=0;iu<nu;iu++){ const u=Math.min(W-1,iu*2+1), v=Math.min(H-1,jv*2+1); let o=(jv*nu+iu)*dim, f=0;
    for(let c=0;c<3;c++) for(let si=0;si<SIG.length;si++) for(let li=0;li<LEN.length;li++){ let z=vconvAt(hb[c][si],vbox[li],u,v); F[o+2*f]=z>0?z:0; F[o+2*f+1]=z<0?-z:0; f++; z=vconvAt(hs[c][si],vbox[li],u,v); F[o+2*f]=z>0?z:0; F[o+2*f+1]=z<0?-z:0; f++; }
    F[o+2*NF]=v/H; F[o+2*NF+1]=(v/H)*(v/H); }
  return {F,nu,nv,dim}; }
module.exports={featureMap,NF};
if (require.main===module){
  function mk(f){ const p=SV.clone(SV.REAL); f(p); return p; }
  const easy = p=>{ p.scene.pEmerge=0; p.sensor.ideal=true; p.look.sunEl=[55,55]; p.look.sunAz=[0,0]; p.look.amb=[0.45,0.45]; p.look.lum=[1,1]; p.look.sky='blue'; p.look.windows=0; p.scene.clutter=0; p.scene.z=[8,16]; p.scene.r=[0.23,0.27]; p.scene.h=[1.7,1.8]; };
  const cfgs={'easy':easy,'REAL':p=>{}};
  for(const [name,f] of Object.entries(cfgs)){
    const p=mk(f); const tr=SV.makeSet(p,1500,1), te=SV.makeSet(p,800,800000); const rng=SV.rng(5);
    const t0=Date.now();
    // training samples
    const parts=tr.map(s=>{ const fm=featureMap(s.x); const nu=fm.nu,nv=fm.nv,dim=fm.dim; const cells=[]; const near=new Uint8Array(nu*nv);
      for(let jv=0;jv<nv;jv++)for(let iu=0;iu<nu;iu++){ const u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); if(s.cov[v*W+u]>0.05||s.cov[Math.max(0,v-1)*W+u]>0.05){ for(let d=-3;d<=3;d++)for(let e=-3;e<=3;e++){const a=iu+d,b=jv+e; if(a>=0&&a<nu&&b>=0&&b<nv) near[b*nu+a]=1;} } }
      for(let c=0;c<nu*nv;c++) if(near[c]) cells.push(c); for(let k=0;k<16;k++){ const c2=Math.floor(rng()*nu*nv); if(!near[c2]){near[c2]=1;cells.push(c2);} }
      const F=new Float32Array(cells.length*dim),Y=new Uint8Array(cells.length); cells.forEach((ci,i)=>{ for(let j=0;j<dim;j++) F[i*dim+j]=fm.F[ci*dim+j]; const iu=ci%nu,jv=(ci/nu)|0,u=Math.min(W-1,iu*2+1),v=Math.min(H-1,jv*2+1); Y[i]=Math.max(s.cov[v*W+u],s.cov[Math.max(0,v-1)*W+u])>=0.5?1:0; }); return {F,Y,n:cells.length}; });
    const dim=2*NF+2; const m=SV.fitHead(parts,dim,{lam:1});
    const sc=te.map(s=>{ const fm=featureMap(s.x); let best=-1e9; for(let c=0;c<fm.nu*fm.nv;c++){ let z=m.w[dim]; for(let j=0;j<dim;j++) z+=m.w[j]*(fm.F[c*dim+j]-m.mu[j])/m.sd[j]; if(z>best)best=z; } return best; });
    console.log(name,'AUC',SV.auc(sc.filter((_,i)=>te[i].y),sc.filter((_,i)=>!te[i].y)).toFixed(3), ((Date.now()-t0)/1000).toFixed(1)+'s', 'dim',dim,'train cells',parts.reduce((a,p)=>a+p.n,0));
  }
}
