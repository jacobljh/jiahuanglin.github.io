// w06 真值 100 万元（示意）。n 家各自估价 = 100 + sd·z，出价 = 估价 ×(1-压价)。最高的一家抢到，付自己报的价。
'use strict';
function rng(seed){ let s=(Math.imul(seed^0x9E3779B9,0x85EBCA6B)>>>0)||1; const f=()=>{ s=(s+0x6D2B79F5)>>>0; let t=s; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; f(); return f; }
function normals(seed,k){ const r=rng(seed), o=[]; for(let i=0;i<k;i++){ const u=Math.max(1e-12,r()), v=r(); o.push(Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)); } return o; }
const RUNS=4000, NMAX=20, Z=[]; for(let i=0;i<RUNS;i++) Z.push(normals(1000+i,NMAX));
function stat(n,sd,sh){ let s=0,l=0; for(let i=0;i<RUNS;i++){ let m=-1e9; for(let j=0;j<n;j++) m=Math.max(m,Z[i][j]); const b=(100+sd*m)*(1-sh); s+=b; if(b>100) l++; } return {bid:s/RUNS,loss:s/RUNS-100,pl:l/RUNS}; }
module.exports={stat,normals};
if(require.main===module){
  for(const sd of [5,15,25,30,40]) for(const n of [1,2,3,5,10,15,18,20]) { const a=stat(n,sd,0); console.log('sd',sd,'n',n,a.bid.toFixed(1),(a.pl*100).toFixed(0)+'%','保本压价',(100*(1-100/a.bid)).toFixed(1)+'%'); }
  for(const n of [1,2,5,10,20]) console.log('sh .2 n',n,JSON.stringify(stat(n,25,.2)),'sh .3',JSON.stringify(stat(n,25,.3)),'sh .32',JSON.stringify(stat(n,25,.32)));
  for(let s=1;s<=12;s++) console.log(s,normals(s,5).map(z=>Math.round(100+25*z)).join(' '));
}
