// review_22.js — independent check of lesson 22: xoshiro128** generator, polar-method normals, 600k replays per case.
'use strict';
let s=[0x12345678,0x9abcdef1,0x0fedcba9,0x87654321];
const rotl=(x,k)=>((x<<k)|(x>>>(32-k)))>>>0;
function u(){const r=Math.imul(rotl(Math.imul(s[1],5)>>>0,7),9)>>>0,t=(s[1]<<9)>>>0;s[2]^=s[0];s[3]^=s[1];s[1]^=s[2];s[0]^=s[3];s[2]^=t;s[3]=rotl(s[3]>>>0,11);return (r+0.5)/4294967296;}
for(let i=0;i<100;i++)u();
let sp=null;function g(){if(sp!==null){const v=sp;sp=null;return v;}let a,b,q;do{a=2*u()-1;b=2*u()-1;q=a*a+b*b;}while(q>=1||q===0);const m=Math.sqrt(-2*Math.log(q)/q);sp=b*m;return a*m;}
const T=+process.argv[2]||600000,sg=1.4;
function sim(n,m,rho){const o=new Float64Array(T),A=Math.sqrt(rho),B=Math.sqrt(1-rho);
 for(let t=0;t<T;t++){const c=g();let x=0;for(let i=0;i<n;i++){const z=i<m?A*c+B*g():g(),L=Math.exp(sg*z-sg*sg/2);x+=i<m?.6+.6*L:1.2*L;}o[t]=x/n;}
 o.sort();const F=v=>{let a=0,b=T;while(a<b){const k=(a+b)>>1;if(o[k]<v)a=k+1;else b=k;}return a/T;};
 const p=F(1),h=F(.7);return `n=${n} series=${m} rho=${rho} loss=${(100*p).toFixed(2)}±${(100*Math.sqrt(p*(1-p)/T)).toFixed(2)} big=${(100*h).toFixed(2)} p10=${o[T*.1|0].toFixed(3)} p90=${o[T*.9|0].toFixed(3)}`;}
for(const a of [[1,0,0],[10,0,0],[20,0,0],[50,0,0],[60,0,0],[20,20,0],[20,20,.8],[30,30,.8],[60,60,.8],[20,10,0],[30,20,.8]])console.log(sim(...a));
// empirical pairwise correlation is unreliable (heavy tail) → closed form
const c=(Math.exp(.8*sg*sg)-1)/(Math.exp(sg*sg)-1);console.log('corr rho=.8',c.toFixed(4),'neff20',(20/(1+19*c)).toFixed(3),'neff60',(60/(1+59*c)).toFixed(3),'neff30',(30/(1+29*c)).toFixed(3));
// single film: P(R>=5), P(R<.5), P(R<1)
function Phi(z){const t=1/(1+.2316419*Math.abs(z)),d=.3989422804*Math.exp(-z*z/2);const q=d*t*(.31938153+t*(-.356563782+t*(1.781477937+t*(-1.821255978+t*1.330274429))));return z>0?1-q:q;}
const F=v=>Phi((Math.log(v/1.2)+sg*sg/2)/sg);
console.log('P<1',F(1),'P<.5',F(.5),'P>=5',1-F(5),'1 in',1/(1-F(5)),'none of 20',F(5)**20,'P>=10 1 in',1/(1-F(10)));
console.log('self-check',.9**10,.9**20);
// losing-average slates (self-check 2): mean 0.9 or 0.8 per film
function low(mean,n){const N=200000;let k=0;for(let t=0;t<N;t++){let x=0;for(let i=0;i<n;i++)x+=mean*Math.exp(sg*g()-sg*sg/2);if(x<n)k++;}return `mean=${mean} n=${n} loss=${(100*k/N).toFixed(1)}`;}
for(const m of [.9,.8])for(const n of [1,10,30,100,400])console.log(low(m,n));
for(const m of [.7,.6,.5])for(const n of [10,20,50,100])console.log(low(m,n));
