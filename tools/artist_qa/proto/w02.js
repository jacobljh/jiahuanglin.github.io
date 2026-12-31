// 02: pick the top audition score of n. T~N(0,1), Y=r T+sqrt(1-r²)e, k rounds → r_k. Grid integration, checked by seeded MC.
const rk=(r,k)=>Math.sqrt(k*r*r/(1+(k-1)*r*r));
const phi=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*Math.exp(-x*x))}
const Phi=z=>.5*(1+erf(z/Math.SQRT2));
function grid(n,r,G=260,L=5.2){const h=2*L/G,sd=Math.sqrt(1-r*r),z=2.326348;let best=0,top=0,mean=0,mass=0;
 // others: P(T<t,Y<y)=C(t,y)
 const C=new Float64Array(G);// cumulative over t for each y col
 const yPrev=new Float64Array(G+1);
 for(let j=0;j<G;j++){const t=-L+(j+.5)*h,p=phi(t)*h;let cum=0;for(let i=0;i<G;i++){const y=-L+(i+.5)*h;const Fc=Phi((y-r*t)/sd);const fd=phi((y-r*t)/sd)/sd*h;const old=C[i];const cell=p*Fc;const F=old+cell/2;C[i]=old+cell;best+=n*p*fd*Math.pow(F,n-1);}}
 for(let i=0;i<G*4;i++){const hh=h/4,y=-L+(i+.5)*hh,f=n*phi(y)*Math.pow(Phi(y),n-1)*hh;mass+=f;mean+=f*r*y;top+=f*Phi((r*y-z)/sd)}
 return{r,mean,best,top,mass}}
function rng(seed){let h=(seed^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=(h^(h>>>16))>>>0;const f=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};f();return f}
function mc(n,r,M=6000){const R=rng(11),g=()=>Math.sqrt(-2*Math.log(1-R()))*Math.cos(2*Math.PI*R());let s=0,b=0,tp=0;for(let m=0;m<M;m++){let bp=-9,bt=0,mt=-9;for(let i=0;i<n;i++){const t=g(),p=r*t+Math.sqrt(1-r*r)*g();if(p>bp){bp=p;bt=t}if(t>mt)mt=t}s+=bt;if(bt===mt)b++;if(bt>2.326348)tp++}return{mean:s/M,best:b/M,top:tp/M}}
for(const [n,r,k] of [[1000,.2,1],[1000,.33,1],[1000,.4,1],[1000,.5,1],[1000,.8,1],[1000,.9,1],[1000,.4,3],[1000,.4,5],[1000,.4,10],[50,.4,1],[10,.4,1],[2000,.4,1]]){const q=rk(r,k),a=grid(n,q);console.log(n,r,k,'rk',q.toFixed(3),'mean',a.mean.toFixed(2),'best',(100*a.best).toFixed(1),'top1%',(100*a.top).toFixed(1),'mass',a.mass.toFixed(4),'| MC',n*6000<=6.1e6&&JSON.stringify(mc(n,q)))}
module.exports={grid,rk};
