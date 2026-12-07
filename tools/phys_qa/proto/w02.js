// proto/w02.js — prototype + arithmetic for 02_motion (刹车距离：快 10 km/h 的代价).
// Run: node tools/phys_qa/proto/w02.js   (light, single-file)
// Model (same as the widget): v(t) = v0 for t < t_r, then v0 − a(t − t_r) down to 0; x(t) = area under v(t),
// summed step by step (dt = 1 ms, trapezoid) and checked against v0·t_r + v0²/(2a).
// Defaults t_r = 1.5 s, a = 7 m/s² are 示意; AASHTO design pair 2.5 s / 3.4 m/s² (FACTS_mechanics §02).
function f(x, d){ return (+x).toFixed(d === undefined ? 3 : d); }
function run(vk, tr, a){ // returns samples and total distance
  var v0 = vk/3.6, dt = 0.001, t = 0, x = 0, v = v0, pts = [];
  while(v > 0){
    var vn = t + dt < tr ? v0 : Math.max(0, v0 - a*(t + dt - tr));
    x += 0.5*(v + vn)*dt; t += dt; v = vn; pts.push([t, x, v]);
  }
  return {pts:pts, D:x, T:t, react:v0*tr, brake:v0*v0/(2*a)};
}
function speedAt(r, d, vk){ // speed (km/h) of the car when it has travelled d metres
  if(d <= 0) return vk; var p = r.pts;
  for(var i = 0; i < p.length; i++) if(p[i][1] >= d) return p[i][2]*3.6;
  return 0;
}
function residualFormula(vf, vs, tr, a){ var F = vf/3.6, S = vs/3.6, D = F - S; var q = D*(F + S + 2*a*tr); return q > 0 ? Math.sqrt(q)*3.6 : 0; }
function show(name, v, vref, tr, a){
  var r = run(v, tr, a), s = run(vref, tr, a);
  console.log(name, 'v', v, 'vref', vref, 'tr', tr, 'a', a, '| react', f(r.react, 1), 'brake', f(r.brake, 1), 'total(sum)', f(r.D, 1), '(analytic', f(r.react + r.brake, 2) + ')',
    '| ref total', f(s.D, 1), '| brake ratio', f(r.brake/s.brake, 2), '| residual at ref stop', f(speedAt(r, s.D, v), 1), 'km/h (formula', f(residualFormula(v, vref, tr, a), 1) + ')');
}
console.log('--- presets ---');
show('p0 50 vs 60     ', 60, 50, 1.5, 7);    // spec: 25.0 + 19.8 = 44.8, ref 34.6, residual 43
show('p1 100 vs 50    ', 100, 50, 1.5, 7);   // braking ratio 4.00
show('p2 AASHTO       ', 60, 50, 2.5, 3.4);  // 82.5 ; ref 63.1 ; residual 41
show('p3 a = 4        ', 60, 50, 1.5, 4);
console.log('--- prose cases ---');
show('tr 1.0          ', 60, 50, 1.0, 7);    // residual 40
show('AASHTO 100      ', 100, 50, 2.5, 3.4); // 182.9
show('50 alone        ', 50, 50, 1.5, 7);
console.log('50 km/h =', f(50/3.6, 3), 'm/s ; 60 =', f(60/3.6, 3), '; Δ =', f(10/3.6, 3));
console.log('residual pieces 60/50, tr 1.5, a 7: Δ', f(10/3.6, 3), ' (vf+vs)', f(110/3.6, 3), ' 2·a·tr', f(2*7*1.5, 1), ' v² =', f(10/3.6*(110/3.6 + 21), 1), ' v =', f(Math.sqrt(10/3.6*(110/3.6 + 21)), 2), 'm/s');
console.log('--- derivative table: x = ½ g t², average speed on [1, 1+Δt] = g(1 + Δt/2) ---');
var g = 9.81; [1, 0.1, 0.01, 0.001].forEach(function(dt){ console.log('Δt', dt, '→', f((0.5*g*Math.pow(1 + dt, 2) - 0.5*g)/dt, 3), 'm/s'); });
console.log('odd numbers: x ∝ t²: 1 4 9 16 → steps', [1, 3, 5, 7].join(' '));
console.log('--- 00 arc from 02 formulas: v0 25, 45° ---');
var vy = 25*Math.sin(Math.PI/4); console.log('vy', f(vy, 2), ' t_top = vy/g', f(vy/g, 2), ' H = vy²/2g', f(vy*vy/(2*g), 1), ' T = 2 t_top', f(2*vy/g, 2), ' R', f(25*Math.cos(Math.PI/4)*2*vy/g, 1));
console.log('fall 5 m: t = √(2h/g) =', f(Math.sqrt(10/g), 3), 's');
console.log('--- self-check ---');
var a50 = run(50, 1.5, 7), a100 = run(100, 1.5, 7);
console.log('Q1 50 → 100 @1.5 s, 7: react', f(a50.react, 1), '→', f(a100.react, 1), '(×' + f(a100.react/a50.react, 2) + ') brake', f(a50.brake, 1), '→', f(a100.brake, 1), '(×' + f(a100.brake/a50.brake, 2) + ') total', f(a50.react + a50.brake, 1), '→', f(a100.react + a100.brake, 1));
console.log('Q2 ball up 15 m/s: t_top', f(15/g, 2), 's  H', f(15*15/(2*g), 2), 'm ; back in hand after', f(30/g, 2), 's');
console.log('Q3 t_r = 0, 60 vs 50, a 7: residual', f(residualFormula(60, 50, 0, 7), 1), 'km/h ; sim', f(speedAt(run(60, 0.0005, 7), run(50, 0.0005, 7).D, 60), 1));
