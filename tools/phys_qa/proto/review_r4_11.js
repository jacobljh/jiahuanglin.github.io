// review r4 — lesson 11 independent re-check (exact BigInt where feasible, log-space otherwise)
function C(n,k){ let r=1n; for(let i=1n;i<=BigInt(k);i++){ r=r*(BigInt(n)-BigInt(k)+i)/i; } return r; }
function lnfact(n){ let s=0; for(let i=2;i<=n;i++) s+=Math.log(i); return s; }
const LF=[0]; for(let i=1;i<=20000;i++) LF[i]=LF[i-1]+Math.log(i);
const lnOm=(N,q)=>LF[q+N-1]-LF[q]-LF[N-1];
function stats(NA,NB,q){
  const ln=[]; let mx=-1e300;
  for(let i=0;i<=q;i++){ ln[i]=lnOm(NA,i)+lnOm(NB,q-i); if(ln[i]>mx) mx=ln[i]; }
  let Z=0; const p=ln.map(v=>Math.exp(v-mx)); p.forEach(v=>Z+=v);
  let mean=0,v2=0,mode=0; for(let i=0;i<=q;i++){ p[i]/=Z; mean+=i*p[i]; if(p[i]>p[mode]) mode=i; }
  for(let i=0;i<=q;i++) v2+=p[i]*(i-mean)**2;
  const k0=Math.ceil(0.75*q-1e-9); let tm=-1e300; for(let i=k0;i<=q;i++) tm=Math.max(tm,ln[i]);
  let ts=0; for(let i=k0;i<=q;i++) ts+=Math.exp(ln[i]-tm);
  const l10=(tm+Math.log(ts)-mx-Math.log(Z))/Math.LN10;
  return {mode, sdm:Math.sqrt(v2)/mean, l10, pall:Math.exp(ln[q]-mx)/Z};
}
for(const n of [3,10,50,300,3000]){ const s=stats(n,n,2*n); console.log(n+'+'+n, 'sd/mean', (100*s.sdm).toFixed(1)+'%', 'log10 P>=3/4', s.l10.toFixed(3), 'per osc', (s.l10/(2*n)).toFixed(4)); }
console.log('100+300 q=400', stats(100,300,400));
// exact BigInt for 3+3
let tot=0n, back=0n; for(let a=0;a<=6;a++){ const w=C(a+2,a)*C(6-a+2,6-a); tot+=w; if(a>=5) back+=w; } console.log('3+3 total',tot,'back',back, Number(back)/Number(tot));
// marginal entropy slopes
console.log('dlnA', Math.log(749/450), 'dlnB', Math.log(450/151), 'eq', Math.log(600/301));
const k=1.380649e-23; console.log('k ln100', k*Math.log(100), 'kTln2 300K', k*300*Math.LN2);
// extrapolation to 1e23 using per-oscillator slope of 3000+3000
const s3=stats(3000,3000,6000); console.log('extrap exponent', s3.l10/6000*1e23);
// self-check
console.log('Q1', 1-280/600, 1-300/640, 280/600, 300/640);
console.log('Q2', 100/275, 100/275*300, 100/275*300-100);
console.log('Q3', [0,1,2,3,4].map(a=>(a+1)*(5-a)), 5/35, 9/35);
