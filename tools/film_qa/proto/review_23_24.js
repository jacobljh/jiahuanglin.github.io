// review_23_24.js — independent checks: 23 waterfall by cumulative thresholds, 24 binomial by log-gamma.
'use strict';
function inv(R,loan){const net=.9*R,eq=1.5-loan,a=.5,b=a+1.1*loan,c=b+eq,d=c+.2*eq;const bank=Math.max(0,Math.min(net,b)-a);
 const prin=Math.max(0,Math.min(net,c)-b),prem=Math.max(0,Math.min(net,d)-c),rest=Math.max(0,net-d);
 return {R,loan,bank:+bank.toFixed(4),bankShare:loan?+(bank/(1.1*loan)).toFixed(3):0,inv:+(prin+prem+rest/2).toFixed(4),per1:+((prin+prem+rest/2)/eq).toFixed(4),prod:+(rest/2).toFixed(4),be:+(c/.9).toFixed(4),full:+(d/.9).toFixed(4)};}
for(const x of [[1,.5],[2.2,.5],[4,.5],[4,1],[2.2,1],[1.5,.5],[1.5,0],[2.2778,.5],[2.5,.5]])console.log(JSON.stringify(inv(...x)));
const lf=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;};
const cdf=(n,p,K)=>{let s=0;for(let k=0;k<=Math.min(K,n);k++)s+=Math.exp(lf(n)-lf(k)-lf(n-k)+k*Math.log(p)+(n-k)*Math.log(1-p));return s;};
console.log('.8^2,5,10,60',.8**2,.8**5,.8**10,.8**60,'1 in',1/.8**60);
for(const [p,c] of [[.2,1000],[.2,720],[.2,1020],[.2,960],[.3,1000],[.1,1000]])console.log(p,c,cdf(60,p,Math.floor(c/60)).toFixed(4));
console.log('.9^10',.9**10);
