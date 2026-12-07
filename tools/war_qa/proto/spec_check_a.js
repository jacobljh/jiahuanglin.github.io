// spec_check_a.js — numeric prototypes of widgets W00–W05 for 《战争的逻辑》 (architect, 2026-12-07).
// Run: node tools/war_qa/proto/spec_check_a.js   (light; no lock needed)
'use strict';
const f = (x, d = 3) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d);
const pc = x => (x * 100).toFixed(1) + '%';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- shared engine pieces ----------
// (i) private information (Fearon 1995 risk–return trade-off): A proposes x = p + t; B's cost cB ~ U[lo, hi] is private.
// B accepts iff x <= p + cB. EU_A(t) = P(accept)(p+t) + P(reject)(p − cA). Interior optimum t* = (hi − cA)/2, clamped to [lo, hi].
function info(p, cA, lo, hi) {
  if (hi - lo < 1e-9) return { t: lo, war: 0, x: p + lo, eu: p + lo };
  let t = clamp((hi - cA) / 2, lo, hi);
  t = Math.min(t, 1 - p);                       // cannot demand more than the whole pie
  const war = clamp((t - lo) / (hi - lo), 0, 1);
  return { t, war, x: p + t, eu: (1 - war) * (p + t) + war * (p - cA) };
}
// (ii) commitment under shifting power (Fearon 1995 / Powell 2006, per-period form): A's win prob falls p0 → p1 = max(0, p0 − Δ) from tomorrow on.
// War value now (p0 − cA)/(1−δ); best credible peace 1 + δ(p1 − cA)/(1−δ). War iff δ·Δeff > (1−δ)(1 − p0 + cA).
function commit(p0, D, cA, d) {
  const Deff = Math.min(D, p0);
  const war = (p0 - cA) / (1 - d), peace = 1 + d * (Math.max(0, p0 - Deff) - cA) / (1 - d);
  return { Deff, war, peace, fight: war > peace + 1e-12, thr: (1 - d) / d * (1 - p0 + cA) };
}
// (iii) indivisibility: feasible splits are k evenly spaced points on [0,1] (k = Infinity → continuous), widened by side payments ±s.
function indiv(p, cA, cB, k, s) {
  const lo = p - cA, hi = p + cB;
  if (!isFinite(k)) return { ok: true };
  for (let j = 0; j < k; j++) { const g = j / (k - 1); if (g + s >= lo - 1e-12 && g - s <= hi + 1e-12) return { ok: true, g }; }
  return { ok: false };
}
const GRID = Array.from({ length: 1000 }, (_, i) => 0.05 + 0.9 * (i + 0.5) / 1000);   // 1000 disputes, p from 5% to 95%

// ---------- W00 谈不成的三个漏洞 (engine preview over 1000 disputes) ----------
function w00(o) {
  // o: c (total cost, split evenly), sigma (uncertainty about B's cost, 0..1), D (power shift), k (pieces), d = 0.9
  const cA = o.c / 2, cB = o.c / 2, d = 0.9;
  let sumInfo = 0, nCom = 0, nInd = 0, sumAll = 0;
  for (const p of GRID) {
    const pi = o.sigma > 0 ? info(p, cA, cB * (1 - o.sigma), cB * (1 + o.sigma)).war : 0;
    const pc_ = commit(p, o.D, cA, d).fight ? 1 : 0;
    const pd = indiv(p, cA, cB, o.k, 0).ok ? 0 : 1;
    sumInfo += pi; nCom += pc_; nInd += pd; sumAll += 1 - (1 - pi) * (1 - pc_) * (1 - pd);
  }
  const N = GRID.length;
  return { info: sumInfo / N, com: nCom / N, ind: nInd / N, all: sumAll / N };
}
console.log('== W00 谈不成的三个漏洞 (1000 场争端, p∈[5%,95%], δ=0.9)');
for (const [lab, o] of [
  ['三个漏洞都关 (c=0.2)', { c: 0.2, sigma: 0, D: 0, k: Infinity }],
  ['三个都关、代价极小 (c=0.02)', { c: 0.02, sigma: 0, D: 0, k: Infinity }],
  ['只开看不清 σ=1', { c: 0.2, sigma: 1, D: 0, k: Infinity }],
  ['只开信不过 Δ=0.2', { c: 0.2, sigma: 0, D: 0.2, k: Infinity }],
  ['只开分不开 k=2', { c: 0.2, sigma: 0, D: 0, k: 2 }],
  ['三个全开', { c: 0.2, sigma: 1, D: 0.2, k: 2 }],
  ['三个全开、代价翻倍 c=0.4', { c: 0.4, sigma: 1, D: 0.2, k: 2 }],
]) { const r = w00(o); console.log(`  ${lab}: 看不清 ${pc(r.info)} · 信不过 ${pc(r.com)} · 分不开 ${pc(r.ind)} · 合计 ${pc(r.all)}`); }

// ---------- W01 讨价还价区间 ----------
// u(x) = x^ρ for both (ρ<1 risk-averse). War: A gets p·u(1) − cA = p − cA. Range for A's share x:
// lower = (max(0,p−cA))^(1/ρ), upper = 1 − (max(0,1−p−cB))^(1/ρ). Status quo q: inside → nobody wants war; outside → a peaceful revision exists.
function w01(p, cA, cB, rho, q) {
  const lo = Math.pow(Math.max(0, p - cA), 1 / rho), hi = 1 - Math.pow(Math.max(0, 1 - p - cB), 1 / rho);
  const L = clamp(lo, 0, 1), H = clamp(hi, 0, 1);
  let sq = q < L ? `A 不满，要再拿 ${f(L - q, 2)}` : q > H ? `B 不满，要让 ${f(q - H, 2)}` : '现状就在区间里';
  return { L, H, w: H - L, sq };
}
console.log('\n== W01 讨价还价区间');
for (const [lab, a] of [
  ['势均力敌 p=.5 c=.1/.1 ρ=1 q=.5', [0.5, 0.1, 0.1, 1, 0.5]],
  ['一强一弱 p=.85 c=.1/.1 q=.5', [0.85, 0.1, 0.1, 1, 0.5]],
  ['打仗更惨 p=.5 c=.3/.3', [0.5, 0.3, 0.3, 1, 0.5]],
  ['都怕冒险 p=.5 c=.1/.1 ρ=.5', [0.5, 0.1, 0.1, 0.5, 0.5]],
  ['几乎不花代价 p=.5 c=.01/.01', [0.5, 0.01, 0.01, 1, 0.5]],
  ['一强一弱 + 都怕冒险 p=.85 ρ=.5 q=.5', [0.85, 0.1, 0.1, 0.5, 0.5]],
  ['代价不对称 p=.5 cA=.05 cB=.25', [0.5, 0.05, 0.25, 1, 0.5]],
]) { const r = w01(...a); console.log(`  ${lab}: 区间 [${f(r.L)}, ${f(r.H)}] 宽 ${f(r.w)} · ${r.sq}`); }
// is the range ever empty for c>0 and rho<=1? scan
let minW = 9; for (let p = 0.01; p < 1; p += 0.01) for (let rho = 0.3; rho <= 1.0001; rho += 0.05) { const r = w01(p, 0.02, 0.02, rho, 0.5); minW = Math.min(minW, r.w); }
console.log(`  扫描 p∈(0,1), ρ∈[0.3,1], c=.02/.02: 最窄区间宽 ${f(minW, 4)} (>0 → 永不为空)`);
// rho > 1 (risk-acceptant) can it close?
for (const rho of [1.5, 2, 3]) { const r = w01(0.5, 0.05, 0.05, rho, 0.5); console.log(`  爱冒险 ρ=${rho} p=.5 c=.05/.05: [${f(r.L)}, ${f(r.H)}] 宽 ${f(r.w)}`); }

// ---------- W02 私有信息：最优要价与战争风险 ----------
console.log('\n== W02 私有信息 (p=.5, cA=.2, B 的代价 cB ~ U[m(1−σ), m(1+σ)], m=.2)');
for (const sig of [0, 0.3, 0.6, 0.66, 0.7, 0.8, 1.0]) {
  const r = info(0.5, 0.2, 0.2 * (1 - sig), 0.2 * (1 + sig));
  const safe = 0.5 + 0.2 * (1 - sig);
  console.log(`  σ=${sig}: 最优要价 x*=${f(r.x)} 打起来 ${pc(r.war)} · 期望所得 ${f(r.eu)} vs 稳妥要价 ${f(safe)}`);
}
for (const cA of [0.05, 0.1, 0.2, 0.3, 0.4]) { const r = info(0.5, cA, 0, 0.4); console.log(`  σ=1, A 自己的代价 cA=${cA}: 要价 ${f(r.x)} 打起来 ${pc(r.war)}`); }
console.log(`  门槛 (cA=m): σ* = 2/3 = ${f(2 / 3)}；σ=1 时战争概率 = (1.5σ−1)/(2σ) = ${pc((1.5 - 1) / 2)}`);

// ---------- W03 让威胁可信：空口、烧钱与绑手 ----------
// Defender types: resolute (share π) values stake VH, would fight if challenged (war value wH = pD·VH − cD > 0);
// bluffer values VL, would back down (wL = pD·VL − cD < 0). Challenger: gain G if defender yields, cost −C if war.
// Challenger challenges iff posterior μ (resolute) < μ* = G/(G + C).
// Sinking cost k (paid up front by whoever signals): bluffer's gain from deterrence = VL; resolute's = VH − wH.
//   separating iff VL < k < VH − wH. Pooling (both signal) iff k <= VL; nobody signals iff k >= VH − wH.
// Tying hands a (paid only if you signal, are challenged, and then back down):
//   if a > −wL, a bluffer who ties hands would then fight → signal makes everyone who sends it resolute ex post.
//   Challenger misreads with prob ε (challenges anyway). War prob and expected burned cost computed.
function w03(o) {
  const { pi, VH, VL, pD, cD, G, C, mode, k, a, eps } = o;
  const wH = pD * VH - cD, wL = pD * VL - cD, mu = G / (G + C);
  let challenge, war, burned, regime;
  if (mode === 'talk') {
    regime = '空口：两种人都说「会打」，等于没说';
    challenge = pi < mu ? 1 : eps; war = challenge * pi; burned = 0;
  } else if (mode === 'sink') {
    if (k <= VL) { regime = '太便宜：两种人都付，照样分不开'; challenge = pi < mu ? 1 : eps; war = challenge * pi; burned = k; }
    else if (k < VH - wH) { regime = '分开了：只有强硬的人付'; challenge = eps * pi + (1 - pi) * 1; war = eps * pi; burned = pi * k; }
    else { regime = '太贵：谁也不付'; challenge = pi < mu ? 1 : eps; war = challenge * pi; burned = 0; }
  } else { // tie
    if (a > -wL) { regime = '绑住了：谁绑了手，被挑战就真打'; challenge = eps; war = eps; burned = 0; }
    else { regime = '绑得太松：虚张声势者被戳穿时宁可认罚'; challenge = pi < mu ? 1 : eps; war = challenge * pi; burned = challenge * (1 - pi) * a; }
  }
  return { mu, wH, wL, regime, challenge, war, burned };
}
console.log('\n== W03 让威胁可信 (π=.4 VH=1 VL=.4 pD=.5 cD=.3 G=.5 C=.5 → μ*=.5; ε=.1)');
const B3 = { pi: 0.4, VH: 1, VL: 0.4, pD: 0.5, cD: 0.3, G: 0.5, C: 0.5, eps: 0.1 };
for (const [lab, o] of [
  ['空口', { mode: 'talk' }], ['烧钱 k=.2', { mode: 'sink', k: 0.2 }], ['烧钱 k=.5', { mode: 'sink', k: 0.5 }], ['烧钱 k=.9', { mode: 'sink', k: 0.9 }],
  ['绑手 a=.05', { mode: 'tie', a: 0.05 }], ['绑手 a=.2', { mode: 'tie', a: 0.2 }], ['绑手 a=.2, ε=.3', { mode: 'tie', a: 0.2, eps: 0.3 }],
]) { const r = w03(Object.assign({}, B3, o)); console.log(`  ${lab}: ${r.regime} | wH=${f(r.wH, 2)} wL=${f(r.wL, 2)} | 被挑战 ${pc(r.challenge)} 打起来 ${pc(r.war)} 白烧 ${f(r.burned, 3)}`); }

// ---------- W04 承诺问题：预防性战争 ----------
console.log('\n== W04 承诺问题 (p0=.5, cA=.1)');
for (const d of [0.5, 0.8, 0.9, 0.95]) { const r = commit(0.5, 0, 0.1, d); console.log(`  δ=${d}: 开战门槛 Δ* = ${f(r.thr)}`); }
for (const D of [0, 0.03, 0.05, 0.06, 0.1, 0.2]) { const r = commit(0.5, D, 0.1, 0.9); console.log(`  δ=.9 Δ=${D}: 打的价值 ${f(r.war, 2)} vs 对方最多能许诺 ${f(r.peace, 2)} → ${r.fight ? '开战' : '不打'}`); }
for (const cA of [0.05, 0.1, 0.3]) console.log(`  δ=.9 p0=.5 cA=${cA}: Δ*=${f(commit(0.5, 0, cA, 0.9).thr)}`);
for (const p0 of [0.3, 0.5, 0.8]) console.log(`  δ=.9 cA=.1 p0=${p0}: Δ*=${f(commit(p0, 0, 0.1, 0.9).thr)}`);

// ---------- W05 不可分的赌注 ----------
function w05share(c, k, s, sacred) {
  let n = 0; for (const p of GRID) if (!indiv(p, c / 2, c / 2, k, sacred ? 0 : s).ok) n++; return n / GRID.length;
}
console.log('\n== W05 不可分的赌注 (1000 场争端；c = 双方代价合计)');
for (const [lab, a] of [
  ['可以随意切 c=.2', [0.2, Infinity, 0]], ['只能整个给 k=2 c=.2', [0.2, 2, 0]], ['只能整个给 c=.4', [0.4, 2, 0]],
  ['整个给 + 补偿 s=.1', [0.2, 2, 0.1]], ['整个给 + 补偿 s=.2', [0.2, 2, 0.2]], ['轮流坐庄 (k=11, 每段 10%)', [0.2, 11, 0]],
  ['切成 3 份', [0.2, 3, 0]], ['补偿 s=.2 但被视为侮辱 (神圣)', [0.2, 2, 0.2, true]],
]) console.log(`  ${lab}: 打起来 ${pc(w05share(...a))}`);
const r5 = indiv(0.5, 0.1, 0.1, 2, 0); console.log(`  单场 p=.5 c=.1/.1 k=2: ${r5.ok ? '可谈' : '谈不成'}；需要的补偿 = ${f(0.5 - 0.1, 2)}`);
