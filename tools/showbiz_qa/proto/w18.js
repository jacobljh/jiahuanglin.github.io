// w18（万元）: 每月 n 部，每部拍摄 c，先拿 k=5 去试。没成的试投每块钱只回 0.5。成了的（概率 p）接着投：第 x 万元时每块钱带回 r·e^(−x/5000)，掉到 1 就停。
// 停在 x*=5000·ln r；流水 5000(r−1)。
const X=5000,K=5;
function f(c,n,p,r){const x=Math.max(K,X*Math.log(r)),T=X*r*(1-Math.exp(-x/X));const shoot=n*c,reach=n*((1-p)*K+p*x),inc=n*(p*T+(1-p)*K*.5);
 let lose=0,pw=Math.pow(1-p,n);const prof=W=>W*(T-x)-(n-W)*K*.5-shoot;for(let W=0;W<=n;W++){if(prof(W)<0)lose+=pw;pw*=(n-W)/(W+1)*p/(1-p);}
 return {x,T,shoot,reach,share:reach/(reach+shoot),inc,profit:inc-shoot-reach,lose,none:Math.pow(1-p,n),reachOfInc:reach/inc,avg:T/x,win:T-x};}
module.exports=f;
if(require.main===module){
for(const [n,x] of Object.entries({三十万:[30,10,.15,1.4],一百万:[100,10,.15,1.4],三百万:[300,10,.15,1.4],回得少:[30,10,.15,1.2],n40:[30,40,.15,1.4],c50:[50,10,.15,1.4],r13:[30,10,.15,1.3]}))console.log(n,f(...x));
for(const c of [10,30,50,100,200,300])console.log(c,f(c,10,.15,1.4).share.toFixed(3));}
