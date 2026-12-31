// r24.js — small-slips model against real films. K~Bin(D,p), each slip 0.5 day. log-gamma, independent of the page's recursion.
'use strict';
const lf=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;};
const pk=(n,p,k)=>p<=0?+(k===0):p>=1?+(k===n):Math.exp(lf(n)-lf(k)-lf(n-k)+k*Math.log(p)+(n-k)*Math.log(1-p));
const cdf=(n,p,K)=>{let s=0;for(let k=0;k<=Math.min(K,n);k++)s+=pk(n,p,k);return s;};
const need=(n,p,q)=>{for(let k=0;k<=n;k++)if(cdf(n,p,k)>=q)return k/2;};
const F=[['泰坦尼克号',138,22],['大白鲨',55,104],['大白鲨(65)',65,94],['未来水世界',96,54],['夺宝奇兵',85,-12],['老爷车',35,-2],['E.T.',65,-4]];
for(const [n,D,real] of F)for(const p of [.1,.2,.3,.5,1]){
  const c=.1*D,K=Math.floor(2*c+1e-9);
  console.log(n,'D',D,'p',p,'| P0 1 in',Math.round(1/Math.pow(1-p,D)),'| mean',(D*p/2).toFixed(2),'| 10%=',c.toFixed(1),'ok',(100*cdf(D,p,K)).toFixed(1)+'%','| need95',need(D,p,.95),'| max',D/2,'| real',real,'P(>=real)',real>0?(1-cdf(D,p,2*real-1)).toExponential(2):'-','P(<=real)',real>=0?(cdf(D,p,2*real)).toFixed(4):0);}
console.log('Titanic p so that mean=22:',22/69,'reserve 16%:',cdf(138,.2,Math.floor(2*.16*138)));
console.log('ratios',159/55,159/65,160/138,150/96,166/96,73/85,73/87,61/65,33/35);
console.log('Raiders own plan 73 + 12 spare, p=.2:',cdf(73,.2,24),'mean',7.3);
console.log('.8^2/5/10',.64,.8**5,.8**10,'money: 210/109',210/109,'130/109',130/109,'HG 100/1160',100/1160);
console.log('Jaws steady pace, day 29:',29/(159/55),'share of planned days used',29/55,'share of work',29/159);
