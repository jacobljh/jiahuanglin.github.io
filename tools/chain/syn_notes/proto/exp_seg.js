// is the information there?  segment the (noisy) range profile, describe each segment by metric width, depth, colour; classify segments.
const SV = require('../../../../all_lessons/synthetic_vision_new/street.js');
const W = SV.CAM.W, f=SV.CAM.f;
function lidar(s, rng){ const d=new Float32Array(W); for(let u=0;u<W;u++){ let z=s.depth[u]; if(!(z>0)) z=60; const id=s.id[u]; const col=s.look.col[id]||[0.5,0.5,0.5]; const alb=(col[0]+col[1]+col[2])/3; const pd=Math.min(0.4,Math.max(0.01,0.35-1.0*alb)); if(rng()<pd){ d[u]=NaN; continue;} d[u]=z+(0.03+0.004*z)*SV.randn(rng);} return d; }
function segments(s, z){ const segs=[]; let a=0; for(let u=1;u<=W;u++){ const brk = u===W || !(isFinite(z[u])&&isFinite(z[u-1])) || Math.abs(z[u]-z[u-1])>0.4+0.05*z[u-1]; if(brk){ segs.push([a,u-1]); a=u; } } return segs.filter(g=>isFinite(z[g[0]])); }
function describe(s,z,g){ const [a,b]=g; let zm=0,n=0,col=[0,0,0]; for(let u=a;u<=b;u++){ if(isFinite(z[u])){zm+=z[u];n++;} for(let c=0;c<3;c++) col[c]+=s.x[c*W+u]; } zm/=Math.max(1,n); const px=b-a+1; const wm=zm*px/f; const L=(col[0]+col[1]+col[2])/(3*px); let cmax=0; for(let c=0;c<3;c++) cmax=Math.max(cmax, col[c]/px); let cmin=1e9; for(let c=0;c<3;c++) cmin=Math.min(cmin, col[c]/px);
  let pedpx=0; for(let u=a;u<=b;u++) pedpx+= s.cov[u]; 
  return {x:[Math.log(wm+0.02), Math.log(zm), L, cmax-cmin, px<=1?1:0, wm/Math.max(zm,1)], y: pedpx>=0.5*px?1:0, px, wm, zm}; }
const rng=SV.rng(4);
function data(pipe,n,seed0){ const out=[]; const set=SV.makeSet(pipe,n,seed0); set.forEach(s=>{ const z=lidar(s,rng); segments(s,z).forEach(g=>{ const d=describe(s,z,g); d.strip=s; out.push(d); }); }); return out; }
for (const [name,pipe] of [['REAL',SV.REAL]]) {
  const tr=data(pipe,2500,1), te=data(pipe,1500,800000);
  console.log('segments train',tr.length,'pos',tr.filter(d=>d.y).length);
  // features: poly of x
  const feat=d=>{ const x=d.x; return [x[0],x[1],x[2],x[3],x[4],x[5], x[0]*x[0], x[1]*x[1], x[0]*x[1], x[2]*x[3], x[0]*x[2], x[1]*x[2]]; };
  const parts=[{F:Float32Array.from(tr.flatMap(feat)), Y:Uint8Array.from(tr.map(d=>d.y)), n:tr.length}];
  const m=SV.fitHead(parts,12,{lam:1});
  const sc=d=>{ const f=feat(d); let z=m.w[12]; for(let j=0;j<12;j++) z+=m.w[j]*(f[j]-m.mu[j])/m.sd[j]; return z; };
  // segment-level AUC
  const pos=te.filter(d=>d.y).map(sc), neg=te.filter(d=>!d.y).map(sc);
  console.log(name,'segment AUC',SV.auc(pos,neg).toFixed(3));
  // strip-level: max over segments
  const byStrip=new Map(); te.forEach(d=>{ const k=d.strip; const s=sc(d); byStrip.set(k, Math.max(byStrip.get(k)??-1e9, s)); });
  const P=[],N=[]; byStrip.forEach((v,k)=>{ (k.y?P:N).push(v); }); console.log('strip AUC (max over segments)',SV.auc(P,N).toFixed(3),'pos',P.length,'neg',N.length);
  const thr=SV.thrAtFPR(N,0.05); let kk=0,nn=0; byStrip.forEach((v,k)=>{ if(k.y&&k.wvis>=3){nn++; if(v>thr)kk++;} }); console.log('rec@5%fpr wvis>=3',(kk/nn).toFixed(2));
}
