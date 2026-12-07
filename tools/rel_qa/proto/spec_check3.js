// spec_check3.js — numeric prototypes for widgets 14–18. node tools/rel_qa/proto/spec_check3.js
'use strict';
const f2 = x => x.toFixed(2), f1 = x => x.toFixed(1), pc = x => (x * 100).toFixed(1) + '%';

console.log('=== W14 宗教市场：供给派玩具 ===');
// tastes x~U[0,1]; n firms evenly spaced; a person participates with prob D * e * fit(dist), fit = max(0, 1 - dist/δ)
// effort e: subsidised monopoly e = e0; competitive firm e = e0 + (1-e0)(1 - 1/n) ; regulation ρ caps entrants (n_eff = 1 + (n-1)(1-ρ))
function w14(n, D, delta, e0, rho, M = 2000) {
  const nEff = Math.max(1, Math.round(1 + (n - 1) * (1 - rho)));
  const e = nEff === 1 ? e0 : e0 + (1 - e0) * (1 - 1 / nEff);
  let s = 0; for (let i = 0; i < M; i++) { const x = (i + 0.5) / M; let dmin = 1; for (let j = 0; j < nEff; j++) { const pos = (j + 0.5) / nEff; dmin = Math.min(dmin, Math.abs(x - pos)); } s += Math.max(0, 1 - dmin / delta); }
  const fit = s / M; return { nEff, e, fit, part: D * e * fit, hhi: 1 / nEff };
}
for (const D of [0.8, 0.4]) for (const rho of [0, 1]) console.log(`D=${D} 管制=${rho}:`, [1, 2, 3, 5, 8].map(n => { const x = w14(n, D, 0.35, 0.4, rho); return `n=${n}: part ${pc(x.part)} (fit ${f2(x.fit)} e ${f2(x.e)})`; }).join(' | '));

console.log('\n=== W15 新宗教：沿着关系网长大 ===');
// N_{t+1} = N_t + N_t*k*(1-ins)*p*(1 - N_t/P) + cold*(P - N_t) - a*N_t
function w15(o, Y = 50) { let N = o.N0; const tr = [N]; let viaTie = 0, viaCold = 0;
  for (let t = 0; t < Y; t++) { const tie = N * o.k * (1 - o.ins) * o.p * (1 - N / o.P), cold = o.cold * (o.P - N); viaTie += tie; viaCold += cold; N = Math.max(0, N + tie + cold - o.a * N); tr.push(N); }
  const dec = tr.length > 11 ? Math.pow(tr[10] / tr[0], 1) - 1 : 0; return { N, tr, dec, tieShare: viaTie / (viaTie + viaCold || 1) }; }
const b15 = { N0: 50, k: 8, ins: 0.3, p: 0.012, cold: 1e-7, a: 0.03, P: 1e7 };
for (const [nm, o] of [['默认', b15], ['高流失 a=.10', { ...b15, a: 0.10 }], ['封闭 ins=.8', { ...b15, ins: 0.8 }], ['只靠陌生人 k=0 cold=1e-6', { ...b15, k: 0, cold: 1e-6 }], ['开放 ins=0', { ...b15, ins: 0 }]]) {
  const r = w15(o); console.log(nm.padEnd(22), 'yr10', Math.round(r.tr[10]), 'yr30', Math.round(r.tr[30]), 'yr50', Math.round(r.N), 'per-decade growth (first)', pc(r.dec), 'via ties', pc(r.tieShare));
}
console.log('annual 3.4% => decade', pc(Math.pow(1.034, 10) - 1), '; 40%/decade => annual', pc(Math.pow(1.4, 0.1) - 1));

console.log('\n=== W16 一代换一代 ===');
// s' = s^2*π2 + 2s(1-s)*π1 + (1-s)^2*π0 ; fertility tilt f (religious couples' extra children share) ; individual drift d per decade of adult life
function w16(o) { const cohorts = []; let s = o.s0; for (let c = 0; c < 13; c++) { cohorts.push(s); // cohort born 1880 + 10c (generation = 30y, so interpolate)
    const s2 = s * s, s1 = 2 * s * (1 - s), s0 = (1 - s) * (1 - s); const w2 = s2 * (1 + o.f), w1 = s1 * (1 + o.f / 2), w0 = s0; const tot = w2 + w1 + w0;
    const next = (w2 * o.p2 + w1 * o.p1 + w0 * o.p0) / tot; s = s + (next - s) / 3; } // generation of 30y spread over three decades
  const shareAt = Y => { let num = 0, den = 0; for (let c = 0; c < cohorts.length; c++) { const born = 1880 + 10 * c, age = Y - born; if (age >= 20 && age <= 80) { const drift = o.d * (age - 20) / 10; num += Math.min(1, Math.max(0, cohorts[c] + drift)); den++; } } return num / den; };
  return { cohorts, s1960: shareAt(1960), s1990: shareAt(1990), s2020: shareAt(2020), s2040: shareAt(2040) }; }
const b16 = { s0: 0.9, p2: 0.8, p1: 0.4, p0: 0.03, f: 0, d: 0 };
for (const [nm, o] of [['默认 π2=.8', b16], ['英国式 π2=.5 π1=.25', { ...b16, p2: 0.5, p1: 0.25 }], ['传得很稳 π2=.95 π1=.6', { ...b16, p2: 0.95, p1: 0.6 }], ['多生 f=.5', { ...b16, f: 0.5 }], ['成年后人人略减 d=-.02', { ...b16, d: -0.02 }]]) {
  const r = w16(o); console.log(nm.padEnd(22), 'cohorts', r.cohorts.map(v => (v * 100).toFixed(0)).join(' '), '| adults 1960', pc(r.s1960), '1990', pc(r.s1990), '2020', pc(r.s2020), '2040', pc(r.s2040));
}

console.log('\n=== W17 神圣价值：加钱 vs 象征让步 ===');
// non-absolutist utility u0~U[-1,0.5] + β m ; absolutist u0~U[-1.5,0] − λ m + γ s ; support iff u>=0
function supp(lo, hi, shift) { const thr = -shift; return Math.max(0, Math.min(1, (hi - thr) / (hi - lo))); }
function w17(a, m, s, beta = 0.5, lam = 0.3, gam = 0.6) { const non = supp(-1, 0.5, beta * m), abs = supp(-1.5, 0, -lam * m + gam * s); return { non, abs, tot: (1 - a) * non + a * abs }; }
for (const a of [0.2, 0.5, 0.8]) console.log(`a=${a}:`, [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]].map(([m, s]) => `m${m}s${s}: ${pc(w17(a, m, s).tot)} (abs ${pc(w17(a, m, s).abs)})`).join(' '));
for (const a of [0.2, 0.5, 0.8]) { let best = { m: 0, v: -1 }; for (let m = 0; m <= 2.0001; m += 0.05) { const v = w17(a, m, 0).tot; if (v > best.v) best = { m, v }; } console.log(`a=${a}: best money (no symbol) m=${best.m.toFixed(2)} support ${pc(best.v)}`); }

console.log('\n=== W18 收官：世俗制度替代神的担保 ===');
// need for trust T = scale factor; secular supply S (rule of law 0..1); insecurity I (0..1).
// religious commitment r* = clamp( (T*(1-S) + 0.5*I - c)/(1) ... ) simple: r = clamp(0,1, a1*(1-S) + a2*I - c)
function w18(S, I, c = 0.1, a1 = 0.7, a2 = 0.5) { const r = Math.max(0, Math.min(1, a1 * (1 - S) + a2 * I - c)); const trust = Math.min(1, S + r * (1 - S) * 0.8); return { r, trust, relShare: trust > 0 ? r * (1 - S) * 0.8 / trust : 0 }; }
for (const [nm, a] of [['弱国家、不安全', [0.2, 0.8]], ['强国家、安全', [0.9, 0.1]], ['强国家、不安全', [0.9, 0.7]], ['弱国家、安全', [0.2, 0.2]]]) { const x = w18(...a); console.log(nm.padEnd(12), 'religiosity', pc(x.r), 'trust among strangers', pc(x.trust), 'share of trust from religion', pc(x.relShare)); }
