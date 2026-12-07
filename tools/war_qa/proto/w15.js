// w15.js — prototype + self-check numbers for 15_finale (六问诊断台). Same formulas as the lesson script.
// 200 fictional disputes, A's win chance p = 0.05 + 0.9·(i + 0.5)/200; total war cost c, split evenly (cA = cB = c/2), as in W00.
// Four gaps, each one lesson's model, per dispute:
//  看不清 (W02 + W06's decider share λ): B's cost ~ U[cB(1−σ), cB(1+σ)]; decider's cost cEff = λ·cA;
//     t* = clamp((hi − cEff)/2, lo, hi), t* ≤ 1 − p; P_info = (t* − lo)/(hi − lo); σ = 0 → 0.
//  信不过 (W04, with w04's corner fix): δ = 0.9, p1 = p − min(Δ, p); war iff (p − cA)/(1−δ) > 1 + δ·max(0, p1 − cA)/(1−δ).
//  分不开 (W05): only splits {0, 1} (k = 2), side payment up to s; war iff the nearest split is farther than s from [p − cA, p + cB].
//  算错 (W07, noise σm = 0.08): only the EXTRA war from bias: [1 − Φ((c − 2β)/(σm√2))] − [1 − Φ(c/(σm√2))].
// Per dispute P(war) = 1 − Π(1 − P_gap); KPIs average over the 200.
// Remedies (my addition, to make the planned 反直觉 computable): 0 none; 1 让底牌可见 σ → 0; 2 第三方担保 Δ → Δ·(1 − 0.9) (W10's g = 0.9);
//  3 轮流坐庄 (splits j/10, j = 0..10, W05's k = 11); 4 纠偏 β → 0.
'use strict';
const pc = x => (x * 100).toFixed(1) + '%';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function Phi(z) { const t = 1 / (1 + 0.2316419 * Math.abs(z)); const d = 0.3989423 * Math.exp(-z * z / 2);
  const q = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - q : q; }
const DELTA = 0.9, SM = 0.08, G = 0.9;
function parts(p, o, rx) {
  const cA = o.c / 2, cB = o.c / 2;
  const sig = rx === 1 ? 0 : o.sigma, D = rx === 2 ? o.D * (1 - G) : o.D, beta = rx === 4 ? 0 : o.beta;
  let Pi = 0;
  if (sig > 1e-9) { const lo = cB * (1 - sig), hi = cB * (1 + sig), cEff = o.lam * cA; let t = clamp((hi - cEff) / 2, lo, hi); t = Math.min(t, 1 - p); Pi = clamp((t - lo) / (hi - lo), 0, 1); }
  const p1 = p - Math.min(D, p), W = (p - cA) / (1 - DELTA), Pv = 1 + DELTA * Math.max(0, p1 - cA) / (1 - DELTA);
  const Pc = W > Pv + 1e-12 ? 1 : 0;
  let Pd = 0;
  if (o.indiv) { const L = p - cA, H = p + cB, k = rx === 3 ? 11 : 2; let need = Infinity; for (let j = 0; j < k; j++) { const g = j / (k - 1); const d = g < L ? L - g : g > H ? g - H : 0; need = Math.min(need, d); } Pd = need > o.s + 1e-12 ? 1 : 0; }
  const Pm = Math.max(0, (1 - Phi((o.c - 2 * beta) / (SM * Math.SQRT2))) - (1 - Phi(o.c / (SM * Math.SQRT2))));
  return [Pi, Pc, Pd, Pm];
}
function board(o, rx) {
  const acc = [0, 0, 0, 0]; let all = 0; const strip = [];
  for (let i = 0; i < 200; i++) { const p = 0.05 + 0.9 * (i + 0.5) / 200, ps = parts(p, o, rx); let prod = 1; ps.forEach((x, j) => { acc[j] += x; prod *= 1 - x; }); all += 1 - prod; strip.push(1 - prod); }
  return { parts: acc.map(x => x / 200), all: all / 200, strip };
}
const NAMES = ['看不清', '信不过', '分不开', '算错'], RX = ['不用药', '让底牌可见', '第三方担保', '轮流坐庄', '纠偏'];
const base = { c: 0.2, sigma: 0, lam: 1, D: 0, indiv: false, s: 0, beta: 0 };
const P = [['什么漏洞都没有', {}], ['看不清＋决定者不付账', { sigma: 1, lam: 0.2 }], ['实力在变', { D: 0.1 }], ['神圣之地＋各自乐观', { indiv: true, beta: 0.05 }]];
for (const [lab, d] of P) {
  const o = Object.assign({}, base, d), r = board(o, 0);
  console.log(`${lab}: ${NAMES.map((n, j) => n + ' ' + pc(r.parts[j])).join(' · ')} → 合计 ${pc(r.all)}`);
  console.log('   用药后: ' + RX.map((n, k) => n + ' ' + pc(board(o, k).all)).join(' · '));
}
// spec_check_c's simpler commitment rule vs w04's exact rule (Δ = 0.3 shows a difference at low p)
{ const o = Object.assign({}, base, { D: 0.3 }); console.log('Δ=.3 exact rule:', pc(board(o, 0).parts[1])); let n = 0; for (let i = 0; i < 200; i++) { const p = 0.05 + 0.9 * (i + 0.5) / 200; if (0.9 * Math.min(0.3, p) > 0.1 * (1 - p + 0.1)) n++; } console.log('Δ=.3 spec rule:', pc(n / 200)); }
// λ alone (σ = 1, λ = 1) for comparison: the decider share's own contribution
{ const r1 = board(Object.assign({}, base, { sigma: 1, lam: 1 }), 0), r2 = board(Object.assign({}, base, { sigma: 1, lam: 0.2 }), 0); console.log('σ=1 λ=1:', pc(r1.all), ' λ=.2:', pc(r2.all)); }
// self-check Q1: 实力在变 + 让底牌可见 vs 第三方担保 (already printed above). Q2: 神圣之地 alone with s = 0.3
{ const o = Object.assign({}, base, { indiv: true, s: 0.3 }); const r = board(o, 0); console.log('Q2 神圣之地 s=.3:', pc(r.all), ' (analytic (1 − c − 2s)/0.9 =', pc((1 - 0.2 - 0.6) / 0.9), ')'); const r0 = board(Object.assign({}, base, { indiv: true }), 0); console.log('   s=0:', pc(r0.all)); }
// Q3: c doubled to 0.4 in 神圣之地＋各自乐观
{ const o = Object.assign({}, base, { indiv: true, beta: 0.05, c: 0.4 }); const r = board(o, 0); console.log('Q3 c=.4:', NAMES.map((n, j) => n + ' ' + pc(r.parts[j])).join(' · '), '→', pc(r.all)); }
// news-item walk-through settings (section 五): σ = .6, λ = .5, Δ = .08, indiv, s = .1, β = .03
{ const o = Object.assign({}, base, { sigma: 0.6, lam: 0.5, D: 0.08, indiv: true, s: 0.1, beta: 0.03 }); const r = board(o, 0);
  console.log('news:', NAMES.map((n, j) => n + ' ' + pc(r.parts[j])).join(' · '), '→', pc(r.all)); console.log('   用药后: ' + RX.map((n, k) => n + ' ' + pc(board(o, k).all)).join(' · ')); }
