// w05.js — prototype of the lesson-05 widget: a self-activating gene with a transient signal.
// dx/dt = s(t) + β·xⁿ/(Kⁿ+xⁿ) − x, K = 0.5; s(t) = A for t0 ≤ t < t0+τ (t0 = 2), else 0; Euler dt = 0.01, T = 40.
// The run starts at the LOWEST STABLE fixed point (for n = 1 and β > K, x = 0 is unstable and the low state is β − K).
'use strict';
const K = 0.5, T = 40, T0 = 2, DT = 0.01;
const hill = (x, n) => Math.pow(x, n) / (Math.pow(K, n) + Math.pow(x, n));
const f = (x, b, n) => b * hill(x, n) - x;
function fixed(b, n) {
  const pts = [], d = x => (f(x + 1e-6, b, n) - f(x - 1e-6, b, n)) / 2e-6;
  const d0 = n === 1 ? b / K - 1 : -1; pts.push({ x: 0, st: d0 < 0 });
  const X = Math.max(1.5, b + 0.5), M = 30000; let px = 1e-6, pv = f(px, b, n);
  for (let i = 1; i <= M; i++) { const x = i * X / M, v = f(x, b, n); if (v === 0) pts.push({ x, st: d(x) < 0 }); else if (pv !== 0 && pv * v < 0) { let lo = px, hi = x; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(lo, b, n) * f(m, b, n) <= 0) hi = m; else lo = m; } const r = (lo + hi) / 2; pts.push({ x: r, st: d(r) < 0 }); } px = x; pv = v; }
  return pts;
}
function run(b, n, A, tau) {
  const fp = fixed(b, n), lo = fp.find(p => p.st).x; let x = lo, t = 0, xEnd = 0, xMaxSig = 0;
  const steps = Math.round(T / DT);
  for (let i = 0; i < steps; i++) { t = i * DT; const s = (t >= T0 && t < T0 + tau) ? A : 0; x += DT * (s + f(x, b, n)); if (s) xMaxSig = Math.max(xMaxSig, x); }
  return { fp, lo, x, xMaxSig };
}
function thresholdA(b, n, tau) {
  const fp = fixed(b, n); const st = fp.filter(p => p.st); if (st.length < 2) return null;
  const un = fp.find(p => !p.st && p.x > st[0].x).x;
  if (run(b, n, 5, tau).x < un) return Infinity;
  let lo = 0, hi = 5; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (run(b, n, m, tau).x > un) hi = m; else lo = m; } return hi;
}
const show = (lab, b, n, A, tau) => { const r = run(b, n, A, tau); const th = thresholdA(b, n, tau); console.log(`${lab}: β=${b} n=${n} A=${A} τ=${tau} | fixed ${r.fp.map(p => p.x.toFixed(3) + (p.st ? '●' : '○')).join(' ')} | start ${r.lo.toFixed(3)} peak-in-signal ${r.xMaxSig.toFixed(3)} → x(40)=${r.x.toFixed(3)} | A* ${th === null ? '—' : th === Infinity ? '>5' : th.toFixed(3)}`); };
show('有记忆', 1, 4, 0.5, 2);
show('信号太弱', 1, 4, 0.2, 2);
show('信号太短', 1, 4, 0.5, 0.3);
show('没有协同', 0.4, 1, 0.5, 2);
show('n=1 β=1', 1, 1, 0.5, 2);
show('n=1 β=2', 2, 1, 0.5, 2);
show('β=0.8 n=4', 0.8, 4, 0.5, 2);
show('β=0.6 n=4', 0.6, 4, 0.5, 2);
show('β=1.5 n=2', 1.5, 2, 0.5, 2);
show('β=1 n=2', 1, 2, 0.5, 2);
show('β=2 n=2', 2, 2, 0.5, 2);
show('β=1 n=3', 1, 3, 0.5, 2);
// threshold vs τ (β=1,n=4)
for (const tau of [0.1, 0.3, 0.5, 1, 2, 5]) { const th = thresholdA(1, 4, tau); console.log(`τ=${tau}: A* = ${th === Infinity ? '>5' : th.toFixed(3)}`); }
// self-check numbers
console.log('Q: A*·τ products:', [0.5, 1, 2, 5].map(t => (thresholdA(1, 4, t) * t).toFixed(3)).join(' '));
// the minimum τ at A = 0.5 (β=1,n=4)
{ let lo = 0, hi = 5; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (run(1, 4, 0.5, m).x > 0.5) hi = m; else lo = m; } console.log('A=0.5: minimum τ ≈', hi.toFixed(3)); }
{ let lo = 0, hi = 5; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (run(1, 4, 1, m).x > 0.5) hi = m; else lo = m; } console.log('A=1: minimum τ ≈', hi.toFixed(3)); }
// negative pulse needed to switch off from 0.92? (for a question): s = −A for τ=2
{ const b = 1, n = 4; let lo = 0, hi = 3; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; let x = 0.92; for (let i = 0; i < 4000; i++) { const t = i * DT; const s = (t >= 2 && t < 4) ? -m : 0; x = Math.max(0, x + DT * (s + f(x, b, n))); } if (x < 0.5) hi = m; else lo = m; } console.log('off-switch negative pulse (τ=2) ≈', hi.toFixed(3)); }
