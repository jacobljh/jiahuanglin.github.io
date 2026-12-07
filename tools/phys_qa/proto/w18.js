// proto/w18.js — prototype + arithmetic for 18_finale (「打破一种对称：守恒量开始漂移」).
// Run: node tools/phys_qa/proto/w18.js   (light, single-file)
// Model (mirrors the widget): unit-mass particle in 2-D, U = ½k(1 + ε sin Ωt)(x² + (1+α)y²), Ω = 1.7.
//   k = 0: free particle (all three symmetries); k > 0, α = 0, ε = 0: central force about the origin
//   (rotation + time, translation broken by the fixed centre); α > 0 breaks rotation; ε > 0 breaks time.
//   Start (x, y, vx, vy) = (1, 0, 0.3, 0.8); velocity Verlet, dt = 1e-3, T = 40.
//   Drift measures: |p − p0|/|p0| (vector), |L − L0|/|L0|, |E − E0|/|E0| (E includes U at the current t).
// Re-derivation: Fx = −∂U/∂x = −k(t)x, Fy = −k(t)(1+α)y. Torque τ = xFy − yFx = −k(t)·α·x·y (zero iff α = 0).
//   dE/dt = v·(a + ∇U) + ∂U/∂t = ∂U/∂t = ½kεΩ cos(Ωt)(x² + (1+α)y²)  (zero iff ε = 0).
//   dp/dt = F (zero iff k = 0).
var OM = 1.7;
function f(x, d){ return (+x).toFixed(d === undefined ? 3 : d); }
function e(x){ return (+x).toExponential(1); }
function run(k, al, ep, T, dt){
  T = T || 40; dt = dt || 1e-3;
  var x = 1, y = 0, vx = 0.3, vy = 0.8, t = 0;
  function kk(t){ return k*(1 + ep*Math.sin(OM*t)); }
  function E(){ return 0.5*(vx*vx + vy*vy) + 0.5*kk(t)*(x*x + (1 + al)*y*y); }
  function L(){ return x*vy - y*vx; }
  var E0 = E(), L0 = L(), px0 = vx, py0 = vy, P0 = Math.hypot(px0, py0);
  var dE = 0, dL = 0, dP = 0, Emin = 1, Emax = 1, Lmin = 1, Lmax = 1, Eend = 1;
  var ax = -kk(t)*x, ay = -kk(t)*(1 + al)*y, n = Math.round(T/dt), i;
  var xmin = 1, xmax = 1, ymin = 0, ymax = 0;
  for(i = 0; i < n; i++){
    vx += 0.5*dt*ax; vy += 0.5*dt*ay; x += dt*vx; y += dt*vy; t += dt;
    ax = -kk(t)*x; ay = -kk(t)*(1 + al)*y; vx += 0.5*dt*ax; vy += 0.5*dt*ay;
    var re = E()/E0, rl = L()/L0, rp = Math.hypot(vx - px0, vy - py0)/P0;
    dE = Math.max(dE, Math.abs(re - 1)); dL = Math.max(dL, Math.abs(rl - 1)); dP = Math.max(dP, rp);
    Emin = Math.min(Emin, re); Emax = Math.max(Emax, re); Lmin = Math.min(Lmin, rl); Lmax = Math.max(Lmax, rl); Eend = re;
    xmin = Math.min(xmin, x); xmax = Math.max(xmax, x); ymin = Math.min(ymin, y); ymax = Math.max(ymax, y);
  }
  return {E0:E0, L0:L0, P0:P0, dE:dE, dL:dL, dP:dP, Emin:Emin, Emax:Emax, Lmin:Lmin, Lmax:Lmax, Eend:Eend, box:[xmin, xmax, ymin, ymax]};
}
function pct(x){ var v = 100*x; return v < 0.01 ? '<0.01%' : (v < 10 ? v.toFixed(2) : v.toFixed(1)) + '%'; }
function show(name, k, al, ep){ var r = run(k, al, ep);
  console.log(name, 'p', pct(r.dP), '(' + e(100*r.dP) + '%)', ' L', pct(r.dL), '(' + e(100*r.dL) + '%)', ' E', pct(r.dE), '(' + e(100*r.dE) + '%)',
    ' E/E0 range', f(r.Emin, 3) + '–' + f(r.Emax, 3), 'end', f(r.Eend, 3), ' L/L0 range', f(r.Lmin, 3) + '–' + f(r.Lmax, 3), ' box', r.box.map(function(v){ return f(v, 2); }).join(',')); return r; }

console.log('--- presets (lesson §四) ---');
show('自由粒子 k=0         ', 0, 0, 0);
show('中心力 k=1            ', 1, 0, 0);
show('压扁势阱 α=0.5        ', 1, 0.5, 0);
show('规律随时间变 ε=0.3    ', 1, 0, 0.3);
console.log('--- prose cases ---');
show('α=0.02 (small asym)   ', 1, 0.02, 0);
show('ε=0.05 (small)        ', 1, 0, 0.05);
show('both α=0.5 ε=0.3      ', 1, 0.5, 0.3);
show('k=0 α=0.5 ε=0.3 (dead)', 0, 0.5, 0.3);
show('k=2 central           ', 2, 0, 0);
console.log('--- integrator check: halve dt on the central case (drift should shrink ~4x) ---');
[1e-3, 5e-4].forEach(function(dt){ var r = run(1, 0, 0, 40, dt); console.log('dt', dt, 'E drift', e(100*r.dE) + '%', 'L drift', e(100*r.dL) + '%'); });

console.log('--- §二 plug-in numbers ---');
// torque at (0.6, 0.4) with k = 1, α = 0.5: τ = −kαxy
var tau = -1*0.5*0.6*0.4; console.log('τ at (0.6,0.4), k=1, α=0.5:', f(tau, 3), '; as share of L0 = 0.8 per unit time:', f(100*Math.abs(tau)/0.8, 1) + '%');
// dE/dt at t = 0 with k = 1, ε = 0.3, start (1, 0): ½kεΩ·cos0·(1)
var E0c = 0.5*(0.09 + 0.64) + 0.5*1*1; var dEdt = 0.5*1*0.3*OM*1*1;
console.log('E0 (k=1) =', f(E0c, 3), '; dE/dt at t=0 (ε=0.3) =', f(dEdt, 4), '=', f(100*dEdt/E0c, 1) + '% of E0 per unit time');
console.log('L0 = 1·0.8 − 0·0.3 =', f(0.8, 1), '; |p0| =', f(Math.hypot(0.3, 0.8), 3), '; E0 free =', f(0.5*0.73, 3));
// dp/dt at start for k = 1: F = (−1, 0)
console.log('F at start (k=1) = (−1, 0); |F|/|p0| per unit time =', f(1/Math.hypot(0.3, 0.8)*100, 0) + '%');

console.log('--- self-check 18 ---');
// Q2: α = 0, ε = 0.3: L stays, E drifts, p drifts; dE/dt at t=0 as above
show('Q2 α=0 ε=0.3          ', 1, 0, 0.3);
console.log('Q2 dE/dt(0) =', f(dEdt, 3), 'per unit time, E0 =', f(E0c, 3), '→', f(100*dEdt/E0c, 0) + '% of E0 per unit time; τ = −kαxy = 0 since α = 0');
