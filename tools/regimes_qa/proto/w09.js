// proto w09 「立不立储」 — final model (BIBLE §5 09, with two fixes; see notes in tools/regimes_qa/w/09/notes.md)
// Y(a) = 3 + 0.011·(95 − a)²                     expected remaining years (示意; spec had max(2,85−a)·0.6, which
//                                                  collapses to 1.2 yr for anyone 82+)
// heir-coup hazard per year  z = 0.04·h²·(Y/20)·(rule ? 0.5 : 1)
// P_coup   = 1 − (1 − z)^Y
// P_crisis = (0.10 + 0.50·(1 − h)²)·(rule ? 0.35 : 1)   (spec: 0.6(1−h)²; added a 0.10 floor = a personally
//                                                  designated heir's authority dies with the designator)
// P_total  = 1 − (1 − P_coup)(1 − P_crisis);  h* = argmin over h ∈ {0, .01, …, 1}
function Y(a){ return 3 + 0.011*Math.pow(95 - a, 2); }
function parts(h, a, rule){
  var y = Y(a), z = 0.04*h*h*(y/20)*(rule ? 0.5 : 1);
  var coup = 1 - Math.pow(1 - z, y);
  var crisis = (0.10 + 0.50*Math.pow(1 - h, 2))*(rule ? 0.35 : 1);
  return {y:y, z:z, coup:coup, crisis:crisis, total:1 - (1 - coup)*(1 - crisis)};
}
function best(a, rule){ var bh = 0, bp = 9; for (var i = 0; i <= 100; i++){ var h = i/100, p = parts(h, a, rule).total; if (p < bp - 1e-12){ bp = p; bh = h; } } return {h:bh, p:bp}; }
var f = function(x){ return (x*100).toFixed(0)+'%'; };
console.log('age  Y    | h*   P*   | h=0  h=.9 (coup/crisis) | rule: h*  P*  h=0  h=.9');
for (var a = 40; a <= 90; a += 5){
  var b = best(a,false), r = best(a,true), p9 = parts(0.9,a,false);
  console.log(a, Y(a).toFixed(1), '|', b.h.toFixed(2), f(b.p), '|', f(parts(0,a,false).total), f(p9.total), '('+f(p9.coup)+'/'+f(p9.crisis)+')', '|', r.h.toFixed(2), f(r.p), f(parts(0,a,true).total), f(parts(0.9,a,true).total));
}
// checks
var ok = true, prev = -1;
for (var a2 = 40; a2 <= 90; a2++){ var hb = best(a2,false).h; if (hb < prev) ok = false; prev = hb; }
console.log('h* non-decreasing in age (no rule):', ok);
var minNoRule = 1; for (var a3 = 40; a3 <= 90; a3++) minNoRule = Math.min(minNoRule, best(a3,false).p);
console.log('lowest achievable risk without rule, any age:', f(minNoRule), '(> 0 => no heir strength solves both)');
var always = true; for (var a4 = 40; a4 <= 90; a4++) if (best(a4,true).p >= best(a4,false).p) always = false;
console.log('rule lowers min risk at every age:', always);
