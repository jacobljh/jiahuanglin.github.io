// w01.js — numbers for 01_weber (prose, widget presets, self-check). node tools/taste_qa/proto/w01.js
// Model (BIBLE §5 W01 v2, with one change): internal noise σ(I) = √(σ0² + (c·I)²), c = k/(z·√2), z = Φ⁻¹(√0.5) ≈ 0.545,
// 2-AFC P(correct | Δ) = Φ(Δ/(σ√2)), so the 70.7% threshold is z·√2·σ(I) = k·I when the floor is negligible.
// CHANGE: σ0 = 0.6 g/L (spec) gives the model an absolute threshold (I → 0) of z√2·0.6 ≈ 0.46 g/L, six times below
// Chacon-Blanco 2022's ≈ 2.96 g/L, and a Weber fraction of only 19% at 7 g/L (measured 0.42). The spec says σ0 is the
// Chacon-Blanco floor, so calibrate it: σ0 = 2.96/(z√2) ≈ 3.84 g/L → model absolute threshold = 2.96 g/L exactly.
function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1/(1 + 0.3275911*x);
  return s*(1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x)); }
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
function PhiInv(p){ var lo = -8, hi = 8; for(var i = 0; i < 80; i++){ var m = (lo + hi)/2; if(Phi(m) < p) lo = m; else hi = m; } return (lo + hi)/2; }
var Z = PhiInv(Math.SQRT1_2), ZS = Z*Math.SQRT2;
var ABS = 2.96, S0 = ABS/ZS;
function sig(I, k, s0){ var c = k/ZS; return Math.sqrt(s0*s0 + c*I*c*I); }
function jnd(I, k, s0){ return ZS*sig(I, k, s0); }
function pc(I, d, k, s0){ return Phi(d/(Math.SQRT2*sig(I, k, s0))); }
function lcg(seed){ var s = seed >>> 0; return function(){ s = (1664525*s + 1013904223) >>> 0; return s/4294967296; }; }
function stair(I, d0, k, s0, trials, seed){ var R = lcg(seed), d = d0, run = 0, dir = 0, revs = [], tr = [];
  for(var t = 0; t < trials; t++){ var ok = R() < pc(I, d, k, s0); tr.push([d, ok]);
    if(ok){ run++; if(run === 2){ run = 0; if(dir === 1) revs.push(d); dir = -1; d /= 1.25; } }
    else { run = 0; if(dir === -1) revs.push(d); dir = 1; d *= 1.25; } }
  var last = revs.slice(-6), est = last.length ? Math.exp(last.reduce(function(a, v){ return a + Math.log(v); }, 0)/last.length) : d;
  return {est: est, revs: revs.length}; }
var pct = function(x){ return (100*x).toFixed(1) + '%'; }, f2 = function(x){ return x.toFixed(2); };
console.log('z = Φ⁻¹(√0.5) =', Z.toFixed(4), ' z√2 =', ZS.toFixed(4), ' σ0 =', S0.toFixed(3), 'g/L');
console.log('spec σ0 = 0.6 → model absolute threshold', f2(ZS*0.6), 'g/L; JND(7) =', f2(jnd(7, 0.18, 0.6)), pct(jnd(7, 0.18, 0.6)/7));
console.log('--- table, 白水 k = 0.18 and 酸饮料 k = 0.30, σ0 =', S0.toFixed(2));
[2, 4, 7, 15, 40, 80, 100].forEach(function(I){
  console.log('I=' + I + ': 白水 JND ' + f2(jnd(I, .18, S0)) + ' (' + pct(jnd(I, .18, S0)/I) + ')  P(+5) ' + pct(pc(I, 5, .18, S0)) +
    ' | 酸 JND ' + f2(jnd(I, .30, S0)) + ' (' + pct(jnd(I, .30, S0)/I) + ')  P(+5) ' + pct(pc(I, 5, .30, S0))); });
console.log('--- presets (KPI values)');
[['淡糖水加 5 克', 15, 5, .18], ['浓糖水加 5 克', 80, 5, .18], ['酸饮料里', 15, 5, .30], ['极淡处', 4, 1, .18]].forEach(function(p){
  var J = jnd(p[1], p[3], S0), s = stair(p[1], 0.5*p[1] + 2, p[3], S0, 60, 1);
  console.log(p[0] + ': 门槛 ' + J.toFixed(1) + ' 克/升  占原浓度 ' + (100*J/p[1]).toFixed(0) + '%  P(Δ) ' + pct(pc(p[1], p[2], p[3], S0)) + '  seed1 阶梯 ' + s.est.toFixed(1) + ' (reversals ' + s.revs + ')'); });
console.log('--- staircase spread over seeds 1..200 (白水, 60 trials)');
[4, 15, 40, 80].forEach(function(I){ var a = [], m = 0; for(var s = 1; s <= 200; s++){ var e = stair(I, 0.5*I + 2, .18, S0, 60, s).est; a.push(e); m += Math.log(e); }
  a.sort(function(x, y){ return x - y; }); var J = jnd(I, .18, S0);
  console.log('I=' + I + ' theory ' + f2(J) + '  geo-mean ' + f2(Math.exp(m/200)) + ' (' + pct(Math.exp(m/200)/J - 1) + ')  10th–90th pct ' + f2(a[19]) + '–' + f2(a[179]) +
    '  seeds1–5: ' + [1, 2, 3, 4, 5].map(function(s){ return stair(I, 0.5*I + 2, .18, S0, 60, s).est.toFixed(1); }).join(', ')); });
console.log('--- prose');
console.log('Weber example on page: 100 g → 105 g = 5%. Typical 4% / 8% / 10%.');
console.log('2-down-1-up: √0.5 =', pct(Math.SQRT1_2), ' 3-down-1-up: 0.5^(1/3) =', pct(Math.pow(0.5, 1/3)));
console.log('P at exactly the threshold (Δ = JND):', pct(pc(15, jnd(15, .18, S0), .18, S0)));
console.log('Δ for 90% at I=15:', f2(PhiInv(0.9)*Math.SQRT2*sig(15, .18, S0)), ' at I=80:', f2(PhiInv(0.9)*Math.SQRT2*sig(80, .18, S0)));
console.log('fixed ratio: +1/3 at 15 = 5 g, P', pct(pc(15, 5, .18, S0)), '; +1/3 at 80 = 26.7 g, P', pct(pc(80, 80/3, .18, S0)));
console.log('--- self-check');
// SC1: picture brightness, typical Weber fraction 8% (textbook): base 50 vs 400 units
console.log('SC1 brightness 8%: base 50 → +' + (0.08*50) + ' ; base 400 → +' + (0.08*400));
// SC2: 3-down-1-up target
console.log('SC2 3-down-1-up target', pct(Math.pow(0.5, 1/3)));
// SC3: model, 40 g/L in white water: JND, and adding 5 g
console.log('SC3 I=40 白水 JND', f2(jnd(40, .18, S0)), 'g/L; P(+5)', pct(pc(40, 5, .18, S0)), '; P(+8)', pct(pc(40, 8, .18, S0)));
console.log('SC3 I=40 酸 JND', f2(jnd(40, .30, S0)), '; P(+8)', pct(pc(40, 8, .30, S0)));
