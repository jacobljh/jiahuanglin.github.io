// review r2: lesson 07 prose and self-check arithmetic
function C(n,k){let r=1;for(let i=1;i<=k;i++)r=r*(n-k+i)/i;return r;}
console.log('5474/1850',5474/1850,'6022/2001',6022/2001,'8/2^10',8/1024);
for(const f of [1,2,4,20]){const n=2*f;console.log(f,'factors: values',n+1,'extreme 1/',Math.pow(2,n),'middle',C(n,f)/Math.pow(2,n));}
let q=Math.sqrt(1/2500),p=1-q;console.log('Q1 q',q,'2pq',2*p*q,'1 in',1/(2*p*q),'ratio',2*p*q/(q*q),'gens 1/q 50->100',1/(q/2)-1/q);
for(let t=5;t<=8;t++)console.log('Q2 t',t,Math.pow(0.5,t));
q=0.01;p=0.99;console.log('q=.01 aa',q*q,'Aa',2*p*q,'ratio',2*p*q/(q*q),'gens to .005',200-100);
