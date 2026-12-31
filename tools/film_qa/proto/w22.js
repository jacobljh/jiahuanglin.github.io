// w22.js — slate model: originals R=1.2·L; series films R=f+(1.2−f)·L, L lognormal(σ=1.4, mean 1); series films share a factor.
'use strict';
function rng(seed){let a=Math.imul(seed^0x9E3779B9,0x85EBCA6B)>>>0;const f=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};f();return f;}
const T=+process.argv[2]||10000,NM=60,S=1.4,M=1.2,FL=0.6;
const r=rng(+process.argv[3]||220);const nm=()=>Math.sqrt(-2*Math.log(1-r()))*Math.cos(2*Math.PI*r());
const Z=new Float32Array(T*NM),C=new Float32Array(T);for(let t=0;t<T;t++){C[t]=nm();for(let i=0;i<NM;i++)Z[t*NM+i]=nm();}
function sim(n,sh,rho){const m=Math.round(n*sh),a=Math.sqrt(rho),b=Math.sqrt(1-rho),o=new Float64Array(T);
 for(let t=0;t<T;t++){let s=0;for(let i=0;i<n;i++){const ip=i<m,z=ip?a*C[t]+b*Z[t*NM+i]:Z[t*NM+i];const L=Math.exp(S*z-S*S/2);s+=ip?FL+(M-FL)*L:M*L;}o[t]=s/n;}
 o.sort();let k=0;while(k<T&&o[k]<1)k++;let b3=0;while(b3<T&&o[b3]<0.7)b3++;
 const c=(Math.exp(rho*S*S)-1)/(Math.exp(S*S)-1);const ne=(n-m)+(m?m/(1+(m-1)*c):0);
 return {n,m,rho,loss:(100*k/T).toFixed(1),big:(100*b3/T).toFixed(1),p10:o[T*.1|0].toFixed(2),p50:o[T*.5|0].toFixed(2),p90:o[T*.9|0].toFixed(2),neff:ne.toFixed(1),mean:(o.reduce((x,y)=>x+y)/T).toFixed(3)};}
for(const a of [[1,0,0],[5,0,0],[10,0,0],[20,0,0],[50,0,0],[60,0,0],[20,.5,0],[20,.5,.5],[20,.5,.8],[20,1,0],[20,1,.5],[20,1,.8],[20,1,1],[1,1,0],[40,1,.8],[60,1,.8],[60,1,0],[10,1,.8]])console.log(JSON.stringify(sim(...a)));
