// Independent re-derivation of W04 (reviewer G1). Own RNG (xorshift32), 200k boards -> near-exact expectations,
// plus a variant that treats a truncated size-1 remainder as a lone piece (spec: lone piece 90%).
function xs(seed){ var s=seed>>>0||1; return function(){ s^=s<<13; s>>>=0; s^=s>>>17; s^=s<<5; s>>>=0; return s/4294967296; }; }
function run(e, real, C, N, loneFix, seed){
  var R=xs(seed||12345), tot=0, tc=0;
  for(var b=0;b<N;b++){
    var known=[], left=25;
    if(real){ while(left>0){ var sz=Math.min(left,2+Math.floor(R()*4)); var p=(loneFix&&sz===1)?0:(e>0?Math.pow(e,(sz-1)/2):0); if(R()<p) known.push(sz); left-=sz; } }
    else { for(var i=0;i<12;i++) if(R()<0.02*Math.sqrt(e)) known.push(2); }
    known.sort(function(a,c){return c-a;});
    var u=C, got=0, gc=0;
    for(i=0;i<known.length&&u>0;i++,u--){ got+=known[i]; gc+=known[i]; }
    for(;u>0;u--) if(R()<0.9) got++;
    tot+=Math.min(25,got); tc+=Math.min(25,gc);
  }
  return [tot/N, tc/N];
}
var L=[['初学者',0.02],['A级',0.33],['大师',0.97]], N=200000;
[4,5,7].forEach(function(C){
  L.forEach(function(l){ var r=run(l[1],true,C,N,false), q=run(l[1],false,C,N,false), rf=run(l[1],true,C,N,true);
    console.log('C='+C,l[0].padEnd(4),'real',r[0].toFixed(2),'(chunk',r[1].toFixed(2)+')','| rand',q[0].toFixed(2),'(chunk',q[1].toFixed(2)+')','| real w/ lone-fix',rf[0].toFixed(2)); });
});
// ratios at C=4
var nr=run(0.02,true,4,N)[0], mr=run(0.97,true,4,N)[0], nq=run(0.02,false,4,N)[0], mq=run(0.97,false,4,N)[0];
console.log('ratio real',(mr/nr).toFixed(2),' ratio rand',(mq/nq).toFixed(2),' per-cell master',(mr/4).toFixed(2),' novice',(nr/4).toFixed(2));
// d' -> 2AFC and binomial self-check
function erf(x){var s=Math.sign(x);x=Math.abs(x);var sum=0,t=x,n=0;while(Math.abs(t)>1e-17){sum+=t/(2*n+1);n++;t*=-x*x/n;}return s*2/Math.sqrt(Math.PI)*sum;}
function Phi(z){return 0.5*(1+erf(z/Math.SQRT2));}
var p1=Phi(1/Math.SQRT2), p12=Phi(1.2/Math.SQRT2); console.log("2AFC d'=1:",(100*p1).toFixed(1),"d'=1.2:",(100*p12).toFixed(1));
var q=1-p1, at9=Math.pow(p1,10)+10*Math.pow(p1,9)*q; console.log('P(>=9/10)=',(100*at9).toFixed(1)+'%', ' P(10/10)=',(100*Math.pow(p1,10)).toFixed(1)+'%', ' P(<=8)=',(100*(1-at9)).toFixed(1)+'%');
