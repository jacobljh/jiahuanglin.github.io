// 第 19 课：同一个人，重来 200 次。只用前面各课的算式：02 试唱（ρ=0.40，1000 人挑 1），05 命中率 8%、每首 4 个星期，
// 07 做到 ×1.2 / 没做到 ÷20、说漏 = 0.2×距离、每周露面 3 次，10 名字 ×0.7、收入=(1−x)·f，16 旧作 8 年少一半。
function phi(x){return Math.exp(-x*x/2)/2.5066282746}
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))}
const Phi=z=>.5*(1+erf(z/Math.SQRT2));
function pick(n,r){const G=260,L=5.2,h=2*L/G,sd=Math.sqrt(1-r*r),C=new Array(G).fill(0);let b=0;for(let j=0;j<G;j++){const t=-L+(j+.5)*h,p=phi(t)*h;for(let i=0;i<G;i++){const u=(-L+(i+.5)*h-r*t)/sd,c=p*Phi(u);b+=n*p*phi(u)/sd*h*Math.pow(C[i]+c/2,n-1);C[i]+=c}}return b}
const Q=pick(1000,.4);
function rng(seed){let h=(seed^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=(h^(h>>>16))>>>0;const f=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};f();return f}
const LG=Math.log(1.2),LB=Math.log(20);
function life(i,A,x,g,base){const a=rng(base+i),b=rng(base+40000+i),P=1-Math.pow(1-Q,A);
  if(a()>=P)return{c:0,old:0,inc:0,h:0};
  let f=0,L=0,hits=0,old=0,inc=0;
  for(let t=0;t<10;t++){const n=Math.floor(12*x*(t+1)+1e-9)-Math.floor(12*x*t+1e-9);let h=0;for(let j=0;j<n;j++)if(a()<.08)h++;
    inc+=(1-x)*f/(1+Math.exp(-L));if(h){hits+=h;old+=h*Math.pow(2,-(19-t)/8)}
    if(hits)for(let j=0;j<156;j++)L+=b()<.2*g?-LB:LG;
    f=.7*f+1.25*h}
  return{c:hits?(L>=0?3:2):1,old:old>=.5?1:0,inc,h:hits}}
function run(A,x,g,base=1000){let k=[0,0,0,0],o=0,inc=0,h=0;for(let i=0;i<200;i++){const r=life(i,A,x,g,base);k[r.c]++;o+=r.old;inc+=r.inc;h+=r.h}
  const out=200-k[0],hit=k[2]+k[3];return{out,hit,ok:k[3],old:o,inc:hit?+(inc/hit).toFixed(2):0,exp:+(200*(1-Math.pow(1-Q,A))).toFixed(1)}}
if(require.main===module){console.log('Q',Q);
for(const b of[1000,2000,3000,7000])console.log('base',b,JSON.stringify([[10,.45,.2],[1,.45,.2],[10,.1,.2],[10,.45,.4],[30,.45,.05]].map(p=>run(...p,b))));
for(const x of[0,.05,.1,.2,.3,.4,.45,.5,.6,.8,1])console.log('x',x,JSON.stringify(run(10,x,.2)));
for(const g of[.05,.1,.2,.25,.3,.4,.5])console.log('g',g,JSON.stringify(run(10,.45,g)));
for(const A of[1,5,10,20,28,29,30])console.log('A',A,JSON.stringify(run(A,.45,.2)));}
