// w20: lognormal, median 1. Closed forms + brute check + seeded batches.
'use strict';
function erf(x){const t=1/(1+0.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
function rngH(seed){let x=(seed+0x9e3779b9)>>>0;x=Math.imul(x^(x>>>16),0x85ebca6b)>>>0;x=Math.imul(x^(x>>>13),0xc2b2ae35)>>>0;let s=(x^(x>>>16))>>>0;const f=()=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return (s+0.5)/4294967296;};f();return f;}
const norm=r=>Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());
const pc=x=>(100*x).toFixed(1)+'%';
module.exports={Phi,rngH,norm};
if(require.main===module){
for(const s of [0.4,1,1.3,1.34,1.6,2,2.2]) console.log('σ',s,'mean/med',Math.exp(s*s/2).toFixed(2),'below',pc(Phi(s/2)),'top10',pc(Phi(s-1.2816)));
{const r=rngH(99),s=1.6,n=2e6,a=new Float64Array(n);let t=0;for(let i=0;i<n;i++){a[i]=Math.exp(s*norm(r));t+=a[i];}a.sort();let b=0,top=0;const m=t/n;for(let i=0;i<n;i++){if(a[i]<m)b++;if(i>=n*0.9)top+=a[i];}console.log('brute σ1.6 mean',m.toFixed(2),'below',pc(b/n),'top10',pc(top/t));}
for(const s of [0.4,1,1.6]) console.log('batches σ',s,[1,2,3,4,5,6,7,8].map(k=>{const r=rngH(2000+k),a=[];for(let i=0;i<100;i++)a.push(Math.exp(s*norm(r)));a.sort((x,y)=>y-x);const t=a.reduce((p,q)=>p+q,0);return (t/100).toFixed(2)+'/max'+a[0].toFixed(0)+'/'+pc(a[0]/t);}).join('  '));
console.log('ten steps 1.3/0.7: all good',(1.3**10).toFixed(1),'all bad',(0.7**10).toFixed(3),'5/5',(0.91**5).toFixed(2),'ratio',((1.3/0.7)**10).toFixed(0));
{ // exact: share of outcomes below 1
 let p=0;const C=(n,k)=>{let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c;};for(let k=0;k<=10;k++)if(1.3**k*0.7**(10-k)<1)p+=C(10,k)/1024;console.log('ten steps below mean 1:',pc(p));}
console.log('DVW mean/median',(17/6.9).toFixed(2),'implied σ',Math.sqrt(2*Math.log(17/6.9)).toFixed(2),'model below mean',pc(Phi(Math.sqrt(2*Math.log(17/6.9))/2)));
console.log('2025 哪吒',pc(154.46/518.32),'2024 <1000万',pc(343/497),'前10家占部数',pc(10/497));
}
// batch generator used on the page: hashed seed + mulberry32 (the LCG above gave a 4.5σ draw in 800, so it was dropped)
function mul(seed){let x=(seed+0x9e3779b9)>>>0;x=Math.imul(x^(x>>>16),0x85ebca6b)>>>0;x=Math.imul(x^(x>>>13),0xc2b2ae35)>>>0;let a=(x^(x>>>16))>>>0;const f=()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return (((t^(t>>>14))>>>0)+0.5)/4294967296;};f();return f;}
module.exports.mul=mul;
if(require.main===module){
 for(const s of [0.4,1.6,2.2]) console.log('mulberry batches σ',s,[1,2,3,4,5,6,7,8].map(k=>{const r=mul(2000+k),a=[];for(let i=0;i<100;i++)a.push(Math.exp(s*norm(r)));a.sort((x,y)=>y-x);const t=a.reduce((p,q)=>p+q,0);let b=0;for(const v of a)if(v<t/100)b++;return (t/100).toFixed(2)+'/top1 '+pc(a[0]/t)+'/top10 '+pc(a.slice(0,10).reduce((p,q)=>p+q,0)/t)+'/below '+b;}).join(' | '));
 // spread of batch means over many batches, σ=1.6
 const m=[];for(let k=0;k<20000;k++){const r=mul(50000+k);let t=0;for(let i=0;i<100;i++)t+=Math.exp(1.6*norm(r));m.push(t/100);}m.sort((x,y)=>x-y);console.log('batch mean 10/50/90 pct',m[2000].toFixed(2),m[10000].toFixed(2),m[18000].toFixed(2));
}
