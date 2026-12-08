// w13.js — numbers for 13_practice. node tools/taste_qa/proto/w13.js
// Before p0, after p1 (2-AFC proportion correct), n rounds each. One-sided two-proportion z test (pooled SE), α = 0.05 (z > 1.6449).
// Power = Σ over all (i, j) of Bin(i; n, p0)·Bin(j; n, p1)·[z(i, j) > 1.6449] (exact enumeration).
// False alarm = same with p1 = p0. Normal-approx n for 80% power: n = (zα√(2p̄q̄) + zβ√(p0q0 + p1q1))²/(p1 − p0)².
function erf(x){ var s = x < 0 ? -1 : 1; x = Math.abs(x); var t = 1/(1 + 0.3275911*x);
  return s*(1 - (((((1.061405429*t - 1.453152027)*t) + 1.421413741)*t - 0.284496736)*t + 0.254829592)*t*Math.exp(-x*x)); }
function Phi(z){ return 0.5*(1 + erf(z/Math.SQRT2)); }
function PhiInv(p){ var lo = -8, hi = 8; for(var i = 0; i < 80; i++){ var m = (lo + hi)/2; if(Phi(m) < p) lo = m; else hi = m; } return (lo + hi)/2; }
function lch(n, k){ var s = 0; for(var i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; }
function pmf(n, p){ var a = []; for(var k = 0; k <= n; k++) a.push(Math.exp(lch(n, k) + k*Math.log(p) + (n - k)*Math.log(1 - p))); return a; }
var ZA = 1.6449, ZB = 0.8416;
function power(p0, p1, n){ var A = pmf(n, p0), B = pmf(n, p1), pw = 0;
  for(var i = 0; i <= n; i++){ var ai = A[i]; if(ai < 1e-15) continue; for(var j = 0; j <= n; j++){ var pp = (i + j)/(2*n), se = Math.sqrt(pp*(1 - pp)*2/n); if(se > 0 && (j - i)/n/se > ZA) pw += ai*B[j]; } } return pw; }
function nApprox(p0, p1){ var pb = (p0 + p1)/2; return Math.ceil(Math.pow(ZA*Math.sqrt(2*pb*(1 - pb)) + ZB*Math.sqrt(p0*(1 - p0) + p1*(1 - p1)), 2)/Math.pow(p1 - p0, 2)); }
function pc(x){ return (100*x).toFixed(1) + '%'; }
function show(lab, p0, p1, n){ console.log(lab.padEnd(16) + p0 + '→' + p1 + ' n=' + n + ': 看得出 ' + pc(power(p0, p1, n)) + ' | 八成把握约 ' + nApprox(p0, p1) + ' 轮 | 没进步也看见 ' + pc(power(p0, p0, n)) + ' | 合计 ' + 2*n + ' 分钟'); }
console.log('--- presets'); show('各 20 轮', 0.6, 0.7, 20); show('各 100 轮', 0.6, 0.7, 100); show('各 300 轮', 0.6, 0.7, 300); show('进步更大', 0.6, 0.8, 50);
console.log('--- table'); [10, 20, 50, 100, 200, 300].forEach(function(n){ console.log('n=' + n + ': 60→70 ' + pc(power(0.6, 0.7, n)) + '  60→80 ' + pc(power(0.6, 0.8, n)) + '  false alarm ' + pc(power(0.6, 0.6, n))); });
var first = 0; for(var n = 200; n <= 300; n++){ if(power(0.6, 0.7, n) >= 0.8){ first = n; break; } } console.log('exact: first n with power ≥ 80% (60→70):', first, pc(power(0.6, 0.7, first)));
var allAbove = 0; for(n = 300; n >= 200; n--){ if(power(0.6, 0.7, n) < 0.8){ allAbove = n + 1; break; } } console.log('exact: power ≥ 80% for every n ≥', allAbove);
console.log('normal approx n (60→70):', nApprox(0.6, 0.7), ' (60→80):', nApprox(0.6, 0.8), ' (70→80):', nApprox(0.7, 0.8), ' (50→60):', nApprox(0.5, 0.6));
console.log('--- d′ of 2-AFC proportions (lesson 02: P = Φ(d′/√2) ⇒ d′ = √2·Φ⁻¹(P))');
[0.6, 0.7, 0.8].forEach(function(p){ console.log('P=' + p + ': d′=' + (Math.SQRT2*PhiInv(p)).toFixed(2)); });
console.log('--- self-check');
function tail(n, k, p){ var a = pmf(n, p), s = 0; for(var j = k; j <= n; j++) s += a[j]; return s; }
console.log('SC: guesser 2-AFC 10 rounds ≥8:', pc(tail(10, 8, 0.5)));
console.log('SC: someone truly at 60% gets ≥8/10:', pc(tail(10, 8, 0.6)));
console.log('SC: 6/10 then 8/10: z =', ((0.8 - 0.6)/Math.sqrt(0.7*0.3*2/10)).toFixed(2), '(need > 1.645)');
console.log('SC: 60→70, n=50 power', pc(power(0.6, 0.7, 50)), '; 60→80 n=50', pc(power(0.6, 0.8, 50)), '; 60→80 n=20', pc(power(0.6, 0.8, 20)));
console.log('SC: 70→80 n=20', pc(power(0.7, 0.8, 20)), ' 70→80 n=100', pc(power(0.7, 0.8, 100)));
console.log('SC: n needed 60→80 approx', nApprox(0.6, 0.8));
