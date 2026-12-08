// w02.js — numbers for 02_blind_test (prose, widget presets, self-check). node tools/taste_qa/proto/w02.js
function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1/(1 + 0.3275911*x);
  return s*(1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x)); }
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
function phi(z){ return Math.exp(-z*z/2)/Math.sqrt(2*Math.PI); }
function simpson(f, a, b, n){ var h = (b - a)/n, s = f(a) + f(b); for(var i = 1; i < n; i++) s += (i % 2 ? 4 : 2)*f(a + i*h); return s*h/3; }
function pTri(d){ var k = d*Math.sqrt(2/3); return 2*simpson(function(z){ return (Phi(-z*Math.sqrt(3) + k) + Phi(-z*Math.sqrt(3) - k))*phi(z); }, 0, 8, 400); }
function p3afc(d){ return simpson(function(z){ return phi(z - d)*Phi(z)*Phi(z); }, d - 8, d + 8, 400); }
function p2afc(d){ return Phi(d/Math.SQRT2); }
function lch(n, k){ var s = 0; for(var i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; }
function tail(n, k, p){ var s = 0; for(var j = k; j <= n; j++) s += Math.exp(lch(n, j) + j*Math.log(p) + (n - j)*Math.log(1 - p)); return s; }
function crit(n, p0){ for(var k = 0; k <= n; k++) if(tail(n, k, p0) <= 0.05) return k; return n + 1; }
var M = {tri: [pTri, 1/3, '三角'], afc3: [p3afc, 1/3, '3-AFC'], afc2: [p2afc, 1/2, '2-AFC']};
function row(m, d, n){ var f = M[m], p = d > 0 ? f[0](d) : f[1], k = crit(n, f[1]); return {p: p, k: k, pow: tail(n, k, p), alpha: tail(n, k, f[1])}; }
function show(lab, m, d, n){ var o = row(m, d, n); console.log(lab + ' [' + M[m][2] + ' d′=' + d + ' n=' + n + ']: 每轮答对 ' + (100*o.p).toFixed(1) + '%  至少答对 ' + o.k + '  通过 ' + (100*o.pow).toFixed(1) + '%  纯猜通过 ' + (100*o.alpha).toFixed(1) + '%'); }
console.log('--- per-trial accuracy by method'); [0.5, 1, 1.5, 2].forEach(function(d){ console.log('d′=' + d + ': 2-AFC ' + (100*p2afc(d)).toFixed(1) + '%  3-AFC ' + (100*p3afc(d)).toFixed(1) + '%  三角 ' + (100*pTri(d)).toFixed(1) + '%'); });
console.log('--- presets'); show('真尝得出，6 轮三角', 'tri', 1.5, 6); show('同一个人，24 轮三角', 'tri', 1.5, 24); show('改问哪杯更甜', 'afc3', 1.5, 6); show('纯猜', 'tri', 0, 12);
console.log('--- critical counts (triangle)'); [6, 10, 12, 18, 24, 30, 36].forEach(function(n){ console.log('n=' + n + ' ≥' + crit(n, 1/3) + ' (guess pass ' + (100*tail(n, crit(n, 1/3), 1/3)).toFixed(1) + '%)'); });
console.log('2-AFC n=12 ≥' + crit(12, 0.5) + ', n=30 ≥' + crit(30, 0.5));
console.log('--- lady tasting tea: all 8 = 1/70 =', (100/70).toFixed(1) + '%; exactly 3 of 4 (6 of 8 cups) = 16/70 =', (1600/70).toFixed(1) + '%; ≥3 of 4 = 17/70 =', (1700/70).toFixed(1) + '%');
console.log('triangle guesser 3/3 =', (100/27).toFixed(1) + '%; ≥2/3 =', (100*tail(3, 2, 1/3)).toFixed(1) + '%');
console.log('--- self-check'); console.log('12 triangle rounds, guesser gets ≥7:', (100*tail(12, 7, 1/3)).toFixed(1) + '%; ≥8:', (100*tail(12, 8, 1/3)).toFixed(1) + '%');
show('SC2 3-AFC n=12', 'afc3', 1.5, 12); show('SC2 triangle n=36', 'tri', 1.5, 36); show('SC2 triangle n=30', 'tri', 1.5, 30); show('SC2 3-AFC n=9', 'afc3', 1.5, 9); show('SC2 3-AFC n=10', 'afc3', 1.5, 10);
show('SC3 triangle d′=1 n=12', 'tri', 1, 12); show('triangle d′=1 n=36', 'tri', 1, 36);
for(var n = 6; n <= 60; n += 6){ var o = row('tri', 1.5, n); if(o.pow >= 0.8){ console.log('triangle d′=1.5 first n (step 6) with ≥80% pass:', n, (100*o.pow).toFixed(1) + '%'); break; } }
for(n = 3; n <= 60; n++){ o = row('tri', 1.5, n); if(o.pow >= 0.8){ console.log('triangle d′=1.5 first n with ≥80% pass:', n, (100*o.pow).toFixed(1) + '%'); break; } }
for(n = 3; n <= 60; n++){ o = row('afc3', 1.5, n); if(o.pow >= 0.8){ console.log('3-AFC d′=1.5 first n with ≥80% pass:', n, (100*o.pow).toFixed(1) + '%'); break; } }
