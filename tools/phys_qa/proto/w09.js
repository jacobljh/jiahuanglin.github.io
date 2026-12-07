// proto/w09.js — prototype + arithmetic for 09_fluids (widget 「带旋转的球：阻力与马格努斯」 and the self-check).
// Run: node tools/phys_qa/proto/w09.js   (light, single-file)
// Model (same as the widget; spec_check_c §09b): golf-like ball m = 45.9 g, r = 21.35 mm (示意, not in FACTS), air ρ = 1.2 kg/m³ (示意),
//   g = 9.80665 (FACTS_mechanics §01). S = r|ω|/|v|; C_D = 0.22 + 0.6 S, C_L = 0.5(1 − e^(−3S)) (both 示意 fits);
//   a = −k_D|v|v + sgn(ω) k_L|v|·(v rotated +90°) − g, k = ½ρCA/m; semi-implicit Euler dt = 1 ms; landing by linear interpolation.
'use strict';
var G = 9.80665, M = 0.0459, R = 0.02135, A = Math.PI*R*R, RHO = 1.2;
function f(x, d){ return (+x).toFixed(d === undefined ? 1 : d); }
function fly(v0, deg, rpm, vac){
  var w = rpm*2*Math.PI/60, th = deg*Math.PI/180, x = 0, y = 0, vx = v0*Math.cos(th), vy = v0*Math.sin(th), t = 0, H = 0, dt = 1e-3;
  while(t < 30){
    var v = Math.sqrt(vx*vx + vy*vy), S = R*Math.abs(w)/v, sg = w >= 0 ? 1 : -1;
    var kD = vac ? 0 : 0.5*RHO*(0.22 + 0.6*S)*A/M, kL = vac ? 0 : sg*0.5*RHO*0.5*(1 - Math.exp(-3*S))*A/M;
    var ax = -kD*v*vx - kL*v*vy, ay = -G - kD*v*vy + kL*v*vx;
    var xo = x, yo = y;
    vx += ax*dt; vy += ay*dt; x += vx*dt; y += vy*dt; t += dt; if(y > H) H = y;
    if(y < 0){ var fr = yo/(yo - y); x = xo + (x - xo)*fr; t = t - dt + dt*fr; break; }
  }
  return {R:x, H:H, T:t};
}
function best(v0, rpm, vac){ var b = 0, bd = 0; for(var d = 4; d <= 50; d += 1){ var r = fly(v0, d, rpm, vac); if(r.R > b){ b = r.R; bd = d; } } return {deg:bd, R:b}; }
function show(name, v0, deg, rpm){ var r = fly(v0, deg, rpm), vq = fly(v0, deg, rpm, true), b = best(v0, rpm);
  console.log(name, 'carry ' + f(r.R) + ' m', 'apex ' + f(r.H) + ' m', 'T ' + f(r.T, 2) + ' s', 'vac ' + f(vq.R) + ' m', 'best ' + b.deg + '° → ' + f(b.R)); }
console.log('--- presets ---');
show('p0 不转 38°      ', 75, 38, 0);
show('p1 下旋 11° 2700 ', 75, 11, 2700);
show('p2 转太多 9000   ', 75, 11, 9000);
show('p3 上旋 −3000    ', 75, 11, -3000);
console.log('--- spin sweep at 75 m/s 11° (spec 140.1/186.5/207.6/207.5/187.3/155.6) ---');
[0, 1500, 2700, 4000, 6000, 9000, -1500, -3000].forEach(function(s){ console.log(s, f(fly(75, 11, s).R)); });
console.log('no spin at 11°:', f(fly(75, 11, 0).R), '; 2700 at 22°:', f(fly(75, 22, 2700).R), '; 0 at 45°:', f(fly(75, 45, 0).R), '; 2700 at 45°:', f(fly(75, 45, 2700).R));
console.log('vacuum 38°:', f(fly(75, 38, 0, true).R), 'apex', f(fly(75, 38, 0, true).H), '; vacuum best', JSON.stringify(best(75, 0, true)));
var S0 = R*2700*2*Math.PI/60/75; console.log('S at launch 2700 rpm 75 m/s =', f(S0, 3), 'CL', f(0.5*(1 - Math.exp(-3*S0)), 3), 'CD', f(0.22 + 0.6*S0, 3));
// forces at launch for preset p1: lift/weight, drag/weight
(function(){ var v = 75, S = S0, kD = 0.5*RHO*(0.22 + 0.6*S)*A/M, kL = 0.5*RHO*0.5*(1 - Math.exp(-3*S))*A/M; console.log('at launch: drag/weight', f(kD*v*v/G, 2), 'lift/weight', f(kL*v*v/G, 2)); })();

console.log('--- prose ---');
console.log('1 atm water column 101325/(1000 g) =', f(101325/(1000*G), 2), 'm');
console.log('pressure at 10 m water: +', f(1000*G*10, 0), 'Pa =', f(1000*G*10/101325, 3), 'atm');
console.log('Bernoulli ½ρv² air at 40 m/s =', f(0.5*1.2*1600, 0), 'Pa =', f(0.5*1.2*1600/101325*100, 2), '% atm');
console.log('Bernoulli water 2 m/s: ½ρv² =', f(0.5*1000*4, 0), 'Pa ≈ head', f(0.5*1000*4/(1000*G), 3), 'm');
console.log('person 60 kg on 2 shoes 0.025 m² each: p =', f(60*G/0.05, 0), 'Pa; on a 1 cm² heel... 60 kg on 1 cm²:', f(60*G/1e-4, 0), 'Pa');
console.log('box buoyancy: top 0.5 m depth, 1 m cube (box 1 m³): ρgV =', f(1000*G*1, 0), 'N');
console.log('ear at 3 m depth: +', f(1000*G*3, 0), 'Pa on eardrum, ', f(1000*G*3/101325*100, 1), '% atm');

console.log('--- self-check 09 ---');
var p20 = 101325 + 1000*G*20; console.log('Q1 20 m: p =', f(p20, 0), 'Pa =', f(p20/101325, 2), 'atm; gauge', f(1000*G*20/101325, 2), 'atm');
console.log('Q2 topspin −3000 vs 0 at 75 m/s 11°:', f(fly(75, 11, -3000).R), 'vs', f(fly(75, 11, 0).R), 'm; T', f(fly(75, 11, -3000).T, 2), 'vs', f(fly(75, 11, 0).T, 2), 's');
console.log('Q3 ship 2e7 kg floats in fresh water → displaced volume', 2e7/1000, 'm³');
