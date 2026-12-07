// 04 two kinds of revenue. Total revenue 100 (示意). rho = rent share, T = 100(1-rho).
// Citizens' leverage L = s_eff * T, s_eff = s (or s*(1-0.5 rho) with the "rents fund security" toggle: Ross's repression effect).
// Ruler concedes (bargains) iff L > c.
// Return on investing in people: spec had r = b(1-rho) with b = 0.6 -> always < 1 (degenerate: never pays, even at rho=0).
// Fix: an investment of 1 raises the TAXED part of the economy; with tax share (1-rho) the ruler's return is r = B*(1-rho), B = 2.5 (示意):
// pays back (r>1) only while rho < 1 - 1/B = 60%.
var B = 2.5;
function solve(rho, s, c, rep){
  var T = 100*(1-rho), se = rep ? s*(1-0.5*rho) : s, L = se*T, r = B*(1-rho);
  var rhoC;
  if(!rep) rhoC = Math.max(0, 1 - c/(100*s));
  else { // s(1-rho)(1-0.5rho)*100 = c -> 0.5 rho^2 - 1.5 rho + (1 - c/(100 s)) = 0
    var k = 1 - c/(100*s); if(k <= 0) rhoC = 0; else rhoC = (1.5 - Math.sqrt(2.25 - 2*k))/1.0; }
  return {T:T, L:L, se:se, r:r, concede: L > c, invest: r > 1, rhoC: rhoC, rhoI: 1 - 1/B};
}
function show(rho, s, c, rep){
  var o = solve(rho, s, c, rep);
  console.log('rho',rho,'s',s,'c',c,'rep',rep,'| T',o.T.toFixed(1),'L',o.L.toFixed(1),o.concede?'谈':'不必谈','| r',o.r.toFixed(2),o.invest?'回本':'不回本','| rhoC',(o.rhoC*100).toFixed(1),'rhoI',(o.rhoI*100).toFixed(0));
}
console.log('-- default s=.3 c=15 sweep rho');
[0,0.1,0.2,0.4,0.5,0.55,0.6,0.7,0.8,0.85,0.95].forEach(function(r){ show(r,0.3,15,false); });
console.log('-- presets');
show(0.10,0.3,15,false); show(0.55,0.3,15,false); show(0.85,0.3,15,false);
console.log('-- repression toggle');
[0.2,0.38,0.4,0.55].forEach(function(r){ show(r,0.3,15,true); });
console.log('-- s/c extremes');
show(0.2,0.1,40,false); show(0.85,0.8,5,false); show(0.2,0.8,5,true); show(0.95,0.8,5,true);
// check rhoC root numerically
var o = solve(0.381966,0.3,15,true); console.log('check L at rhoC(rep)', o.L.toFixed(3));
