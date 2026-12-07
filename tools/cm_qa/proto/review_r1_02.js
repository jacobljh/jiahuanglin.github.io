// review r1: lesson 02 — independent recomputation (truncated Laplace, K levels, entropy) + self-check numbers
function F(x,b){var lo=0.5*Math.exp(-1/b),hi=1-lo,f=x<0?0.5*Math.exp(x/b):1-0.5*Math.exp(-x/b);return Math.min(1,Math.max(0,(f-lo)/(hi-lo)));}
function Q(p,b){ // inverse of F by bisection (independent of the lesson's closed form)
  var a=-1,c=1; for(var i=0;i<80;i++){var m=(a+c)/2; if(F(m,b)<p)a=m; else c=m;} return (a+c)/2; }
function H(p){return p.reduce(function(h,x){return x>1e-12?h-x*Math.log2(x):h;},0);}
function run(b,e,K,eq){var th=[];for(var k=1;k<K;k++)th.push(eq?Q(k/K,e):-1+2*k/K);var p=[],prev=0;for(k=0;k<K;k++){var c=k<K-1?F(th[k],b):1;p.push(c-prev);prev=c;}return {H:H(p),used:p.filter(function(x){return x>0.01;}).length,p:p};}
function s(l,r){console.log(l,r.H.toFixed(2),'bit, used',r.used);}
s('sunny lin',run(0.3,0.3,16,false)); s('sunny eq',run(0.3,0.3,16,true));
var fog=run(0.08,0.08,16,false); s('fog lin',fog); console.log('  middle two levels share',(fog.p[7]+fog.p[8]).toFixed(3)); s('fog eq',run(0.08,0.08,16,true));
s('fog-eye in sun eq',run(0.3,0.08,16,true)); s('sun-eye in fog eq',run(0.08,0.3,16,true));
s('K4 lin',run(0.3,0.3,4,false)); s('K4 eq',run(0.3,0.3,4,true));
console.log('§三 H(.7,.1,.1,.1)=',H([0.7,0.1,0.1,0.1]).toFixed(3));
console.log('SC1',H([.25,.25,.25,.25]),'max',Math.log2(8));
console.log('SC2',H([0.5,0.25,0.25]).toFixed(3),'max',Math.log2(3).toFixed(3),'gap',(Math.log2(3)-1.5).toFixed(3));
console.log('SC3 gap', (4-run(0.08,0.3,16,true).H).toFixed(2), ' §五 gap', (4-run(0.3,0.08,16,true).H).toFixed(2));
