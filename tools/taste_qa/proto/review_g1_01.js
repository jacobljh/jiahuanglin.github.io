// Independent re-derivation of W01 (reviewer G1). Uses a high-precision erf (series), not the A&S 7.1.26 approx.
function erf(x){ // Abramowitz-Stegun 7.1.26 is ~1e-7; use series/continued fraction for check
  var s=Math.sign(x); x=Math.abs(x);
  if(x<3){ var sum=0, term=x, n=0; while(Math.abs(term)>1e-17){ sum+=term/(2*n+1); n++; term*=-x*x/n; } return s*2/Math.sqrt(Math.PI)*sum; }
  // continued fraction for erfc
  var t=0; for(var k=60;k>=1;k--) t=k/2/(x+t); return s*(1-Math.exp(-x*x)/Math.sqrt(Math.PI)/(x+t));
}
function Phi(z){ return 0.5*(1+erf(z/Math.SQRT2)); }
function PhiInv(p){ var lo=-10,hi=10; for(var i=0;i<200;i++){ var m=(lo+hi)/2; if(Phi(m)<p) lo=m; else hi=m;} return (lo+hi)/2; }
var z=PhiInv(Math.sqrt(0.5)); // 0.5449
var ZS=z*Math.SQRT2;
var ABS=2.96; var s0=ABS/ZS;
console.log('z(0.707)=',z.toFixed(4),' sigma0=',s0.toFixed(3));
function sigma(I,k){ var c=k/ZS; return Math.sqrt(s0*s0+c*c*I*I); }
function P(I,D,k){ return Phi(D/(Math.SQRT2*sigma(I,k))); }
// threshold: solve P(I,J,k)=sqrt(.5) by bisection (independent of closed form)
function J(I,k){ var lo=0,hi=200; for(var i=0;i<200;i++){ var m=(lo+hi)/2; if(P(I,m,k)<Math.SQRT1_2) lo=m; else hi=m;} return (lo+hi)/2; }
function row(name,I,D,k){ var j=J(I,k); console.log(name.padEnd(12),'I',I,'D',D,'k',k,' J=',j.toFixed(2),' J/I=',(100*j/I).toFixed(1)+'%',' P=',(100*P(I,D,k)).toFixed(1)+'%'); }
row('淡+5',15,5,.18); row('浓+5',80,5,.18); row('酸',15,5,.30); row('极淡',4,1,.18);
row('100',100,5,.18); row('self40',40,5,.18); row('I=7',7,3,.18); row('I->0',0.0001,1,.18);
// staircase, coded from the spec + the comment's conventions (start 0.5I+2, x/÷1.25, 60 trials, last 6 reversals geo-mean)
function lcg(seed){ var s=seed>>>0; return function(){ s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296; }; }
function stair(I,k,seed){ var R=lcg(seed), d=0.5*I+2, run=0, dir=0, revs=[];
  for(var t=0;t<60;t++){ var ok=R()<P(I,d,k);
    if(ok){ run++; if(run===2){ run=0; if(dir===1) revs.push(d); dir=-1; d/=1.25; } }
    else { run=0; if(dir===-1) revs.push(d); dir=1; d*=1.25; } }
  var l=revs.slice(-6); return Math.exp(l.reduce(function(a,b){return a+Math.log(b);},0)/l.length); }
var out=[]; for(var sd=1;sd<=5;sd++) out.push(stair(15,.18,sd).toFixed(1)); console.log('stair 15/water seeds1-5:',out.join(' '));
// mean over many seeds
var g=0,N=2000; for(sd=1;sd<=N;sd++) g+=Math.log(stair(15,.18,sd)); console.log('geo-mean of',N,'seeds at 15:',Math.exp(g/N).toFixed(2));
// self-check 1
console.log('photo 50*8%=',50*.08,' 400*8%=',400*.08);
console.log('3-down-1-up p=',Math.cbrt(.5).toFixed(4));
