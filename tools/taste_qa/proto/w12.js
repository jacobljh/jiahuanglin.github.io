// w12.js — numbers for 12_good. node tools/taste_qa/proto/w12.js
// Item: two attributes x1, x2 ~ N(0,1). A judge at angle φ scores s = cos φ·x1 + sin φ·x2 + ε, ε ~ N(0, σ²).
// Competition A's judges sit at φA = 45° − Δφ/2, competition B's at 45° + Δφ/2; a panel averages J judges (noise σ²/J).
// within-judge (same judge, another day) r = 1/(1+σ²); between one A judge and one B judge r = cos Δφ/(1+σ²);
// between the two PANELS ρ = cos Δφ/(1+σ²/J). Gold = top 10%.
// P(gold at B | gold at A) = P(ZA > z, ZB > z)/0.1 for a bivariate normal with correlation ρ, z = Φ⁻¹(0.9)
// — computed by numerical integration (exact). CHANGE vs BIBLE: the spec's 4,000-item simulation printed 7.8% for Δφ = 90°;
// the exact value is 10.0% (ρ = 0, independent golds): 7.8% was sampling noise (≈ 400 golds, SE ≈ 1.5 points).
function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1/(1 + 0.3275911*x);
  return s*(1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x)); }
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
function phi(z){ return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI); }
function PhiInv(p){ var lo = -8, hi = 8; for(var i = 0; i < 80; i++){ var m = (lo + hi)/2; if(Phi(m) < p) lo = m; else hi = m; } return (lo + hi)/2; }
var Z90 = PhiInv(0.9);
function both(rho){ if(rho >= 0.9999) return 0.1; var q = Math.sqrt(1 - rho*rho), n = 600, a = Z90, b = 9, h = (b - a)/n, s = 0;
  for(var i = 0; i <= n; i++){ var x = a + i*h, f = phi(x)*(1 - Phi((Z90 - rho*x)/q)); s += (i === 0 || i === n ? 1 : (i % 2 ? 4 : 2))*f; } return s*h/3; }
function w12(dDeg, sig, J){ var d = dDeg*Math.PI/180, within = 1/(1 + sig*sig), between = Math.cos(d)/(1 + sig*sig), rho = Math.cos(d)/(1 + sig*sig/J);
  return {within: within, between: between, rho: rho, gg: both(rho)/0.1}; }
function show(lab, d, s, J){ var o = w12(d, s, J); console.log(lab.padEnd(18) + ' Δφ=' + d + '° σ=' + s + ' J=' + J + ': 自己前后 ' + o.within.toFixed(2) + ' | 两人之间 ' + o.between.toFixed(2) + ' | 两个评委团之间 ' + o.rho.toFixed(2) + ' | 这里金奖那里也金奖 ' + (100*o.gg).toFixed(1) + '%'); }
console.log('--- presets'); show('标准一样、手很稳', 0, 0.3, 3); show('一位手不稳的评委', 0, 1.5, 1); show('标准不同', 90, 0.3, 3); show('九位评委', 0, 1.5, 9);
console.log('--- others'); show('标准不同 噪声大', 90, 1.5, 3); show('标准一样 噪声大 J3', 0, 1.5, 3); show('Δφ 60 σ.3 J3', 60, 0.3, 3); show('Δφ 45 σ.3 J3', 45, 0.3, 3); show('Δφ 30 σ.3 J3', 30, 0.3, 3); show('Δφ 90 σ0', 90, 0, 1); show('Δφ 0 σ0', 0, 0, 1);
show('Δφ 60 σ.3 J9', 60, 0.3, 9); show('Δφ 90 σ.3 J9', 90, 0.3, 9);
console.log('rho→gg check: 0 →', (100*both(0)/0.1).toFixed(1) + '%');
for(var J = 1; J <= 9; J++){ var o = w12(0, 1.5, J); console.log('σ=1.5 Δφ=0 J=' + J + ': ρ=' + o.rho.toFixed(3) + ' gg=' + (100*o.gg).toFixed(1) + '%'); }
// simulation cross-check (the spec's seeded version, 40,000 items)
function lcg(seed){ var s = seed>>>0; return function(){ s = (1664525*s + 1013904223)>>>0; return s/4294967296; }; }
function gauss(r){ var u = 0; while(u === 0) u = r(); return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*r()); }
function simgg(dDeg, sig, J, N){ var R = lcg(12), d = dDeg*Math.PI/180, A = [], Bs = [], i, j;
  for(i = 0; i < N; i++){ var x1 = gauss(R), x2 = gauss(R), sa = 0, sb = 0; for(j = 0; j < J; j++){ var pa = Math.PI/4 - d/2, pb = Math.PI/4 + d/2; sa += Math.cos(pa)*x1 + Math.sin(pa)*x2 + sig*gauss(R); sb += Math.cos(pb)*x1 + Math.sin(pb)*x2 + sig*gauss(R); } A.push(sa/J); Bs.push(sb/J); }
  var ta = A.slice().sort(function(a, b){ return b - a; })[Math.floor(N*0.1)], tb = Bs.slice().sort(function(a, b){ return b - a; })[Math.floor(N*0.1)], ga = 0, gg = 0;
  for(i = 0; i < N; i++) if(A[i] > ta){ ga++; if(Bs[i] > tb) gg++; } return gg/ga; }
console.log('sim 40k: 0/.3/3', (100*simgg(0, 0.3, 3, 40000)).toFixed(1) + '%; 90/.3/3', (100*simgg(90, 0.3, 3, 40000)).toFixed(1) + '%; 0/1.5/1', (100*simgg(0, 1.5, 1, 40000)).toFixed(1) + '%; 0/1.5/9', (100*simgg(0, 1.5, 9, 40000)).toFixed(1) + '%');
