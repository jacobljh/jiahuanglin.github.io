// proto/w04.js — prototype + arithmetic for exemplar 04_momentum (and the 00 self-check numbers).
// Run: node tools/phys_qa/proto/w04.js   (light, single-file)
// Mirrors the widget model in all_lessons/physics/lessons/04_momentum.html:
//   J = (1+e)·μ·(u1−u2), half-sine pulse of width τ = 0.06 s whose area is J,
//   tilt θ adds −m g sinθ to each cart; g = 9.80665 (FACTS_mechanics §01).
var G = 9.80665, TAU = 0.06, TC = 0.5, TEND = 2, DT = 0.001;
function f(x, d){ return (+x).toFixed(d === undefined ? 3 : d); }

function sim(m1, m2, u1, u2, e, tilt){
  var gs = G*Math.sin(tilt*Math.PI/180), v1 = u1, v2 = u2, t = 0, tc = -1, inC = false, J = 0, area = 0, before = null;
  var mu = m1*m2/(m1+m2), p0 = m1*u1 + m2*u2, hit = u1 > u2;
  while(t < TEND - 1e-9){
    if(hit && !inC && tc < 0 && t >= TC - 1e-9){ inC = true; tc = 0; before = {v1:v1, v2:v2}; J = (1+e)*mu*(v1-v2); }
    var F = 0;
    if(inC){ F = J*Math.PI/(2*TAU)*Math.sin(Math.PI*tc/TAU); tc += DT; if(tc >= TAU - 1e-9) inC = false; }
    area += F*DT; v1 += (-F/m1 - gs)*DT; v2 += (F/m2 - gs)*DT; t += DT;
  }
  var r = {J:J, area:area, p0:p0, pEnd:m1*v1 + m2*v2};
  if(before){
    var a1 = before.v1 - J/m1, a2 = before.v2 + J/m2;
    var K0 = .5*m1*before.v1*before.v1 + .5*m2*before.v2*before.v2, K1 = .5*m1*a1*a1 + .5*m2*a2*a2;
    r.v1 = a1; r.v2 = a2; r.loss = K0 > 0 ? 1 - K1/K0 : 0; r.pb = m1*before.v1 + m2*before.v2; r.pa = m1*a1 + m2*a2;
  }
  return r;
}
function show(name, a){ var r = sim.apply(null, a);
  console.log(name, 'v1\'=' + f(r.v1, 2), 'v2\'=' + f(r.v2, 2), 'p ' + f(r.pb, 2) + '->' + f(r.pa, 2), 'loss ' + f(r.loss*100, 1) + '%', 'area ' + f(r.area, 4) + ' (J ' + f(r.J, 4) + ')', 'drift ' + f(r.pEnd - r.p0, 3)); }

console.log('--- presets (lesson §五) ---');
show('迎面粘住   ', [1, 1, 3, -3, 0, 0]);      // expect 0/0, loss 100%
show('台球正碰   ', [1, 1, 3, 0, 1, 0]);       // expect 0/3, loss 0
show('保龄球乒乓 ', [10, 0.1, 3, 0, 1, 0]);    // expect 2.94/5.94
show('斜坡 5°    ', [1, 1, 3, 0, 1, 5]);       // expect drift −3.42 (p 3 → −0.42)
console.log('--- prose cases ---');
show('追尾粘住   ', [1, 1, 3, 0, 0, 0]);       // 50%
show('e=0.5      ', [1, 1, 3, 0, 0.5, 0]);     // 37.5%
console.log('loss formula (1−e²)·½μw², 1:1 w=3 e=0.5:', f((1 - .25)*.5*.5*9, 4), 'J of 4.5 =', f((1-.25)*.5*.5*9/4.5*100, 1) + '%');
console.log('slope: M g sin5° × 2 s =', f(2*G*Math.sin(5*Math.PI/180)*2, 3), '; 3 − that =', f(3 - 2*G*Math.sin(5*Math.PI/180)*2, 3));

console.log('--- self-check 04 ---');
show('Q1 2:1 粘住 ', [2, 1, 3, 0, 0, 0]);      // v = 2, loss 1/3; K 9 → 6
console.log('Q1 μ = 2/3, ½μw² =', f(.5*(2/3)*9, 3), 'J');
var d2 = 3*G*Math.sin(5*Math.PI/180);
console.log('Q2 M g sinθ =', f(d2, 3), 'per s; 2 s =', f(2*d2, 3), '; p 6 →', f(6 - 2*d2, 3));
show('Q2 sim     ', [2, 1, 3, 0, 0, 5]);
console.log('Q3 ve 3 km/s: Δv 6 → m0/mf', f(Math.exp(2), 3), 'propellant', f((1 - Math.exp(-2))*100, 1) + '%; Δv 12 →', f(Math.exp(4), 2), f((1 - Math.exp(-4))*100, 1) + '%');

console.log('--- rocket tables (§七, FACTS_mechanics RS-25 452.3 s, Merlin 1D SL 282 s) ---');
[0.5, 0.8, 0.9, 0.95].forEach(function(pf){ var R = 1/(1-pf); console.log('propellant', pf*100 + '%', 'm0/mf', f(R, 0), 'Δv/ve', f(Math.log(R), 2)); });
[['RS-25 vac', 452.3], ['Merlin 1D SL', 282]].forEach(function(e){ var ve = e[1]*G/1000, R = Math.exp(9.5/ve);
  console.log(e[0], 've', f(ve, 3), 'km/s', 'm0/mf for 9.5 km/s', f(R, 1), 'propellant', f((1 - 1/R)*100, 1) + '%'); });

console.log('--- self-check 00 (vacuum) ---');
var v0 = 25, R30 = v0*v0*Math.sin(60*Math.PI/180)/G;
console.log('range 30°/60°', f(R30, 1), 'm; vy', f(v0*Math.sin(Math.PI/6), 1), '/', f(v0*Math.sin(Math.PI/3), 1), '; T', f(2*v0*Math.sin(Math.PI/6)/G, 2), '/', f(2*v0*Math.sin(Math.PI/3)/G, 2), 's');
