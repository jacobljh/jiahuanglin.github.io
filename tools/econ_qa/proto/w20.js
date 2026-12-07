// w20 proto: tariff welfare (small / large / large+retaliation) + real exchange rate + CA = S - I
// Run: node tools/econ_qa/proto/w20.js
'use strict';
function closed(Pw, t, phi, ret){
  var M0 = (120 - Pw) - (Pw - 20);              // free-trade imports
  var A = 70;                                   // autarky price
  var teMax = Math.max(0, (A - Pw)/(1 - phi));  // prohibitive tariff (domestic price hits autarky)
  var te = Math.min(t, teMax);
  var d = (1 - phi)*te, pd = Pw + d;
  var Qd = 120 - pd, Qs = pd - 20, M = Qd - Qs;
  var dCS = 0.5*(120-pd)*(120-pd) - 0.5*(120-Pw)*(120-Pw);
  var dPS = 0.5*(pd-20)*(pd-20) - 0.5*(Pw-20)*(Pw-20);
  var rev = te*M, tot = phi*te*M, dwl = d*d;
  // our export-side loss in the mirror market: area under our excess-supply curve (slope s = 2(1-phi)/phi) over the price drop phi*te
  //   = M0*(phi*te) - 0.5*s*(phi*te)^2 = M0*phi*te - phi*(1-phi)*te^2
  var loss = ret ? (M0*phi*te - phi*(1-phi)*te*te) : 0;
  return {M0:M0, te:te, pd:pd, Qd:Qd, Qs:Qs, M:M, dCS:dCS, dPS:dPS, rev:rev, tot:tot, dwl:dwl, loss:loss,
          net: dCS + dPS + rev - loss, netOwn: dCS + dPS + rev};
}
// ---- independent brute force: solve markets with explicit curves, integrate numerically ----
function brute(Pw, t, phi, ret){
  var M0 = 140 - 2*Pw, slopeS = phi > 0 ? 2*(1-phi)/phi : 1e9;
  // foreign export supply (price received pe): X(pe) = M0 + slopeS*(pe - Pw) (>=0)
  // our import demand: M(pd) = max(0,(120-pd)-(pd-20)) with pd = pe + t. Solve by bisection on pe.
  var lo = Pw - 60, hi = Pw + 60;
  for (var i = 0; i < 200; i++){
    var pe = 0.5*(lo+hi), pd = pe + t;
    var Md = Math.max(0, 140 - 2*pd), Xs = Math.max(0, M0 + slopeS*(pe - Pw));
    if (Xs > Md) hi = pe; else lo = pe;       // excess export supply -> price falls
  }
  var pe = 0.5*(lo+hi), pd = pe + t;
  if (pd > 70) { pd = 70; pe = pd - t; }       // prohibitive: domestic price capped at autarky
  var Md = Math.max(0, 140 - 2*pd);
  var N = 20000, cs = 0, ps = 0;               // numerical surplus integrals
  function integ(f, a, b){ var h=(b-a)/N, s=0; for (var k=0;k<N;k++) s += f(a+(k+0.5)*h)*h; return s; }
  var CS = integ(function(p){ return 120 - p; }, pd, 120), CS0 = integ(function(p){ return 120 - p; }, Pw, 120);
  var PS = integ(function(p){ return p - 20; }, 20, pd), PS0 = integ(function(p){ return p - 20; }, 20, Pw);
  var rev = t*Md;
  // retaliation: partner's mirror market -> our excess-supply curve X(pe) = M0 + slopeS*(pe-Pw); loss = area between old and new price
  var loss = 0;
  if (ret){
    var lo2 = Pw - 60, hi2 = Pw + 60;
    for (var j = 0; j < 200; j++){ var q = 0.5*(lo2+hi2), qd = q + t; var Mdd = Math.max(0, 140 - 2*qd), Xx = Math.max(0, M0 + slopeS*(q - Pw)); if (Xx > Mdd) hi2 = q; else lo2 = q; }
    var q2 = 0.5*(lo2+hi2), qd2 = q2 + t; if (qd2 > 70){ qd2 = 70; q2 = qd2 - t; }
    loss = integ(function(p){ return Math.max(0, M0 + slopeS*(p - Pw)); }, q2, Pw);
  }
  return {pd:pd, pe:pe, dCS:CS-CS0, dPS:PS-PS0, rev:rev, loss:loss, net:(CS-CS0)+(PS-PS0)+rev-loss};
}
function fmt(x){ return (Math.round(x*100)/100).toFixed(2); }
console.log('--- spec numbers (Pw=40, t=10, small) ---');
var c = closed(40,10,0,false); console.log(JSON.stringify(c));
console.log('--- large phi=0.4, t* ---');
var phi = 0.4, M0 = 60, tstar = M0*phi/(2*(1-phi*phi));
console.log('t* =', tstar, 'net* =', M0*M0*phi*phi/(4*(1-phi*phi)));
[0, 5, 10, 14.3, 20, 30].forEach(function(t){
  [[0,false],[phi,false],[phi,true]].forEach(function(sc){
    var a = closed(40,t,sc[0],sc[1]), b = brute(40,t,sc[0],sc[1]);
    var ok = Math.abs(a.net-b.net) < 0.05*Math.max(1,1) + 1e-6;
    console.log('t',t,'phi',sc[0],'ret',sc[1],'closed',fmt(a.net),'brute',fmt(b.net), ok?'OK':'MISMATCH', ' closed-form check:', sc[1] ? fmt(-(1-sc[0])*a.te*a.te) : fmt(M0*sc[0]*a.te - (1-sc[0]*sc[0])*a.te*a.te));
  });
});
console.log('--- grid search max over t (large, no ret) ---');
(function(){ var best=-1e9, bt=0; for (var t=0;t<=30;t+=0.01){ var n=closed(40,t,0.4,false).net; if(n>best){best=n;bt=t;} } console.log('argmax t', bt.toFixed(2), 'net', best.toFixed(2)); })();
(function(){ var best=-1e9, bt=0; for (var t=0;t<=30;t+=0.01){ var n=closed(40,t,0.4,true).net; if(n>best){best=n;bt=t;} } console.log('retaliation argmax t', bt.toFixed(2), 'net', best.toFixed(2)); })();
console.log('--- prohibitive: small Pw=40 t=30 ---', JSON.stringify(closed(40,30,0,false)));
console.log('--- all random-ish combos vs brute (max abs diff) ---');
(function(){ var md=0; [20,30,40,55,65,70].forEach(function(Pw){ [0,0.2,0.4,0.7].forEach(function(ph){ [false,true].forEach(function(r){ [0,3,8.7,14.3,22,30].forEach(function(t){ var a=closed(Pw,t,ph,r), b=brute(Pw,t,ph,r); md=Math.max(md,Math.abs(a.net-b.net)); if(Math.abs(a.net-b.net)>0.5) console.log('DIFF',Pw,ph,r,t,fmt(a.net),fmt(b.net)); }); }); }); }); console.log('max abs diff', md.toFixed(4)); })();
console.log('--- world welfare = -(1-phi) t^2 check: small t=10 ->', -(1-0)*100, ' large t=10:', -(1-0.4)*100);
// ---- mode B ----
function modeB(x, ph, pf, N){
  var e = 100*(1+x/100), q = e*Math.pow((1+pf/100)/(1+ph/100), N);
  var nstar = ph > pf ? Math.log(1+x/100)/Math.log((1+ph/100)/(1+pf/100)) : Infinity;
  return {e:e, q:q, nstar:nstar};
}
console.log('--- mode B ---');
[[20,8,2,10],[20,2,2,10],[20,6,0,5],[0,8,2,10],[30,30,0,15],[20,0,10,15]].forEach(function(a){ var r = modeB.apply(null,a); console.log(a.join(','), 'e', r.e.toFixed(1), 'q', r.q.toFixed(1), 'N*', isFinite(r.nstar)? r.nstar.toFixed(2):'inf'); });
// q_N=100 exactly at N*
(function(){ var r = modeB(20,8,2,0); var ns = r.nstar; console.log('q at N*', (120*Math.pow(1.02/1.08, ns)).toFixed(6)); })();
console.log('CA = S - I:', (22-25), (30-24), 'US/China real stats not used in widget');
