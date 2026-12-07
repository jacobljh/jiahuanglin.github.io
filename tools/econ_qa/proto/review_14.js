// reviewer re-derivation for lesson 14: brute force over ALL 2^10 in/out assignments (cost of j-th in-house deal = 100(1+b)+d(j-1))
var P=100,K=80,N=10;
function alpha(k){return 0.95-0.1*(k-1);}                // 0.95 ... 0.05 equally spaced
function buy(a,u){return P+a*u*K;}
function make(b,d,j){return P*(1+b)+d*(j-1);}
function bruteN(u,b,d){ // minimise total cost over every subset; inclusion order = descending buy cost (optimal), count subset size
  var best=1e18,bestSizes=[];
  for(var mask=0;mask<(1<<N);mask++){
    var inc=[],out=0;for(var k=1;k<=N;k++){if(mask&(1<<(k-1)))inc.push(buy(alpha(k),u));else out+=buy(alpha(k),u);}
    // assign in-house slots to included deals: slot cost increasing; total in-house cost independent of assignment
    var inH=0;for(var j=1;j<=inc.length;j++)inH+=make(b,d,j);
    var tot=inH+out;
    if(tot<best-1e-9){best=tot;bestSizes=[{mask:mask,size:inc.length}];}else if(Math.abs(tot-best)<=1e-9)bestSizes.push({mask:mask,size:inc.length});
  }
  return {best:best,sizes:bestSizes};
}
function pageN(u,b,d){var n=0;for(var k=1;k<=N;k++){var g=Math.round((buy(alpha(k),u)-make(b,d,k))*1e6)/1e6;if(g>1e-9)n=k;else break;}return n;}
var bad=0,cnt=0,tiesOK=0;
[0,0.25,0.5,0.75,1].forEach(function(u){[0.05,0.1,0.15,0.2,0.3,0.4].forEach(function(b){[0,1,2,3,4,5,6,7,8].forEach(function(d){
  var r=bruteN(u,b,d),pn=pageN(u,b,d);cnt++;
  // page n* must be a minimiser-size (ties allowed: S_k==0 deals are indifferent)
  var ok=r.sizes.some(function(x){return x.size===pn;});
  // and the minimiser mask should be the top-pn prefix
  if(!ok){bad++;console.log('MISMATCH u',u,'b',b,'d',d,'page n*',pn,'brute sizes',r.sizes.map(function(x){return x.size}));}
});});});
console.log('grid cases',cnt,'mismatches',bad);
// claims in text
function line(label,u,b,d){console.log(label,'n*=',pageN(u,b,d),'brute sizes',bruteN(u,b,d).sizes.map(function(x){return x.size}).join(','));}
line('default u.5 b.15 d3',0.5,0.15,3); line('u=1',1,0.15,3); line('u=.5 d=8',0.5,0.15,8); line('u=1 d=8',1,0.15,8);
console.log('k=5 default: self',make(.15,3,5),'buy',buy(alpha(5),.5),' k=4: self',make(.15,3,4),'buy',buy(alpha(4),.5));
console.log('mold a.8 u.5: buy',buy(.8,.5),'self(s=1)',make(.15,3,1),'save',buy(.8,.5)-make(.15,3,1));
console.log('generic a.1: buy',buy(.1,.5),'save',make(.15,3,1)-buy(.1,.5));
console.log('a.3 u.5',buy(.3,.5),'u1',buy(.3,1));
function astar(u,b,d,s){return (P*b+d*(s-1))/(u*K);}
console.log('alpha* u.5',astar(.5,.15,3,1),'u1',astar(1,.15,3,1),'s=8',astar(.5,.15,3,8),'self s=8',make(.15,3,8));
// alpha* sign consistency with direct comparison
var bad2=0;for(var s=1;s<=10;s++)for(var a=0;a<=1.0001;a+=0.05)for(var u of [0.25,0.5,1])for(var b of [0.05,0.15,0.4])for(var d of [0,3,8]){var as=astar(u,b,d,s);var dir=buy(a,u)-make(b,d,s);if(Math.abs(dir)<1e-9)continue;if((dir>0)!==(a>as))bad2++;}
console.log('alpha* sign mismatches',bad2);
