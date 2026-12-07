// proto for lesson 23 widget 「新闻体检仪」: linear-ratio S-D market + five policies; derivations re-checked by brute force.
// run: node tools/econ_qa/proto/w23.js
//
// Model (index units: P0 = Q0 = 100; surplus unit = price-index x quantity-index):
//   Dq(p) = max(0, 100 - ed (p-100)),   Sq(p) = max(0, 100 + es (p-100))        [ed, es = effective elasticities, short x1 / long x2.5]
//   inverse curves (untruncated, Q in [0, ...]):  invD(Q) = 100 + (100-Q)/ed,   invS(Q) = 100 - (100-Q)/es
//   kappa = 1/ed + 1/es,   invD(Q) - invS(Q) = kappa (100 - Q),   base total surplus TS0 = 5000 kappa,  CS0 = 5000/ed,  PS0 = 5000/es
//   surplus at (Q, pc, pp) with best-case rationing:  CS = (100+100/ed-pc) Q - Q^2/(2 ed),  PS = (pp-100+100/es) Q - Q^2/(2 es),  Gov = (pc-pp) Q
//   ceiling (cap = 100 (1-S) < 100): Q = Sq(cap), shortage = Dq(cap) - Q;  floor (100 (1+S) > 100): Q = Dq(floor), surplus = Sq(floor) - Q
//   tax / subsidy wedge t = 100 S:  tax Q = 100 - t/kappa (0 if <=0), pc = 100 + t es/(ed+es), pp = pc - t;  subsidy Q = 100 + t/kappa, pc = 100 - t es/(ed+es), pp = pc + t
//   tariff (small country, world price fixed at 100, import share m = 0.4 at free trade): domestic supply (1-m)(100 + es u), u = domestic price - 100;
//          prohibitive when t >= u_a = 100 m / (ed + (1-m) es); DWL = u^2/2 (ed + (1-m) es) with u = min(t, u_a)
'use strict';
var M_IMP = 0.4;
function clamp0(x){ return x > 0 ? x : 0; }

function solve(pol, ed, es, S){
  var t = 100*S, kap = 1/ed + 1/es, r = {pol:pol, ed:ed, es:es, S:S, t:t, kap:kap, ts0:5000*kap, cs0:5000/ed, ps0:5000/es};
  r.binding = S > 1e-9; r.collapsed = false; r.prohib = false; r.imports = null; r.gap = 0; r.gapKind = 'none';
  var Q, pc, pp, cs, ps, g;
  function csf(Q, pc){ return (100 + 100/ed - pc)*Q - Q*Q/(2*ed); }
  function psf(Q, pp){ return (pp - 100 + 100/es)*Q - Q*Q/(2*es); }
  if(pol === 'tariff'){
    var m = M_IMP, ua = 100*m/(ed + (1-m)*es), u = Math.min(t, ua);
    r.ua = ua; r.u = u; r.prohib = r.binding && t >= ua - 1e-9;
    var Qd = 100 - ed*u, Qs = (1-m)*(100 + es*u), imp = clamp0(Qd - Qs);
    r.Qd = Qd; r.Qs = Qs; r.imports = imp; r.Q = Qd; r.pc = 100 + u; r.pp = 100 + u; r.pw = 100;
    r.dCS = -(100*u - ed*u*u/2); r.dPS = (1-m)*(100*u + es*u*u/2); r.dG = r.prohib ? 0 : t*imp;
    r.dwl = -(r.dCS + r.dPS + r.dG);
    r.dwlForm = u*u/2*(ed + (1-m)*es);
    r.gap = imp; r.gapKind = 'imports';
    r.cs0 = 5000/ed; r.ps0 = 0; r.mis = 0;
    return r;
  }
  if(pol === 'ceiling' || pol === 'floor'){
    var level = pol === 'ceiling' ? 100*(1-S) : 100*(1+S);
    if(!r.binding){ Q = 100; pc = pp = 100; r.Qd = 100; r.Qs = 100; }
    else if(pol === 'ceiling'){
      r.Qd = 100 + ed*100*S; r.Qs = clamp0(100 - es*100*S); Q = r.Qs; pc = pp = level;
      r.gap = r.Qd - r.Qs; r.gapKind = 'short';
      if(Q <= 0) r.collapsed = true;
    } else {
      r.Qd = clamp0(100 - ed*100*S); r.Qs = 100 + es*100*S; Q = r.Qd; pc = pp = level;
      r.gap = r.Qs - r.Qd; r.gapKind = 'surplus';
      if(Q <= 0) r.collapsed = true;
    }
  } else if(pol === 'tax'){
    if(!r.binding){ Q = 100; pc = pp = 100; }
    else {
      Q = 100 - t/kap;
      if(Q <= 0){ Q = 0; r.collapsed = true; pc = 100 + 100/ed; pp = 100 - 100/es; }   // boundary prices, no trade
      else { pc = 100 + t*es/(ed+es); pp = pc - t; }
    }
    r.Qd = Q; r.Qs = Q;
  } else if(pol === 'subsidy'){
    if(!r.binding){ Q = 100; pc = pp = 100; }
    else { Q = 100 + t/kap; pc = 100 - t*es/(ed+es); pp = pc + t; }
    r.Qd = Q; r.Qs = Q;
  }
  r.Q = Q; r.pc = pc; r.pp = pp;
  if(Q <= 0){ cs = 0; ps = 0; g = 0; } else { cs = csf(Q, pc); ps = psf(Q, pp); g = (pc - pp)*Q; }
  r.dCS = cs - 5000/ed; r.dPS = ps - 5000/es; r.dG = g;
  r.dwl = -(r.dCS + r.dPS + r.dG);
  r.dwlForm = kap*(100 - Q)*(100 - Q)/2;
  if(pol === 'subsidy') r.dwlForm = kap*(Q-100)*(Q-100)/2;
  // misallocation loss if the rationed side is served at random rather than best-first
  r.mis = 0;
  if(r.binding && !r.collapsed){
    if(pol === 'ceiling') r.mis = Q*(r.Qd - Q)/(2*ed);
    if(pol === 'floor') r.mis = Q*(r.Qs - Q)/(2*es);
  }
  return r;
}

// ---------- brute force (independent): bisection on truncated curves + numeric integration ----------
function bis(f, lo, hi, n){ for(var i = 0; i < (n||200); i++){ var mid = (lo+hi)/2; if(f(mid) > 0) lo = mid; else hi = mid; } return (lo+hi)/2; }
function brute(pol, ed, es, S){
  var Dq = function(p){ return Math.max(0, 100 - ed*(p-100)); }, Sq = function(p){ return Math.max(0, 100 + es*(p-100)); };
  var t = 100*S;
  // inverse curves via bisection on the (monotone) quantity functions; Q>0 only
  function invD(q){ return bis(function(p){ return Dq(p) - q; }, -2000, 5000); }   // Dq decreasing in p: f>0 -> p too low -> go up
  function invS(q){ return bis(function(p){ return q - Sq(p); }, -20000, 5000); }   // Sq increasing in p: f>0 -> Sq<q -> p too low
  function integ(f, a, b, n){ n = n || 4000; var h = (b-a)/n, s = 0; for(var i = 0; i < n; i++) s += f(a + (i+0.5)*h); return s*h; }  // midpoint
  var out = {};
  var Q, pc, pp;
  if(pol === 'ceiling' && S > 1e-9){ pc = pp = 100*(1-S); Q = Math.min(Dq(pc), Sq(pc)); }
  else if(pol === 'floor' && S > 1e-9){ pc = pp = 100*(1+S); Q = Math.min(Dq(pc), Sq(pc)); }
  else if(pol === 'tax' || pol === 'subsidy'){
    var sg = pol === 'tax' ? 1 : -1;
    // find pc s.t. Dq(pc) = Sq(pc - sg t)
    pc = bis(function(p){ return Dq(p) - Sq(p - sg*t); }, -5000, 5000);   // excess demand >0 -> p too low
    pp = pc - sg*t; Q = Math.min(Dq(pc), Sq(pp));
    if(Q <= 1e-9){ out.collapsed = true; Q = 0; }
  } else { pc = pp = 100; Q = 100; }
  out.Q = Q;
  if(Q > 1e-9){
    out.dCS = integ(function(q){ return invD(q) - pc; }, 0, Q, 1500) - 5000/ed;
    out.dPS = integ(function(q){ return pp - invS(q); }, 0, Q, 1500) - 5000/es;
    out.dG = (pc - pp)*Q;
  } else { out.dCS = -5000/ed; out.dPS = -5000/es; out.dG = 0; }
  out.dwl = -(out.dCS + out.dPS + out.dG);
  out.pc = pc; out.pp = pp;
  return out;
}
function bruteTariff(ed, es, S){
  var m = M_IMP, t = 100*S;
  var D = function(p){ return 100 - ed*(p-100); }, Sd = function(p){ return (1-m)*(100 + es*(p-100)); };
  var imp = function(p){ return D(p) - Sd(p); };
  var pdom = 100 + t; var prohib = false;
  if(imp(pdom) < 0){ pdom = bis(function(p){ return imp(p); }, 100, 100+t); prohib = true; }   // autarky price
  function integ(f, a, b, n){ n = n||4000; var h = (b-a)/n, s = 0; for(var i = 0; i < n; i++) s += f(a + (i+0.5)*h); return s*h; }
  var dCS = -integ(D, 100, pdom), dPS = integ(Sd, 100, pdom);
  var dG = prohib ? 0 : t*Math.max(0, imp(pdom));
  return {pdom:pdom, prohib:prohib, dCS:dCS, dPS:dPS, dG:dG, dwl:-(dCS+dPS+dG)};
}

// ================= tests =================
var worst = {}, nTests = 0;
function chk(name, a, b, tol){ nTests++; var e = Math.abs(a-b)/Math.max(1, Math.abs(a), Math.abs(b)); if(!(e <= (tol||1e-6))){ console.log('MISMATCH', name, a, b); worst.fail = (worst.fail||0)+1; } worst[name] = Math.max(worst[name]||0, e); }
var EDS = [0.1, 0.3, 0.5, 1, 2, 3], ESS = [0.1, 0.3, 0.5, 1, 2, 3], SS = [0, 0.05, 0.1, 0.2, 0.3, 0.5], MULT = [1, 2.5];
['ceiling','floor','tax','subsidy'].forEach(function(pol){
  EDS.forEach(function(e0){ ESS.forEach(function(s0){ SS.forEach(function(S){ MULT.forEach(function(k){
    var ed = e0*k, es = s0*k, r = solve(pol, ed, es, S), b = brute(pol, ed, es, S);
    chk('Q', r.Q, b.Q, 1e-9); chk('dCS', r.dCS, b.dCS, 2e-5); chk('dPS', r.dPS, b.dPS, 2e-5); chk('dG', r.dG, b.dG, 1e-9); chk('dwl_vs_formula', r.dwl, r.dwlForm, 1e-9);
    if(r.dwl < -1e-7) { console.log('NEG DWL', pol, ed, es, S, r.dwl); worst.fail = (worst.fail||0)+1; }
    if(!r.collapsed){ chk('pc', r.pc, b.pc, 1e-7); chk('pp', r.pp, b.pp, 1e-7); }
    ['Q','pc','pp','dCS','dPS','dG','dwl','gap','mis'].forEach(function(k2){ if(!isFinite(r[k2])){ console.log('NONFINITE', pol, ed, es, S, k2, r[k2]); worst.fail = (worst.fail||0)+1; } });
  }); }); }); });
});
// tariff
EDS.forEach(function(e0){ ESS.forEach(function(s0){ SS.forEach(function(S){ MULT.forEach(function(k){
  var ed = e0*k, es = s0*k, r = solve('tariff', ed, es, S), b = bruteTariff(ed, es, S);
  chk('T_pdom', r.pc, b.pdom, 1e-7); chk('T_dCS', r.dCS, b.dCS, 1e-6); chk('T_dPS', r.dPS, b.dPS, 1e-6); chk('T_dG', r.dG, b.dG, 1e-6); chk('T_dwl', r.dwl, b.dwl, 1e-6); chk('T_dwlForm', r.dwl, r.dwlForm, 1e-9);
  if(r.dwl < -1e-7 || r.imports < -1e-9){ console.log('NEG tariff', ed, es, S, r.dwl, r.imports); worst.fail = (worst.fail||0)+1; }
  if(r.prohib !== b.prohib && S > 0 && Math.abs(r.ua - 100*S) > 1e-9) { console.log('PROHIB flag diff', ed, es, S, r.prohib, b.prohib, r.ua, 100*S); worst.fail = (worst.fail||0)+1; }
}); }); }); });
console.log('tests', nTests, 'max rel err by quantity:', JSON.stringify(worst));

// scaling laws claimed in the prose
(function(){
  var r1 = solve('tax', 0.5, 0.5, 0.1), r2 = solve('tax', 0.5, 0.5, 0.2);
  console.log('tax: S 10%->20%: dwl', r1.dwl.toFixed(3), r2.dwl.toFixed(3), 'ratio', (r2.dwl/r1.dwl).toFixed(4));
  var a = solve('tax', 0.5, 0.5, 0.2), b2 = solve('tax', 1.25, 1.25, 0.2);
  console.log('tax: short->long dwl', a.dwl.toFixed(3), b2.dwl.toFixed(3), 'ratio', (b2.dwl/a.dwl).toFixed(4), ' buyer share', (a.pc-100)/a.t, (b2.pc-100)/b2.t);
  ['ceiling','floor','tariff'].forEach(function(pol){
    var x = solve(pol, 0.5, 0.5, 0.1), y = solve(pol, 0.5, 0.5, 0.2), z = solve(pol, 1.25, 1.25, 0.2);
    console.log(pol, 'S x2 -> dwl ratio', (y.dwl/x.dwl).toFixed(4), '; short->long dwl ratio', (z.dwl/y.dwl).toFixed(4), '; gap', y.gap.toFixed(2), z.gap.toFixed(2), (z.gap/y.gap).toFixed(3));
  });
})();

// presets (short-run slider values; 'long' multiplies by 2.5)
var PRE = [
  ['default ceiling', 'ceiling', 0.5, 0.5, 0.2, 1],
  ['租金上限·长期 (ceiling)', 'ceiling', 0.4, 0.3, 0.2, 2.5],
  ['  same short', 'ceiling', 0.4, 0.3, 0.2, 1],
  ['最低工资·弹性小 (floor)', 'floor', 0.2, 0.5, 0.15, 1],
  ['  same, ed=2', 'floor', 2, 0.5, 0.15, 1],
  ['汽油税·短期', 'tax', 0.1, 1.0, 0.2, 1],
  ['汽油税·长期', 'tax', 0.1, 1.0, 0.2, 2.5],
  ['subsidy', 'subsidy', 0.5, 0.5, 0.2, 1],
  ['tariff', 'tariff', 0.5, 0.5, 0.2, 1],
  ['tariff long', 'tariff', 0.5, 0.5, 0.2, 2.5]
];
PRE.forEach(function(c){
  var r = solve(c[1], c[2]*c[5], c[3]*c[5], c[4]);
  console.log(c[0].padEnd(26), 'ed,es=', (c[2]*c[5]).toFixed(3), (c[3]*c[5]).toFixed(3), '| pc', r.pc.toFixed(2), 'pp', r.pp.toFixed(2), 'Q', r.Q.toFixed(2), 'Qd', r.Qd.toFixed(2), 'Qs', r.Qs.toFixed(2), 'gap', r.gap.toFixed(2),
    '| dCS', r.dCS.toFixed(0), 'dPS', r.dPS.toFixed(0), 'dG', r.dG.toFixed(0), 'dwl', r.dwl.toFixed(1), r.collapsed ? 'COLLAPSED' : '', r.prohib ? 'PROHIB' : '', 'mis', r.mis.toFixed(1));
});
// extremes: no NaN, flags
console.log('\nextremes');
[['ceiling', 7.5, 7.5, 0.5], ['ceiling', 7.5, 7.5, 0.1], ['ceiling', 0.1, 0.1, 0.5], ['floor', 7.5, 7.5, 0.5], ['floor', 0.1, 7.5, 0.5], ['tax', 7.5, 7.5, 0.5], ['tax', 7.5, 7.5, 0.25], ['tax', 0.1, 0.1, 0.5], ['subsidy', 7.5, 7.5, 0.5], ['subsidy', 0.1, 0.1, 0.5], ['tariff', 7.5, 7.5, 0.5], ['tariff', 0.1, 0.1, 0.5], ['tariff', 0.1, 7.5, 0.5]].forEach(function(c){
  var r = solve(c[0], c[1], c[2], c[3]);
  console.log(c.join(' ').padEnd(22), '| pc', r.pc.toFixed(1), 'pp', r.pp.toFixed(1), 'Q', r.Q.toFixed(1), 'gap', r.gap.toFixed(1), 'dCS', r.dCS.toFixed(0), 'dPS', r.dPS.toFixed(0), 'dG', r.dG.toFixed(0), 'dwl', r.dwl.toFixed(0), r.collapsed ? 'COLLAPSED' : '', r.prohib ? 'PROHIB u_a=' + r.ua.toFixed(1) : '');
});
module.exports = { solve: solve };
