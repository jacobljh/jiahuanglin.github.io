// spec_check_b.js — numeric prototypes of widgets W06–W10 for 《战争的逻辑》 (architect, 2026-12-07).
'use strict';
const f = (x, d = 3) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
const pc = x => (x * 100).toFixed(1) + '%';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function info(p, cA, lo, hi) {           // same as W02: proposer A, B's cost ~ U[lo,hi]
  if (hi - lo < 1e-9) return { t: lo, war: 0, x: p + lo };
  let t = clamp((hi - cA) / 2, lo, hi); t = Math.min(t, 1 - p);
  return { t, war: clamp((t - lo) / (hi - lo), 0, 1), x: p + t };
}
function commit(p0, D, cA, d) {            // same as W04
  const Deff = Math.min(D, p0);
  const war = (p0 - cA) / (1 - d), peace = 1 + d * (Math.max(0, p0 - Deff) - cA) / (1 - d);
  return { fight: war > peace + 1e-12, thr: (1 - d) / d * (1 - p0 + cA), war, peace };
}
// ---------- W06 谁来拍板 ----------
// The decider bears share λ of the nation's war cost cA and gets a private benefit b from fighting (rally, survival gamble).
// Effective cost in the decider's sums: cEff = λ·cA − b. Plugged into W02's proposer problem (B's cost ~ U[0, 2m]).
// Nation's welfare uses the full cA.
function w06(lam, b, o) {
  const p = o.p, cA = o.cA, lo = o.m * (1 - o.sig), hi = o.m * (1 + o.sig);
  const cEff = lam * cA - b;
  const r = info(p, cEff, lo, hi);
  const nation = (1 - r.war) * r.x + r.war * (p - cA);
  const rn = info(p, cA, lo, hi); const nationBest = (1 - rn.war) * rn.x + rn.war * (p - cA);
  return { cEff, x: r.x, war: r.war, nation, nationBest, warN: rn.war };
}
console.log('== W06 谁来拍板 (p=.5, 全国代价 cA=.2, B 的代价 ~ U[0,.4])');
const O6 = { p: 0.5, cA: 0.2, m: 0.2, sig: 1 };
for (const [lab, lam, b] of [['全民付账 λ=1 b=0', 1, 0], ['决定者只付一半 λ=.5', 0.5, 0], ['决定者几乎不付 λ=.1', 0.1, 0], ['λ=.5 + 打仗有私利 b=.05', 0.5, 0.05], ['λ=1 + 私利 b=.1', 1, 0.1], ['λ=.1 b=.1', 0.1, 0.1]]) {
  const r = w06(lam, b, O6);
  console.log(`  ${lab}: 决定者眼里的代价 ${f(r.cEff, 3)} · 要价 ${f(r.x)} · 打起来 ${pc(r.war)} · 全国期望 ${f(r.nation)} (全国自己选: ${f(r.nationBest)}, 打 ${pc(r.warN)})`);
}
// complete-information version: range for decider [p − cEff, p + cB]: with b > λcA + cB the range closes → war with certainty
for (const b of [0.1, 0.25, 0.35]) console.log(`  完全信息 λ=.5 cB=.2 b=${b}: 区间 [${f(0.5 - (0.5 * 0.2 - b), 2)}, ${f(0.7, 2)}] ${0.5 - (0.1 - b) > 0.7 ? '→ 空了' : ''}`);

// ---------- W07 算错：乐观偏差与噪声 ----------
// True p. A estimates p + β + eA, B estimates A's chance as p − β + eB (each over-rates itself by β); e ~ N(0, σ²) independent.
// Each side's perceived range: A wants ≥ p̂A − cA; B accepts ≤ p̂B + cB. War iff p̂A − p̂B > c = cA + cB.
// P(war) = 1 − Φ((c − 2β)/(σ√2)).  σ = 0 → war iff 2β > c.
function Phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2);
  const q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; }
function w07(beta, sig, c) { if (sig < 1e-9) return 2 * beta > c ? 1 : 0; return 1 - Phi((c - 2 * beta) / (sig * Math.SQRT2)); }
console.log('\n== W07 算错 (c = cA+cB)');
for (const [lab, b, s, c] of [['看得准 β=0 σ=.05 c=.2', 0, 0.05, 0.2], ['只有噪声 β=0 σ=.1', 0, 0.1, 0.2], ['各高估 5 个百分点 β=.05 σ=.1', 0.05, 0.1, 0.2], ['噪声翻倍 β=0 σ=.2', 0, 0.2, 0.2], ['各高估 10 β=.1 σ=.1', 0.1, 0.1, 0.2], ['β=.05 σ=.1 代价翻倍 c=.4', 0.05, 0.1, 0.4], ['无噪声 β=.11 σ=0', 0.11, 0, 0.2]]) console.log(`  ${lab}: 打起来 ${pc(w07(b, s, c))}`);
// seeded check of formula
let s = 12345; const rnd = () => (s = (1664525 * s + 1013904223) >>> 0) / 4294967296;
const gauss = () => { let u = rnd() || 1e-9, v = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
let n = 0; for (let i = 0; i < 200000; i++) { const g = 0.1 + 0.1 * gauss() - 0.1 * gauss(); if (g > 0.2) n++; } console.log(`  蒙特卡洛核对 β=.05 σ=.1 c=.2: ${pc(n / 200000)}`);

// ---------- W08 核武器：第一击的诱惑 ----------
// In a crisis each side fears the other is about to strike with probability π (alarm level).
// A strikes first iff π·D2 > D1, where D2 = damage A suffers if B strikes first, D1 = damage A suffers in B's retaliation after A strikes first.
// D1 = sB·D2 (only B's surviving share retaliates)  →  A strikes iff π > sB.  B likewise strikes iff π > sA.
// If one side would strike, the other's fear jumps to 1 → it strikes too unless its survivors' retaliation equals full (s=1).
// Second panel: stability–instability: limited aggression with gain g happens iff g > e·Dn, e = escalation probability (示意).
function w08(sA, sB, pi) {
  const aWants = pi > sB, bWants = pi > sA;
  let out; if (!aWants && !bWants) out = '稳定：谁也不想先动手'; else out = '不稳定：' + (aWants && bWants ? '双方' : aWants ? 'A 先' : 'B 先') + '想抢先，对方随即也想';
  return { aWants, bWants, out, margin: Math.min(sA, sB) - pi };
}
console.log('\n== W08 核武器：第一击的诱惑');
for (const [lab, a] of [['双方都打不掉 sA=sB=.9 π=.3', [0.9, 0.9, 0.3]], ['双方都脆弱 sA=sB=.2 π=.3', [0.2, 0.2, 0.3]], ['只有 B 脆弱 sA=.9 sB=.2 π=.3', [0.9, 0.2, 0.3]], ['都打不掉但危机极紧 π=.95', [0.9, 0.9, 0.95]]]) { const r = w08(...a); console.log(`  ${lab}: ${r.out} · 稳定余量 ${f(r.margin, 2)}`); }
// stability–instability: share of limited provocations (gain g ~ U[0,1]) undertaken = 1 − e·Dn (clamped), Dn=5 示意
for (const e of [0.3, 0.1, 0.05, 0.01]) console.log(`  升级为核战的概率 e=${e}: 有限挑衅发生的比例 ${pc(clamp(1 - e * 5, 0, 1))}`);

// ---------- W09 联盟：拉人入伙还是被拖下水 ----------
// Patron's commitment θ (prob it defends). Adversary attacks the client with prob Patt = clamp(a0 + ρ − K·θ, 0, 1).
// Client chooses provocation ρ ∈ {0, ρmax}: ρ raises its own gain by b·ρ but raises Patt by ρ; its expected loss if attacked is L·(1 − h·θ).
// Client provokes iff b > L·(1 − hθ)  (bang-bang).  Conditional commitment: patron defends only if the client did not provoke → provoking means loss L.
// Patron drawn into war: Pwar = Patt·θ (unconditional) or Patt·θ·[no provocation] (conditional).
function w09(theta, o) {
  const { a0, K, b, L, h, rmax, cond } = o;
  const lossIfProvoke = cond ? L : L * (1 - h * theta);
  const provoke = b > lossIfProvoke;
  const rho = provoke ? rmax : 0;
  const Patt = clamp(a0 + rho - K * theta, 0, 1);
  const defends = cond ? !provoke : true;
  return { provoke, Patt, Pwar: defends ? Patt * theta : 0, abandoned: Patt * (defends ? (1 - theta) : 1) };
}
console.log('\n== W09 联盟 (a0=.5 K=.4 b=.3 L=1 h=.8 ρmax=.3)');
const O9 = { a0: 0.5, K: 0.4, b: 0.3, L: 1, h: 0.8, rmax: 0.3, cond: false };
for (const th of [0, 0.2, 0.4, 0.6, 0.8, 0.87, 0.88, 0.9, 1]) { const r = w09(th, O9); console.log(`  θ=${th}: 盟友挑衅 ${r.provoke ? '是' : '否'} · 被打概率 ${pc(r.Patt)} · 大国被拖入 ${pc(r.Pwar)} · 盟友被打而无人救 ${pc(r.abandoned)}`); }
console.log(`  挑衅门槛 θ* = (1 − b/L)/h = ${f((1 - 0.3) / 0.8, 3)}`);
for (const th of [0.8, 0.9, 1]) { const r = w09(th, Object.assign({}, O9, { cond: true })); console.log(`  有条件承诺 θ=${th}: 挑衅 ${r.provoke ? '是' : '否'} · 被打 ${pc(r.Patt)} · 大国被拖入 ${pc(r.Pwar)}`); }

// ---------- W10 内战：缴械的承诺问题 ----------
// Rebels' win prob p. Disarming share d cuts it to p(1−d); a third-party guarantee g restores g of the loss; power-sharing floor σ guarantees a share.
// Same algebra as W04 with A = rebels: Δ = p·d·(1−g); future share = max(σ, p − Δ − cR). War iff rebels' war value beats the best credible deal.
function w10(o) {
  const { p, d, g, sigma, cR, delta } = o;
  const D = p * d * (1 - g);
  const war = (p - cR) / (1 - delta);
  const fut = Math.max(sigma, p - D - cR);
  const peace = 1 + delta * fut / (1 - delta);
  return { D, war, peace, fight: war > peace + 1e-12, thrD: (1 - delta) / delta * (1 - p + cR) };
}
console.log('\n== W10 内战 (p=.4 cR=.1 δ=.9)');
for (const [lab, o] of [['全部缴械 无担保 d=1 g=0', { d: 1, g: 0, sigma: 0 }], ['保留一半 d=.5', { d: 0.5, g: 0, sigma: 0 }], ['缴一成 d=.1', { d: 0.1, g: 0, sigma: 0 }], ['全部缴械 + 第三方担保 g=.9', { d: 1, g: 0.9, sigma: 0 }], ['全部缴械 + 权力分享 σ=.3', { d: 1, g: 0, sigma: 0.3 }], ['全部缴械 + 担保 g=.8', { d: 1, g: 0.8, sigma: 0 }]]) {
  const r = w10(Object.assign({ p: 0.4, cR: 0.1, delta: 0.9 }, o));
  console.log(`  ${lab}: 实力落差 Δ=${f(r.D, 3)} (门槛 ${f(r.thrD, 3)}) · 打 ${f(r.war, 2)} vs 和 ${f(r.peace, 2)} → ${r.fight ? '谈不拢' : '能谈成'}`);
}
