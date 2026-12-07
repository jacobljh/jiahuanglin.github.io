// w04 prototype: 「锡变少了」 — price mode vs capped mode on 12 user groups (all numbers 示意).
// Re-derivation of the BIBLE spec:
//   groups sorted by willingness-to-pay v (元/千克) descending; need q (吨). Base price 60; base supply S0 = sum q over v >= 60.
//   cut c in [0,0.6]: S = S0*(1-c).
//   price mode: fill from the highest v down; marginal group k = first group whose cumulative need exceeds S; price = v_k (>= 60);
//               if S >= S0 the price stays at the anchor 60. Groups below k get 0, group k gets the remainder.
//   capped mode: price stays 60; every group with v >= 60 gets the same fraction S/S0 of its need (queue).
//   value = sum v_i * alloc_i  (元/千克 x 吨 = 千元; /10 -> 万元). Both modes sell exactly S, so the supply side is identical:
//   the value gap IS the surplus gap. Price mode is value-maximising for fixed S (greedy by v), so Vp >= Vc always.
var G = [
  {n:'实验室', v:400, q:2}, {n:'电子焊料', v:300, q:14}, {n:'化工催化剂', v:220, q:6}, {n:'管风琴管', v:170, q:3},
  {n:'玻璃镀层', v:130, q:9}, {n:'马口铁罐头', v:100, q:24}, {n:'青铜工艺品', v:80, q:7}, {n:'饰品', v:70, q:5},
  {n:'低端焊接', v:60, q:10}, {n:'包装', v:45, q:12}, {n:'玩具模型', v:32, q:6}, {n:'装饰锡箔', v:20, q:5}
];
var BASEP = 60, EPS = 1e-9;
var S0 = 0; G.forEach(function(g){ if(g.v >= BASEP) S0 += g.q; });
function solve(cutPct){
  var S = S0*(100 - cutPct)/100, i, rem = S, price = BASEP, found = false;
  var ap = [], ac = [];
  for(i = 0; i < G.length; i++){
    if(G[i].v < BASEP){ ap.push(0); ac.push(0); continue; }
    var a = Math.min(G[i].q, Math.max(0, rem));
    if(!found && G[i].q > rem + EPS){ found = true; price = G[i].v; }
    ap.push(a); rem -= a;
    ac.push(G[i].q*S/S0);
  }
  var Vp = 0, Vc = 0, mis = 0, cutP = 0, cutC = 0;
  for(i = 0; i < G.length; i++){
    Vp += G[i].v*ap[i]; Vc += G[i].v*ac[i]; mis += Math.max(0, ap[i] - ac[i]);
    if(G[i].v >= BASEP){ if(ap[i] < G[i].q - EPS) cutP++; if(ac[i] < G[i].q - EPS) cutC++; }
  }
  return {S:S, price:price, ap:ap, ac:ac, Vp:Vp/10, Vc:Vc/10, loss:(Vp > 0 ? (Vp - Vc)/Vp : 0), mis:mis, cutP:cutP, cutC:cutC};
}
if(typeof module !== 'undefined' && require.main === module){
  console.log('S0 =', S0);
  [0, 5, 10, 12, 13, 20, 30, 40, 50, 60].forEach(function(c){
    var r = solve(c);
    console.log('cut', c + '%', 'S', r.S.toFixed(1), 'price', r.price, 'Vp', r.Vp.toFixed(1), 'Vc', r.Vc.toFixed(1), 'loss', (r.loss*100).toFixed(1) + '%',
      'mis', r.mis.toFixed(1), 'groups cut (P/C)', r.cutP + '/' + r.cutC);
  });
  // invariants over the full slider range
  var bad = 0;
  for(var c = 0; c <= 60; c++){
    var r = solve(c), sp = 0, sc = 0;
    r.ap.forEach(function(x){ sp += x; }); r.ac.forEach(function(x){ sc += x; });
    if(Math.abs(sp - r.S) > 1e-6 || Math.abs(sc - r.S) > 1e-6) { bad++; console.log('supply mismatch', c, sp, sc, r.S); }
    if(r.Vp + 1e-9 < r.Vc) { bad++; console.log('Vp<Vc', c); }
    if(r.price < BASEP) { bad++; console.log('price<60', c); }
    if(!isFinite(r.loss)) { bad++; console.log('nan', c); }
  }
  console.log('invariant violations:', bad);
  var r30 = solve(30);
  console.log('30% detail ap', r30.ap.map(function(x){ return x.toFixed(1); }).join(','), '\n             ac', r30.ac.map(function(x){ return x.toFixed(1); }).join(','));
  console.log('hand check 30%: Vp = (800+4200+1320+510+1170+2200)/10 =', (800+4200+1320+510+1170+2200)/10, '; Vc = 0.7*11910/10 =', 0.7*11910/10);
}
if(typeof module !== 'undefined') module.exports = {G:G, S0:S0, solve:solve};
