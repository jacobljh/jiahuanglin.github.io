// Independent re-derivation for lessons 07, 08, 09 (reviewer). Exact where possible, own Monte Carlo elsewhere.
const f=(x,d=3)=>x.toFixed(d);
// 07: odds form
const odds=(k,s,B=20)=>Math.pow(1.2,k)/Math.pow(B,s), pr=o=>o/(1+o);
console.log('07 1.2^16',f(odds(16,0),2),'p16',f(pr(odds(16,0)),4),'slip',f(pr(odds(16,1)),4),'32/2',f(pr(odds(32,2)),4));
for(const B of [2,4,20,30])console.log('B',B,'undo',f(Math.log(B)/Math.log(1.2),2),'p*',f(1/(1+Math.log(B)/Math.log(1.2)),4));
// exact mean belief: binomial over slips
function exact(gap,m,B){const n=52*m,p=.2*gap;let lp=n*Math.log(1-p),s=0,lo=0;for(let j=0;j<=n;j++){if(j)lp+=Math.log((n-j+1)/j)+Math.log(p/(1-p));const w=Math.exp(lp),b=pr(Math.exp((n-j)*Math.log(1.2)-j*Math.log(B)));s+=w*b;if(b<.05)lo+=w}return[s,lo,n*p]}
for(const q of [[.05,3,20],[.2,3,20],[.2,5,20],[.4,3,20],[.4,5,20],[.4,1,20],[.4,3,4]]){const r=exact(...q);console.log('07 gap/m/B',q.join('/'),'mean',f(r[0]),'P(<5%)',f(r[1]),'slips',f(r[2],2))}
// 08: closed form. L_t = Ls(1-x^t), x=1-cL-u ; F by convolution
function F(a,u,cL,cF,t){const x=1-cL-u,y=1-cF,Ls=a/(cL+u);let s=0;for(let i=0;i<t;i++)s+=u*Ls*(1-Math.pow(x,i))*Math.pow(y,t-1-i);return s}
for(const [n,...q] of [['base',10,.03,.17,.06],['arrivals x2',20,.03,.17,.06],['fan leave /2',10,.03,.17,.03],['upgrade x2',10,.06,.17,.06],['fan leave 12%',10,.03,.17,.12]]){const s=q[0]*q[1]/(q[1]+q[2])/q[3];let h=0;while(F(...q,h)<.9*s)h++;console.log('08',n,'L*',f(q[0]/(q[1]+q[2]),2),'F*',f(s,2),'F12',f(F(...q,12),2),'F24',f(F(...q,24),1),'F60',f(F(...q,60),1),'months to 90%',h)}
for(const k of [6,9])console.log('08 monthly leave over',k,'months: light',f(1-Math.pow(1/3,1/k),4),'super',f(1-Math.pow(2/3,1/k),4));
console.log('08 yrs',f(1287000*5/525960,2),'per head',f((18/2)/(82/98),2));
// 09
function g(N,K,c,cap){const per=Math.min(K,cap?c*cap:K),A=N*per,all=[];const top=Math.round((N+5e5)*.01);const hi=per>=1?Math.min(top,N):0;return[A,f((hi*per+top-hi)/(A+5e5),4)]}
for(const q of [[2000,500,1,0],[2000,500,1,10],[2000,500,1,1],[2000,500,260,1],[2000,500,250,1],[2000,500,25,10],[2000,500,26,10],[2000,200,300,10],[5000,80,1,0],[5000,80,1,10]])console.log('09',q.join('/'),g(...q).join(' '));
console.log('poll',f(2.8/(7.4+3.8+2.8)));
