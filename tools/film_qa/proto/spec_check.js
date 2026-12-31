// spec_check.js — numeric check of the planned widget models for film 19–34 (all numbers 示意).
'use strict';
function erf(x){const t=1/(1+0.3275911*Math.abs(x));const y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
function rng(seed){let s=Math.imul(seed^0x9E3779B9,0x85EBCA6B)>>>0; s^=s>>>13; s=Math.imul(s,0xC2B2AE35)>>>0; s^=s>>>16; const f=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return (s+0.5)/4294967296;}; f(); return f;}
function norm(r){return Math.sqrt(-2*Math.log(r()))*Math.cos(2*Math.PI*r());}
const pc=x=>(100*x).toFixed(1)+'%';
// canon film
const F=1.5,M=0.5,P=42; const tax=0.033,fund=0.05,share=0.43,fee=0.10;
const net=1-tax-fund, k=net*share*(1-fee);
console.log('canon k',k.toFixed(4),'breakeven 亿',((F+M)/k).toFixed(2),'tickets 万',((F+M)/k/P*1e4).toFixed(0),'x total',(1/k).toFixed(2),'x prod',((F+M)/k/F).toFixed(2));
for(const N of [10,100,1000,3000]) console.log(' W19 per-viewer cost N='+N+'万', ((F+M)*1e4/N).toFixed(1)+'元');
// W20
for(const s of [0.6,1.2,1.6]) console.log('W20 σ',s,'mean/median',Math.exp(s*s/2).toFixed(2),'below mean',pc(Phi(s/2)),'top10% share',pc(Phi(s-1.2816)),'top1',pc(Phi(s-2.3263)));
// W21: select top k of n by noisy signal
function dev(rho,n,kk,sig=1.4,mean=0.6,cost=1){const r=rng(21);let tot=0,loss=0,c=0;const mu=Math.log(mean)-sig*sig/2;for(let t=0;t<4000;t++){const a=[];for(let i=0;i<n;i++){const z=norm(r),e=norm(r);a.push([rho*z+Math.sqrt(1-rho*rho)*e,z]);}a.sort((x,y)=>y[0]-x[0]);for(let i=0;i<kk;i++){const v=Math.exp(mu+sig*a[i][1]);tot+=v;loss+=v<cost;c++;}}return [tot/c,loss/c];}
for(const rho of [0,0.2,0.3,0.5]) {const [m,l]=dev(rho,20,1);console.log('W21 rho',rho,'pick 1/20: mean rev',m.toFixed(2),'loss',pc(l));}
// W22 slate
function slate(n,sig,mean,share2=0,sig2=0.6,mean2=1.15,T=20000){const r=rng(22);const mu=Math.log(mean)-sig*sig/2,mu2=Math.log(mean2)-sig2*sig2/2;let L=0,ruin=0;for(let t=0;t<T;t++){let s=0;for(let i=0;i<n;i++){const q=i<Math.round(n*share2);s+=q?Math.exp(mu2+sig2*norm(r)):Math.exp(mu+sig*norm(r));}L+=s/n<1;ruin+=s/n<0.6;}return [L/T,ruin/T];}
for(const n of [1,5,10,20,50]){const a=slate(n,1.4,1.2),b=slate(n,1.4,1.2,0.5,0.6,1.2);console.log('W22 n',n,'P(slate loss)',pc(a[0]),'P(lose>40%)',pc(a[1]),'| half sequels',pc(b[0]),pc(b[1]));}
// W23 waterfall: receipts R
function wf(R,b={fee:.15,exp:.4,loan:.6,loanfee:.1,eq:.9,prem:.2}){let x=R;const o={};o.fee=R*b.fee;x-=o.fee;const t=(k,a)=>{o[k]=Math.min(Math.max(x,0),a);x-=o[k];};t('exp',b.exp);t('loan',b.loan*(1+b.loanfee));t('eq',b.eq*(1+b.prem));o.profit=Math.max(x,0);return o;}
for(const R of [1,1.5,2,2.5,3])console.log('W23 R',R,JSON.stringify(wf(R),(k,v)=>typeof v=='number'?+v.toFixed(3):v));
// W24 schedule
function sched(D,p,slip,cont,T=20000){const r=rng(24);let ok=0,sum=0,noslip=0;for(let t=0;t<T;t++){let e=0;for(let i=0;i<D;i++)if(r()<p)e+=slip;ok+=e<=cont+1e-9;sum+=e;noslip+=e==0;}return [ok/T,sum/T,noslip/T];}
for(const c of [0,2,4,6,8])console.log('W24 D=40 p=.2 slip .5d cont',c,sched(40,.2,.5,c).map((x,i)=>i==1?x.toFixed(2):pc(x)).join(' '));
// W25 setup critical path (minutes): 布景 before 灯光 before 机位/收音 parallel, 化妆 parallel
const setup=(o)=>Math.max(o.art+o.light+Math.max(o.cam,o.snd),o.make)+o.reh+o.takes;
const b0={art:10,light:25,cam:10,snd:6,make:20,reh:8,takes:12};const s0=setup(b0);
console.log('W25 base',s0,'setups/10h',(600/s0).toFixed(1),'halve make',setup({...b0,make:10}),'halve light',setup({...b0,light:12.5}));
// W27 vfx bid
for(const r of [2,3,4,5]){const shots=600,bid=6,base=2.4,per=1.6;const cost=base+per*r;console.log('W27 rounds',r,'cost/shot',cost,'margin',pc((bid-cost)/bid));}
// W32
const f=(c)=>{const o={};let w=0.5;o.sep={p:(1+w+c)/2};return o;};
(function(){const c=0;const w=.5,p=(1+w)/2,q=1-p;console.log('W32 separate p',p,'q',q,'prod',w*q,'cin',(p-w)*q,'tot',p*q,'| merged p .5 q .5 tot .25');for(const pop of [0,0.1,0.2]){const s=.43;const ps=(1-pop/(1-s))/2;console.log('  revshare popcorn',pop,'p',ps.toFixed(3),'q',(1-ps).toFixed(3),'prod',(s*ps*(1-ps)).toFixed(3),'cin',((1-s)*ps*(1-ps)+pop*(1-ps)).toFixed(3));}})();
// W33
for(const Fc of [10,5,2,1]){const m=5,R=1500;const n=R/(Fc+m);console.log('W33 F',Fc,'films',n.toFixed(0),'mkt share',pc(m/(Fc+m)),'rev/film',(R/n).toFixed(1));}
