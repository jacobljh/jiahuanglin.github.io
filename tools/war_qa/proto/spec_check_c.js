// spec_check_c.js — numeric prototypes of widgets W11–W15 for 《战争的逻辑》 (architect, 2026-12-07).
'use strict';
const f = (x, d = 3) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
const pc = x => (x * 100).toFixed(1) + '%';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function lcg(seed) { let s = seed >>> 0; return () => (s = (1664525 * s + 1013904223) >>> 0) / 4294967296; }

// ---------- W11 打仗就是摊牌：信念收敛 ----------
// True chance that A wins a battle: p. Priors: A believes mA, B believes (about A) mB < mA, both with weight n0 (pseudo-battles).
// After t battles with w A-wins (shared evidence): p̂ = (m·n0 + w)/(n0 + t). Gap = (mA − mB)·n0/(n0 + t), independent of outcomes.
// War stops when gap ≤ c (a deal exists in both sides' eyes): T = ceil(n0·((mA − mB)/c − 1)).  Settlement = mean of the two estimates.
// Commitment mode (v2): learning does not stop the war; it ends only by decision: one side's net battle wins (wins − losses) reach M = 8 (示意). Cap 150 battles.
function w11(o) {
  const { p, mA, mB, n0, c, commitMode, seed } = o; const R = lcg(seed || 7);
  let w = 0, t = 0, end = null, path = [];
  let net = 0;
  for (t = 0; t <= 150; t++) {
    const a = (mA * n0 + w) / (n0 + t), b = (mB * n0 + w) / (n0 + t);
    path.push([a, b]);
    if (!commitMode && a - b <= c + 1e-12) { end = { t, x: (a + b) / 2 }; break; }
    if (commitMode && Math.abs(net) >= 8) { end = { t, x: net > 0 ? 1 : 0 }; break; }
    if (R() < p) { w++; net++; } else net--;
  }
  return { end, T: end ? end.t : '>150', Tformula: Math.max(0, Math.ceil(n0 * ((mA - mB) / c - 1) - 1e-9)), wins: w };
}
console.log('== W11 战争怎样结束');
for (const [lab, o] of [
  ['分歧小 mA=.6 mB=.45 n0=10 c=.1', { p: 0.55, mA: 0.6, mB: 0.45, n0: 10, c: 0.1 }],
  ['分歧大 mA=.75 mB=.35', { p: 0.55, mA: 0.75, mB: 0.35, n0: 10, c: 0.1 }],
  ['分歧大 + 很固执 n0=30', { p: 0.55, mA: 0.75, mB: 0.35, n0: 30, c: 0.1 }],
  ['分歧大 + 仗更贵 c=.2', { p: 0.55, mA: 0.75, mB: 0.35, n0: 10, c: 0.2 }],
  ['分歧大, 真实 p=.8 (A 真强)', { p: 0.8, mA: 0.75, mB: 0.35, n0: 10, c: 0.1 }],
  ['承诺问题 (p=.55)', { p: 0.55, mA: 0.75, mB: 0.35, n0: 10, c: 0.1, commitMode: true }],
  ['承诺问题 (p=.8)', { p: 0.8, mA: 0.75, mB: 0.35, n0: 10, c: 0.1, commitMode: true }],
  ['承诺问题 (p=.65)', { p: 0.65, mA: 0.75, mB: 0.35, n0: 10, c: 0.1, commitMode: true }],
  ['承诺问题 (p=.55) 种子 11', { p: 0.55, mA: 0.75, mB: 0.35, n0: 10, c: 0.1, commitMode: true, seed: 11 }],
]) { const r = w11(o); console.log(`  ${lab}: 打了 ${r.T} 场 (公式 ${o.commitMode ? '—' : r.Tformula}) · 停战分法 A 得 ${r.end ? f(r.end.x, 2) : '—'} · A 赢 ${r.wins} 场`); }

// ---------- W12 和平怎样维持：机制与选择效应 ----------
// Each year: a temptation g ~ U[0,1] arrives with prob q; a side defects iff g > d·P (d = chance a violation is seen, P = penalty) → defect prob q·(1 − min(1, d·P)).
// Accidental clashes: rate a·(1 − z) (z = buffer/DMZ strength). Hazard h = 1 − (1 − q(1−min(1,dP)))(1 − a(1−z)). Survival S(T) = (1−h)^T.
// Mechanisms (each a toggle): peacekeepers d += .4, z += .4; DMZ z += .4; guarantee P += 1; joint commission d += .2.
// Selection: difficulty D multiplies q (hard cases ×2). Peacekeepers go to hard cases → naive comparison.
function hazard(o) {
  const q = clamp(o.q * o.D, 0, 1), dP = Math.min(1, o.d * o.P);
  return 1 - (1 - q * (1 - dP)) * (1 - o.a * (1 - o.z));
}
const base = { q: 0.08, d: 0.2, P: 1, a: 0.03, z: 0, D: 1 };
const mech = (o, m) => { const r = Object.assign({}, o); if (m.pk) { r.d += 0.4; r.z += 0.4; } if (m.dmz) r.z += 0.4; if (m.g) r.P += 1; if (m.jc) r.d += 0.2; r.z = Math.min(r.z, 0.95); return r; };
console.log('\n== W12 和平怎样维持');
for (const [lab, m] of [['什么都没有', {}], ['缓冲区', { dmz: 1 }], ['维和部队', { pk: 1 }], ['联合委员会', { jc: 1 }], ['第三方担保', { g: 1 }], ['维和 + 担保 + 缓冲区', { pk: 1, g: 1, dmz: 1 }]]) {
  const h = hazard(mech(base, m)); console.log(`  ${lab}: 每年复燃 ${pc(h)} · 十年仍和平 ${pc(Math.pow(1 - h, 10))} · 中位维持 ${f(Math.log(0.5) / Math.log(1 - h), 1)} 年`);
}
// selection (v2): half the cases easy (D=1), half hard (D=3.5). Peacekeepers sent to 90% of hard and 10% of easy cases.
const S10 = (D, pk) => Math.pow(1 - hazard(mech(Object.assign({}, base, { D }), pk ? { pk: 1 } : {})), 10);
const easy0 = S10(1, 0), easy1 = S10(1, 1), hard0 = S10(3.5, 0), hard1 = S10(3.5, 1);
const withPK = (0.1 * easy1 + 0.9 * hard1) / 1.0, noPK = (0.9 * easy0 + 0.1 * hard0) / 1.0;
console.log(`  选择效应：粗看 有维和 ${pc(withPK)} vs 没维和 ${pc(noPK)}；同难度对比 易 ${pc(easy1)} vs ${pc(easy0)}，难 ${pc(hard1)} vs ${pc(hard0)}`);

// ---------- W13 无人机与网络：便宜的武力与认不出的开火者 ----------
// Opportunities per year N=100; each has value g ~ U[0,1] (evenly spaced). Attack iff g > κ + α·R (κ = cost of using force, α = attribution prob, R = retaliation).
// Coercive value: an attack can only "say" something if it is attributed: coercive value per attack = α·g (claimed attacks lose deniability).
function w13(k, a, R) {
  let n = 0, coerce = 0; const thr = k + a * R;
  for (let i = 0; i < 100; i++) { const g = (i + 0.5) / 100; if (g > thr) { n++; coerce += a * g; } }
  return { n, attributed: n * a, coerce, deter: a * R };
}
console.log('\n== W13 无人机与网络 (R=.6)');
for (const [lab, k, a] of [['昂贵、认得出 κ=.5 α=.9', 0.5, 0.9], ['便宜、认得出 κ=.05 α=.9', 0.05, 0.9], ['便宜、认不出 κ=.05 α=.1', 0.05, 0.1], ['昂贵、认不出 κ=.5 α=.1', 0.5, 0.1]]) { const r = w13(k, a, 0.6); console.log(`  ${lab}: 每百次机会动手 ${r.n} 次 · 被认出 ${f(r.attributed, 1)} · 能用来施压的价值 ${f(r.coerce, 2)} · 威慑力度 ${f(r.deter, 2)}`); }

// ---------- W14 战争在变少吗：厚尾 ----------
// War onsets: λ per year; sizes (battle deaths) Pareto with xmin and CCDF tail exponent a: P(size > X) = (xmin/X)^a.
// (v2: a is the exponent of the survival function. If a paper reports the density exponent α (p(x) ∝ x^−α), then a = α − 1. v1 used α=1.5 as if it were a and got absurd return times.)
// P(no war ≥ X in T years | unchanged process) = exp(−λ·T·(xmin/X)^α). Years needed so that P(no such war) < 5%: T95 = ln(20)/(λ(xmin/X)^α).
function w14(lam, alpha, X, T, xmin = 1000) { const r = lam * Math.pow(xmin / X, alpha); return { rate: r, pNone: Math.exp(-r * T), T95: Math.log(20) / r, ret: 1 / r }; }
console.log('\n== W14 厚尾 (xmin = 1000 战斗死亡)');
for (const [lab, a] of [['λ=.5 a=.5 X=1e7 T=70', [0.5, 0.5, 1e7, 70]], ['λ=.5 a=.5 X=1e6 T=70', [0.5, 0.5, 1e6, 70]], ['λ=.5 a=.4 X=1e7 T=70', [0.5, 0.4, 1e7, 70]], ['λ=.5 a=.8 X=1e7 T=70', [0.5, 0.8, 1e7, 70]], ['λ=.5 a=.5 X=1e7 T=150', [0.5, 0.5, 1e7, 150]], ['λ=.3 a=.5 X=1e7 T=70', [0.3, 0.5, 1e7, 70]]]) { const r = w14(...a); console.log(`  ${lab}: 平均每 ${f(r.ret, 0)} 年一场 · 不变的过程里 T 年没有这么大的战争的概率 ${pc(r.pNone)} · 要 ${f(r.T95, 0)} 年无大战才算 5% 显著`); }
// seeded sample: share of total deaths from the largest war among 100 wars
for (const alpha of [0.4, 0.5, 0.8, 1.5]) { const R = lcg(42); let tot = 0, mx = 0; for (let i = 0; i < 100; i++) { const u = 1 - R(); const x = 1000 * Math.pow(u, -1 / alpha); tot += x; mx = Math.max(mx, x); } console.log(`  种子样本 100 场 α=${alpha}: 最大一场占总死亡 ${pc(mx / tot)}`); }

// ---------- W15 六问诊断台 ----------
// Combine: info (σ), commitment (Δ vs threshold), indivisibility (k=2 or not with side payment s), decider cost share λ, optimism β; c total cost.
// Per dispute (p grid), war prob = 1 − Π(1 − P_i). Info uses W06's effective cost; misperception uses W07 with σm=.08.
function Phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2); const q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; }
function w15(o) {
  const cA = o.c / 2, cB = o.c / 2, d = 0.9; let acc = [0, 0, 0, 0, 0], all = 0, N = 0;
  for (let i = 0; i < 200; i++) {
    const p = 0.05 + 0.9 * (i + 0.5) / 200; N++;
    const cEff = o.lam * cA;
    const lo = cB * (1 - o.sigma), hi = cB * (1 + o.sigma);
    let Pi = 0; if (o.sigma > 0) { let t = clamp((hi - cEff) / 2, lo, hi); t = Math.min(t, 1 - p); Pi = clamp((t - lo) / (hi - lo), 0, 1); }
    const Pc = (d * Math.min(o.D, p) > (1 - d) * (1 - p + cA)) ? 1 : 0;
    let Pd = 0; if (o.indiv) { const L = p - cA, H = p + cB; Pd = (0 + o.s >= L || 1 - o.s <= H) ? 0 : 1; }
    const Pm = 1 - Phi((o.c - 2 * o.beta) / (0.08 * Math.SQRT2)) - (1 - Phi(o.c / (0.08 * Math.SQRT2)));   // extra war from bias beyond unbiased noise
    const ps = [Pi, Pc, Pd, 0, Math.max(0, Pm)];
    let prod = 1; ps.forEach((x, j) => { acc[j] += x; prod *= 1 - x; }); all += 1 - prod;
  }
  return { parts: acc.map(x => x / N), all: all / N };
}
console.log('\n== W15 六问诊断台 (c=.2)');
for (const [lab, o] of [['什么漏洞都没有', { c: 0.2, sigma: 0, D: 0, indiv: false, s: 0, lam: 1, beta: 0 }], ['看不清 + 决定者不付账', { c: 0.2, sigma: 1, D: 0, indiv: false, s: 0, lam: 0.2, beta: 0 }], ['实力在变', { c: 0.2, sigma: 0, D: 0.1, indiv: false, s: 0, lam: 1, beta: 0 }], ['神圣之地 + 各自乐观', { c: 0.2, sigma: 0, D: 0, indiv: true, s: 0, lam: 1, beta: 0.05 }]]) {
  const r = w15(o); console.log(`  ${lab}: 看不清 ${pc(r.parts[0])} 信不过 ${pc(r.parts[1])} 分不开 ${pc(r.parts[2])} 算错 ${pc(r.parts[4])} → 合计 ${pc(r.all)}`);
}
