// review r1: lesson 00 — recompute W00 numbers independently + check robustness over the 9 data batches
function lcg(sd){ var s = sd >>> 0; return function(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s/4294967296; }; }
function gauss(r){ var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); }
function npdf(x, m, s){ return Math.exp(-(x - m)*(x - m)/(2*s*s))/(s*Math.sqrt(2*Math.PI)); }
function xs(seed){ var r=lcg(seed),a=[]; for(var i=0;i<40;i++) a.push(Math.max(0,Math.min(100,60+8*gauss(r)))); return a; }
function post(seed,mu,w,n){ var s=Math.sqrt(w*w+64),x=xs(seed),lo=0; for(var i=0;i<n;i++) lo+=Math.log(npdf(x[i],mu,s)/0.01); return {p:1/(1+Math.exp(-lo)), bf:Math.exp(lo)}; }
var f=function(o){return o.p.toFixed(3);};
console.log('seed7 sharp n1,3,10:', f(post(7,60,5,1)), f(post(7,60,5,3)), f(post(7,60,5,10)), 'BF10', post(7,60,5,10).bf.toFixed(0));
console.log('peak density s=sqrt(89):', npdf(60,60,Math.sqrt(89)).toFixed(4));
for(var sd=7; sd<=15; sd++) console.log('seed',sd,'sharp10',f(post(sd,60,5,10)),'wrong1',f(post(sd,30,5,1)),'w30n10',f(post(sd,60,30,10)),'w40n10',f(post(sd,60,40,10)),'w40n40',f(post(sd,60,40,40)),'mu50n40',f(post(sd,50,5,40)));
// self-check 1
console.log('SC1: 4^3=',Math.pow(4,3),' p=',(64/65).toFixed(3),' n1 p=',(4/5).toFixed(3));
// why does w=40 lose? mass of the sharp theory's bell outside [0,100], and its peak density
function erf(x){var t=1/(1+0.3275911*Math.abs(x)),y=1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x);return x>=0?y:-y;}
function Phi(z){return 0.5*(1+erf(z/Math.SQRT2));}
[5,30,40].forEach(function(w){var s=Math.sqrt(w*w+64);console.log('w',w,'s',s.toFixed(2),'peak',npdf(60,60,s).toFixed(5),'mass outside [0,100]',(Phi(-60/s)+1-Phi(40/s)).toFixed(3));});
