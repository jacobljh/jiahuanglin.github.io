// 14 「承诺，还是让权」 — simplified two-class model inspired by Acemoglu–Robinson (NOT their equations)
// rich fraction D=0.1, avg income 1, rich income share th: yp=(1-th)/(1-D), yr=th/D. beta B=0.9.
// Revolution destroys mu: poor get (1-mu)/(1-D) forever -> Vrev=(1-mu)/(1-D)/(1-B). Threat iff th>mu.
// Promise: redistribute intensity tau (share of gap closed) now; each later period it continues with prob p, else yp.
//   poor: Vprom(tau)=yp/(1-B)+tau(1-yp)(1+Bp/(1-B)); max (tau=1) = 1 + B[p+(1-p)yp]/(1-B)  (= spec's V_promise)
//   feasible iff Vprom(1)>=Vrev (spec's test). Elite pick the minimal tau*; rich per-period-equivalent cost = (th-mu)/D.
// Democracy: poor majority closes LAM=0.8 of the gap forever (spec 0.5); poor get yp+LAM(1-yp); rich lose LAM(yr-1)/period.
//   democracy only stops the threat if the poor prefer it to revolution: LAM(th-D) >= th-mu.
// Repression: kappa per rich person per period.
// Elite choose the cheapest option that stops the threat.
var D=0.1,B=0.9,LAM=0.8;
function solve(th,mu,p,k){
  var yp=(1-th)/(1-D), yr=th/D;
  var Vrev=(1-mu)/(1-D)/(1-B);
  var Vprom=1+B*(p+(1-p)*yp)/(1-B);
  var Vsq=yp/(1-B);
  var Vdem=(yp+LAM*(1-yp))/(1-B);
  var cP=Math.max(0,(th-mu)/D), cD=LAM*(yr-1);
  var threat=th>mu+1e-12, feas=Vprom>=Vrev-1e-12, plac=Vdem>=Vrev-1e-12;
  var out, why='';
  if(!threat) out='SQ';
  else if(feas && cP<=k) out='PROM';
  else if(feas){ out='REP'; why='promise dearer than repression'; }
  else if(plac && cD<=k) out='DEM';
  else { out='REP'; why=plac?'democracy dearer':'democracy too little'; }
  return {out:out,why:why,Vrev:Vrev,Vprom:Vprom,Vsq:Vsq,Vdem:Vdem,cP:cP,cD:cD,feas:feas,plac:plac};
}
function band(mu,p,k){ // analytic democratization band
  var a=1+B*p/(1-B);
  var thF=(mu/D - a)/(1/D - a); // feasibility boundary: (th-mu)/D <= (th-D)/D... -> 10(th-mu) <= (th-0.1)a  (with D=.1,B=.9)
  // general: Vrev-Vsq = (th-mu)/((1-D)(1-B)) <= (1-yp)*a = (th-D)/(1-D)*a  -> (th-mu)/(1-B) <= (th-D) a
  thF=(mu/(1-B) - D*a)/(1/(1-B) - a);
  var thK=D + D*k/LAM;          // LAM(th/D-1)<=k
  var thP=LAM<1?(mu-LAM*D)/(1-LAM):9; // placate
  var lo=Math.max(mu,thF), hi=Math.min(thK,thP,0.95);
  return hi>lo?[lo,hi]:null;
}
function strip(mu,p,k){
  var prev=null,segs=[];
  for(var i=0;i<=650;i++){var th=0.30+i/1000; var o=solve(th,mu,p,k).out; if(o!==prev){segs.push(o+'@'+th.toFixed(3));prev=o;}}
  return segs.join(' ');
}
var cases=[[0.4,0.2,5],[0.4,0.9,5],[0.4,0.2,3],[0.4,0.2,8],[0.4,0,5],[0.4,1,5],[0.25,0.2,5],[0.25,0.2,8],[0.3,0.2,5],[0.55,0.2,5],[0.7,0.2,5],[0.4,0.2,0.5],[0.25,0.9,0.5],[0.4,0.6,5],[0.4,0.5,5]];
cases.forEach(function(c){var b=band(c[0],c[1],c[2]);console.log('mu',c[0],'p',c[1],'k',c[2],'|',strip(c[0],c[1],c[2]),'| band',b?b.map(function(x){return x.toFixed(3)}).join('-'):'none');});
[0.35,0.45,0.6,0.72,0.73,0.85].forEach(function(th){var s=solve(th,0.4,0.2,5);console.log('th',th,s.out,s.why,'Vrev',s.Vrev.toFixed(2),'Vprom',s.Vprom.toFixed(2),'cD',s.cD.toFixed(2),'cP',s.cP.toFixed(2));});
var s=solve(0.6,0.4,0.9,5);console.log('th .6 p .9',s.out,'Vprom',s.Vprom.toFixed(2),'cP',s.cP.toFixed(2));
// repression affordability check: whenever REP, yr>=k ?
var bad=0;for(var mu=0.25;mu<=0.7001;mu+=0.01)for(var p=0;p<=1.0001;p+=0.05)for(var k=0.5;k<=8.0001;k+=0.1)for(var th=0.30;th<=0.9501;th+=0.01){var r=solve(th,mu,p,k);if(r.out==='REP'&&th/D<k)bad++;}
console.log('REP with yr<k cases:',bad);
// does any DEM appear when promise feasible? (should never)
var dem9=0;for(var mu=0.25;mu<=0.7001;mu+=0.01)for(var k=0.5;k<=8.0001;k+=0.1)for(var th=0.30;th<=0.9501;th+=0.005){if(solve(th,mu,0.9,k).out==='DEM')dem9++;}
console.log('DEM count at p=0.9:',dem9);
