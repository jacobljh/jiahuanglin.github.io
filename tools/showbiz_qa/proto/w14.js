// w14: 一个直播间一晚：V 人在看，q 付钱，n=V·q。每人金额：1 元起，金额每翻一倍，肯出的人剩 r 成（Pareto，α=−log2 r），一人一晚最多 CAP 元。
// 先看 200 个晚上，再把 K 间加成一个平台。
const CAP=20000;
function rng(seed){let h=(seed^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x85ebca6b)>>>0;h=Math.imul(h^(h>>>13),0xc2b2ae35)>>>0;h=(h^(h>>>16))>>>0;
 function f(){h=(h+0x6d2b79f5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;}f();return f;}
function room(n,r,seed){const a=-Math.log2(r),u=rng(seed),x=[];for(let i=0;i<n;i++)x.push(Math.min(CAP,Math.max(1,Math.pow(1-u(),-1/a))));return x.sort((p,q)=>q-p);}
const sum=x=>x.reduce((s,v)=>s+v,0);
// 平台：K 间房合起来，走掉付得最多的一位少收几成；在同样 200 间房里错开起点取 40 组，用中位数，免得一位大额的人左右结果。
function f(V,q,r,K){const n=Math.max(2,Math.round(V*q)),S=[],T=[],T2=[];let beat1=0,beat2=0;
 for(let i=1;i<=200;i++){const x=room(n,r,i+200),t=sum(x);S.push(t);T.push(x[0]);T2.push(x[1]);if(x[0]>t/2)beat1++;if(x[0]+x[1]>t/2)beat2++;}
 const med=a=>{a=a.slice().sort((p,q)=>p-q);const m=a.length>>1;return a.length%2?a[m]:(a[m-1]+a[m])/2;};
 const pl=[];for(let o=0;o<200;o+=5){let t=0,m=0;for(let j=0;j<K;j++){const k=(o+j)%200;t+=S[k];m=Math.max(m,T[k]);}pl.push(m/t);}
 return {n,medTop:med(S.map((t,i)=>T[i]/t)),beat1,beat2,med:med(S),topAmt:med(T),plat:med(pl)};}
module.exports={room,f,sum};
if(require.main===module)for(const [n,x] of Object.entries({一间房:[3000,.03,.55,10],付得平均:[3000,.03,.35,10],付的人多:[3000,.1,.55,10],两百间:[3000,.03,.55,200],K20:[3000,.03,.55,20],K50:[3000,.03,.55,50],K100:[3000,.03,.55,100],r60:[3000,.03,.6,10],r40:[3000,.03,.4,10]}))console.log(n,JSON.stringify(f(...x),(k,v)=>typeof v==='number'?+v.toFixed(3):v));
