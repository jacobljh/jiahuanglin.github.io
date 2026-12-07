// w15 prototype — 「执行力的价格」
// Model (one period, risk-neutral lender, competitive):
//   lender break-even:  (1-d)(1+r) = 1+rf      =>  1+r = (1+rf)/(1-d)
//   entrepreneur:       project of gross return g (invest 1, get g), kept share (1-pi); funded iff (1-pi)*g >= 1+r
//                       => g* = (1+r)/(1-pi)
//   projects: g ~ U[1, G], G = 1.8 (示意). funded share phi = clamp((G-g*)/(G-1), 0, 1)
//   net output (social, interest and expropriation are transfers):  O = (1/(G-1)) * integral_{g*}^{G} (g-1) dg
//                       = [ (G-1)^2 - (g*-1)^2 ] / (2 (G-1))    for 1 <= g* <= G ; 0 if g* >= G
//   index = 100 * O / O_ref, O_ref at d=2%, pi=2%, rf=3%, full pool, open market
//   trust circle: pool x 0.5 ; inside the circle enforcement is social: d_eff=min(d,DC), pi_eff=min(pi,PC)
var G = 1.8, DC = 0.05, PC = 0.03;
function clamp(x, a, b){ return Math.max(a, Math.min(b, x)); }
function calc(d, pi, rf, circle){
  var de = circle ? Math.min(d, DC) : d, pe = circle ? Math.min(pi, PC) : pi, pool = circle ? 0.5 : 1;
  var R = (1 + rf) / (1 - de), r = R - 1, gs = R / (1 - pe);
  var phi = clamp((G - gs) / (G - 1), 0, 1);
  var gl = Math.max(gs, 1);
  var O = gs >= G ? 0 : ((G - 1) * (G - 1) - (gl - 1) * (gl - 1)) / (2 * (G - 1));
  return { de: de, pe: pe, R: R, r: r, gs: gs, phi: phi * pool, O: O * pool, pool: pool };
}
function numInt(gs){ // brute-force check of the closed form
  var n = 200000, s = 0, lo = Math.max(gs, 1), hi = G;
  if (lo >= hi) return 0;
  for (var i = 0; i < n; i++){ var g = lo + (i + 0.5) * (hi - lo) / n; s += (g - 1) * (hi - lo) / n; }
  return s / (G - 1);
}
var REF = calc(0.02, 0.02, 0.03, false).O;
function idx(c){ return 100 * c.O / REF; }
var cases = [
  ['strong d2 pi2 rf3', 0.02, 0.02, 0.03, false],
  ['weak d25 pi15 rf3', 0.25, 0.15, 0.03, false],
  ['d only 25', 0.25, 0.02, 0.03, false],
  ['pi only 15', 0.02, 0.15, 0.03, false],
  ['rf 8 only', 0.02, 0.02, 0.08, false],
  ['strong+circle', 0.02, 0.02, 0.03, true],
  ['weak+circle', 0.25, 0.15, 0.03, true],
  ['d0 pi0 rf0', 0, 0, 0, false],
  ['d40 pi30 rf8', 0.4, 0.3, 0.08, false]
];
cases.forEach(function(k){
  var c = calc(k[1], k[2], k[3], k[4]);
  var closed = c.O, num = (k[4] ? 0.5 : 1) * numInt(c.gs);
  console.log(k[0].padEnd(20), 'r=' + (100 * c.r).toFixed(2) + '%', 'prem=' + (100 * (c.r - k[3])).toFixed(2), 'g*=' + c.gs.toFixed(4), 'phi=' + (100 * c.phi).toFixed(1) + '%', 'O=' + closed.toFixed(5), 'numeric=' + num.toFixed(5), 'idx=' + idx(c).toFixed(1));
});
console.log('REF O =', REF.toFixed(6));
// 40%-return project
function proj(d, pi, rf, circ, g){ var c = calc(d, pi, rf, circ); var keep = 100 * g * (1 - c.pe), owe = 100 * (1 + c.r); return {keep: keep, owe: owe, net: keep - owe}; }
console.log('proj40 strong', JSON.stringify(proj(0.02, 0.02, 0.03, false, 1.4)));
console.log('proj40 weak  ', JSON.stringify(proj(0.25, 0.15, 0.03, false, 1.4)));
console.log('proj40 weak circle', JSON.stringify(proj(0.25, 0.15, 0.03, true, 1.4)));
// crossover circle vs open as function of d for several pi
[0.02, 0.08, 0.15, 0.30].forEach(function(pi){
  var cross = null, prev = null;
  for (var d = 0; d <= 0.40001; d += 0.001){
    var o = idx(calc(d, pi, 0.03, false)), c = idx(calc(d, pi, 0.03, true));
    if (prev !== null && prev > 0 && o <= c && cross === null) cross = d;
    prev = o - c;
  }
  console.log('pi', pi, 'circle beats open from d =', cross === null ? 'never' : (100 * cross).toFixed(1) + '%', 'open@d0', idx(calc(0, pi, 0.03, false)).toFixed(1), 'circle', idx(calc(0.4, pi, 0.03, true)).toFixed(1));
});
// crossover in pi at d=0.02
var cr = null;
for (var p = 0; p <= 0.3001; p += 0.001){ if (idx(calc(0.02, p, 0.03, false)) <= idx(calc(0.02, p, 0.03, true)) && cr === null) cr = p; }
console.log('at d=2%: circle beats open from pi =', cr === null ? 'never' : (100 * cr).toFixed(1) + '%');
// monotonicity checks
var ok = true, prevI = 1e9;
for (var d2 = 0; d2 <= 0.4001; d2 += 0.01){ var v = idx(calc(d2, 0.02, 0.03, false)); if (v > prevI + 1e-9) ok = false; prevI = v; }
console.log('index monotone in d:', ok);
// rate sensitivity: +5 points of rf vs d 2->25
console.log('rf +5 pts: r', (100 * calc(0.02, 0.02, 0.08, false).r).toFixed(2), ' d 2->25: r', (100 * calc(0.25, 0.02, 0.03, false).r).toFixed(2));
// d required so that premium equals 5 points of rf: premium(d) = (1+rf)/(1-d) - (1+rf)
// weak, 'what d would give the same r as d=25?'
// what d,pi would be needed for 50% funded etc: print few extra points
[0.05, 0.10, 0.15, 0.20, 0.30, 0.40].forEach(function(d){ var c = calc(d, 0.02, 0.03, false); console.log('d', d, 'r=' + (100 * c.r).toFixed(1), 'phi=' + (100 * c.phi).toFixed(1), 'idx=' + idx(c).toFixed(1)); });
// edge: shut-down point
var c40 = calc(0.4, 0.3, 0.08, false); console.log('max-stress g*', c40.gs.toFixed(3), 'phi', c40.phi, 'O', c40.O);
// d at which phi hits 0 with pi=2%, rf 3%
for (var dd = 0; dd < 0.6; dd += 0.001){ if (calc(dd, 0.02, 0.03, false).phi <= 0) { console.log('shutdown d (pi=2%,rf=3%):', dd.toFixed(3)); break; } }
