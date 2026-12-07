// quick test: add a LiDAR-like inverse-depth channel as a 4th input channel and see whether real->real learnability recovers
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const W = SV.CAM.W;
// temporary 4-channel features: copy of SV.features generalised to C channels
function bank4(seed, widths, per){ const rng=SV.rng(seed), filters=[]; let hmax=0; widths.forEach(w=>{ for(let k=0;k<per;k++){ const wt=new Float32Array(4*w), s=1/Math.sqrt(4*w); for(let i=0;i<wt.length;i++) wt[i]=SV.randn(rng)*s; filters.push({w,wt}); } hmax=Math.max(hmax,(w-1)>>1); }); return {filters,hmax,nf:filters.length,dim:2*filters.length}; }
function feats4(x4, bank){ const H=bank.hmax,P=W+2*H,pad=new Float32Array(4*P); for(let c=0;c<4;c++) for(let i=0;i<P;i++){ const q=Math.min(W-1,Math.max(0,i-H)); pad[c*P+i]=x4[c*W+q]; } const dim=bank.dim,out=new Float32Array(W*dim); for(let k=0;k<bank.nf;k++){ const fl=bank.filters[k],w=fl.w,h=(w-1)>>1,wt=fl.wt; for(let u=0;u<W;u++){ let z=0; for(let c=0;c<4;c++){ const base=c*P+u+H-h, wb=c*w; for(let j=0;j<w;j++) z+=wt[wb+j]*pad[base+j]; } out[u*dim+2*k]=z>0?z:0; out[u*dim+2*k+1]=z<0?-z:0; } } return out; }
function lidar(s, rng, drop){ // 1/z with noise, dropouts on dark surfaces
  const d=new Float32Array(W);
  for(let u=0;u<W;u++){ let z=s.depth[u]; if(!(z>0)) z=60; const id=s.id[u]; const col=s.look.col[id]||[0.5,0.5,0.5]; const alb=(col[0]+col[1]+col[2])/3; const pd = drop? Math.min(0.4,Math.max(0.01,0.35-1.0*alb)):0; if(rng()<pd){ d[u]=0; continue; } z = z + (0.03+0.004*z)*SV.randn(rng); d[u]=Math.min(1.5, 8/Math.max(z,1)); }
  return d; }
function samplesOf4(s, x4, bank, rng, nneg){ const dim=bank.dim, feat=feats4(x4,bank), idx=[], near=new Uint8Array(W); for(let i=0;i<W;i++) if(s.cov[i]>0.02) for(let d=-6;d<=6;d++){ const q=i+d; if(q>=0&&q<W) near[q]=1; } for(let i=0;i<W;i++) if(near[i]) idx.push(i); for(let k=0;k<nneg;k++){ const u=Math.floor(rng()*W); if(!near[u]){ near[u]=1; idx.push(u);} } const F=new Float32Array(idx.length*dim), Y=new Uint8Array(idx.length); idx.forEach((u,i)=>{ for(let j=0;j<dim;j++) F[i*dim+j]=feat[u*dim+j]; Y[i]=s.cov[u]>=0.5?1:0; }); return {F,Y,n:idx.length}; }
function score4(model, x4, bank){ const feat=feats4(x4,bank), dim=model.dim; let m=-Infinity; for(let u=0;u<W;u++){ let z=model.w[dim]; for(let j=0;j<dim;j++) z+=model.w[j]*(feat[u*dim+j]-model.mu[j])/model.sd[j]; if(z>m)m=z; } return m; }
const bank = bank4(11,[3,5,9,15],12);
function stack(s, rng, drop, useRGB){ const x4=new Float32Array(4*W); if(useRGB) x4.set(s.x.subarray(0,3*W),0); else {/* depth only */} x4.set(lidar(s,rng,drop),3*W); return x4; }
function run(label, pipe, drop, useRGB){ const rng=SV.rng(3); const tr=SV.makeSet(pipe,2500,1), te=SV.makeSet(pipe,1500,800000);
  const parts=tr.map(s=>samplesOf4(s, stack(s,rng,drop,useRGB), bank, rng, 10)); const m=SV.fitHead(parts, bank.dim); 
  const sc=te.map(s=>score4(m, stack(s,rng,drop,useRGB), bank)); const pos=sc.filter((_,i)=>te[i].y), neg=sc.filter((_,i)=>!te[i].y);
  const thr=SV.thrAtFPR(neg,0.05); let k=0,n=0; te.forEach((s,i)=>{ if(s.y&&s.wvis>=3){ n++; if(sc[i]>thr)k++; } });
  console.log(label.padEnd(34),'AUC',SV.auc(pos,neg).toFixed(3),' rec@5%fpr(wvis>=3)',(k/n).toFixed(2)); }
run('REAL rgb only',SV.REAL,true,true);
run('REAL rgb + lidar(dropout)',SV.REAL,true,true);
run('REAL lidar only (dropout)',SV.REAL,true,false);
run('REAL rgb + lidar (no dropout)',SV.REAL,false,true);
