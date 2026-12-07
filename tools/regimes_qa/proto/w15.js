// 15 看不见的分布 — prototype (v2: two-group mixture; see notes.md for why the single-normal spec was changed).
// N = 200 citizens. Hidden: a share q of them privately oppose the regime ("opponents"), the rest go along ("others").
// Discontent index D (0..100, 示意): q(D) = Q0 + Q1*D/100 ; opponents' base thresholds ~ quantiles of Normal(MU0 - MU1*D/100, SO), floor 1.
// Others' base thresholds ~ quantiles of Normal(MS, SS) (would only join a big crowd once the guns are gone).
// World B = world A with D + DELTA (more hidden discontent). Public surface before the spark: nobody's threshold is 0 -> 0 protesters in both.
// Repression r: every threshold x (1 + r). Spark k: the k lowest-threshold people step out regardless.
// Cascade: n0 = k; n_{t+1} = max(k, #{θ_i <= n_t}) until fixed point (stall).
// Army: if stall/N >= a, soldiers stop shooting (defect): repression -> 0, thresholds = base, cascade continues -> regime falls.
//       otherwise the army stays loyal: protest stops at the stall, regime survives.
var N = 200;
function invPhi(p){
  var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
  var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771802e+01, -1.328068155288572e+01];
  var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
  var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
  var pl = 0.02425, q, r;
  if(p < pl){ q = Math.sqrt(-2*Math.log(p)); return (((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  if(p > 1 - pl){ q = Math.sqrt(-2*Math.log(1-p)); return -(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1); }
  q = p - 0.5; r = q*q;
  return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);
}
var E = process.env;
var P = { Q0: +(E.Q0||0.10), Q1: +(E.Q1||0.50), MU0: +(E.MU0||16), MU1: +(E.MU1||8), SO: +(E.SO||4), MS: +(E.MS||90), SS: +(E.SS||15), DELTA: +(E.DELTA||20) };
function people(D){
  var q = P.Q0 + P.Q1*D/100, no = Math.round(q*N), ns = N - no, mu = P.MU0 - P.MU1*D/100, t = [], j;
  for(j = 0; j < no; j++) t.push({b: Math.max(1, mu + P.SO*invPhi((j+0.5)/no)), opp: true});
  for(j = 0; j < ns; j++) t.push({b: Math.max(1, P.MS + P.SS*invPhi((j+0.5)/ns)), opp: false});
  t.sort(function(x, y){ return x.b - y.b; });
  return {t: t, no: no, q: q, mu: mu};
}
function count(t, mult, n){ var c = 0; for(var i = 0; i < t.length; i++) if(t[i].b*mult <= n) c++; return c; }
function cascade(t, mult, k, start){
  var n = start, path = [n], g = 0;
  while(g++ < 500){ var nn = Math.max(k, count(t, mult, n)); if(nn === n) break; n = nn; path.push(n); }
  return {n: n, path: path};
}
function world(D, r, k, a){
  var pp = people(D), t = pp.t;
  var pre = count(t, 1 + r, 0);
  var c1 = cascade(t, 1 + r, k, k);
  var res = {pre: pre, no: pp.no, stall: c1.n, path: c1.path, defect: c1.n >= a*N};
  if(res.defect){ var c2 = cascade(t, 1, k, c1.n); res.final = c2.n; } else res.final = c1.n;
  return res;
}
function minSpark(D, r, a){ for(var k = 1; k <= N; k++){ if(world(D, r, k, a).defect) return k; } return null; }
function show(lbl, D, r, k, a){
  var A = world(D, r, k, a), B = world(D + P.DELTA, r, k, a);
  function f(w){ return 'opp ' + w.no + ' pre ' + w.pre + ' stall ' + String(w.stall).padStart(3) + (w.defect ? ' DEFECT→' + w.final : ' loyal   '); }
  console.log(lbl.padEnd(10), 'D', D, 'r', r, 'k', k, 'a', a, '| A', f(A), '| B', f(B), '| minK A', minSpark(D, r, a), 'B', minSpark(D + P.DELTA, r, a));
}
module.exports = {world: world, minSpark: minSpark, people: people, P: P};
if(require.main === module){
  console.log(JSON.stringify(P));
  var D0 = +(E.D||40), r0 = +(E.R||0.5), k0 = +(E.K||10), a0 = +(E.A||0.35);
  show('default', D0, r0, k0, a0);
  for(var k = 1; k <= 20; k++) show('k=' + k, D0, r0, k, a0);
  [0.1,0.2,0.3,0.4,0.6,0.7,0.8,1.0].forEach(function(r){ show('r=' + r, D0, r, k0, a0); });
  [0.2,0.25,0.3,0.4,0.45,0.5,0.6,0.8].forEach(function(a){ show('a=' + a, D0, r0, k0, a); });
  [0,10,20,30,50,60,70,80].forEach(function(D){ show('D=' + D, D, r0, k0, a0); });
}
// v2 final parametrisation used by the lesson: slider q_A (A 私下反对的比例, 10–50%), q_B = q_A + 10 pts; D = (q - 0.1)*200.
if(require.main === module && E.SCEN){
  function sc(lbl, qA, r, k, a){
    var D = (qA - 0.1)*200, A = world(D, r, k, a), B = world(D + 20, r, k, a);
    function f(w){ return 'opp ' + w.no + ' stall ' + w.stall + (w.defect ? ' DEFECT→' + w.final : ' loyal') + ' path ' + w.path.join('>'); }
    console.log(lbl.padEnd(16), '| A', f(A), '| B', f(B), '| minK A', minSpark(D, r, a), 'B', minSpark(D + 20, r, a));
  }
  sc('default', 0.30, 0.5, 12, 0.35);
  sc('k=10', 0.30, 0.5, 10, 0.35);
  sc('k=11', 0.30, 0.5, 11, 0.35);
  sc('k=15', 0.30, 0.5, 15, 0.35);
  sc('k=16', 0.30, 0.5, 16, 0.35);
  sc('k=16 a=.30', 0.30, 0.5, 16, 0.30);
  sc('a=.50', 0.30, 0.5, 12, 0.50);
  sc('a=.45', 0.30, 0.5, 12, 0.45);
  sc('a=.40', 0.30, 0.5, 12, 0.40);
  sc('r=.6', 0.30, 0.6, 12, 0.35);
  sc('r=.7', 0.30, 0.7, 12, 0.35);
  sc('r=.2', 0.30, 0.2, 12, 0.35);
  sc('r=.1', 0.30, 0.1, 12, 0.35);
  sc('q=.25', 0.25, 0.5, 12, 0.35);
  sc('q=.35', 0.35, 0.5, 12, 0.35);
  sc('q=.40', 0.40, 0.5, 12, 0.35);
  sc('q=.10', 0.10, 0.5, 12, 0.35);
  sc('q=.50', 0.50, 0.5, 12, 0.35);
  sc('extreme1', 0.10, 1.0, 1, 0.80);
  sc('extreme2', 0.50, 0.1, 20, 0.20);
}
