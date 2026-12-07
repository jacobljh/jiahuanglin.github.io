// review_r6_18.js — reviewer r6, lesson 18: recompute every prose number and self-check answer.
// node tools/phys_qa/proto/review_r6_18.js
'use strict';
const OM = 1.7, DT = 0.001, TEND = 40;

// Independent re-implementation of the widget model (velocity Verlet).
function sim(k, al, ep) {
  let x = 1, y = 0, vx = 0.3, vy = 0.8, t = 0;
  const kk = tt => k * (1 + ep * Math.sin(OM * tt));
  const U = () => 0.5 * kk(t) * (x * x + (1 + al) * y * y);
  const E = () => 0.5 * (vx * vx + vy * vy) + U();
  const E0 = E(), L0 = x * vy - y * vx, p0 = [vx, vy], P0 = Math.hypot(vx, vy);
  let ax = -kk(t) * x, ay = -kk(t) * (1 + al) * y;
  let dP = 0, dL = 0, dE = 0, Emin = 1, Emax = 1, Lmin = 1, Lmax = 1;
  const n = Math.round(TEND / DT);
  for (let i = 1; i <= n; i++) {
    vx += 0.5 * DT * ax; vy += 0.5 * DT * ay; x += DT * vx; y += DT * vy; t += DT;
    ax = -kk(t) * x; ay = -kk(t) * (1 + al) * y; vx += 0.5 * DT * ax; vy += 0.5 * DT * ay;
    const rp = Math.hypot(vx - p0[0], vy - p0[1]) / P0, rl = (x * vy - y * vx) / L0, re = E() / E0;
    dP = Math.max(dP, rp); dL = Math.max(dL, Math.abs(rl - 1)); dE = Math.max(dE, Math.abs(re - 1));
    Emin = Math.min(Emin, re); Emax = Math.max(Emax, re); Lmin = Math.min(Lmin, rl); Lmax = Math.max(Lmax, rl);
  }
  return { dP, dL, dE, Emin, Emax, Lmin, Lmax };
}
const pc = v => (100 * v < 0.01 ? '< 0.01%' : (100 * v).toPrecision(3) + '%');
const cases = [
  ['free k=0', 0, 0, 0], ['central k=1', 1, 0, 0], ['squashed a=0.5', 1, 0.5, 0],
  ['time e=0.3', 1, 0, 0.3], ['a=0.02', 1, 0.02, 0], ['e=0.05', 1, 0, 0.05]];
for (const [name, k, a, e] of cases) {
  const r = sim(k, a, e);
  console.log(name.padEnd(16), 'p', pc(r.dP), ' L', pc(r.dL), ' E', pc(r.dE),
    ' E/E0', r.Emin.toFixed(2), '-', r.Emax.toFixed(2), ' L/L0', r.Lmin.toFixed(2), '-', r.Lmax.toFixed(2));
}

// Section 二: torque in the squashed well. U = ½k(x² + (1+α)y²) -> τ = xFy − yFx = −kαxy
{
  const k = 1, a = 0.5, x = 0.6, y = 0.4;
  const Fx = -k * x, Fy = -k * (1 + a) * y, tau = x * Fy - y * Fx;
  // also −∂U/∂φ numerically
  const r = Math.hypot(x, y), ph = Math.atan2(y, x), h = 1e-6;
  const Up = p => 0.5 * k * r * r * (Math.cos(p) ** 2 + (1 + a) * Math.sin(p) ** 2);
  const dUdphi = (Up(ph + h) - Up(ph - h)) / (2 * h);
  const L0 = 1 * 0.8 - 0 * 0.3;
  console.log('\ntau =', tau.toFixed(4), ' -dU/dphi =', (-dUdphi).toFixed(4), ' L0 =', L0, ' |tau|/L0 =', (Math.abs(tau) / L0 * 100).toFixed(1) + '%');
}

// Section 四 end + self-check 2: dE/dt at t=0 for k=1, α=0, ε=0.3
{
  const k = 1, e = 0.3, x = 1, y = 0, a = 0;
  const E0 = 0.5 * (0.3 ** 2 + 0.8 ** 2) + 0.5 * k * (x * x + (1 + a) * y * y);
  const dEdt = 0.5 * k * e * OM * Math.cos(0) * (x * x + (1 + a) * y * y);
  // numeric check: E after a tiny step from the integrator
  const tiny = (() => { let xx = 1, yy = 0, vx = 0.3, vy = 0.8, t = 0; const kk = tt => k * (1 + e * Math.sin(OM * tt));
    const En = () => 0.5 * (vx * vx + vy * vy) + 0.5 * kk(t) * (xx * xx + yy * yy); const e0 = En(); const d = 1e-5;
    let ax = -kk(t) * xx, ay = -kk(t) * yy; vx += 0.5 * d * ax; vy += 0.5 * d * ay; xx += d * vx; yy += d * vy; t += d;
    ax = -kk(t) * xx; ay = -kk(t) * yy; vx += 0.5 * d * ax; vy += 0.5 * d * ay; return (En() - e0) / d; })();
  console.log('E0 =', E0.toFixed(3), ' dE/dt(0) =', dEdt.toFixed(3), ' numeric =', tiny.toFixed(3), ' rate =', (dEdt / E0 * 100).toFixed(1) + '% per unit');
}
// Self-check 1 is qualitative (time symmetry); self-check 2 numbers: L <0.01%, E 116%, 0.255, 0.865, 29%.
