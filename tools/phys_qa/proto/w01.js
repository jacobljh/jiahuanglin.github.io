// proto/w01.js — prototype + arithmetic for 01_units_estimation (量纲侦探：单摆的周期).
// Run: node tools/phys_qa/proto/w01.js   (light, single-file)
// Model (same as the widget): exact period T = 2π√(L/g) / AGM(1, cos(θ0/2)); mass never enters.
// g_n = 9.80665 m/s² (FACTS_mechanics §01); equator ≈ 9.780, pole ≈ 9.832 (FACTS §01).
var GN = 9.80665;
function f(x, d){ return (+x).toFixed(d === undefined ? 3 : d); }
function agm(a, b){ for(var i = 0; i < 40; i++){ var an = (a + b)/2, bn = Math.sqrt(a*b); a = an; b = bn; } return a; }
function T(L, g, deg){ return 2*Math.PI*Math.sqrt(L/g)/agm(1, Math.cos(deg*Math.PI/360)); }
function T0(L, g){ return 2*Math.PI*Math.sqrt(L/g); }

console.log('--- presets ---');
console.log('p0 1 m, 10°, g_n:          T', f(T(1, GN, 10)), ' small-angle', f(T0(1, GN)), ' ratio', f(T(1, GN, 10)/T0(1, GN), 4));
console.log('p1 4 m, 10°:               T', f(T(4, GN, 10)), ' ×', f(T(4, GN, 10)/T(1, GN, 10), 3));
console.log('p2 1 m, 10°, g = g_n/4:    g', f(GN/4, 4), ' T', f(T(1, GN/4, 10)), ' ×', f(T(1, GN/4, 10)/T(1, GN, 10), 3));
console.log('p3 1 m, 90°:               T', f(T(1, GN, 90)), ' ratio', f(T(1, GN, 90)/T0(1, GN), 4));
console.log('L 0.25 / 1 / 4 m @10°:', f(T(0.25, GN, 10)), f(T(1, GN, 10)), f(T(4, GN, 10)));
[5, 10, 30, 60, 90, 120, 170].forEach(function(a){ console.log('amp', a, '° T/T0 =', f(T(1, GN, a)/T0(1, GN), 4), '(+' + f((T(1, GN, a)/T0(1, GN) - 1)*100, 1) + '%)'); });
console.log('seconds pendulum L = g/π² =', f(GN/Math.PI/Math.PI, 4), 'm (FACTS: ≈ 0.994 m, 993.6 mm)');

console.log('--- dimensional analysis ---');
// T = C L^a g^b m^c ; [s] = m^a (m s^-2)^b kg^c  → kg: c = 0 ; s: −2b = 1 ; m: a + b = 0
var b = -0.5, a = -b, c = 0; console.log('pendulum a, b, c =', a, b, c);
// Taylor: E = ρ^a R^b t^c ; [kg m² s^-2] = (kg m^-3)^a m^b s^c → kg: a=1 ; s: c=-2 ; m: -3a + b = 2 → b = 5
console.log('Taylor E ∝ ρ R^5 t^-2 ; R ×2 → E ×', Math.pow(2, 5), '; R 10% too big → E ×', f(Math.pow(1.1, 5), 2), '; E ×2 → R ×', f(Math.pow(2, 0.2), 3), '; E ×10 → R ×', f(Math.pow(10, 0.2), 3));
console.log('Fermi 10 kt vs official 21 kt: ratio', f(21/10, 2), '; vs 24.8:', f(24.8/10, 2));
console.log('fall time t = C √(h/g), h = 5 m: √(h/g) =', f(Math.sqrt(5/GN), 3), 's ; with C = √2 (lesson 02):', f(Math.sqrt(2*5/GN), 3), 's');
console.log('seconds in a year 365×24×3600 =', 365*24*3600, ' π×10^7 =', f(Math.PI*1e7, 0), ' ratio', f(365*24*3600/(Math.PI*1e7), 4));
console.log('MCO factor 1 lbf·s / 1 N·s ≈ 4.45 (FACTS) ; a value meant as 1 lbf·s read as 1 N·s is', f(1/4.45*100, 1), '% of the true impulse');

console.log('--- self-check ---');
// Q1: pendulum clock calibrated at the pole (9.832) taken to the equator (9.780)
var r = Math.sqrt(9.832/9.780); console.log('Q1 T_eq/T_pole =', f(r, 5), ' slower by', f((r - 1)*100, 3) + '% ; ticks lost per day =', f(86400*(1 - 1/r), 0), 's =', f(86400*(1 - 1/r)/60, 2), 'min');
// Q2: string wave v = C T^a μ^b, T in N = kg m s^-2, μ in kg/m: [m s^-1] = (kg m s^-2)^a (kg m^-1)^b
//   kg: a + b = 0 ; s: −2a = −1 → a = ½ ; m: a − b = 1 → b = −½  ⇒ v ∝ √(T/μ) ; T ×4 → v ×2 ; μ ×4 → v ×½
console.log('Q2 a = 0.5, b = −0.5 ; check m:', 0.5 - (-0.5), ' ; T×4 → v×', Math.sqrt(4), ' μ×4 → v×', f(1/Math.sqrt(4), 2));
// Q3: model: m ×100 changes nothing ; L ×9 → T ×3 ; g ×(1/9) → T ×3
console.log('Q3 L×9 → T×', f(T(9, GN, 10)/T(1, GN, 10), 3), ' (1 m 10° → 9 m:', f(T(9, GN, 10), 3), 's)');

console.log('--- RK4 "measured" period (widget) vs AGM ---');
function simT(L, g, m, deg){
  var th = deg*Math.PI/180, w = 0, t = 0, dt = 2*Math.PI*Math.sqrt(L/g)/4000;
  function acc(x){ var F = -m*g*Math.sin(x); return F/(m*L); }
  for(var i = 0; i < 400000; i++){
    var k1t = w, k1w = acc(th), k2t = w + 0.5*dt*k1w, k2w = acc(th + 0.5*dt*k1t), k3t = w + 0.5*dt*k2w, k3w = acc(th + 0.5*dt*k2t), k4t = w + dt*k3w, k4w = acc(th + dt*k3t);
    var thN = th + dt*(k1t + 2*k2t + 2*k3t + k4t)/6, wN = w + dt*(k1w + 2*k2w + 2*k3w + k4w)/6;
    if(thN <= 0){ return 4*(t + th/(th - thN)*dt); }
    th = thN; w = wN; t += dt;
  }
  return 4*t;
}
[[1, GN, 1, 10], [1, GN, 10, 10], [1, GN, 0.1, 10], [4, GN, 1, 10], [1, GN/4, 1, 10], [1, GN, 1, 90], [1, GN, 1, 170], [0.1, 20, 1, 5], [10, 1, 1, 170]].forEach(function(q){
  console.log('L', q[0], 'g', f(q[1], 3), 'm', q[2], 'θ0', q[3], ': sim', f(simT(q[0], q[1], q[2], q[3]), 4), ' AGM', f(T(q[0], q[1], q[3]), 4));
});
var rr = Math.sqrt(9.83/9.78); console.log('Q1 (teaching values 9.83 → 9.78): ratio', f(rr, 5), ' lost per day', f(86400*(1 - 1/rr), 0), 's =', f(86400*(1 - 1/rr)/60, 2), 'min');
