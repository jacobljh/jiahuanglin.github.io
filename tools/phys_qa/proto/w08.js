// proto/w08.js — prototype + arithmetic for 08_waves_sound (widget 「两列波相遇：驻波与节点」 and the self-check).
// Run: node tools/phys_qa/proto/w08.js   (light, single-file)
// Model (same as the widget): string window L = 0.65 m (示意). Right-going wave y1 = A sin(kx − ωt), left-going y2 = A sin(k'x + ω't),
//   v = √(T/μ), f_n = n v /(2L), λ = 2L/n, k = 2π/λ; left-going wave has f' = f_n + Δf, k' = 2π f'/v.
//   Δf = 0 ⇒ y = 2A sin(kx) cos(ωt): nodes at x = mλ/2 never move.  Δf ≠ 0 ⇒ envelope at x is 2A|sin(((k+k')x + Δω t)/2)|: beats at Δf.
'use strict';
var L = 0.65;
function f(x, d){ return (+x).toFixed(d === undefined ? 3 : d); }
function model(n, T, muG, df, tms){
  var mu = muG/1000, v = Math.sqrt(T/mu), fn = n*v/(2*L), lam = 2*L/n, k = 2*Math.PI/lam, w = 2*Math.PI*fn;
  var f2 = fn + df, k2 = 2*Math.PI*f2/v, w2 = 2*Math.PI*f2, t0 = tms/1000;
  // max |y| (A = 1) at the nominal nodes x = mλ/2 (m = 0..n, ends included) over one period starting at t0, 64 samples
  var mx = 0;
  for(var m = 0; m <= n; m++){ var x = m*lam/2; for(var j = 0; j < 64; j++){ var t = t0 + j/(64*fn); var y = Math.sin(k*x - w*t) + Math.sin(k2*x + w2*t); mx = Math.max(mx, Math.abs(y)); } }
  return {v:v, fn:fn, lam:lam, beat:Math.abs(df), node:mx/2};
}
function show(name, a){ var r = model.apply(null, a); console.log(name, 'v=' + f(r.v, 1) + ' m/s', 'f=' + f(r.fn, 1) + ' Hz', 'λ=' + f(r.lam, 3) + ' m', 'beat=' + f(r.beat, 1) + ' Hz', 'node max/2A=' + r.node.toExponential(2)); }
console.log('--- presets ---');
show('p0 基音        ', [1, 70, 0.4, 0, 0]);       // v 418.3, f1 321.8, λ 1.30
show('p1 n=3         ', [3, 70, 0.4, 0, 0]);       // f3 965.4, λ 0.433
show('p2 张力×4      ', [1, 280, 0.4, 0, 0]);      // f1 643.6
show('p3 差 4 Hz     ', [1, 70, 0.4, 4, 62.5]);    // node amplitude ~ sin(π/4) = 0.707
show('μ×4            ', [1, 70, 1.6, 0, 0]);       // 160.9
show('n=2            ', [2, 70, 0.4, 0, 0]);       // 643.6
show('Δf=0, t=37ms n=3', [3, 70, 0.4, 0, 37]);     // node still 0
show('差 4 Hz t=125ms ', [1, 70, 0.4, 4, 125]);    // ~1.0 (nodes moved by λ/2... ends become antinodes)

console.log('--- prose ---');
console.log('dimensional: T/μ units N/(kg/m) = m²/s²; 70/0.0004 =', 70/0.0004, '→ √ =', f(Math.sqrt(70/0.0004), 1));
console.log('sound 331.3+0.606×20 =', f(331.3 + 0.606*20, 1), ' ; 0 °C:', 331.3, '; 30 °C:', f(331.3 + 0.606*30, 1));
console.log('λ at 20 Hz / 20 kHz in air (343):', f(343/20, 2), 'm /', f(343/20000*100, 2), 'cm');
console.log('A4 λ air 343/440 =', f(343/440, 3), 'm ; water 1481/440 =', f(1481/440, 2), 'm ; steel ~6000/440 =', f(6000/440, 1), 'm');
console.log('water/air speed ratio 1481/343 =', f(1481/343, 2), '; 1500/343 =', f(1500/343, 2), '; steel 6000/343 =', f(6000/343, 1));
console.log('20 µPa / 101325 Pa =', (20e-6/101325).toExponential(2));
console.log('guitar-like string: f1..f6 =', [1,2,3,4,5,6].map(function(n){ return f(n*model(1,70,0.4,0,0).fn, 1); }).join(', '));
console.log('stadium-wave style: v = fλ example 2 Hz × 0.5 m =', 2*0.5, 'm/s');

console.log('--- self-check 08 ---');
console.log('Q1 octave by tension: f ∝ √T ⇒ T × 4; 70 N →', 70*4, 'N; check f1 =', f(model(1, 280, 0.4, 0, 0).fn, 1), 'vs 2×', f(2*model(1,70,0.4,0,0).fn, 1));
console.log('Q1b octave by length at fixed T: L/2 ⇒ f×2 (f = v/2L)');
console.log('Q2 forks 440 & 443: beat', 443 - 440, 'per s; mean pitch', (440 + 443)/2, 'Hz');
var v0 = 331.3;
console.log('Q3 0 °C: v =', v0, 'm/s; λ(440) =', f(v0/440, 3), 'm vs 20 °C', f((331.3 + 0.606*20)/440, 3), 'm (with 343.4) /', f(343/440, 3), '(with 343)');
