// w06 prototype: tax incidence in the linear-in-ratio model of BIBLE §5 lesson 06.
//   Qd(p) = Q0*(1 - ed*(p/P0 - 1)),  Qs(p) = Q0*(1 + es*(p/P0 - 1)),  P0 = 10, Q0 = 100.
// Tax t per unit. Buyer pays Pc, seller keeps Pp = Pc - t, market clears Qd(Pc) = Qs(Pp).
// This script (1) re-derives the closed forms, (2) brute-forces the clearing price for BOTH statutory
// assignments by bisection and checks they coincide with the closed form, (3) checks DWL three ways
// (1/2 t |dQ|, numerical integral of the area between the inverse curves, surplus accounting),
// (4) checks the corners of the slider box (Q1 > 0, Pp > 0), (5) prints every number quoted in the prose.
var P0 = 10, Q0 = 100;
function Qd(p, ed){ return Q0*(1 - ed*(p/P0 - 1)); }
function Qs(p, es){ return Q0*(1 + es*(p/P0 - 1)); }
function Pd(q, ed){ return P0*(1 + (1 - q/Q0)/ed); }      // inverse demand
function Ps(q, es){ return P0*(1 + (q/Q0 - 1)/es); }      // inverse supply

// closed form (what the widget shows)
function closed(ed, es, t){
  var B = es*t/(ed+es), S = ed*t/(ed+es);
  var Pc = P0 + B, Pp = P0 - S;
  var dQ = -Q0*(ed*es/(ed+es))*t/P0;
  var Q1 = Q0 + dQ;
  return {B:B, S:S, bs:es/(ed+es), ss:ed/(ed+es), Pc:Pc, Pp:Pp, dQ:dQ, Q1:Q1,
          dQpct:dQ/Q0, rev:t*Q1, dwl:0.5*t*Math.abs(dQ)};
}
// brute force: sticker price a such that the market clears when the statute puts the tax on `legal`
function brute(ed, es, t, legal){
  var ub = legal === 'buyer' ? 1 : 0, us = 1 - ub;
  function excess(a){ return Qd(a + ub*t, ed) - Qs(a - us*t, es); }   // decreasing in a
  var lo = -1000, hi = 1000;
  for(var i = 0; i < 200; i++){ var mid = (lo + hi)/2; if(excess(mid) > 0) lo = mid; else hi = mid; }
  var a = (lo + hi)/2, Pc = a + ub*t, Pp = a - us*t;
  return {sticker:a, Pc:Pc, Pp:Pp, Q:Qd(Pc, ed)};
}
// numerical DWL = integral from Q1 to Q0 of (Pd(q) - Ps(q)) dq
function dwlNum(ed, es, Q1){
  var N = 200000, h = (Q0 - Q1)/N, s = 0;
  for(var i = 0; i < N; i++){ var q = Q1 + (i + 0.5)*h; s += (Pd(q, ed) - Ps(q, es))*h; }
  return s;
}
// surplus accounting: CS, PS (integrals of inverse curves from 0 to Q), total change = -DWL
function surplus(ed, es, Q, pBuyer, pSeller){
  var N = 100000, h = Q/N, cs = 0, ps = 0;
  for(var i = 0; i < N; i++){ var q = (i + 0.5)*h; cs += (Pd(q, ed) - pBuyer)*h; ps += (pSeller - Ps(q, es))*h; }
  return {cs:cs, ps:ps};
}

var maxErr = 0, worstDesc = '', nCases = 0, invariance = 0, dwlErr = 0, acctErr = 0, minQ = 1e9, minPp = 1e9, maxPc = -1e9;
var eds = [0.05, 0.06, 0.1, 0.32, 0.5, 1, 1.43, 2, 3], ess = [0.05, 0.1, 0.5, 1, 1.5, 2, 3], ts = [0, 0.1, 1, 2, 3.3, 5];
eds.forEach(function(ed){ ess.forEach(function(es){ ts.forEach(function(t){
  var c = closed(ed, es, t), bb = brute(ed, es, t, 'buyer'), bs = brute(ed, es, t, 'seller');
  nCases++;
  [['Pc', c.Pc, bb.Pc], ['Pp', c.Pp, bb.Pp], ['Q', c.Q1, bb.Q], ['Pc', c.Pc, bs.Pc], ['Pp', c.Pp, bs.Pp], ['Q', c.Q1, bs.Q]].forEach(function(x){
    var e = Math.abs(x[1] - x[2]); if(e > maxErr){ maxErr = e; worstDesc = x[0] + ' ed=' + ed + ' es=' + es + ' t=' + t; }
  });
  invariance = Math.max(invariance, Math.abs(bb.Pc - bs.Pc), Math.abs(bb.Pp - bs.Pp), Math.abs(bb.Q - bs.Q));
  // Pc - Pp = t, Qs(Pp) = Qd(Pc)
  if(Math.abs((c.Pc - c.Pp) - t) > 1e-12) throw new Error('wedge');
  if(Math.abs(Qs(c.Pp, es) - c.Q1) > 1e-9) throw new Error('supply side');
  if(Math.abs(Qd(c.Pc, ed) - c.Q1) > 1e-9) throw new Error('demand side');
  // DWL: three ways
  var d1 = c.dwl, d2 = c.Q1 < Q0 ? dwlNum(ed, es, c.Q1) : 0;
  var d3 = 0.5*(Q0/P0)*(ed*es/(ed+es))*t*t;
  dwlErr = Math.max(dwlErr, Math.abs(d1 - d2), Math.abs(d1 - d3));
  var s0 = surplus(ed, es, Q0, P0, P0), s1 = surplus(ed, es, c.Q1, c.Pc, c.Pp);
  var dTot = (s1.cs - s0.cs) + (s1.ps - s0.ps) + c.rev;     // = -DWL
  acctErr = Math.max(acctErr, Math.abs(dTot + d1));
  minQ = Math.min(minQ, c.Q1); minPp = Math.min(minPp, c.Pp); maxPc = Math.max(maxPc, c.Pc);
  // shares
  if(Math.abs(c.bs + c.ss - 1) > 1e-12) throw new Error('shares');
  if(t > 0 && Math.abs(c.B/t - c.bs) > 1e-12) throw new Error('buyer share');
}); }); });
console.log('cases', nCases, '| max |closed - bisection| =', maxErr.toExponential(2), worstDesc);
console.log('statute invariance (buyer-remit vs seller-remit, bisection): max diff =', invariance.toExponential(2));
console.log('DWL: max |1/2 t|dQ| - integral| or - formula| =', dwlErr.toExponential(2));
console.log('surplus accounting: max |dCS + dPS + Rev + DWL| =', acctErr.toExponential(2));
console.log('slider box extremes: min Q1 =', minQ.toFixed(3), ' min Pp =', minPp.toFixed(3), ' max Pc =', maxPc.toFixed(3));

// numbers used in the prose / presets (t = 2 unless noted)
function show(name, ed, es, t){
  var c = closed(ed, es, t);
  console.log(name.padEnd(14), 'ed=' + ed, 'es=' + es, 't=' + t,
    '| buyer', (100*c.bs).toFixed(1) + '%', 'seller', (100*c.ss).toFixed(1) + '%',
    '| B', c.B.toFixed(2), 'S', c.S.toFixed(2), 'Pc', c.Pc.toFixed(2), 'Pp', c.Pp.toFixed(2),
    '| dQ', (100*c.dQpct).toFixed(2) + '%', 'Q1', c.Q1.toFixed(2),
    '| rev', c.rev.toFixed(2), 'DWL', c.dwl.toFixed(2), 'DWL/rev', t > 0 ? (100*c.dwl/c.rev).toFixed(2) + '%' : '-');
}
show('default', 0.5, 1.5, 2);
show('gas 2001-06', 0.06, 1.0, 2);
show('cig adult', 0.32, 1.0, 2);
show('cig teen', 1.43, 1.0, 2);
show('restaurant', 2.0, 0.5, 2);
show('both 3', 3, 3, 2);
show('both 0.1', 0.1, 0.1, 2);
show('default t=4', 0.5, 1.5, 4);
show('default t=0', 0.5, 1.5, 0);
show('equal 1,1', 1, 1, 2);
show('both 0.5,1.5x2', 1.0, 3.0, 2);
// revenue-maximising tax in the toy: R(t) = t*(Q0 - k t), k = Q0*ed*es/((ed+es)*P0)  => t* = Q0/(2k) = P0*(ed+es)/(2*ed*es)
[[3, 3], [1, 1], [0.5, 1.5]].forEach(function(e){
  var ed = e[0], es = e[1], k = Q0*ed*es/((ed + es)*P0), tstar = Q0/(2*k);
  console.log('revenue peak t* for ed=' + ed + ' es=' + es + ':', tstar.toFixed(3), '(slider max 5)');
});
// revenue at ed=es=3 for t = 3.33 vs 5
[3.3, 5].forEach(function(t){ var c = closed(3, 3, t); console.log('ed=es=3 t=' + t, 'rev', c.rev.toFixed(1), 'Q1', c.Q1.toFixed(1), 'DWL', c.dwl.toFixed(1)); });
// both elasticities scaled by k: shares unchanged, DWL scales by k
var a = closed(0.5, 1.5, 2), b = closed(1.0, 3.0, 2);
console.log('scale x2: shares', a.bs.toFixed(3), b.bs.toFixed(3), ' DWL ratio', (b.dwl/a.dwl).toFixed(3));
// revenue-test arithmetic used in the prose (price +10%)
[0.3, 1, 2].forEach(function(e){ console.log('eps=' + e, 'q change', (-10*e) + '%', 'revenue', ((1.1*(1 - 0.1*e) - 1)*100).toFixed(2) + '%'); });
console.log('bumper: price -10%, eps 0.3 => q +3% => revenue', ((0.9*1.03 - 1)*100).toFixed(2) + '%');
// canvas windows: demand/supply curves exit the box?  check E(Q0,P0) interior and clipping domain
