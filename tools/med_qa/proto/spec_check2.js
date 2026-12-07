// spec_check2.js — numeric prototypes for 《医学的逻辑》 widgets 07–12 (run: node tools/med_qa/proto/spec_check2.js)
'use strict';
const f = (x, d = 3) => Number(x.toFixed(d));
const out = (k, v) => console.log(k.padEnd(52), v);

// ───── 07 剂量：一室模型（虚构药 X，示意单位）─────
console.log('\n== 07 one-compartment PK (fictional drug)');
// C(t) = Σ_n (D/V)·e^{−k(t − nτ)}, k = ln2/t½, V = 1; window: effective ≥ MEC = 2, toxic ≥ MTC = 8 (示意). Optional loading dose = first dose × L.
function pk({ D = 3, tau = 8, th = 8, L = 1, T = 24 * 7, dt = 0.05, MEC = 2, MTC = 8 }) {
  const k = Math.LN2 / th; let C = 0, t = 0, nextDose = 0, first = true; let tIn = -1, tTox = -1, maxC = 0, n = 0; const series = [];
  while (t <= T + 1e-9) {
    if (t >= nextDose - 1e-9) { C += first ? D * L : D; first = false; nextDose += tau; n++; }
    if (tIn < 0 && C >= MEC) tIn = t; if (tTox < 0 && C >= MTC) tTox = t; if (C > maxC) maxC = C;
    series.push(C); C *= Math.exp(-k * dt); t += dt;
  }
  const R = 1 / (1 - Math.exp(-k * tau)), peakSS = D * R, troughSS = peakSS * Math.exp(-k * tau);
  return { R: f(R, 2), peakSS: f(peakSS, 2), troughSS: f(troughSS, 2), firstPeak: D * L, firstTrough: f(D * L * Math.exp(-k * tau), 2), tIn: f(tIn, 1), tTox: tTox < 0 ? 'never' : f(tTox, 1), maxC: f(maxC, 2), t90: f(3.32 * th, 1) };
}
for (const o of [{}, { th: 16 }, { th: 24 }, { L: 2 }, { tau: 12 }, { D: 6, tau: 16 }, { th: 4 }]) out(JSON.stringify(o), JSON.stringify(pk(o)));
out('fraction of steady state after 1..5 half-lives', [1, 2, 3, 4, 5].map(n => f(1 - 0.5 ** n, 3)).join(' '));

// ───── 08 罕见伤害 ─────
console.log('\n== 08 rare harms');
for (const [r, n] of [[1e-4, 5000], [1e-4, 1000], [1e-4, 30000], [1e-3, 3000], [1e-5, 5000]]) {
  const pAny = 1 - Math.pow(1 - r, n), need95 = Math.ceil(Math.log(0.05) / Math.log(1 - r));
  out(`rate ${r} trial n ${n}: P(≥1), P(0), rule-of-3 bound, n for 95%`, `${f(100 * pAny, 1)}%  ${f(100 * (1 - pAny), 1)}%  1/${Math.round(n / 3)}  ${need95}`);
}
for (const [r, N, b] of [[1e-4, 1e6, 0], [1e-4, 1e6, 1e-4], [1e-4, 1e6, 1e-3]]) {
  const ex = r * N, bg = b * N, z = bg > 0 ? ex / Math.sqrt(bg) : Infinity;
  out(`launch N ${N} rate ${r} background ${b}: drug-caused, background, excess/√bg`, `${ex} ${bg} ${isFinite(z) ? f(z, 1) : '∞'}`);
}

// ───── 09 突变选择窗 ─────
console.log('\n== 09 mutant selection window');
// net growth r_i(C) = g·(1 − x²)/(1 + x²), x = C/MIC_i (zero at C = MIC); logistic competition on total N (K = 1e10); MIC_S = 1, MIC_R = 8 (示意);
// start S = 1e9, R = 1e3; constant concentration C for 10 days, dt = 0.01 day; g = 2/day. "cleared" if total < 1 (or immune clears below 1e3 — option).
function msw({ C = 1, MICs = 1, MICr = 8, g = 2, K = 1e10, S0 = 1e9, R0 = 1e3, days = 10, dt = 0.01, costR = 0.1 }) {
  let S = S0, R = R0; const rate = (x, gg) => gg * (1 - x * x) / (1 + x * x);
  for (let t = 0; t < days; t += dt) {
    const N = S + R, crowd = Math.max(0, 1 - N / K);
    const rs = rate(C / MICs, g), rr = rate(C / MICr, g * (1 - costR));
    S += dt * S * (rs > 0 ? rs * crowd : rs); R += dt * R * (rr > 0 ? rr * crowd : rr);
    if (S < 1) S = 0; if (R < 1) R = 0;
  }
  const N = S + R; return { total: N.toExponential(2), Rfrac: N > 0 ? f(R / N, 4) : 'n/a', S: S.toExponential(1), R: R.toExponential(1) };
}
for (const C of [0, 0.5, 2, 4, 8, 16, 32]) out(`C = ${C}× MIC_S`, JSON.stringify(msw({ C })));

// ───── 10 疫苗 ─────
console.log('\n== 10 vaccines');
function finalSize(R) { if (R <= 1) return 0; let z = 0.5; for (let i = 0; i < 500; i++) z = 1 - Math.exp(-R * z); return z; }
function vacc({ R0 = 12, VE = 0.95, c = 0.8 }) {
  const p = VE * c, Reff = R0 * (1 - p), z = finalSize(Reff); // z = attack rate among the non-immune (all-or-nothing vaccine)
  const z0 = finalSize(R0);
  const riskUnvacc = z, riskVacc = (1 - VE) * z; // vaccinated: a fraction 1−VE remain susceptible and face attack rate z
  const infections = (1 - p) * z, averted = z0 - infections, perVacc = c > 0 ? averted / c : 0;
  const dc = 0.001, p2 = VE * (c + dc), inf2 = (1 - p2) * finalSize(R0 * (1 - p2)), marginal = (infections - inf2) / dc; // infections averted per extra vaccinated person
  return { thr: f(1 - 1 / R0, 3), needC: f(Math.min(9.99, (1 - 1 / R0) / VE), 3), Reff: f(Reff, 2), riskUnvacc: f(riskUnvacc, 3), riskVacc: f(riskVacc, 4), infections: f(infections, 3), avertedPerVacc: f(perVacc, 2), marginal: f(marginal, 2) };
}
for (const o of [{ c: 0 }, { c: 0.5 }, { c: 0.8 }, { c: 0.88 }, { c: 0.9 }, { c: 0.95 }, { R0: 3, VE: 0.9, c: 0.5 }, { R0: 3, VE: 0.9, c: 0.7 }, { R0: 3, VE: 0.9, c: 0.75 }, { R0: 1.5, VE: 0.6, c: 0.5 }]) out(JSON.stringify(o), JSON.stringify(vacc(o)));
// harm–benefit for an individual: serious harm per dose a, serious complication per infection s
for (const [a, s, risk] of [[1e-6, 1e-3, 0.9], [1e-6, 1e-3, 0.01], [1e-6, 1e-3, 0]]) out(`harm/dose ${a}, complication/infection ${s}, infection risk if unvaccinated ${risk}`, `averted complications per million vaccinated ${f(1e6 * risk * 0.95 * s, 1)} vs harms ${1e6 * a}`);

// ───── 11 生命表（Siler 风险：儿童 + 背景 + Gompertz）─────
console.log('\n== 11 life table');
// μ(x) = a1·e^{−b1 x} + c + a2·e^{b2 x}, b2 = ln2/8 (doubling ~8 yr, Gompertz), b1 = 1.0; integrate survival l(x) with step 0.05 to age 120.
function life({ a1 = 0.3, b1 = 1.0, c = 0.006, a2 = 5e-5, dbl = 8 }) {
  const b2 = Math.LN2 / dbl, dx = 0.05; let l = 1, x = 0, e0 = 0, l1 = -1, l5 = -1, l15 = -1, int15 = 0; const deaths = [];
  while (x < 120) { const mu = a1 * Math.exp(-b1 * x) + c + a2 * Math.exp(b2 * x); const lp = l; l = l * Math.exp(-mu * dx); e0 += (lp + l) / 2 * dx; if (x >= 15) int15 += (lp + l) / 2 * dx; x += dx; if (l1 < 0 && x >= 1) l1 = l; if (l5 < 0 && x >= 5) l5 = l; if (l15 < 0 && x >= 15) l15 = l; deaths.push([x, lp - l]); }
  let mode = 0, best = 0; for (const [xx, d] of deaths) if (xx > 10 && d > best) { best = d; mode = xx; }
  return { e0: f(e0, 1), imr: f(1000 * (1 - l1), 0), survive5: f(l5, 3), e15total: f(15 + int15 / l15, 1), modalDeathAge: f(mode, 0) };
}
for (const [lab, o] of [['past (a1 .35 c .012 a2 1e-4)', { a1: 0.35, c: 0.012, a2: 1e-4 }], ['past, child deaths cut 90%', { a1: 0.035, c: 0.012, a2: 1e-4 }], ['past, child cut + background /4', { a1: 0.035, c: 0.003, a2: 1e-4 }], ['rich today (a1 .005 c .0005 a2 4e-5) — USE THIS', { a1: 0.005, c: 0.0005, a2: 4e-5 }], ['rich today, old-age mortality halved (a2 2e-5)', { a1: 0.005, c: 0.0005, a2: 2e-5 }], ['(too long: a2 2.5e-5)', { a1: 0.005, c: 0.0005, a2: 2.5e-5 }], ['past, old-age only halved (a2 5e-5)', { a1: 0.35, c: 0.012, a2: 5e-5 }]]) out(lab, JSON.stringify(life(o)));

// ───── 12 替代终点 ─────
console.log('\n== 12 surrogate endpoints');
// outcome RR = exp(−β·Δ) × RR_off; β = ln(RR per 10 units)/10 ... parameterised as 'each 10 units lower ⇒ outcome risk ×(1 − m)'; baseline risk p0 over 5 yr.
function surrogate({ delta = 10, m = 0.25, rrOff = 1, p0 = 0.1 }) {
  const rrPath = Math.pow(1 - m, delta / 10), rr = rrPath * rrOff, per1000 = 1000 * p0 * (1 - rr);
  return { predictedRR: f(rrPath, 3), actualRR: f(rr, 3), eventsPrevented: f(per1000, 1) };
}
for (const [lab, o] of [['drug A: −10, on path', {}], ['drug B: −15, off-target ×1.3', { delta: 15, rrOff: 1.3 }], ['number off the path (m=0), −20', { delta: 20, m: 0 }], ['drug B, number off path', { delta: 15, m: 0, rrOff: 1.3 }], ['drug A at low risk p0 .01', { p0: 0.01 }]]) out(lab, JSON.stringify(surrogate(o)));
