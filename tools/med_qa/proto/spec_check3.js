// spec_check3.js — numeric prototypes for 《医学的逻辑》 widgets 13–18 (run: node tools/med_qa/proto/spec_check3.js)
'use strict';
const f = (x, d = 3) => Number(x.toFixed(d));
const out = (k, v) => console.log(k.padEnd(52), v);
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }

// ───── 11 calibration addendum (rich-country preset) ─────
console.log('\n== 11 calibration addendum');
function life({ a1 = 0.3, b1 = 1.0, c = 0.006, a2 = 5e-5, dbl = 8 }) { const b2 = Math.LN2 / dbl, dx = 0.05; let l = 1, x = 0, e0 = 0; while (x < 120) { const mu = a1 * Math.exp(-b1 * x) + c + a2 * Math.exp(b2 * x); const lp = l; l *= Math.exp(-mu * dx); e0 += (lp + l) / 2 * dx; x += dx; } return f(e0, 1); }
for (const a2 of [2.5e-5, 4e-5, 5e-5, 6e-5]) out(`rich: a1 .005 c .0005 a2 ${a2}`, life({ a1: 0.005, c: 0.0005, a2 }));

// ───── 13 癌症：多阶段模型（Armitage–Doll 型）─────
console.log('\n== 13 multistage');
// incidence I(t) ∝ u1·u2·…·uk · t^{k−1}/(k−1)!  (small-rate approximation); ratio between ages is (t2/t1)^{k−1}; doubling age step: t·(2^{1/(k−1)} − 1)
for (const k of [1, 2, 4, 6, 7]) {
  const r7040 = Math.pow(70 / 40, k - 1), r8050 = Math.pow(80 / 50, k - 1), dbl60 = k > 1 ? 60 * (Math.pow(2, 1 / (k - 1)) - 1) : Infinity;
  out(`k=${k}: I(70)/I(40), I(80)/I(50), years to double at 60`, `${f(r7040, 1)}  ${f(r8050, 1)}  ${isFinite(dbl60) ? f(dbl60, 1) : '∞'}`);
}
for (const [lab, mult] of [['one stage ×2', [2, 1, 1, 1, 1, 1]], ['all six stages ×2', [2, 2, 2, 2, 2, 2]], ['one stage ×10', [10, 1, 1, 1, 1, 1]]]) out(`k=6, ${lab}: incidence ×`, mult.reduce((a, b) => a * b, 1));
// exact check of approximation with a Monte-Carlo-free formula: P(all k events by t) with rates u (sequential) = Erlang CDF; for small u the density ≈ u^k t^{k−1}/(k−1)!
{ const u = 0.02, k = 6; const erlangPdf = t => Math.pow(u, k) * Math.pow(t, k - 1) * Math.exp(-u * t) / 120; out('Erlang pdf ratio 70/40 (u .02, k 6) vs power law', `${f(erlangPdf(70) / erlangPdf(40), 2)} vs ${f(Math.pow(70 / 40, 5), 2)}`); }

// ───── 14 混杂能解释多少（Cornfield / 偏倚因子 / E 值）─────
console.log('\n== 14 confounding bias factor');
// bias factor B = (p1(RR_CD − 1) + 1)/(p0(RR_CD − 1) + 1); adjusted RR = RR_obs / B; E-value = RR + sqrt(RR(RR − 1)) (VanderWeele & Ding 2017 — check FACTS before naming)
const E = rr => rr >= 1 ? rr + Math.sqrt(rr * (rr - 1)) : 1 / rr + Math.sqrt((1 / rr) * (1 / rr - 1));
for (const [rr, p1, p0, rcd] of [[10, 0.5, 0.25, 2], [10, 0.9, 0.1, 5], [10, 0.95, 0.05, 20], [1.3, 0.5, 0.25, 2], [1.3, 0.6, 0.3, 3], [0.6, 0.3, 0.6, 2.5]]) {
  const B = (p1 * (rcd - 1) + 1) / (p0 * (rcd - 1) + 1);
  out(`RR ${rr}, confounder prev ${p1}/${p0}, RR_CD ${rcd}: B, adjusted RR, E`, `${f(B, 2)}  ${f(rr / B, 2)}  ${f(E(rr), 2)}`);
}
// max bias with prevalence 1 vs 0: B_max = RR_CD  → to explain RR fully need RR_CD ≥ RR (Cornfield): and both ≥ E jointly
out('Cornfield: p1=1, p0=0 → B = RR_CD; explains RR 10 only if RR_CD ≥ 10', 'ok');

// ───── 15 漏斗图与发表偏倚（修订版：小试验 + 按方向与显著性分级发表）─────
console.log('\n== 15 funnel & publication bias (revised)');
// v1 of this spec (sizes 40..4000, publish iff significant or with prob q) barely moved the pooled estimate: big trials dominate and
// under the null almost nothing is significant. Revised: K = 40 trials, per-arm n log-uniform 10..400, se = sqrt(2/n) (standardised
// effect, 示意); P(publish) = 1 if z > 1.96; q if 0 < z ≤ 1.96 (positive, not significant); q² if z ≤ 0 (negative). Fixed-effect pooling.
function funnel({ K = 40, theta = 0, q = 0.5, seed = 3, nlo = 10, nhi = 400 }) {
  const r = lcg(seed); const all = [], pub = [];
  for (let i = 0; i < K; i++) { const n = Math.round(nlo * Math.pow(nhi / nlo, r())), se = Math.sqrt(2 / n), est = theta + se * gauss(r); const z = est / se; const pp = z > 1.96 ? 1 : (z > 0 ? q : q * q); const t = { n, se, est }; all.push(t); if (r() < pp) pub.push(t); }
  const pool = a => { let w = 0, s = 0; for (const t of a) { const wi = 1 / (t.se * t.se); w += wi; s += wi * t.est; } return { est: s / w, se: Math.sqrt(1 / w) }; };
  const A = pool(all), P = pub.length ? pool(pub) : { est: NaN, se: NaN };
  return { published: pub.length, pooledAll: A.est, zAll: A.est / A.se, pooledPub: P.est, zPub: P.est / P.se };
}
for (const [th, q] of [[0, 1], [0, 0.5], [0, 0.3], [0, 0.1], [0.1, 1], [0.1, 0.5], [0.1, 0.3]]) {
  let sigPub = 0, sigAll = 0, inflate = 0, nPub = 0; const K = 400;
  for (let s = 1; s <= K; s++) { const F = funnel({ theta: th, q, seed: s }); if (F.zPub > 1.96) sigPub++; if (F.zAll > 1.96) sigAll++; inflate += F.pooledPub; nPub += F.published; }
  out(`θ ${th} q ${q}: P(meta of published sig), P(meta of all sig), mean pooled(pub), mean #pub`, `${f(100 * sigPub / K, 1)}%  ${f(100 * sigAll / K, 1)}%  ${f(inflate / K, 3)}  ${f(nPub / K, 1)}`);
}
{ const F = funnel({ seed: 2, q: 0.5 }); out('seed 2, θ 0, q .5 (the widget default): #pub, pooled all/z, pooled pub/z', `${F.published}  ${f(F.pooledAll, 3)}/${f(F.zAll, 2)}  ${f(F.pooledPub, 3)}/${f(F.zPub, 2)}`); }

// ───── 16 一个病人：手术还是观察（修订版：手术死亡率随年龄翻倍）─────
console.log('\n== 16 operate or wait (revised)');
// v1 (fixed operative mortality) never made surgery wrong for the old: break-even was 1.5 yr at every age. Revised: operative mortality
// m(age) = m50 · 2^{(age − 50)/10} (doubles per decade, 示意, capped 90%); background hazard c + a2·e^{b2 x} (lesson 11 rich preset a2 = 4e-5);
// disease hazard h0 (watch) / h1 (after surgery); quality weight qS after surgery. Expected (quality-adjusted) life-years to 110.
function decide({ age = 60, m50 = 0.01, h0 = 0.03, h1 = 0.01, qS = 1, c = 0.0005, a2 = 4e-5, dbl = 8 }) {
  const m = Math.min(0.9, m50 * Math.pow(2, (age - 50) / 10)), b2 = Math.LN2 / dbl, dx = 0.05; let lw = 1, ls = 1 - m, x = age, LYw = 0, LYs = 0;
  while (x < 110) { const mb = c + a2 * Math.exp(b2 * x); const lw2 = lw * Math.exp(-(mb + h0) * dx), ls2 = ls * Math.exp(-(mb + h1) * dx); LYw += (lw + lw2) / 2 * dx; LYs += (ls + ls2) / 2 * dx; lw = lw2; ls = ls2; x += dx; }
  return { opMort: f(100 * m, 1) + '%', LYwatch: f(LYw, 2), LYsurg: f(LYs, 2), gain: f(LYs - LYw, 2), qalyGain: f(LYs * qS - LYw, 2), breakEvenYears: f(Math.log(1 / (1 - m)) / (h0 - h1), 1) };
}
for (const o of [{ age: 50 }, { age: 60 }, { age: 70 }, { age: 80 }, { age: 85 }, { age: 90 }, { age: 60, qS: 0.95 }, { age: 80, qS: 0.95 }, { age: 80, m50: 0.02 }, { age: 85, h0: 0.06 }]) out(JSON.stringify(o), JSON.stringify(decide(o)));

// ───── 17 一群人的账：预算分配 ─────
console.log('\n== 17 budget allocation');
// fictional menu (示意): cost per patient (万元), QALYs gained per patient, eligible patients
const MENU = [
  { k: 'A 一种便宜的预防针', cost: 0.05, q: 0.02, n: 100000 },
  { k: 'B 一种常见手术', cost: 3, q: 1.5, n: 2000 },
  { k: 'C 一种慢病药（一年）', cost: 1, q: 0.15, n: 20000 },
  { k: 'D 一种昂贵的新药', cost: 60, q: 1.2, n: 100 },
  { k: 'E 一种筛查项目', cost: 0.2, q: 0.01, n: 50000 },
  { k: 'F 一种罕见病基因疗法', cost: 1500, q: 8, n: 5 },
];
MENU.forEach(m => m.icer = m.cost / m.q);
console.log(MENU.map(m => `${m.k}: ICER ${f(m.icer, 2)} 万元/QALY, total cost ${f(m.cost * m.n, 0)} 万元, total QALY ${f(m.q * m.n, 0)}`).join('\n'));
function allocate(budget, order) { let left = budget, Q = 0, people = 0, last = null; const funded = []; for (const m of order) { const can = Math.min(m.n, Math.floor(left / m.cost)); if (can <= 0) continue; left -= can * m.cost; Q += can * m.q; people += can; funded.push(`${m.k.slice(0, 1)}×${can}`); last = m; } return { QALY: f(Q, 0), people, left: f(left, 0), funded: funded.join(' '), lastICER: last ? f(last.icer, 2) : null }; }
for (const B of [20000, 40000, 60000]) {
  const byIcer = [...MENU].sort((a, b) => a.icer - b.icer);
  const rescue = [MENU[5], MENU[3], ...byIcer.filter(m => m !== MENU[5] && m !== MENU[3])];
  out(`budget ${B} 万元, cheapest-QALY-first`, JSON.stringify(allocate(B, byIcer)));
  out(`budget ${B} 万元, rescue (F, D first)`, JSON.stringify(allocate(B, rescue)));
}
{ const icerNew = 10, opp = 1.3; out('drug at 10 万/QALY when displaced care buys QALY at 1.3 万: QALYs lost elsewhere per QALY gained', f(icerNew / opp, 1)); }

// ───── 18 收官：新闻解码器 ─────
console.log('\n== 18 headline decoder');
for (const [lab, p0, rr] of [['risk halved, baseline 2 in 1000', 0.002, 0.5], ['risk halved, baseline 20%', 0.2, 0.5], ['risk +30% (observational), baseline 1%', 0.01, 1.3], ['risk −20%, baseline 10%', 0.1, 0.8]]) {
  const d = p0 * (rr - 1); out(lab, `abs change per 1000 ${f(1000 * d, 2)}, NNT/NNH ${Math.round(Math.abs(1 / d))}, E-value ${f(E(rr), 2)}`);
}
