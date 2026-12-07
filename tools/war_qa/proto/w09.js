// w09.js — prototype + self-check numbers for 09_alliances (承诺多强才好). Same formulas as the lesson script.
// Three fictional players: challenger A, client (盟友) C, patron (大国) G. G defends C with probability θ.
//   A attacks C with P = clamp(a0 + ρ − K·θ, 0, 1); a0 = .5 baseline, K = .4 deterrent weight of the commitment.
//   C chooses provocation ρ ∈ {0, ρmax = .3}: provoking gains b·ρ, raises P by ρ; if attacked C loses L unless G
//   defends, and defence saves a share h: expected loss if attacked = L·(1 − h·θ).
//   C provokes ⇔ b·ρ > ρ·L·(1 − hθ) ⇔ b > L(1 − hθ) ⇔ θ > θ* = (1 − b/L)/h.
//   Conditional commitment: G defends only if C did not provoke → provoking means loss L → provoke ⇔ b > L.
//   Patron drawn in = P·θ (if it defends at all); client attacked and abandoned = P·(1 − θ) (or P if G stays out).
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pc = x => (x * 100).toFixed(1) + '%';
const BASE = { a0: 0.5, K: 0.4, L: 1, h: 0.8, rmax: 0.3 };
function ally(theta, b, cond) {
  const { a0, K, L, h, rmax } = BASE;
  const lossIfProvoke = cond ? L : L * (1 - h * theta);
  const provoke = b > lossIfProvoke + 1e-12;
  const P = clamp(a0 + (provoke ? rmax : 0) - K * theta, 0, 1);
  const defends = cond ? !provoke : true;
  return { provoke, P, drawn: defends ? P * theta : 0, aband: P * (defends ? 1 - theta : 1), thStar: (1 - b / L) / h };
}
const show = (lab, r) => console.log(`  ${lab}: 冒进 ${r.provoke ? '是' : '否'} · 被打 ${pc(r.P)} · 大国被拖入 ${pc(r.drawn)} · 被打没人救 ${pc(r.aband)} · θ* ${r.thStar.toFixed(3)}`);
console.log('== W09 presets (b=.3)');
show('若即若离 θ=.4', ally(0.4, 0.3, false));
show('承诺很强 θ=.87', ally(0.87, 0.3, false));
show('再强一点 θ=.88', ally(0.88, 0.3, false));
show('有条件 θ=.9', ally(0.9, 0.3, true));
show('θ=0', ally(0, 0.3, false));
show('θ=1', ally(1, 0.3, false));
show('有条件 θ=1', ally(1, 0.3, true));
console.log('  jump ratio .88/.87:', (ally(0.88, 0.3, false).drawn / ally(0.87, 0.3, false).drawn).toFixed(2));
// --- self-check ---
// Q1: b = .5 → θ* = (1 − .5)/.8 = .625. At θ = .6 vs θ = .65
console.log('Q1 b=.5 θ*', ((1 - 0.5) / 0.8).toFixed(3)); show('Q1 θ=.6', ally(0.6, 0.5, false)); show('Q1 θ=.65', ally(0.65, 0.5, false));
show('Q1 cond θ=.65', ally(0.65, 0.5, true));
// Q2: client with b = 1.1 (> L): even a conditional commitment cannot hold it
show('Q2 b=1.1 cond θ=.9', ally(0.9, 1.1, true));
// b slider range 0.1–0.6 → θ*
for (const b of [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]) console.log('  b', b, 'θ*', ((1 - b) / 0.8).toFixed(3));
