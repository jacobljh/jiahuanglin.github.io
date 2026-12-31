// w13: 一天 7 格、每格 2 小时（8:00–22:00）；每件事计划用时 = 2h×满度；实际用时 = 计划 × 对数正态（均值 1，变异系数 c）。
// 夜里做完（stop=false）：当天全部做完才睡，第二天从零开始；到点就停（stop=true）：22:00 停，没做完的第二天 8:00 接着做，约定的格子不变。
// 28 天，400 个种子平均。公式：Kingman，平均等待 = ρ/(1−ρ)·c²（单位：一件事的工夫）。
function rng(seed){let h=(seed^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=(h^(h>>>16))>>>0;const f=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};f();return f}
const g=r=>{let u=0;while(!u)u=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r())};
function run(seed,rho,c,stop,D=28){const r=rng(seed),s=Math.sqrt(Math.log(1+c*c));let end=0,late=0,wait=0,over=0,n=0;
 for(let d=0;d<D;d++){const base=stop?14*d:0;if(!stop)end=0;for(let j=0;j<7;j++){const slot=base+2*j,dur=2*rho*Math.exp(s*g(r)-s*s/2),st=Math.max(slot,end);wait+=st-slot;if(st-slot>.25)late++;end=st+dur;n++}
  if(!stop)over+=Math.max(0,end-14)}
 return{late:late/n,wait:wait/n,over:over/D*7,back:stop?Math.max(0,end-14*D):0}}
module.exports={run};
if(require.main===module)for(const c of [1,.5])for(const stop of [false,true])for(const rho of [.6,.7,.8,.85,.9,.95]){const M=400,a={late:0,wait:0,over:0,back:0};for(let i=1;i<=M;i++){const x=run(i,rho,c,stop);for(const k in a)a[k]+=x[k]/M}console.log('c',c,stop?'到点停':'做完睡','rho',rho,'formula',(rho/(1-rho)*c*c).toFixed(2),'late',(a.late*100).toFixed(1),'wait h',a.wait.toFixed(2),'over h/wk',a.over.toFixed(1),'backlog',a.back.toFixed(1))}
