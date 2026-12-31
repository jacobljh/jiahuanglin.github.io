// Independent review check for lessons 00–03 (written from the prose, not from the lessons' code).
const P=(...a)=>console.log(...a);
// 00
for(const [n,d,m] of [[1e7,100,1],[1e7,1440,1],[1e8,100,1],[1e4,100,1],[1e6,50,2]])P('00',n,d,m,'years',(n/d/365).toFixed(2),'h/day',d*m/60);
P('00 heard per studio hour',1e7*4/60/200,'share <=10 plays',1.205/2.53);
// 01 water level by bisection: share_i = min(cap, L*q^s), sum = 1
const lvl=(s,cap)=>{const w=[...Array(100)].map((_,i)=>Math.exp(s*i*Math.log(.99)));let a=0,b=1e30;for(let i=0;i<400;i++){const m=(a+b)/2;w.reduce((t,x)=>t+Math.min(cap,m*x),0)<1?a=m:b=m}return w.map(x=>Math.min(cap,b*x))};
for(const [s,c] of [[50,.0100001],[50,.05],[50,1],[10,1]]){const x=lvl(s,c);P('01',s,c,'top',(100*x[0]).toFixed(1),'ten',(100*x.slice(0,10).reduce((a,b)=>a+b)).toFixed(1),'1/2',(x[0]/x[1]).toFixed(3),'>=.1%',x.filter(v=>v>=.001).length)}
P('01 half gap',Math.pow(.995,-50).toFixed(3));
// 02 plain Monte Carlo, k rounds really simulated and averaged; own generator (xorshift128)
let a=123456789,b=362436069,c=521288629,d=88675123;
const u=()=>{const t=a^(a<<11);a=b;b=c;c=d;d=(d^(d>>>19)^t^(t>>>8))|0;return((d>>>0)+.5)/4294967296};
let sp=null;const g=()=>{if(sp!==null){const s=sp;sp=null;return s}const r=Math.sqrt(-2*Math.log(u())),t=2*Math.PI*u();sp=r*Math.sin(t);return r*Math.cos(t)};
const cdf=z=>{let s=z,t=z;for(let i=1;i<120;i++){t*=z*z/(2*i+1);s+=t}return z<-6?0:z>6?1:.5+s*Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)};
for(const [n,r,k,M] of [[1000,.4,1,40000],[1000,.4,5,15000],[1000,.2,1,20000],[1000,.9,1,20000],[50,.4,1,200000]]){let best=0,top=0,pct=0,mt=0;const ranks=[];const sd=Math.sqrt(1-r*r);
 for(let m=0;m<M;m++){let hi=-99,pt=0,mx=-99;const T=[];for(let i=0;i<n;i++){const t=g();let e=0;for(let j=0;j<k;j++)e+=g();const y=r*t+sd*e/k;T.push(t);if(y>hi){hi=y;pt=t}if(t>mx)mx=t}
  if(pt===mx)best++;if(pt>2.3263479)top++;pct+=cdf(pt);mt+=pt;let q=1;for(const t of T)if(t>pt)q++;ranks.push(q)}
 ranks.sort((x,y)=>x-y);P('02',n,r,k,'best',(100*best/M).toFixed(2),'top1%',(100*top/M).toFixed(2),'mean percentile',(100*pct/M).toFixed(1),'percentile of mean',(100*cdf(mt/M)).toFixed(1),'median rank',ranks[M>>1],'mean rank',(ranks.reduce((x,y)=>x+y)/M).toFixed(0))}
// 03
const L=t=>100*(1-Math.exp(-t/1.2));
P('03 one/debut/lasting',20*3,20*3/.1,20*3/.1/.2,'5y',20*5/.1,'30%',20*3/.3,'gains',[1,2,3,4,5].map(y=>(L(y)-L(y-1)).toFixed(1)).join(' '),'5→3 loses',(L(5)-L(3)).toFixed(1),'self-check',15*4,15*4/.2);
