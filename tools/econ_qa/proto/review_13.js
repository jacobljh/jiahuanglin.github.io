// reviewer re-derivation for lesson 13: independent Monte Carlo (own LCG, NOT the page's) + exact formulas
function rnd(){return Math.random();} // reviewer script only; the lesson page itself never uses Math.random
function R0(n){return (n-1)/(n+1);}
function Rf(r,n){var rn=Math.pow(r,n);return n*rn*(1-r)+(n-1)*(1-rn)-n*(n-1)*(1-rn*r)/(n+1);}
// 1. FP best response check by MC: opponents bid (n-1)/n v_j; our v; scan b
[2,5,10].forEach(function(n){
  [0.3,0.8].forEach(function(v){
    var c=(n-1)/n,N=200000,opp=[];
    for(var t=0;t<N;t++){var M=0;for(var j=0;j<n-1;j++){var x=c*rnd();if(x>M)M=x;}opp.push(M);}
    var best=-1,bb=0;
    for(var b=0;b<=1.0001;b+=0.01){var tot=0;for(var t=0;t<N;t++)if(b>opp[t])tot+=v-b;tot/=N;if(tot>best){best=tot;bb=b;}}
    console.log('FP n',n,'v',v,'MC best b',bb.toFixed(2),'theory',(c*v).toFixed(3),'payoff MC',best.toFixed(4),'theory v^n/n',(Math.pow(v,n)/n).toFixed(4));
  });
});
// 2. revenue by MC for both formats, no reserve and reserve .5 (FP bids with reserve: b(v)=v-(v^n-r^n)/(n v^(n-1)))
function mcRev(n,r,N){var fp=0,sp=0,sold=0;
  for(var t=0;t<N;t++){var a=[];for(var i=0;i<n;i++)a.push(rnd());a.sort(function(x,y){return y-x;});
    var v1=a[0],v2=a[1];
    if(v1<r)continue; sold++;
    // SP with reserve: pay max(v2,r)
    sp+=Math.max(v2,r);
    // FP with reserve: winner bids v1-(v1^n-r^n)/(n v1^(n-1))
    fp+=v1-(Math.pow(v1,n)-Math.pow(r,n))/(n*Math.pow(v1,n-1));
  }
  return {fp:fp/N,sp:sp/N,sold:sold/N};}
[2,5,10].forEach(function(n){
  [0,0.5].forEach(function(r){var m=mcRev(n,r,400000);console.log('n',n,'r',r,'MC FP',m.fp.toFixed(4),'MC SP',m.sp.toFixed(4),'formula',(r===0?R0(n):Rf(r,n)).toFixed(4),'P(sold)',m.sold.toFixed(3),'theory',(1-Math.pow(r,n)).toFixed(3));});
});
// 3. R(r) vs MC SP across r grid for n=3 and argmax by brute force
[2,3,5,10].forEach(function(n){var mx=-1,ra=0;for(var i=0;i<=900;i++){var r=i/1000;var v=Rf(r,n);if(v>mx){mx=v;ra=r;}}
  console.log('n',n,'argmax R over grid',ra,'R(.5)',Rf(0.5,n).toFixed(6),'R(0)',R0(n).toFixed(6),'gain %',((Rf(0.5,n)/R0(n)-1)*100).toFixed(4),'R(0 limit)',Rf(1e-12,n).toFixed(6));
  // derivative check
  var h=1e-6;for(var r of [0.2,0.5,0.7]){var d=(Rf(r+h,n)-Rf(r-h,n))/(2*h);var th=n*Math.pow(r,n-1)*(1-2*r);if(Math.abs(d-th)>1e-5)console.log('DERIV MISMATCH',n,r,d,th);} });
// n+1 bidder vs reserve
for(var n=2;n<=10;n++)console.log('n',n,'R(.5)',Rf(0.5,n).toFixed(4),'R0(n+1)',R0(n+1).toFixed(4),R0(n+1)>Rf(0.5,n)?'more bidder wins':'reserve wins');
// 4. seller value s => (1+s)/2 check n=3
(function(){var n=3,s=0.4;function Rs(r){ // seller keeps item worth s if unsold: revenue + s*P(unsold)... profit
  return Rf(r,n)+s*Math.pow(r,n);}
  var mx=-1,ra=0;for(var i=0;i<=1000;i++){var r=i/1000;if(r<s)continue;var v=Rs(r);if(v>mx){mx=v;ra=r;}}console.log('seller value .4: argmax r (profit incl. keep value) =',ra,'vs (1+s)/2=',(1+0.4)/2);})();
// 5. dutch ≡ FP, English ≈ SP, sanity: SP truthful by brute force on discrete grid
(function(){var bad=0;for(var v=0.05;v<1;v+=0.05)for(var b=0;b<=1;b+=0.05)for(var m=0;m<=1;m+=0.025){
  var truth=v>m?v-m:0,dev=b>m?v-m:0;if(dev>truth+1e-12)bad++;}console.log('SP deviations that beat truth:',bad);})();
// 6. the 3-line example
console.log('example v=.70: m=.60 truth',0.7-0.6,'; m=.80 b=.9 -> ',0.7-0.8);
