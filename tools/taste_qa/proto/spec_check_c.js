// spec_check_c.js — 《品味的逻辑》 widget models, part C (architect, 2026-12-07).
//   v2 of W01 / W03 / W04 / W05 / W06 after FACTS_perception + FACTS_liking_signals arrived (these SUPERSEDE the v1 blocks in
//   spec_check_a.js / spec_check_b.js — BIBLE §5 quotes the numbers printed here), plus W10–W14.
// Run: node tools/taste_qa/proto/spec_check_c.js   (light; a few seconds)
'use strict';
function lcg(seed) { let s = seed >>> 0; return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0; while (u === 0) u = r(); const v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); }
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
function PhiInv(p) { let lo = -8, hi = 8; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
function lchoose(n, k) { let s = 0; for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; }
function binomTail(n, k, p) { let s = 0; for (let j = k; j <= n; j++) s += Math.exp(lchoose(n, j) + j * Math.log(p) + (n - j) * Math.log(1 - p)); return s; }
const pct = x => (100 * x).toFixed(1) + '%', f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
const H = s => console.log('\n=== ' + s);

// ───────── W01 v2 — Weber on sugar water, JND defined at the 2-down-1-up target 70.7% (Levitt; FACTS_perception 01) ─────────
// σ(I) = √(σ0² + (c·I)²), 2AFC P = Φ(Δ/(σ√2)); c = k/(z707·√2) so that JND70.7 = k·I away from threshold.
// Presets: 白水里的糖 k = 0.18 (Mao 2026: sucrose 18.43%, B), 酸饮料里的糖 k = 0.30 (Mao 2022: 20.5–33.0% with citric acid, B),
//          σ0 = 0.6 g/L floor (Chacon-Blanco 2022: absolute threshold ≈ 2.96 g/L, fractions 0.35–0.42 near threshold, B).
H('W01 v2 Weber (sugar g/L), JND at 70.7%');
const z707 = PhiInv(Math.SQRT1_2);
function sig1(I, k, s0) { const c = k / (z707 * Math.SQRT2); return Math.sqrt(s0 * s0 + (c * I) * (c * I)); }
const jnd = (I, k, s0) => z707 * Math.SQRT2 * sig1(I, k, s0);
const pN = (I, d, k, s0) => Phi(d / (Math.SQRT2 * sig1(I, k, s0)));
function stair(I, k, s0, trials, seed) { const R = lcg(seed); let d = 0.5 * I + 2, run = 0, dir = 0, revs = [];
  for (let t = 0; t < trials; t++) { const ok = R() < pN(I, d, k, s0);
    if (ok) { run++; if (run === 2) { run = 0; if (dir === 1) revs.push(d); dir = -1; d /= 1.25; } } else { run = 0; if (dir === -1) revs.push(d); dir = 1; d *= 1.25; } }
  const last = revs.slice(-6); return last.length ? Math.exp(last.reduce((a, v) => a + Math.log(v), 0) / last.length) : d; }
for (const [lab, k] of [['白水里的糖 k=.18', 0.18], ['酸饮料里的糖 k=.30', 0.30]]) for (const I of [7, 15, 40, 80]) {
  const J = jnd(I, k, 0.6); let m = 0; const S = 200; for (let s = 1; s <= S; s++) m += Math.log(stair(I, k, 0.6, 60, s)); const est7 = stair(I, k, 0.6, 60, 7);
  console.log(`${lab} I=${I}: JND ${f2(J)} g/L (${pct(J / I)})  P(notice +5 g/L) ${pct(pN(I, 5, k, 0.6))}  staircase geo-mean(200 seeds) ${f2(Math.exp(m / S))}  seed7 ${f2(est7)}`); }

// ───────── W03 v2 — the label moves what your own evidence leaves vague ─────────
// Posterior on one dimension = w·μ_label + (1−w)·sensed, w = (1/σL²)/(1/σL² + 1/σs²). Labels say 7 (贵) vs 3 (便宜) on a 0–10 scale; σL = 1.5.
// Dimension 有多浓 (intensity): σs novice 1, expert 0.5.  Dimension 好不好喝 (pleasantness / overall): σs novice 3, expert 2 (示意).
// Plassmann 2008 (B): price moved pleasantness ratings, not intensity ratings. No study found that experts are less swayed (FACTS_perception
// COULD NOT VERIFY); Parr 2003 (C): experts also biased by colour, opaque glass made them more accurate → the expert row is a MODEL PREDICTION.
H('W03 v2 label gap by dimension');
function w03(sS, sL) { const w = (1 / (sL * sL)) / (1 / (sL * sL) + 1 / (sS * sS)); return { w, gap: w * 4 }; }
for (const [lab, sS] of [['新手·有多浓', 1], ['新手·好不好喝', 3], ['专家·有多浓', 0.5], ['专家·好不好喝', 2]]) { const o = w03(sS, 1.5); console.log(`${lab}: weight on label ${pct(o.w)}  gap ${f2(o.gap)} 分`); }
console.log('不透明杯/盲品 (no label, σL→∞): gap', f3(w03(3, 1e6).gap));

// ───────── W04 v2 — chunk recall calibrated to Chase & Simon 1973 (3 players; M≈16, A≈8, B≈4 on middle games; random: all below B-on-real) ─────────
// Board: 25 pieces. Game board = sequence of familiar templates of 2–5 pieces; viewer knows a template of size s with prob e^((s−1)/2).
// Store holds C = 4 units (示意, cf. psychology 05). Known template = 1 unit, carries s pieces; a lone piece = 1 unit, placed right with prob 0.9.
// Random board: chance pairs only (prob 0.02·√e per pair slot).
H('W04 v2 chunk recall');
function w04(e, structured, C, seed, boards) { const R = lcg(seed); let tot = 0;
  for (let b = 0; b < boards; b++) { const ch = []; let left = 25;
    if (structured) { while (left > 0) { const sz = Math.min(left, 2 + Math.floor(R() * 4)); ch.push(R() < (e > 0 ? Math.pow(e, (sz - 1) / 2) : 0) ? sz : -sz); left -= sz; } }
    else { for (let i = 0; i < 12; i++) ch.push(R() < 0.02 * Math.sqrt(e) ? 2 : -2); ch.push(-1); }
    const known = ch.filter(x => x > 0).sort((a, b) => b - a); let units = C, got = 0;
    for (const k of known) { if (units <= 0) break; got += k; units--; }
    for (let u = 0; u < units; u++) if (R() < 0.9) got++; tot += Math.min(25, got); }
  return tot / boards; }
for (const [lab, e] of [['初学者', 0.02], ['A 级', 0.33], ['大师', 0.97]]) console.log(`${lab} e=${e}: 真实局面 ${f2(w04(e, true, 4, 3, 2000))} 子, 随机局面 ${f2(w04(e, false, 4, 3, 2000))} 子`);
console.log('capacity 7 instead of 4, 大师 real:', f2(w04(0.97, true, 7, 3, 2000)));

// ───────── W05 v2 — contrast learner (Birnbaum et al. 2013 / Kang & Pashler 2012: interleaving works by discriminative contrast) ─────────
// Items: K = 6 features; feature 0 carries the style (±D/2, D = 1), the rest are noise (σ = 1). The learner keeps attention weights w and learns
// from the DIFFERENCE between the current item and its memory of the previous item (memory blur σm), target = y_t − y_{t−1} (0 or ±2), delta rule η.
// 并排 (side-by-side): each step shows one of each style together → no memory blur, every step is a contrast. 乱给反馈: targets unrelated to the
// answer (Herzog & Fahle 1997: feedback unrelated to the response prevents learning, B). Test: fresh pair, "which is style A?" P = Φ(w0·D/(√2·|w|)).
// Ceiling (perfect weights) = Φ(D/√2) = 76.0%: practice tunes WHICH differences you weigh; it does not sharpen the sense itself.
H('W05 v2 contrast learner');
function w05(sched, T, o) { o = o || {}; const K = 6, D = 1, sm = o.sm == null ? 1.0 : o.sm, eta = o.eta || 0.015, B = o.B || 6; const R = lcg(o.seed || 1); const w = new Array(K).fill(0);
  const item = y => { const x = new Array(K); x[0] = y * D / 2 + gauss(R); for (let k = 1; k < K; k++) x[k] = gauss(R); return x; };
  const upd = (d, t) => { let s = 0; for (let k = 0; k < K; k++) s += w[k] * d[k]; const e = t - s; for (let k = 0; k < K; k++) w[k] += eta * e * d[k]; };
  if (sched === 'side') { for (let t = 0; t < T / 2; t++) { const a = item(1), b = item(-1); upd(a.map((v, k) => v - b[k]), 2); } }
  else { let prev = null, py = 0; for (let t = 0; t < T; t++) { const y = sched === 'blocked' ? (Math.floor(t / B) % 2 ? -1 : 1) : (t % 2 ? -1 : 1); const x = item(y);
    if (prev) { const d = x.map((v, k) => v - (prev[k] + sm * gauss(R))); const tgt = sched === 'random' ? (R() < 0.5 ? 0 : (R() < 0.5 ? 2 : -2)) : y - py; upd(d, tgt); } prev = x; py = y; } }
  const nw = Math.sqrt(w.reduce((a, v) => a + v * v, 0)); return nw > 0 ? Phi(w[0] * D / (Math.SQRT2 * nw)) : 0.5; }
const avg5 = (s, T, o) => { let a = 0; const N = 300; for (let i = 1; i <= N; i++) a += w05(s, T, Object.assign({ seed: i }, o || {})); return a / N; };
for (const T of [12, 24, 48, 96]) console.log(`T=${T}: ` + [['分块', 'blocked'], ['交错', 'interleaved'], ['并排', 'side'], ['乱给反馈', 'random']].map(([l, s]) => `${l} ${pct(avg5(s, T))}`).join(' | '));
console.log('memory blur (交错, T=48): ' + [0, 0.5, 1, 2].map(sm => `σm=${sm} ${pct(avg5('interleaved', 48, { sm }))}`).join(' | '));
console.log('block length (分块, T=48): ' + [2, 4, 6, 12].map(B => `B=${B} ${pct(avg5('blocked', 48, { B }))}`).join(' | '));
console.log('ceiling Φ(D/√2) =', pct(Phi(1 / Math.SQRT2)));

// ───────── W06 v2 — exposure: fluency gain minus satiation, on VISUAL material (Montoya 2017: inverted U for visual, not auditory) ─────────
// Liking of an item after m total exposures: L(m) = q·F(m) − β·m, F(m) = 1 − e^(−m/τ), τ = 5, β = 0.01 → peak m* = τ·ln(q/(βτ)) ≈ 15 for q = 1
// (Bornstein 1989 via Wikipedia [~]: peaks within 10–20 exposures). q = the item's own pull (q < 0: exposure only makes it less liked — Meskin 2013, C,
// "researchers' interpretation"). Two-painting choice (Cutting 2003, study 1 → 6): P(choose common) = 1/(1 + e^(−(L_common − L_rare)/s)), s = 0.571,
// prior exposures common 5 / rare 3 (示意) → 57%; classroom: rare +4, common +1 → ≈ 48%.
H('W06 v2 exposure curves + canon');
function L6(m, q) { const tau = 5, beta = 0.01; return q * (1 - Math.exp(-m / tau)) - beta * m; }
const peak6 = q => { let b = -1e9, bm = 0; for (let m = 0; m <= 300; m++) { const v = L6(m, q); if (v > b) { b = v; bm = m; } } return { m: bm, L: b }; };
for (const q of [1, 0.6, -0.3]) { const p = peak6(q); console.log(`q=${q}: L(1)=${f2(L6(1, q))} L(5)=${f2(L6(5, q))} L(15)=${f2(L6(15, q))} L(40)=${f2(L6(40, q))} L(80)=${f2(L6(80, q))}  peak at m=${p.m} (L=${f2(p.L)})`); }
function canon(Ec, Er, addC, addR, s) { const d = L6(Ec + addC, 1) - L6(Er + addR, 1); return 1 / (1 + Math.exp(-d / s)); }
console.log('Cutting: before classroom', pct(canon(5, 3, 0, 0, 0.571)), ' after (+1 common, +4 rare)', pct(canon(5, 3, 1, 4, 0.571)), ' rare +8:', pct(canon(5, 3, 1, 8, 0.571)));

// ───────── W10 diagnosticity: what a taste says about who has it (Berger & Heath 2007/2008) ─────────
// Insiders are a share b of people; a marker X is held by a share a_in of insiders, a_out of outsiders. P(insider | X) = b·a_in/(b·a_in + (1−b)·a_out).
H('W10 diagnosticity');
const diag = (b, ai, ao) => b * ai / (b * ai + (1 - b) * ao);
for (const [lab, b, ai, ao] of [['小圈子的标志', 0.1, 0.6, 0.02], ['外人学去一些', 0.1, 0.6, 0.1], ['外人学去很多', 0.1, 0.6, 0.3], ['人人都有', 0.1, 0.9, 0.9]]) {
  const p = diag(b, ai, ao); console.log(`${lab} b=${b} a_in=${ai} a_out=${ao}: P(圈内|X)=${pct(p)}  似然比 ${f2(ai / ao)}  持有者里外人占 ${pct(1 - p)}`); }

// ───────── W11 imitation + distinction vs pure random copying (Simmel; Berger & Le Mens 2009; Hahn & Bentley 2003) ─────────
// N = 300 agents, share b = 0.1 insiders. Each step every agent: with prob μ adopts a brand-new style; else copies the style of a random other agent.
// Distinction on: an insider whose current style is held mostly by outsiders (P(insider | style) < θ) abandons it for the style most held by insiders
// with diagnosticity ≥ θ, or invents one. Outsiders copy insiders' styles preferentially with weight λ (they imitate the visible circle).
// KPIs: steps between changes of the most popular style (turnover), lifetime of top styles, correlation between rise speed and lifetime.
H('W11 fashion cycles');
function w11(o) { const N = 300, nb = Math.round(N * o.b), R = lcg(o.seed); let next = 1; const st = new Array(N).fill(0);
  const tops = []; for (let t = 0; t < o.T; t++) {
    const cnt = new Map(), cin = new Map(); for (let i = 0; i < N; i++) { cnt.set(st[i], (cnt.get(st[i]) || 0) + 1); if (i < nb) cin.set(st[i], (cin.get(st[i]) || 0) + 1); }
    const ns = st.slice();
    for (let i = 0; i < N; i++) {
      if (R() < o.mu) { ns[i] = next++; continue; }
      if (o.dist && i < nb) { const d = (cin.get(st[i]) || 0) / cnt.get(st[i]); if (d < o.theta) { // abandon: pick an insider style still diagnostic, else invent
          let best = -1, bc = 0; for (const [s, c] of cin) { if (c / cnt.get(s) >= o.theta && c > bc) { bc = c; best = s; } } ns[i] = best >= 0 ? best : next++; } continue; }
      let j; if (o.dist && R() < o.lambda) j = Math.floor(R() * nb); else j = Math.floor(R() * N); ns[i] = st[j]; }
    for (let i = 0; i < N; i++) st[i] = ns[i];
    let top = -1, tc = 0; for (const [s, c] of cnt) if (c > tc) { tc = c; top = s; } tops.push(top); }
  let changes = 0; for (let t = 1; t < tops.length; t++) if (tops[t] !== tops[t - 1]) changes++; return { turnover: o.T / Math.max(1, changes), changes }; }
for (const [lab, o] of [['只有随机模仿', { dist: false }], ['模仿 + 区隔 θ=.3', { dist: true, theta: 0.3, lambda: 0.5 }], ['模仿 + 区隔 θ=.5', { dist: true, theta: 0.5, lambda: 0.5 }], ['区隔, 外人模仿更快 λ=.8', { dist: true, theta: 0.3, lambda: 0.8 }]]) {
  let tv = 0; const S = 10; for (let s = 1; s <= S; s++) tv += w11(Object.assign({ b: 0.1, mu: 0.01, T: 400, seed: s }, o)).turnover; console.log(`${lab}: 平均每 ${f2(tv / S)} 步换一次第一名`); }
// closed-form cycle (the widget's KPI): outsiders adopt the insiders' marker at rate α per step; insiders leave when P(in|X) < θ.
// a_out(t) = 1 − (1−α)^t, a_in = 1 ⇒ leave when b/(b + (1−b)a_out) < θ ⇔ a_out > m* = b(1−θ)/(θ(1−b)); T = ceil(ln(1−m*)/ln(1−α)).
for (const [b, th, a] of [[0.1, 0.2, 0.05], [0.1, 0.2, 0.2], [0.1, 0.5, 0.05], [0.2, 0.2, 0.05]]) { const ms = b * (1 - th) / (th * (1 - b)); const T = ms >= 1 ? Infinity : Math.ceil(Math.log(1 - ms) / Math.log(1 - a));
  console.log(`closed form b=${b} θ=${th} α=${a}: m*=${f3(ms)} → cycle ${T} 步`); }

// ───────── W12 judges: weights + noise (Ashton 2012; Hodgson 2009) ─────────
// Item has 2 attributes x1, x2 ~ N(0,1) iid. Judge j scores s = cos(φj)·x1 + sin(φj)·x2 + ε, ε ~ N(0, σ²). Two judges' angles differ by Δφ
// (Δφ = how differently they weigh the attributes = criterion disagreement).
// within-judge reliability = 1/(1+σ²); between-judge consensus = cos(Δφ)/(1+σ²). Competition = mean of J judges of one panel;
// gold = top 10%. P(gold at B | gold at A) by simulation over 4,000 items, two independent competitions with independent panels' noise.
H('W12 judges');
function w12(dphi, sig, J, seed) { const R = lcg(seed); const N = 4000; const xs = []; for (let i = 0; i < N; i++) xs.push([gauss(R), gauss(R)]);
  // panel A's judges sit at angle π/4 − Δφ/2, panel B's at π/4 + Δφ/2 (two competitions recruit judges with different standards)
  const panel = (side) => { const sc = []; for (let i = 0; i < N; i++) { let s = 0; for (let j = 0; j < J; j++) { const ph = Math.PI / 4 + side * dphi / 2; s += Math.cos(ph) * xs[i][0] + Math.sin(ph) * xs[i][1] + sig * gauss(R); } sc.push(s / J); } return sc; };
  const gold = sc => { const th = sc.slice().sort((a, b) => b - a)[Math.floor(N * 0.1)]; return sc.map(v => v > th); };
  const A = gold(panel(-1)), B = gold(panel(1)); let ga = 0, both = 0; for (let i = 0; i < N; i++) if (A[i]) { ga++; if (B[i]) both++; }
  return { within: 1 / (1 + sig * sig), between: Math.cos(dphi) / (1 + sig * sig), pGG: both / ga }; }
for (const [lab, dphi, sig, J] of [['标准一致、噪声小', 0, 0.3, 3], ['标准一致、噪声大', 0, 1.5, 3], ['标准不同、噪声小', Math.PI / 2, 0.3, 3], ['标准不同、噪声大', Math.PI / 2, 1.5, 3], ['噪声大、只有 1 位评委', 0, 1.5, 1], ['噪声大、9 位评委', 0, 1.5, 9]]) {
  const o = w12(dphi, sig, J, 12); console.log(`${lab} Δφ=${f2(dphi)} σ=${sig} J=${J}: 自己前后一致 ${f2(o.within)}  两人之间一致 ${f2(o.between)}  这里金奖、那里也金奖 ${pct(o.pGG)}`); }
console.log('pure chance (independent golds): 10.0%');

// ───────── W13 practice: can you see your own improvement? (binomial power) ─────────
// Before p0, after p1 (2AFC proportion correct), n trials each. One-sided two-proportion z test at α = .05; power by exact enumeration.
H('W13 power to see your own improvement');
function power13(p0, p1, n) { const pmf = (p) => { const a = []; for (let k = 0; k <= n; k++) a.push(Math.exp(lchoose(n, k) + k * Math.log(p) + (n - k) * Math.log(1 - p))); return a; };
  const A = pmf(p0), B = pmf(p1); let pow = 0; for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const pa = i / n, pb = j / n, pp = (i + j) / (2 * n); const se = Math.sqrt(pp * (1 - pp) * 2 / n); if (se > 0 && (pb - pa) / se > 1.6449) pow += A[i] * B[j]; } return pow; }
for (const n of [10, 20, 50, 100, 200, 300]) console.log(`60%→70%, n=${n} each: power ${pct(power13(0.6, 0.7, n))}   | 60%→80%: ${pct(power13(0.6, 0.8, n))}`);
{ const za = 1.6449, zb = 0.8416, p0 = 0.6, p1 = 0.7, pb = 0.65; const n = Math.ceil(Math.pow(za * Math.sqrt(2 * pb * (1 - pb)) + zb * Math.sqrt(p0 * (1 - p0) + p1 * (1 - p1)), 2) / Math.pow(p1 - p0, 2)); console.log('normal-approx n for 80% power, 60→70:', n); }
console.log('a single taster guessing in 2AFC, 10 trials, P(≥8 right) =', pct(binomTail(10, 8, 0.5)));

// ───────── W14 decomposition board: what a claimed "A is better by Δ" is made of ─────────
// claimed Δ = true (discriminable, purpose-relevant) + label shift + social shift + criterion difference + noise.
// Example: true 0.5, label 1.2 (W03 novice pleasantness-ish, scaled), social 0.8, criterion 0.7, noise sd 1.0 per judge.
// Toggles: 盲 removes label; 独立打分 removes social; 说清用途 removes criterion; n judges shrinks noise sd to 1/√n.
H('W14 decomposition');
function w14(t) { const parts = { true: 0.5, label: t.blind ? 0 : 1.2, social: t.indep ? 0 : 0.8, crit: t.purpose ? 0 : 0.7 }; const noise = 1.0 / Math.sqrt(t.n);
  const claim = parts.true + parts.label + parts.social + parts.crit; return { claim, aboutThing: parts.true / claim, noise, pSign: Phi(parts.true / noise) }; }
for (const [lab, t] of [['日常一句话', { blind: 0, indep: 0, purpose: 0, n: 1 }], ['只做盲品', { blind: 1, indep: 0, purpose: 0, n: 1 }], ['盲品 + 独立 + 说清用途', { blind: 1, indep: 1, purpose: 1, n: 1 }], ['再加 9 位评委', { blind: 1, indep: 1, purpose: 1, n: 9 }]]) {
  const o = w14(t); console.log(`${lab}: 说出来的差 ${f2(o.claim)}  其中关于东西本身 ${pct(o.aboutThing)}  噪声 sd ${f2(o.noise)}  P(判断方向对) ${pct(o.pSign)}`); }
