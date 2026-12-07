// spec_check_a.js — numeric checks of the widget models for lessons 00–06 (《物理的逻辑》).
// run: node tools/phys_qa/proto/spec_check_a.js      (light; pure node, no DOM)
'use strict';
const f = (x, d = 3) => (Math.abs(x) >= 1e5 || (Math.abs(x) < 1e-3 && x !== 0)) ? x.toExponential(d) : x.toFixed(d);
const hr = s => console.log('\n=== ' + s);
const g0 = 9.80665;

// ---------- 00 一条弧线里的三本账：抛体 ± 二次阻力 ----------
hr('00 projectile ledgers');
function fly(v0, deg, k, m, dt = 1e-3) { // k = rho*Cd*A/(2m)  [1/m]
  let th = deg * Math.PI / 180, x = 0, y = 0, vx = v0 * Math.cos(th), vy = v0 * Math.sin(th), t = 0;
  const E0 = 0.5 * m * (vx * vx + vy * vy), px0 = m * vx; let ymax = 0, pxTop = null, vyPrev = vy;
  while (y >= 0 || t === 0) {
    const v = Math.hypot(vx, vy), ax = -k * v * vx, ay = -g0 - k * v * vy;
    vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt; t += dt;
    if (y > ymax) ymax = y; if (vyPrev > 0 && vy <= 0) pxTop = m * vx; vyPrev = vy;
    if (t > 60) break;
  }
  const E = 0.5 * m * (vx * vx + vy * vy) + m * g0 * Math.max(y, 0);
  return { R: x, T: t, H: ymax, pxTopFrac: pxTop / px0, Efrac: E / E0, vEnd: Math.hypot(vx, vy) };
}
const mBall = 0.43, kBall = 1.2 * 0.25 * 0.038 / (2 * mBall); // soccer-ball-like, 示意
console.log('k(ball) =', f(kBall, 4), '1/m');
for (const [v0, a, k] of [[25, 45, 0], [25, 45, kBall], [25, 35, kBall], [25, 30, kBall], [25, 40, kBall]]) {
  const r = fly(v0, a, k, mBall);
  console.log(`v0=${v0} θ=${a} drag=${k ? 'on' : 'off'}: R=${f(r.R, 1)} m T=${f(r.T, 2)} s H=${f(r.H, 1)} m px(top)/px0=${f(r.pxTopFrac)} E_end/E0=${f(r.Efrac)} vEnd=${f(r.vEnd, 1)}`);
}
// best angle with drag
{ let best = 0, ba = 0; for (let a = 20; a <= 50; a += 0.5) { const r = fly(25, a, kBall, mBall); if (r.R > best) { best = r.R; ba = a; } }
  console.log('best angle with drag ≈', ba, '° → R', f(best, 1), '(vacuum 45° →', f(25 * 25 / g0, 1), ')'); }

// ---------- 01 单摆：量纲分析 vs 精确周期 ----------
hr('01 pendulum exact period (AGM)');
function agm(a, b) { for (let i = 0; i < 30; i++) { const an = (a + b) / 2, bn = Math.sqrt(a * b); a = an; b = bn; } return a; }
function Tpend(L, g, deg) { const th = deg * Math.PI / 180; return 2 * Math.PI * Math.sqrt(L / g) / agm(1, Math.cos(th / 2)); }
for (const L of [0.25, 1, 4]) console.log(`L=${L} m, 10°: T=${f(Tpend(L, g0, 10))} s ; small-angle 2π√(L/g)=${f(2 * Math.PI * Math.sqrt(L / g0))}`);
for (const a of [5, 10, 30, 60, 90, 120, 170]) console.log(`amp ${a}°: T/T0=${f(Tpend(1, g0, a) / (2 * Math.PI * Math.sqrt(1 / g0)), 4)}`);
console.log('seconds pendulum L=g/π² =', f(g0 / Math.PI ** 2, 4), 'm; Moon g=1.62, L=1: T=', f(Tpend(1, 1.62, 10)), 's');
console.log('mass does not enter: T(m) identical by construction; dimensional check T ∝ L^a g^b m^c → a=1/2, b=-1/2, c=0');

// ---------- 02 刹车：反应距离 + v²/2a，与「别人刚好停住的地方」 ----------
hr('02 braking');
function stop(vk, tr, a) { const v = vk / 3.6; return { react: v * tr, brake: v * v / (2 * a), total: v * tr + v * v / (2 * a) }; }
function residual(vk, tr, a, dist) { const v = vk / 3.6, rd = v * tr; if (dist <= rd) return vk; const rem = v * v - 2 * a * (dist - rd); return rem > 0 ? Math.sqrt(rem) * 3.6 : 0; }
for (const [tr, a] of [[1.5, 7], [1.0, 7], [1.5, 4], [2.5, 7]]) {
  const s50 = stop(50, tr, a);
  const out = [50, 60, 70, 100, 120].map(v => { const s = stop(v, tr, a); return `${v}km/h: ${f(s.react, 1)}+${f(s.brake, 1)}=${f(s.total, 1)} m, at ${f(s50.total, 1)} m still ${f(residual(v, tr, a, s50.total), 0)} km/h`; });
  console.log(`tr=${tr}s a=${a}: ` + out.join(' | '));
}
console.log('braking distance ratio 100 vs 50 km/h =', f(stop(100, 0, 7).brake / stop(50, 0, 7).brake, 2));

// ---------- 03 终端速度：m dv/dt = mg − ½ρCdA v² ----------
hr('03 terminal velocity');
const rho = 1.2;
const objs = {
  '钢球 d=5cm': [7850 * 4 / 3 * Math.PI * 0.025 ** 3, 0.47 * Math.PI * 0.025 ** 2],
  '乒乓球': [0.0027, 0.47 * Math.PI * 0.02 ** 2],
  '雨滴 d=4mm(当球)': [1000 * 4 / 3 * Math.PI * 0.002 ** 3, 0.5 * Math.PI * 0.002 ** 2],
  '跳伞者 俯卧': [80, 0.432],
  '跳伞者 头朝下': [80, 0.161],
  '开伞': [80, 52]
};
for (const [name, [m, CdA]] of Object.entries(objs)) {
  const vt = Math.sqrt(2 * m * g0 / (rho * CdA)); const t90 = vt / g0 * Math.atanh(0.9); const x90 = vt * vt / g0 * Math.log(Math.cosh(g0 * t90 / vt));
  console.log(`${name}: m=${f(m, 4)} kg CdA=${f(CdA, 5)} m² → vt=${f(vt, 1)} m/s (${f(vt * 3.6, 0)} km/h), t90=${f(t90, 2)} s, fall ${f(x90, 1)} m`);
}
console.log('same shape, 2× mass → vt ×', f(Math.SQRT2, 3));
// numeric integration agrees with tanh solution?
{ const m = 80, CdA = 0.432, vt = Math.sqrt(2 * m * g0 / (rho * CdA)); let v = 0, t = 0, dt = 1e-3; while (t < 5) { v += (g0 - rho * CdA * v * v / (2 * m)) * dt; t += dt; } console.log('Euler v(5s)=', f(v, 3), ' tanh:', f(vt * Math.tanh(g0 * 5 / vt), 3)); }

// ---------- 04 碰撞：恢复系数 e，冲量 J，倾斜轨道破坏平移对称 ----------
hr('04 collisions');
function collide(m1, m2, u1, u2, e) {
  const mu = m1 * m2 / (m1 + m2), J = (1 + e) * mu * (u1 - u2);
  const v1 = u1 - J / m1, v2 = u2 + J / m2;
  const K0 = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2, K1 = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
  return { v1, v2, J, p0: m1 * u1 + m2 * u2, p1: m1 * v1 + m2 * v2, lossFrac: K0 > 0 ? 1 - K1 / K0 : 0 };
}
for (const [lbl, a] of [['正面相撞粘住 1:1, ±3', [1, 1, 3, -3, 0]], ['台球 1:1, e=1', [1, 1, 3, 0, 1]], ['追尾粘住 1:1', [1, 1, 3, 0, 0]], ['保龄球撞乒乓 100:1 e=1', [100, 1, 3, 0, 1]], ['乒乓撞保龄 1:100 e=1', [1, 100, 3, 0, 1]], ['1:1 e=0.5', [1, 1, 3, 0, 0.5]]]) {
  const r = collide(...a); console.log(`${lbl}: v1'=${f(r.v1)} v2'=${f(r.v2)} J=${f(r.J)} p ${f(r.p0)}→${f(r.p1)} KE lost ${f(100 * r.lossFrac, 1)}%`);
}
// time-resolved: half-sine force pulse of width tau; tilt adds -m g sinθ to each cart
function timeline(m1, m2, u1, u2, e, tiltDeg, tau = 0.05, T = 2, dt = 1e-4) {
  const gs = g0 * Math.sin(tiltDeg * Math.PI / 180);
  let x1 = -1, x2 = 0.0, v1 = u1, v2 = u2, t = 0, inContact = false, tc = 0, J = 0, pStart = m1 * v1 + m2 * v2, area = 0;
  const gap = 1e-9;
  while (t < T) {
    if (!inContact && x1 >= x2 - gap && v1 > v2) { inContact = true; tc = 0; const mu = m1 * m2 / (m1 + m2); J = (1 + e) * mu * (v1 - v2); }
    let F = 0; if (inContact) { F = J * Math.PI / (2 * tau) * Math.sin(Math.PI * tc / tau); tc += dt; if (tc >= tau) inContact = false; }
    area += F * dt;
    v1 += (-F / m1 - gs) * dt; v2 += (F / m2 - gs) * dt; x1 += v1 * dt; x2 += v2 * dt; t += dt;
    if (!inContact && x1 > x2) x1 = x2; // no interpenetration after the pulse (sticky case)
  }
  return { pStart, pEnd: m1 * v1 + m2 * v2, area, J };
}
for (const tilt of [0, 5]) { const r = timeline(1, 1, 3, 0, 1, tilt); console.log(`timeline tilt ${tilt}°: p ${f(r.pStart)} → ${f(r.pEnd)} (−M g sinθ T = ${f(-2 * g0 * Math.sin(tilt * Math.PI / 180) * 2)}) ; ∫F dt = ${f(r.area)} vs J ${f(r.J)}`); }
// rocket equation table
hr('04 rocket equation Δv = ve ln(m0/mf)');
for (const ve of [3.0, 4.4]) { const need = Math.exp(9.4 / ve); console.log(`ve=${ve} km/s: to reach 9.4 km/s m0/mf=${f(need, 1)} → propellant ${f(100 * (1 - 1 / need), 1)}% of liftoff mass`); }
for (const frac of [0.5, 0.8, 0.9, 0.95]) console.log(`propellant ${frac * 100}% → Δv/ve = ${f(Math.log(1 / (1 - frac)))}`);

// ---------- 05 轨道形状：终点速度相同，到达时间不同；中途改 g 破坏时间对称 ----------
hr('05 track shapes (brachistochrone) and time-dependent g');
function trackTime(yFn, h, D, gFn, N = 200000) {
  // integrate along x with tiny steps: ds = sqrt(1+y'^2) dx, energy with time-dependent g handled by direct ODE along arclength
  // ODE in arclength s: dv/dt = -g(t) dy/ds ; integrate in time with small dt
  // precompute arclength table
  const xs = [], ys = [], ss = []; let s = 0; for (let i = 0; i <= N; i++) { const x = D * i / N, y = yFn(x); if (i) { s += Math.hypot(x - xs[i - 1], y - ys[i - 1]); } xs.push(x); ys.push(y); ss.push(s); }
  const Ltot = s; let si = 0, v = 0, t = 0, dt = 2e-5, idx = 0;
  while (si < Ltot && t < 30) {
    while (idx < N - 1 && ss[idx + 1] < si) idx++;
    const dyds = (ys[idx + 1] - ys[idx]) / Math.max(1e-12, ss[idx + 1] - ss[idx]);
    v += -gFn(t) * dyds * dt; if (v < 0 && si < 1e-9) v = 0; si += v * dt; t += dt;
  }
  return { t, v, L: Ltot };
}
const h = 10, D = 20;
const straight = x => h * (1 - x / D);
const dip = A => x => h * (1 - x / D) - A * Math.sin(Math.PI * x / D);
// cycloid through (0,h) and (D,0): solve R, phiEnd
function cycloid(h, D) { let lo = 0.01, hi = 2 * Math.PI - 1e-6; const F = p => (p - Math.sin(p)) / (1 - Math.cos(p)) - D / h; for (let i = 0; i < 200; i++) { const mid = (lo + hi) / 2; if (F(mid) > 0) hi = mid; else lo = mid; } const pe = (lo + hi) / 2, R = h / (1 - Math.cos(pe)); return { pe, R, T: pe * Math.sqrt(R / g0) }; }
const cyc = cycloid(h, D);
const gConst = () => g0;
for (const [lbl, fn] of [['straight', straight], ['dip A=3', dip(3)], ['dip A=6', dip(6)], ['dip A=10', dip(10)], ['dip A=15', dip(15)]]) {
  const r = trackTime(fn, h, D, gConst); console.log(`${lbl}: t=${f(r.t)} s v_end=${f(r.v)} (√2gh=${f(Math.sqrt(2 * g0 * h))}) L=${f(r.L, 2)} m`);
}
console.log(`cycloid analytic: φend=${f(cyc.pe)} R=${f(cyc.R)} T=${f(cyc.T)} s`);
{ let best = 1e9, bA = 0; for (let A = 0; A <= 15; A += 0.5) { const r = trackTime(dip(A), h, D, gConst, 40000); if (r.t < best) { best = r.t; bA = A; } } console.log('best sine-dip depth A ≈', bA, 'm → t', f(best)); }
// time-dependent g: halve g after t_switch
{ const r0 = trackTime(straight, h, D, gConst); const ts = r0.t / 2; const r = trackTime(straight, h, D, t => t < ts ? g0 : g0 / 2); console.log(`straight, g halves at t=${f(ts, 2)}: v_end=${f(r.v)} vs ${f(r0.v)} ; t=${f(r.t)} ; energy check: ½v² vs g_end*h... (not conserved)`); }

// ---------- 06 花样滑冰：I = I_body + 2 m r²，L 守恒，KE 增加 = 手臂做的功 ----------
hr('06 spinning skater');
function skater(Ib, ma, rOut, rIn, f0) {
  const Iout = Ib + 2 * ma * rOut * rOut, Iin = Ib + 2 * ma * rIn * rIn, w0 = 2 * Math.PI * f0, L = Iout * w0;
  const wIn = L / Iin, K0 = 0.5 * Iout * w0 * w0, K1 = 0.5 * Iin * wIn * wIn;
  // work by arms: ∫ 2 m ω(r)² r dr from rIn to rOut, ω(r) = L/(Ib+2mr²)
  let W = 0, N = 100000; for (let i = 0; i < N; i++) { const r = rIn + (rOut - rIn) * (i + 0.5) / N, w = L / (Ib + 2 * ma * r * r); W += 2 * ma * w * w * r * (rOut - rIn) / N; }
  return { Iout, Iin, fIn: wIn / 2 / Math.PI, K0, K1, W };
}
for (const [Ib, ma, ro, ri, f0] of [[1.0, 3.5, 0.6, 0.15, 1.5], [1.0, 3.5, 0.6, 0.6, 1.5], [1.0, 3.5, 0.8, 0.1, 1.5], [1.2, 4, 0.7, 0.12, 2]]) {
  const r = skater(Ib, ma, ro, ri, f0);
  console.log(`Ib=${Ib} m=${ma} r ${ro}→${ri} f0=${f0}: I ${f(r.Iout)}→${f(r.Iin)} ; f → ${f(r.fIn, 2)} rev/s (${f(r.fIn * 60, 0)} rpm) ; KE ${f(r.K0, 1)}→${f(r.K1, 1)} J ; arm work ${f(r.W, 1)} J (ΔKE ${f(r.K1 - r.K0, 1)})`);
}
