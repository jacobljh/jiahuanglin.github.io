// w09.js — prototype for W09 「高价里有几成好货」 (lesson 09). Run: node tools/taste_qa/proto/w09.js
// Model (BIBLE §5 W09, re-derived):
//  share q of sellers make good items (cost 0.6), the rest poor items (cost 0.2). Prices: high 1.0, low 0.5. A good item cannot be sold at 0.5
//  (below cost), so every good seller charges high. Each buyer would buy R = 5 times. A share f of buyers can tell quality after one use and
//  stop buying an overpriced poor item; the rest keep buying.
//  A poor seller's extra profit per buyer from charging high instead of low:
//     G = (1.0 − 0.2)·[1 + (R − 1)(1 − f′)] − (0.5 − 0.2)·R,   f′ = f·(1 − V)
//  (V = share of the "can tell" buyers who keep buying anyway because the high price itself is what they want: Veblen / status value.)
//  Poor sellers differ in how much they dislike passing off poor goods: κ ~ U[0, 2.5]; a poor seller mimics iff G > κ → m = clamp(G/2.5, 0, 1).
//  Outputs: P(good | high price) = q / (q + (1 − q)·m); phi correlation of (price high) with (item good); threshold f* where G = 0:
//     0.8·(1 + 4(1 − f′)) = 1.5  →  f′* = 1 − 0.875/3.2 = 0.78125  →  f* = 0.78125/(1 − V)  (> 1 means mimicry never stops).
'use strict';
var PH = 1, PL = 0.5, CG = 0.6, CP = 0.2, R = 5, KMAX = 2.5;
function w09(f, V, q){
  var fe = f*(1 - V);
  var G = (PH - CP)*(1 + (R - 1)*(1 - fe)) - (PL - CP)*R;
  var m = Math.max(0, Math.min(1, G/KMAX));
  var hiGood = q, hiPoor = (1 - q)*m, pH = hiGood + hiPoor;
  var pGood = hiGood/pH;
  var cov = hiGood - pH*q, den = Math.sqrt(pH*(1 - pH)*q*(1 - q));
  var r = (pH >= 1 - 1e-12 || den <= 0) ? 0 : cov/den;
  var fstar0 = 1 - ((PL - CP)*R/(PH - CP) - 1)/(R - 1); // f′ at which G = 0
  var fstar = V < 1 ? fstar0/(1 - V) : Infinity;
  return {G: G, m: m, pGood: pGood, r: r, fstar: fstar, fstar0: fstar0, pH: pH};
}
module.exports = {w09: w09};
if(require.main === module){
  var pct = function(x){ return (100*x).toFixed(1) + '%'; }, f2 = function(x){ return x.toFixed(2); };
  [['p0 用了才知道', 0.5, 0, 0.4], ['p1 几乎没人分得出', 0.05, 0, 0.4], ['p2 一眼看得出', 0.9, 0, 0.4], ['p3 分得出但为了面子', 0.9, 0.6, 0.4]].forEach(function(p){
    var o = w09(p[1], p[2], p[3]);
    console.log(p[0] + ' f=' + p[1] + ' V=' + p[2] + ': 冒充 ' + pct(o.m) + ' | 高价里好货 ' + pct(o.pGood) + ' | 相关 ' + f2(o.r) + ' | 门槛 f* ' + (o.fstar > 1 ? '>1 (' + o.fstar.toFixed(3) + ')' : o.fstar.toFixed(3)) + ' | 随手拿 ' + pct(p[3]) + ' | G ' + o.G.toFixed(3)); });
  console.log('\ncurve q=0.4, V=0:'); for(var f = 0; f <= 1.0001; f += 0.1){ var o = w09(f, 0, 0.4); console.log('  f=' + f.toFixed(1) + ' m=' + pct(o.m) + ' P=' + pct(o.pGood) + ' r=' + f2(o.r)); }
  // self-check arithmetic
  console.log('\nself-check:');
  var a = w09(0.9, 0.6, 0.4); console.log('  V=0.6: threshold f* = 0.78125/0.4 =', a.fstar.toFixed(3), '→ never stops; at f=1:', pct(w09(1, 0.6, 0.4).m), pct(w09(1, 0.6, 0.4).pGood));
  var b = w09(0.05, 0, 0.7), c = w09(0.9, 0, 0.7); console.log('  q=0.7: f=0.05 P(good|high)', pct(b.pGood), '; f=0.9', pct(c.pGood));
  var d = w09(0.5, 0, 0.4), e = w09(0.7, 0, 0.4); console.log('  f 0.5 → 0.7:', pct(d.pGood), '→', pct(e.pGood), ' mimic', pct(d.m), '→', pct(e.m));
  var g2 = w09(0.5, 0, 0.2); console.log('  q=0.2 f=0.5', pct(g2.pGood), pct(g2.m));
  console.log('  G at f=0:', w09(0, 0, 0.4).G, ' G at f=1:', w09(1, 0, 0.4).G.toFixed(3));
}
