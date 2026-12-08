// Reviewer G4 — independent re-derivation of W13 (power to see one's own improvement).
// Exact enumeration with my own binomial pmf (recurrence, not log-gamma), own erf-free Phi via series,
// one-sided pooled two-proportion z test at alpha = 0.05.
function pmf(n,p){ // recurrence from k=0
  var a=new Array(n+1); a[0]=Math.pow(1-p,n);
  for(var k=1;k<=n;k++) a[k]=a[k-1]*(n-k+1)/k*p/(1-p);
  return a;
}
var ZA=1.6448536269514722, ZB=0.8416212335729143;
function sig(i,j,n){ var pb=(i+j)/(2*n); if(pb<=0||pb>=1) return false; var z=((j-i)/n)/Math.sqrt(pb*(1-pb)*2/n); return z>ZA; }
function power(p0,p1,n){ var A=pmf(n,p0),B=pmf(n,p1),s=0; for(var i=0;i<=n;i++)for(var j=0;j<=n;j++) if(sig(i,j,n)) s+=A[i]*B[j]; return s; }
function nNorm(p0,p1){ var pb=(p0+p1)/2; return Math.ceil(Math.pow(ZA*Math.sqrt(2*pb*(1-pb))+ZB*Math.sqrt(p0*(1-p0)+p1*(1-p1)),2)/Math.pow(p1-p0,2)); }
// Phi^-1 by bisection on a high-accuracy Phi (Abramowitz-Stegun 26.2.17 is too coarse; use series erf)
function erf(x){ // Taylor series, fine for |x|<4
  var s=0,t=x,n=0; while(Math.abs(t)>1e-17){ s+=t/(2*n+1); n++; t*=-x*x/n; } return 2/Math.sqrt(Math.PI)*s; }
function Phi(z){ return 0.5*(1+erf(z/Math.SQRT2)); }
function PhiInv(p){ var lo=-6,hi=6; for(var k=0;k<100;k++){ var m=(lo+hi)/2; if(Phi(m)<p) lo=m; else hi=m;} return (lo+hi)/2; }
function pct(x){ return (100*x).toFixed(1)+'%'; }
console.log('--- W13 presets / prose numbers');
[[.6,.7,10],[.6,.7,20],[.6,.7,50],[.6,.7,100],[.6,.7,200],[.6,.7,300],[.6,.8,50],[.6,.8,100]].forEach(function(c){
  console.log(c.join(' '), 'power', pct(power(c[0],c[1],c[2])), ' false alarm (p1=p0)', pct(power(c[0],c[0],c[2])));
});
console.log('normal-approx n 60->70:', nNorm(.6,.7), ' 60->80:', nNorm(.6,.8), ' ratio', (nNorm(.6,.7)/nNorm(.6,.8)).toFixed(2));
// exact smallest n with power>=0.8 and the smallest n after which power stays >= 0.8
function exactN(p0,p1){ var first=null, stable=null, last=-1; for(var n=10;n<=400;n++){ var pw=power(p0,p1,n); if(pw>=0.8 && first===null) first=n; if(pw<0.8) last=n; } return {first:first, stableFrom:last+1}; }
console.log('exact n for 80% 60->70:', JSON.stringify(exactN(.6,.7)), ' 60->80:', JSON.stringify(exactN(.6,.8)));
console.log('d′ (2AFC, P = Φ(d′/√2)): 0.6 →', (Math.SQRT2*PhiInv(.6)).toFixed(3), ' 0.7 →', (Math.SQRT2*PhiInv(.7)).toFixed(3), ' 0.8 →', (Math.SQRT2*PhiInv(.8)).toFixed(3));
// 6/10 vs 8/10
var pb=0.7; console.log('z 6/10 vs 8/10:', ((0.8-0.6)/Math.sqrt(pb*(1-pb)*2/10)).toFixed(3));
function tail(n,p,k){ var a=pmf(n,p),s=0; for(var i=k;i<=n;i++) s+=a[i]; return s; }
console.log('P(X>=8|10,0.6)=', pct(tail(10,.6,8)), ' P(X>=8|10,0.5)=', pct(tail(10,.5,8)), ' P(X>=9|10,0.5)=', pct(tail(10,.5,9)));
console.log('n=20 time:', 2*20, 'min; n=300 time:', 600/60, 'h');
// required j when previous exactly round(n p0)
[20,100,300,50].forEach(function(n){ var i0=Math.round(n*.6); for(var j=0;j<=n;j++) if(sig(i0,j,n)){ console.log('n',n,'i0',i0,'need j',j, '=',Math.round(100*j/n)+'%'); break; } });
