// 20: deterministic fluid queue over a day. lambda(t) orders/hour with lunch+afternoon peaks.
function lam(h, base, peak){ // h = hour of day 8..22
  var g = function(mu, s){ return Math.exp(-0.5*Math.pow((h-mu)/s,2)); };
  return base*(0.25 + 0.9*g(12.3,0.9) + 0.75*g(15.5,1.2) + 0.35*g(19,1.3));
}
function run(base, staff, secPerCup, patienceMin){
  var mu = staff*3600/secPerCup; // cups/hour capacity
  var Q=0, dt=1/60, served=0, lost=0, maxW=0, arrivals=0, busy=0;
  for(var h=8; h<22; h+=dt){
    var a = lam(h, base)*dt; arrivals+=a;
    var W = Q/mu*60; // minutes wait for a new arrival
    var bal = W > patienceMin ? Math.min(1,(W-patienceMin)/patienceMin) : 0; // fraction who give up
    lost += a*bal; Q += a*(1-bal);
    var s = Math.min(Q, mu*dt); Q -= s; served += s; busy += s/(mu*dt)*dt;
    maxW = Math.max(maxW, W);
  }
  return {mu:mu, arrivals:arrivals, served:served, lost:lost, maxW:maxW, util:busy/14};
}
[[60,2,60],[60,2,45],[60,3,60],[80,3,60],[80,3,40],[80,2,40]].forEach(function(c){
  var r = run(c[0], c[1], c[2], 15);
  console.log('base',c[0],'staff',c[1],'s/cup',c[2],'cap',r.mu.toFixed(0),'/h arrivals',r.arrivals.toFixed(0),'served',r.served.toFixed(0),'lost',r.lost.toFixed(0),'maxWait',r.maxW.toFixed(1),'min util',(r.util*100).toFixed(0)+'%');
});
