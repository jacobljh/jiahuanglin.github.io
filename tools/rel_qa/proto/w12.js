// w12.js — prototype for 12_confucianism widget 「礼与共同知识」.
// N villagers; joint act succeeds iff at least need = ceil(θN) take part. Each villager willing w.p. p (independent).
// Private word: each knows only own willingness. A willing villager acts iff conf = P(≥ need−1 of the N−1 others willing) ≥ τ
//   (symmetric equilibrium: if confident, every willing villager acts) → success = conf≥τ ? P(X ≥ need) : 0.
// Public ritual: the willing gather in view; everyone sees the head count X (common knowledge) → act iff X ≥ need → success = P(X ≥ need).
'use strict';
function tail(n, p, k) { if (k <= 0) return 1; if (k > n) return 0; let s = 0, c = 1; for (let i = 0; i <= n; i++) { if (i > 0) c = c * (n - i + 1) / i; if (i >= k) s += c * Math.pow(p, i) * Math.pow(1 - p, n - i); } return s; }
function m(p, th, tau, N = 20) { const need = Math.ceil(th * N - 1e-9); const conf = tail(N - 1, p, need - 1), pub = tail(N, p, need); return { need, conf, priv: conf >= tau ? pub : 0, pub }; }
const pc = x => (x * 100).toFixed(1) + '%';
for (const [p, th, tau] of [[0.85, 0.8, 0.9], [0.95, 0.8, 0.9], [0.95, 1, 0.9], [0.9, 0.8, 0.99], [0.9, 0.8, 0.9], [0.8, 0.8, 0.9], [0.88, 0.8, 0.9], [0.87, 0.8, 0.9], [0.86, 0.8, 0.9], [0.7, 0.8, 0.9], [0.85, 0.8, 0.8], [0.85, 0.7, 0.9], [0.95, 0.8, 0.99], [1, 1, 0.9], [0.99, 1, 0.9]]) {
  const x = m(p, th, tau); console.log(`p=${p} θ=${th} τ=${tau}: need ${x.need} conf ${pc(x.conf)} private ${pc(x.priv)} public ${pc(x.pub)} gap ${pc(x.pub - x.priv)}`);
}
// threshold p at which private turns on (θ=0.8, τ=0.9)
for (const tau of [0.8, 0.9, 0.99]) { let lo = 0.5, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (m(mid, 0.8, tau).conf >= tau) hi = mid; else lo = mid; } console.log(`τ=${tau}: private turns on at p ≈ ${hi.toFixed(3)}`); }
for (const th of [0.5, 0.6, 0.7, 0.8, 0.9, 1]) { let lo = 0.0, hi = 1; for (let i = 0; i < 60; i++) { const mid = (lo + hi) / 2; if (m(mid, th, 0.9).conf >= 0.9) hi = mid; else lo = mid; } console.log(`θ=${th}: private turns on at p ≈ ${hi.toFixed(3)}`); }
