// w07.js — prototype for 07_representation widget 「一群吵闹的神经元」 + self-check numbers.
// Same model as spec_check2 W07: N neurons evenly spaced, rate 20 + 20cos(θ−θp) Hz, 0.5 s window -> mean count 10 + 10cos,
// count = max(0, mu + sqrt(mu)·g); population vector Σ (count − 10)·u_p; shared jitter θ_eff = θ + J·g. 400 trials, seed 5.
function lcg(seed) { var s = seed >>> 0; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { var u = Math.max(1e-12, r()), v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function run(N, J, trials, seed, Tw) {
  Tw = Tw || 0.5;
  var r = lcg(seed), errs = [];
  for (var k = 0; k < trials; k++) {
    var th = 2 * Math.PI * r(), te = th + (J * Math.PI / 180) * gauss(r), x = 0, y = 0;
    for (var i = 0; i < N; i++) { var p = 2 * Math.PI * i / N, mu = (20 + 20 * Math.cos(te - p)) * Tw, c = Math.max(0, mu + Math.sqrt(mu) * gauss(r)); x += (c - 20 * Tw) * Math.cos(p); y += (c - 20 * Tw) * Math.sin(p); }
    var est = Math.atan2(y, x), e = Math.abs(((est - th + 3 * Math.PI) % (2 * Math.PI)) - Math.PI) * 180 / Math.PI; errs.push(e);
  }
  return errs.reduce(function (a, b) { return a + b; }, 0) / errs.length;
}
var NS = [2, 4, 8, 16, 32, 64, 128];
[0, 5, 10].forEach(function (J) { console.log('J ' + J + ':', NS.map(function (N) { return 'N' + N + ' ' + run(N, J, 400, 5).toFixed(2); }).join(' · ')); });
// theory: signal along θ = (Tw·20/2)·N = 5N; perpendicular noise variance = Σ mu sin² = 5N (N ≥ 3) -> sd = 1/sqrt(5N) rad.
// mean |error| = sqrt(2/π)·sqrt(J² + sd²) (small angles). Ceiling (N → ∞) = sqrt(2/π)·J.
// recompute cleanly: mean count = 10+10cos (Tw .5). signal = Σ 10cos·cos = 10·N/2 = 5N ; noise var perp = Σ(10+10cos)sin² = 10·N/2 = 5N.
function th2(N, J, Tw) { var A = 20 * Tw; var sig = A * N / 2, nv = A * N / 2, sd = Math.sqrt(nv) / sig * 180 / Math.PI; return Math.sqrt(2 / Math.PI) * Math.sqrt(J * J + sd * sd); }
console.log('theory J0:', NS.map(function (N) { return 'N' + N + ' ' + th2(N, 0, 0.5).toFixed(2); }).join(' · '));
console.log('theory J5:', NS.map(function (N) { return 'N' + N + ' ' + th2(N, 5, 0.5).toFixed(2); }).join(' · '));
console.log('ceiling J5 =', (Math.sqrt(2 / Math.PI) * 5).toFixed(2), ' J10 =', (Math.sqrt(2 / Math.PI) * 10).toFixed(2));
console.log('ratio err16/err64 J0 =', (run(16, 0, 400, 5) / run(64, 0, 400, 5)).toFixed(2));
// self-check 3: window 1 s instead of 0.5 s at N 64, J 0
console.log('SC: N64 J0 Tw .5 sim', run(64, 0, 400, 5, 0.5).toFixed(2), 'theory', th2(64, 0, 0.5).toFixed(2), '| Tw 1 sim', run(64, 0, 400, 5, 1).toFixed(2), 'theory', th2(64, 0, 1).toFixed(2), '| N128 Tw .5 theory', th2(128, 0, 0.5).toFixed(2));
// overlap of response patterns (cosine tuning, baseline removed) for two directions Δ apart = cos Δ
[30, 60, 90, 180].forEach(function (d) { var N = 64, a = 0, b = 0, ab = 0; for (var i = 0; i < N; i++) { var p = 2 * Math.PI * i / N, u = Math.cos(p), v = Math.cos(p - d * Math.PI / 180); ab += u * v; a += u * u; b += v * v; } console.log('overlap Δ' + d + ' =', (ab / Math.sqrt(a * b)).toFixed(2)); });
// self-check: J 5 — how many neurons needed to get mean error below 5°? and J 0 N needed to get 2.64 -> 1.32
console.log('J5 sim N256?', run(256, 5, 400, 5).toFixed(2), ' J0 N256', run(256, 0, 400, 5).toFixed(2));
