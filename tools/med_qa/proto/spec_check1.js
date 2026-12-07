// spec_check1.js — numeric prototypes for 《医学的逻辑》 widgets 00–06 (run: node tools/med_qa/proto/spec_check1.js)
// Every number BIBLE §5 marks 「已核」 for lessons 00–06 comes from this file.
'use strict';
const f = (x, d = 3) => Number(x.toFixed(d));
function lcg(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const out = (k, v) => console.log(k.padEnd(46), v);

// ───── 00 医生的账本 ─────
console.log('\n== 00 doctor ledger');
function nPerGroup(p1, p2, za = 1.96, zb = 0.8416) { return Math.ceil((za + zb) ** 2 * (p1 * (1 - p1) + p2 * (1 - p2)) / (p1 - p2) ** 2); }
for (const [m0, d] of [[0.2, 0.05], [0.2, 0.02], [0.2, 0.10], [0.4, 0.05], [0.2, -0.05], [0.05, 0.05]]) {
  const n = nPerGroup(m0, m0 + d);
  out(`m0=${m0} δ=${d}: recovered-after-bleeding ${f(1 - m0 - d)} ; n/group`, `${n} ; years at 100 pts/yr (split) ${f(2 * n / 100, 1)}`);
}
// seeded simulation: doctor with comparison (half bled), 100 patients/yr; year when |diff| first exceeds 2 SE and stays so through year 30
function ledger(seed, m0, d, perYear, years) {
  const r = lcg(seed); let nb = 0, db = 0, nc = 0, dc = 0; const rows = []; let firstStable = -1;
  for (let y = 1; y <= years; y++) {
    for (let i = 0; i < perYear; i++) { const bled = i % 2 === 0; const p = bled ? m0 + d : m0; const dead = r() < p; if (bled) { nb++; db += dead; } else { nc++; dc += dead; } }
    const pb = db / nb, pc = dc / nc, se = Math.sqrt(pb * (1 - pb) / nb + pc * (1 - pc) / nc);
    rows.push({ y, pb, pc, se, sig: Math.abs(pb - pc) > 1.96 * se }); // two-sided, as in the w00 widget
  }
  for (let y = years; y >= 1; y--) { if (!rows[y - 1].sig) { firstStable = y + 1; break; } if (y === 1) firstStable = 1; }
  return { rows, firstStable: firstStable > years ? -1 : firstStable };
}
for (const [m0, dd] of [[0.2, 0.05], [0.2, 0.10], [0.2, -0.05], [0.2, 0.02]]) for (const seed of [1, 2, 3]) { const L = ledger(seed, m0, dd, 100, 40); process.stdout.write(`m0 ${m0} δ ${dd} `); out(`seed ${seed}: yr1 pb/pc, yr40 pb/pc, stable-sig from year`, `${f(L.rows[0].pb, 2)}/${f(L.rows[0].pc, 2)}  ${f(L.rows[39].pb, 3)}/${f(L.rows[39].pc, 3)}  ${L.firstStable}`); }

// ───── 01 自己拉回来的机器（PI 调节 + 能力上限）─────
console.log('\n== 01 regulated body');
function reg({ g = 0.3, h = 0.05, cap = 3, pulse = 0, pulseAt = 10, pulseLen = 1, sustained = 0, susFrom = 10, drug = 0, drugFrom = 20, drugTo = 80, T = 140 }) {
  let x = 0, I = 0; const xs = [];
  for (let t = 0; t < T; t++) {
    const d = (t >= pulseAt && t < pulseAt + pulseLen ? pulse : 0) + (t >= susFrom ? sustained : 0);
    const u = (t >= drugFrom && t < drugTo) ? drug : 0;
    let c = g * x + I; if (c > cap) c = cap; if (c < -cap) c = -cap;
    x = x + d + u - c; I = I + h * x; if (I > cap) I = cap; if (I < -cap) I = -cap;
    xs.push(x);
  }
  return xs;
}
function summary(xs, band = 1) { let mx = 0, iMax = 0; xs.forEach((v, i) => { if (Math.abs(v) > Math.abs(mx)) { mx = v; iMax = i; } }); let back = -1; for (let i = iMax; i < xs.length; i++) if (Math.abs(xs[i]) <= band) { let ok = true; for (let j = i; j < Math.min(xs.length, i + 10); j++) if (Math.abs(xs[j]) > band) ok = false; if (ok) { back = i - iMax; break; } } return { max: f(mx, 2), at: iMax, back }; }
out('pulse 5 (g .3 h .05):', JSON.stringify(summary(reg({ pulse: 5 }))));
out('pulse 5, weak regulator g .05 h .005:', JSON.stringify(summary(reg({ pulse: 5, g: 0.05, h: 0.005 }))));
{ const xs = reg({ sustained: 1.0 }); out('sustained 1.0 (< cap 3): x at 60, 139', `${f(xs[60], 2)} ${f(xs[139], 2)}`); }
{ const xs = reg({ sustained: 3.5 }); out('sustained 3.5 (> cap 3): x at 30, 60, 139', `${f(xs[30], 2)} ${f(xs[60], 2)} ${f(xs[139], 2)}`); }
{ const xs = reg({ drug: 2 }); const first = xs[20], end = xs[79], reb = Math.min(...xs.slice(80)); out('drug 2 from 20–80: x[20], x[79], min after stop', `${f(first, 2)} ${f(end, 3)} ${f(reb, 2)}`);
  out('  drug effect left at end (% of first-step push)', f(100 * end / 2, 1) + '%'); const peakEarly = Math.max(...xs.slice(20, 40)); out('  early peak x (t 20–40)', f(peakEarly, 2)); }
// oscillation check for pulse
{ const xs = reg({ pulse: 5 }); out('pulse undershoot min after peak', f(Math.min(...xs.slice(11)), 2)); }

// ───── 02 好转证言机 ─────
console.log('\n== 02 testimonial machine');
// symptom S_i(t) = A_i * (t/T_i) * exp(1 - t/T_i) + sigma * noise_i(t); people start remedy on day d (or on their worst day so far among days 1..d);
// judged w days later: "felt better" if S(d+w) (minus expectation bias b if took remedy, plus true effect e) < S(d) - margin
function testimonial({ N = 1000, seed = 7, d = 3, w = 3, sigma = 0.15, b = 0, e = 0, worst = false, chronic = false, margin = 0.05 }) {
  const r = lcg(seed); let better = 0, betterCtl = 0; let durSum = 0;
  for (let i = 0; i < N; i++) {
    const A = 0.8 + 0.4 * r(), T = 1.5 + 2 * r(); // peak day 1.5–3.5
    const noise = []; for (let t = 0; t <= 30; t++) noise.push(gauss(r));
    const noise2 = []; for (let t = 0; t <= 30; t++) noise2.push(gauss(r));
    const base = t => chronic ? 0.6 : A * (t / T) * Math.exp(1 - t / T);
    const S = (t, nz) => base(t) + sigma * nz[t];
    let start = d; if (worst) { let m = -1e9; for (let t = 1; t <= d; t++) if (S(t, noise) > m) { m = S(t, noise); start = t; } }
    const before = S(start, noise), after = S(start + w, noise) - b - e;
    if (after < before - margin) better++;
    let startC = d; if (worst) { let m = -1e9; for (let t = 1; t <= d; t++) if (S(t, noise2) > m) { m = S(t, noise2); startC = t; } }
    if (S(startC + w, noise2) < S(startC, noise2) - margin) betterCtl++;
    durSum += T * 3; // illustrative duration ≈ when base falls below ~0.25·A  (t/T·e^{1−t/T}=0.25 at t≈3.3T)
  }
  return { took: f(100 * better / N, 1), ctl: f(100 * betterCtl / N, 1), dur: f(durSum / N, 1) };
}
out('self-limiting, start day 3, w 3, useless:', JSON.stringify(testimonial({})));
out('self-limiting, start day 1 (early), useless:', JSON.stringify(testimonial({ d: 1 })));
out('self-limiting, start day 3, + expectation b .1:', JSON.stringify(testimonial({ b: 0.1 })));
out('chronic flat + noise, start any day, useless:', JSON.stringify(testimonial({ chronic: true })));
out('chronic flat + noise, start on worst day of 7:', JSON.stringify(testimonial({ chronic: true, worst: true, d: 7 })));
out('self-limiting, true effect e .15, start day 3:', JSON.stringify(testimonial({ e: 0.15 })));

// ───── 03 公平的比较（试验模拟器）─────
console.log('\n== 03 trial simulator');
const logit = p => Math.log(p / (1 - p)), expit = x => 1 / (1 + Math.exp(-x));
// patient severity z~N(0,1); baseline bad-outcome risk p = expit(a + b z); treatment multiplies odds? use risk ratio capped: p_t = min(0.99, RR * p)
// allocation: 'coin' P(treat)=0.5; 'doctor' P(treat)=expit(-c z) (healthier get it); 'hist' treated = this year's patients (z~N(0,1)), controls = earlier patients z~N(+delta,1)
// blinding off: unblinded assessor reclassifies a fraction q of treated-arm bad outcomes as good (borderline calls)
function trial({ seed = 1, N = 400, a = logit(0.25), bsev = 1.2, RR = 1, mode = 'coin', c = 1.5, delta = 0.6, unblind = false, q = 0.15 }) {
  const r = lcg(seed); let nt = 0, bt = 0, nc = 0, bc = 0;
  for (let i = 0; i < N; i++) {
    let z = gauss(r), treat;
    if (mode === 'coin') treat = r() < 0.5;
    else if (mode === 'doctor') treat = r() < expit(-c * z);
    else { treat = i < N / 2; if (!treat) z += delta; }
    const p0 = expit(a + bsev * z), p = treat ? Math.min(0.99, RR * p0) : p0;
    let bad = r() < p; const u = r();
    if (bad && treat && unblind && u < q) bad = false;
    if (treat) { nt++; bt += bad; } else { nc++; bc += bad; }
  }
  return { nt, nc, pt: bt / nt, pc: bc / nc, rr: (bt / nt) / (bc / nc) };
}
function many(opts, K = 200) { const rr = []; for (let s = 1; s <= K; s++) rr.push(trial(Object.assign({}, opts, { seed: s })).rr); rr.sort((x, y) => x - y); const mean = rr.reduce((p, v) => p + v, 0) / K; const looks = rr.filter(v => v < 0.8).length / K; const harm = rr.filter(v => v > 1.25).length / K; return { median: f(rr[K >> 1], 2), mean: f(mean, 2), p05: f(rr[Math.floor(K * 0.05)], 2), p95: f(rr[Math.floor(K * 0.95)], 2), looksBeneficial: f(100 * looks, 1) + '%', looksHarmful: f(100 * harm, 1) + '%' }; }
const avgRisk = (() => { const r = lcg(99); let s = 0; for (let i = 0; i < 200000; i++) s += expit(logit(0.25) + 1.2 * gauss(r)); return s / 200000; })();
out('population mean bad-outcome risk (a=logit .25, b=1.2)', f(avgRisk, 3));
for (const [lab, o] of [['coin RR1', { mode: 'coin' }], ['doctor c1.5 RR1', { mode: 'doctor' }], ['doctor c0.7 RR1', { mode: 'doctor', c: 0.7 }], ['hist δ.6 RR1', { mode: 'hist' }], ['coin RR1 unblinded', { mode: 'coin', unblind: true }], ['coin RR.7', { mode: 'coin', RR: 0.7 }], ['doctor RR1.3 (harmful)', { mode: 'doctor', RR: 1.3 }], ['coin RR1.3', { mode: 'coin', RR: 1.3 }], ['coin RR.7 N=100', { mode: 'coin', RR: 0.7, N: 100 }], ['coin RR.7 N=1600', { mode: 'coin', RR: 0.7, N: 1600 }]]) {
  const one = trial(Object.assign({ seed: 1 }, o));
  out(`${lab}: seed1 pt/pc/rr  |  200 runs`, `${f(one.pt * 100, 1)}%/${f(one.pc * 100, 1)}%/${f(one.rr, 2)} (n ${one.nt}/${one.nc})  |  ${JSON.stringify(many(o))}`);
}

// ───── 04 NNT ─────
console.log('\n== 04 NNT');
for (const [p0, rrr] of [[0.2, 0.3], [0.05, 0.3], [0.01, 0.3], [0.001, 0.3], [0.2, 0.5], [0.02, 0.5]]) { const arr = p0 * rrr; out(`p0 ${p0} RRR ${rrr}: ARR, NNT, per1000`, `${f(arr * 100, 2)}%  ${Math.ceil(1 / arr)}  ${f(arr * 1000, 1)}`); }
{ const p0 = 1 / 7000, rr = 2, ari = p0 * (rr - 1); out('p0 1/7000, RR 2: abs increase per 7000, NNH', `${f(ari * 7000, 2)}  ${Math.round(1 / ari)}`); }
{ const p0 = 0.2, rrr = 0.3, h = 0.01; out('p0 .2 RRR .3 harm 1%: benefited:harmed per 1000', `${f(p0 * rrr * 1000, 0)} : ${f(h * 1000, 0)}`); const p1 = 0.01; out('p0 .01 RRR .3 harm 1%: benefited:harmed per 1000', `${f(p1 * rrr * 1000, 0)} : ${f(h * 1000, 0)}`); }

// ───── 05 诊断（似然比）─────
console.log('\n== 05 diagnosis');
function post(prev, se, sp) { const lrp = se / (1 - sp), lrn = (1 - se) / sp, o = prev / (1 - prev); const op = o * lrp, on = o * lrn; return { ppv: op / (1 + op), npvMiss: on / (1 + on), lrp, lrn }; }
// 2026-12-07: the 73% symptomatic row was CNV; replaced by the Cochrane 2025 asymptomatic figures (se 55.0%, sp 99.5%; FACTS per-1000 example implies ~99.6%).
for (const [p, se, sp] of [[0.01, 0.9, 0.91], [0.3, 0.9, 0.91], [0.001, 0.9, 0.91], [0.005, 0.55, 0.996], [0.005, 0.55, 0.995], [0.3, 0.55, 0.996], [0.5, 0.9, 0.91]]) { const r = post(p, se, sp); out(`prev ${p} se ${se} sp ${sp}: PPV, P(dis|neg), LR+, LR−`, `${f(r.ppv * 100, 1)}%  ${f(r.npvMiss * 100, 2)}%  ${f(r.lrp, 1)}  ${f(r.lrn, 3)}`); }
{ const r1 = post(0.01, 0.9, 0.91); const r2 = post(r1.ppv, 0.9, 0.91); out('two independent positives from 1%:', f(r2.ppv * 100, 1) + '%'); }
{ const N = 10000, p = 0.01, se = 0.9, sp = 0.91; const D = N * p, tp = D * se, fp = (N - D) * (1 - sp); out('natural freq 10000 @1%: sick, TP, FP', `${D} ${tp} ${f(fp, 0)}`); }

// ───── 06 筛查 ─────
console.log('\n== 06 screening');
// per 1000 people over the programme: P progressive cancers (default 20). Without screening: all diagnosed at clinical onset, survival after clinical dx X ~ Exp(mean M) (quantile grid).
// With screening: fraction s detected early, lead time L ~ Exp(mean lam) (quantile grid, independent of X); a fraction b of screen-detected progressive cases is cured (never die of it).
// Overdiagnosed: O non-progressive lesions per 1000 found only by screening (all "survive"). Survival counted from date of diagnosis; deaths counted within 15 years of clinical onset.
function screening({ P = 20, M = 4, s = 0.7, lam = 2, b = 0, O = 6, horizon = 5 }) {
  const G = 200, q = i => (i + 0.5) / G; let surv0 = 0, dead0 = 0; let survS = 0, nS = 0, deadS = 0;
  for (let i = 0; i < G; i++) { const X = -M * Math.log(1 - q(i)); if (X > horizon) surv0++; if (X <= 15) dead0++; }
  surv0 /= G; dead0 = dead0 / G * P;
  // screening arm
  let survDet = 0, deadDet = 0;
  for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) { const X = -M * Math.log(1 - q(i)), L = -lam * Math.log(1 - q(j)); if (L + X > horizon) survDet++; if (X <= 15) deadDet++; }
  survDet /= G * G; deadDet = deadDet / (G * G);
  const det = s * P, notDet = (1 - s) * P;
  const cured = b * det;
  const deadScreen = notDet * dead0 / P + (det - cured) * deadDet;
  const survivorsAt5 = notDet * surv0 + (det - cured) * survDet + cured + O;
  const diagnosed = P + O;
  return { survNo: f(100 * surv0, 1), survScreen: f(100 * survivorsAt5 / diagnosed, 1), deathsNo: f(dead0, 2), deathsScreen: f(deadScreen, 2), diagnosedNo: P, diagnosedScreen: diagnosed, overdx: O };
}
for (const o of [{}, { O: 0 }, { b: 0.2 }, { b: 0.2, O: 0 }, { lam: 0.5 }, { b: 0, O: 15 }]) out(JSON.stringify(o), JSON.stringify(screening(o)));
