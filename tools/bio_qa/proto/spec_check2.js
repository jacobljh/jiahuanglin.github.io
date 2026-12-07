// spec_check2.js — numeric prototypes of the widget models for lessons 08–14 of 《生命的逻辑》.
// Run: node tools/bio_qa/proto/spec_check2.js   (light; single process)
'use strict';
function LCG(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { const u1 = Math.max(r(), 1e-12), u2 = r(); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); }
const out = (...a) => console.log(...a);
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
const vari = a => { const m = mean(a); return a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length; };

// ───────── W08 heritability: P = G + E (+ γ·G·E) ─────────
out('\n=== W08 遗传力的三个陷阱 ===');
function herit({ sg, se, shift, gxe, twoGroups, n = 2000, seed = 99 }) {
  const r = LCG(seed); const G = [], E = [], P = [], grp = [];
  for (let i = 0; i < n; i++) { const g = sg * gauss(r); const gi = twoGroups ? (i % 2) : 0; const e = se * gauss(r) + (twoGroups ? (gi ? shift : 0) : 0); G.push(g); E.push(e); P.push(g + e + gxe * g * e); grp.push(gi); }
  const h2 = vari(G) / vari(P);
  const res = { h2 };
  if (twoGroups) { const P0 = P.filter((_, i) => grp[i] === 0), P1 = P.filter((_, i) => grp[i] === 1); const G0 = G.filter((_, i) => grp[i] === 0), G1 = G.filter((_, i) => grp[i] === 1); res.gap = mean(P1) - mean(P0); res.ggap = mean(G1) - mean(G0); res.h2within = vari(G0) / vari(P0); }
  else { // whole population moved by `shift` (e.g. better nutrition): new mean − old mean, in SD of old P
    res.meanShiftSD = shift / Math.sqrt(vari(P)); }
  return res;
}
let x;
x = herit({ sg: 2, se: 1, shift: 0, gxe: 0 }); out(`Var G=4, Var E=1: h²=${x.h2.toFixed(2)} (theory 0.80)`);
x = herit({ sg: 2, se: 1, shift: 3, gxe: 0 }); out(`… then every environment improves by +3 units: mean shifts ${x.meanShiftSD.toFixed(2)} SD while h² stays ${x.h2.toFixed(2)}`);
x = herit({ sg: 2, se: 2, shift: 0, gxe: 0 }); out(`unequal environment Var E=4: h²=${x.h2.toFixed(2)}; equalise to Var E=1: ${herit({ sg: 2, se: 1, shift: 0, gxe: 0 }).h2.toFixed(2)}; to Var E=0.25: ${herit({ sg: 2, se: 0.5, shift: 0, gxe: 0 }).h2.toFixed(2)}`);
x = herit({ sg: 2, se: 0.3, shift: 3, gxe: 0, twoGroups: true }); out(`Lewontin seeds (same seed mix, two soils, soil gap 3): within-group h²=${x.h2within.toFixed(2)}, between-group phenotype gap=${x.gap.toFixed(2)}, genetic gap=${x.ggap.toFixed(3)} → the gap is 100% environmental`);
x = herit({ sg: 2, se: 1, shift: 0, gxe: 0.5 }); out(`G×E γ=0.5: Var G / Var P = ${x.h2.toFixed(2)}; per-person "share" undefined: a +1 G change adds 1+0.5·e which depends on e`);

// ───────── W09 (exemplar) selection with Beverton–Holt crowding ─────────
out('\n=== W09 1% 的优势要多久 ===');
function sweep(s, p0, p1) { return Math.log((p1 / (1 - p1)) / (p0 / (1 - p0))) / Math.log(1 + s); }
for (const s of [0.001, 0.01, 0.05, 0.1, 0.5]) out(`s=${s}: 1%→99% in ${sweep(s, 0.01, 0.99).toFixed(0)} gens; 1%→50% ${sweep(s, 0.01, 0.5).toFixed(0)}; 1/10000→99% ${sweep(s, 1e-4, 0.99).toFixed(0)}`);
{ // discrete simulation check incl. density regulation: N' = Σ n_i·w_i·λ(N), λ(N)=R0/(1+(R0−1)N/K)
  const R0 = 2, K = 10000, s = 0.01; let nA = 99, nB = 1, g = 0, born = 0;
  while (nB / (nA + nB) < 0.99 && g < 5000) { const N = nA + nB, lam = R0 / (1 + (R0 - 1) * N / K); born += (nA + nB) * R0; nA = nA * lam; nB = nB * (1 + s) * lam; g++; }
  out(`sim R0=2 K=1e4 s=1% from 1/100: reaches 99% at gen ${g}; total N=${(nA + nB).toFixed(0)}; cumulative births ≈ ${born.toExponential(2)}`);
  out(`one-generation change at p=1%: Δp = s·p(1−p)/(1+sp) = ${(0.01 * 0.01 * 0.99 / 1.0001 * 100).toFixed(4)} percentage points`);
}
for (const [lab, gt] of [['大肠杆菌 20 分钟', 20 / 60 / 24 / 365], ['小鼠 约 0.5 年（示意）', 0.5], ['人 约 27 年', 27]]) out(`${lab}: 924 gens = ${(sweep(0.01, 0.01, 0.99) * gt).toPrecision(3)} 年 (= ${(sweep(0.01, 0.01, 0.99) * gt * 365).toPrecision(3)} 天)`);
out(`breeder's equation R = h²·S: h²=0.8, S=+2 cm → R=+1.6 cm per generation`);

// ───────── W10 Wright–Fisher (haploid) ─────────
out('\n=== W10 运气 vs 优势 ===');
function binom(n, p, r) { if (p <= 0) return 0; if (p >= 1) return n; if (n * p * (1 - p) > 25) { return Math.max(0, Math.min(n, Math.round(n * p + Math.sqrt(n * p * (1 - p)) * gauss(r)))); } let k = 0; for (let i = 0; i < n; i++) if (r() < p) k++; return k; }
function wf(N, s, k0, lines, maxG, seed) { const r = LCG(seed); let fix = 0, lost = 0, tfix = 0; for (let l = 0; l < lines; l++) { let k = k0, g = 0; while (k > 0 && k < N && g < maxG) { const p = k * (1 + s) / (k * (1 + s) + (N - k)); k = binom(N, p, r); g++; } if (k === N) { fix++; tfix += g; } else if (k === 0) lost++; } return { fix: fix / lines, lost: lost / lines, tfix: fix ? tfix / fix : NaN }; }
const kimura = (N, s, p0) => s === 0 ? p0 : (1 - Math.exp(-2 * N * s * p0)) / (1 - Math.exp(-2 * N * s));
for (const [lab, N, s, k0, lines] of [['大群体新好突变 N1000 s1%', 1000, 0.01, 1, 2000], ['中性 N100 p0=0.5', 100, 0, 50, 400], ['小群体坏突变 N20 s−2% p0=0.25', 20, -0.02, 5, 2000], ['小群体坏突变 N20 s−5% p0=0.25', 20, -0.05, 5, 2000], ['大群体坏突变 N1000 s−2% p0=0.25', 1000, -0.02, 250, 200], ['小群体新好突变 N20 s1%', 20, 0.01, 1, 4000]]) {
  const x = wf(N, s, k0, lines, 20000, 2024); out(`${lab}: fixed ${(x.fix * 100).toFixed(1)}% (Kimura ${(kimura(N, s, k0 / N) * 100).toFixed(1)}%), lost ${(x.lost * 100).toFixed(1)}%, mean t_fix ${isNaN(x.tfix) ? '—' : x.tfix.toFixed(0)} gens`);
}
{ // Buri-like: N=16 (haploid stand-in: 32 gene copies), p0=0.5, 19 generations, 107 lines
  const r = LCG(1956); let fixed = 0; const N = 32; for (let l = 0; l < 107; l++) { let k = 16; for (let g = 0; g < 19 && k > 0 && k < N; g++) k = binom(N, k / N, r); if (k === 0 || k === N) fixed++; } out(`Buri-like (32 gene copies, p0=0.5, 19 gens, 107 lines): lines fixed or lost = ${fixed}/107`);
}

// ───────── W11 tree from differences (Jukes–Cantor, 4 taxa, UPGMA) ─────────
out('\n=== W11 从差异里读出树 ===');
const jcP = d => 0.75 * (1 - Math.exp(-4 * d / 3)), jcD = p => p >= 0.75 ? Infinity : -0.75 * Math.log(1 - 4 * p / 3);
for (const d of [0.05, 0.2, 0.5, 1, 2, 5]) out(`true distance ${d} subs/site → expected raw difference ${(jcP(d) * 100).toFixed(1)}% → JC-corrected back ${jcD(jcP(d)).toFixed(2)}`);
// tree ((A:t1,B:t1):t2,(C:t1,D:t1):t2) ; pairs A–B, C–D distance 2·t1 ; across 2·(t1+t2)
function evolve(L, d, seq, r) { const pc = jcP(d) * 4 / 3; return seq.map(b => (r() < pc ? Math.floor(r() * 4) : b)); } // replace with random base w.p. (4/3)p → JC
function recover(L, t1, t2, seed) { const r = LCG(seed); const root = Array.from({ length: L }, () => Math.floor(r() * 4)); const X = evolve(L, t2, root, r), Y = evolve(L, t2, root, r); const A = evolve(L, t1, X, r), B = evolve(L, t1, X, r), C = evolve(L, t1, Y, r), Dd = evolve(L, t1, Y, r); const S = [A, B, C, Dd]; const p = (u, v) => u.reduce((a, b, i) => a + (b !== v[i] ? 1 : 0), 0) / L; const M = []; for (let i = 0; i < 4; i++) { M.push([]); for (let j = 0; j < 4; j++) M[i].push(jcD(p(S[i], S[j]))); } // UPGMA first join = min pair
  let best = [0, 1], bv = Infinity; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (M[i][j] < bv) { bv = M[i][j]; best = [i, j]; } const ok = (best[0] === 0 && best[1] === 1) || (best[0] === 2 && best[1] === 3); return { ok, pAC: p(A, C) }; }
for (const [L, t1, t2] of [[500, 0.1, 0.05], [500, 0.5, 0.05], [500, 1.0, 0.05], [500, 2.0, 0.05], [2000, 1.0, 0.05], [100, 0.5, 0.05], [500, 0.1, 0.01]]) { let ok = 0, pac = 0; for (let s = 1; s <= 100; s++) { const x = recover(L, t1, t2, s * 31 + 7); ok += x.ok; pac += x.pAC; } out(`L=${L} tip branch t1=${t1} internal t2=${t2}: correct grouping ${ok}/100, mean raw A–C difference ${(pac).toFixed(1)}%`); }

// ───────── W12 Eigen error threshold ─────────
out('\n=== W12 Eigen 的门槛 ===');
const master = (sig, mu, L) => { const Q = Math.pow(1 - mu, L); return Math.max(0, (sig * Q - 1) / (sig - 1)); };
for (const [lab, mu, L] of [['RNA 病毒（示意 μ=1e-4, L=1e4）', 1e-4, 1e4], ['μ=1%, L=100', 0.01, 100], ['μ=1%, L=230', 0.01, 230], ['μ=1%, L=300', 0.01, 300], ['μ=1e-9, L=3e9', 1e-9, 3e9], ['μ=1e-8, L=3e9', 1e-8, 3e9]]) { out(`${lab}, σ=10: master fraction=${(master(10, mu, L) * 100).toFixed(2)}%, copies with zero errors=${(Math.pow(1 - mu, L) * 100).toExponential(2)}%, L_max=ln σ/μ=${(Math.log(10) / mu).toExponential(2)}`); }
for (const sig of [2, 10, 100]) out(`σ=${sig}: L_max at μ=1% = ${(Math.log(sig) / 0.01).toFixed(0)}; exact −ln σ/ln(1−μ) = ${(-Math.log(sig) / Math.log(0.99)).toFixed(0)}`);

// ───────── W13 propagule size and cheaters ─────────
out('\n=== W13 一个细胞的瓶颈 ===');
function lnC(n, k) { let s = 0; for (let i = 1; i <= k; i++) s += Math.log(n - k + i) - Math.log(i); return s; }
function multicell(k, b, c, m, Dv, gens) {
  // founders: j cheaters of k. Within body: Dv divisions; cooperators double, cheaters ×2(1+b) relative growth → cheater fraction f after Dv divisions,
  // with mutation coop→cheat at rate m per division (applied each division to coop share).
  function fFinal(j) { let co = (k - j) / k, ch = j / k; for (let d = 0; d < Dv; d++) { const mut = co * m; co = (co - mut) * 2; ch = (ch + mut) * 2 * (1 + b); const t = co + ch; co /= t; ch /= t; } return ch; }
  const F = [], W = []; for (let j = 0; j <= k; j++) { F.push(fFinal(j)); W.push(Math.max(0, 1 - c * F[j])); }
  let P = new Array(k + 1).fill(0); P[0] = 1; // start all-cooperator founders
  for (let g = 0; g < gens; g++) { const Q = new Array(k + 1).fill(0); let tot = 0; for (let j = 0; j <= k; j++) { if (!P[j]) continue; const w = P[j] * W[j]; tot += w; const f = F[j]; for (let i = 0; i <= k; i++) { const pr = Math.exp(lnC(k, i) + (i ? i * Math.log(Math.max(f, 1e-300)) : 0) + (k - i ? (k - i) * Math.log(Math.max(1 - f, 1e-300)) : 0)); Q[i] += w * pr; } } P = Q.map(q => q / tot); }
  let mf = 0, mw = 0; for (let j = 0; j <= k; j++) { mf += P[j] * F[j]; mw += P[j] * W[j]; } return { mf, mw, clean: P[0] };
}
for (const k of [1, 2, 4, 8, 16, 32]) { const x = multicell(k, 0.1, 0.8, 1e-3, 10, 400); out(`propagule k=${k} (b=10% faster, c=0.8, m=1e-3, 10 divisions): mean cheater fraction in bodies=${(x.mf * 100).toFixed(1)}%, mean body fitness=${x.mw.toFixed(3)}, cheater-free founders=${(x.clean * 100).toFixed(1)}%`); }
for (const b of [0.05, 0.2, 0.4]) { const a = multicell(1, b, 0.8, 1e-3, 10, 400), z = multicell(16, b, 0.8, 1e-3, 10, 400); out(`b=${b}: k=1 → cheaters ${(a.mf * 100).toFixed(1)}% / fitness ${a.mw.toFixed(3)} ; k=16 → ${(z.mf * 100).toFixed(1)}% / ${z.mw.toFixed(3)}`); }

// ───────── W14 energy pyramid ─────────
out('\n=== W14 能量金字塔 ===');
for (const e of [0.05, 0.1, 0.2]) { const lv = [1, 2, 3, 4, 5, 6].map(n => Math.pow(e, n - 1)); out(`e=${e * 100}%: share of plant energy reaching level 1..6 = ${lv.map(v => (v * 100).toPrecision(2) + '%').join(' / ')}; plants→people vs plants→livestock→people = ${(1 / e).toFixed(0)}×`); }
{ // density of top predators: energy at level n / per-capita need ∝ M^0.75 (Kleiber; FACTS)
  const NPP = 1e6; for (const [n, M] of [[2, 50], [3, 50], [3, 200], [4, 200]]) { const E = NPP * Math.pow(0.1, n - 1), need = 70 * Math.pow(M, 0.75); out(`level ${n}, body mass ${M} kg: individuals supported per area (示意) = ${(E / need).toFixed(1)}`); } }
