// spec_check1.js — numeric prototypes of the widget models for lessons 00–07 of 《生命的逻辑》.
// Run: node tools/bio_qa/proto/spec_check1.js   (light; single process)
'use strict';
function LCG(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function poisson(lam, r) { // Knuth for small, normal approx for large
  if (lam <= 0) return 0;
  if (lam > 50) { const u1 = Math.max(r(), 1e-12), u2 = r(); const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); return Math.max(0, Math.round(lam + Math.sqrt(lam) * z)); }
  const L = Math.exp(-lam); let k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1;
}
const out = (...a) => console.log(...a);

// ───────── W00 cumulative selection (weasel-style, fixed target = "环境奖励的那个样子") ─────────
out('\n=== W00 一步到位 vs 一点一点 ===');
function weasel(L, n, mu, select, seed, maxG) {
  const r = LCG(seed), A = 27, target = []; const rt = LCG(12345); for (let i = 0; i < L; i++) target.push(Math.floor(rt() * A));
  let parent = []; for (let i = 0; i < L; i++) parent.push(Math.floor(r() * A));
  const score = s => s.reduce((a, c, i) => a + (c === target[i] ? 1 : 0), 0);
  let g = 0, best = score(parent);
  while (g < maxG && best < L) {
    g++; let bestKid = null, bestS = -1, pick = Math.floor(r() * n);
    for (let k = 0; k < n; k++) {
      const kid = parent.map(c => (r() < mu ? Math.floor(r() * A) : c)); const sc = score(kid);
      if (select ? sc > bestS : k === pick) { bestS = sc; bestKid = kid; }
    }
    parent = bestKid; best = bestS;
  }
  return { g, match: best / L };
}
for (const [lab, L, n, mu, sel] of [['道金斯版 L28 n100 μ5%', 28, 100, 0.05, true], ['关掉筛子', 28, 100, 0.05, false], ['突变太猛 μ30%', 28, 100, 0.30, true], ['后代太少 n5', 28, 5, 0.05, true], ['μ1%', 28, 100, 0.01, true], ['L40', 40, 100, 0.04, true]]) {
  const gs = []; let m = 0; for (let s = 1; s <= 10; s++) { const x = weasel(L, n, mu, sel, s * 7919, 2000); gs.push(x.g); m += x.match; }
  out(`${lab}: generations over 10 seeds = ${gs.join(',')}  mean final match=${(m / 10 * 100).toFixed(0)}%`);
}
out('single-step tries 27^28 =', Math.pow(27, 28).toExponential(2), '; 27^10 =', Math.pow(27, 10).toExponential(2));

// ───────── W01 pumped A⇌B, steady state far from equilibrium ─────────
out('\n=== W01 水龙头与漏洞（泵着的 A⇌B）===');
// dB/dt = P·A + k·A − k·B,  A = 1 − B ; K = 1 (k_f = k_b = k). Steady: B/A = 1 + P/k.
// Upkeep (heat) per unit total = leak flux × ln(Q/K) in RT units; leak flux = k(B − A) = P·A.
for (const [P, k] of [[0, 1], [1, 1], [9, 1], [99, 1], [999, 1], [9, 3], [9, 0.3]]) {
  const B = (P + k) / (P + 2 * k), A = 1 - B, Q = B / A, dist = Math.log(Q), leak = P * A, upkeep = leak * dist;
  out(`P=${P} k=${k}: B=${B.toFixed(4)} Q/K=${Q.toFixed(1)} ln(Q/K)=${dist.toFixed(2)} RT, leak flux=${leak.toFixed(3)}, upkeep=${upkeep.toFixed(3)} RT/时间, relax t½=${(Math.LN2 / (2 * k)).toFixed(3)}`);
}
// ATP: ΔG = ΔG°' + RT ln Q ; with ΔG°' = −30.5, in-cell ΔG ≈ −57 → distance from equilibrium ln(Q/K) = (−30.5 − (−57))/2.58 (RT at 37°C = 2.58 kJ/mol)
const RT = 8.314e-3 * 310; out(`RT(37°C)=${RT.toFixed(2)} kJ/mol; ΔG −50 → ln(K/Q)=${((50 - 30.5) / RT).toFixed(1)} → ×${Math.exp((50 - 30.5) / RT).toExponential(1)}; ΔG −57 → ×${Math.exp((57 - 30.5) / RT).toExponential(1)} (ATP/ADP·Pi held that far from equilibrium; FACTS for −50…−57)`);

// ───────── W02 surface / volume ─────────
out('\n=== W02 细胞的尺寸账 ===');
const D = 1000; // µm²/s  (= 1e-9 m²/s, small molecule in water; FACTS)
for (const r of [0.5, 1, 5, 10, 20, 50, 375, 5000]) {
  const SV = 3 / r, t = r * r / (6 * D);
  out(`sphere r=${r} µm: S/V=${SV.toFixed(3)} /µm, diffusion time to centre r²/6D=${t < 1 ? (t * 1000).toFixed(2) + ' ms' : t < 120 ? t.toFixed(1) + ' s' : (t / 60).toFixed(1) + ' min'}; supply/demand with r_max=20 µm: ${(20 / r).toFixed(2)}`);
}
out('rod radius a=0.5µm: S/V≈2/a=4 /µm regardless of length (ends ignored); split one sphere into 8 of half radius: total surface ×2');

// ───────── W03 rate vs yield in a shared pool vs own patch ─────────
out('\n=== W03 快还是省（共享一锅 vs 各自一块地）===');
// batch: dS/dt = −Σ u_i N_i, u_i = V_i S/(Ks+S); dN_i/dt = c·Y_i·u_i·N_i ; respirer Y=32, V=1 ; fermenter Y=2, V=r.
function batch(r, f0, S0, shared) {
  const Ks = 1, c = 0.01, dt = 0.002; let NF = f0 * 1, NR = (1 - f0) * 1;
  if (shared) { let S = S0, t = 0; while (S > 1e-6 * S0 && t < 400) { const uF = r * S / (Ks + S), uR = 1 * S / (Ks + S); const dS = (uF * NF + uR * NR) * dt; const sc = dS > S ? S / dS : 1; NF += c * 2 * uF * NF * dt * sc; NR += c * 32 * uR * NR * dt * sc; S -= dS * sc; t += dt; } return { fracF: NF / (NF + NR), total: NF + NR - 1 }; }
  // own patches: each lineage gets the same S0/2 patch
  const one = (Y, V, N0) => { let S = S0 / 2, N = N0, t = 0; while (S > 1e-6 * S0 && t < 400) { const u = V * S / (Ks + S); const dS = u * N * dt; const sc = dS > S ? S / dS : 1; N += c * Y * u * N * dt * sc; S -= dS * sc; t += dt; } return N - N0; };
  const bF = one(2, r, f0), bR = one(32, 1, 1 - f0); return { fracF: (bF + f0) / (bF + bR + 1), total: bF + bR };
}
for (const [r, shared] of [[8, true], [16, true], [24, true], [40, true], [24, false], [40, false]]) {
  const x = batch(r, 0.5, 100, shared);
  out(`r=V_F/V_R=${r} ${shared ? '共享一锅' : '各自一块地'}: fermenter share at end=${(x.fracF * 100).toFixed(1)}%, biomass made=${x.total.toFixed(2)} (all-respirer reference=${(0.01 * 32 * 100).toFixed(0)})`);
}
out('ATP rate per cell ∝ Y·V: fermenter 2·r vs respirer 32 → fermenter faster iff r>16; biomass per sugar ∝ Y → respirer 16× more per glucose');

// ───────── W04 codon reader: synonymous fraction over the standard code ─────────
out('\n=== W04 密码子读码器 ===');
const bases = 'TCAG', aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const code = {}; let idx = 0; for (const a of bases) for (const b of bases) for (const c of bases) code[a + b + c] = aa[idx++];
let syn = 0, mis = 0, non = 0, tot = 0;
for (const cod in code) { if (code[cod] === '*') continue; for (let p = 0; p < 3; p++) for (const b of bases) { if (b === cod[p]) continue; const m = cod.slice(0, p) + b + cod.slice(p + 1); tot++; if (code[m] === code[cod]) syn++; else if (code[m] === '*') non++; else mis++; } }
out(`all 61 sense codons × 9 substitutions = ${tot}: synonymous ${syn} (${(syn / tot * 100).toFixed(1)}%), missense ${mis} (${(mis / tot * 100).toFixed(1)}%), nonsense ${non} (${(non / tot * 100).toFixed(1)}%)`);
let third = 0, thirdSyn = 0; for (const cod in code) { if (code[cod] === '*') continue; for (const b of bases) { if (b === cod[2]) continue; third++; if (code[cod.slice(0, 2) + b] === code[cod]) thirdSyn++; } }
out(`third-position substitutions synonymous: ${thirdSyn}/${third} = ${(thirdSyn / third * 100).toFixed(1)}%`);
const seq = 'ATGGTGCACCTGACTCCTGAGGAGAAGTCTGCCGTTACTGCC'; // HBB start (writer: use only if FACTS verifies; else a fictional sequence labelled 示意)
const tr = s => { let p = ''; for (let i = 0; i + 3 <= s.length; i += 3) { const a = code[s.slice(i, i + 3)]; p += a; if (a === '*') break; } return p; };
out('HBB start →', tr(seq), '| codon 7 GAG→GTG →', tr(seq.slice(0, 19) + 'T' + seq.slice(20)), '| insert A after base 10 →', tr(seq.slice(0, 10) + 'A' + seq.slice(10)));

// ───────── W05 bistable switch with positive feedback ─────────
out('\n=== W05 一个开关的记忆 ===');
// dx/dt = s(t) + β·x^n/(K^n+x^n) − x ; K = 0.5
function steady(beta, n) { const K = 0.5, f = x => beta * Math.pow(x, n) / (Math.pow(K, n) + Math.pow(x, n)) - x; const roots = []; let prev = f(0); for (let i = 1; i <= 20000; i++) { const x = i * 3 / 20000, v = f(x); if ((prev <= 0 && v > 0) || (prev >= 0 && v < 0) || v === 0) roots.push(+x.toFixed(3)); prev = v; } return roots; }
function pulse(beta, n, A, tau) { const K = 0.5; let x = 0, dt = 0.01; for (let t = 0; t < 40; t += dt) { const s = t < tau ? A : 0; x += dt * (s + beta * Math.pow(x, n) / (Math.pow(K, n) + Math.pow(x, n)) - x); } return x; }
for (const [beta, n] of [[1, 1], [1, 2], [1, 4], [0.8, 4], [0.6, 4], [1.5, 2]]) out(`β=${beta} n=${n}: fixed points ${JSON.stringify(steady(beta, n))}; after pulse A=0.5 τ=2 → x=${pulse(beta, n, 0.5, 2).toFixed(3)}; A=0.2 τ=2 → ${pulse(beta, n, 0.2, 2).toFixed(3)}; A=0.5 τ=0.3 → ${pulse(beta, n, 0.5, 0.3).toFixed(3)}`);
// threshold pulse (τ=2) for β=1,n=4
{ let lo = 0, hi = 2; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (pulse(1, 4, m, 2) > 0.5) hi = m; else lo = m; } out('β=1 n=4 τ=2: threshold pulse A ≈', hi.toFixed(3)); }

// ───────── W06 Luria–Delbrück fluctuation test ─────────
out('\n=== W06 波动测验 ===');
function fluct(C, g, mu, seed) {
  const r = LCG(seed), A = [], N0 = 1000; let meanA;
  for (let c = 0; c < C; c++) { let R = 0; for (let t = 0; t < g; t++) { const S = N0 * Math.pow(2, t); R = 2 * R + poisson(mu * S, r); } A.push(R); }
  meanA = A.reduce((a, b) => a + b, 0) / C; const varA = A.reduce((a, b) => a + (b - meanA) ** 2, 0) / (C - 1);
  const B = []; for (let c = 0; c < C; c++) B.push(poisson(meanA, r)); const mB = B.reduce((a, b) => a + b, 0) / C; const vB = B.reduce((a, b) => a + (b - mB) ** 2, 0) / (C - 1);
  const zeros = A.filter(x => x === 0).length;
  return { meanA, varA, mB, vB, max: Math.max(...A), zeros, A };
}
for (const [C, g, mu] of [[20, 20, 2e-8], [20, 20, 1e-7], [50, 20, 1e-7], [20, 16, 1e-6]]) {
  const x = fluct(C, g, mu, 4242);
  out(`C=${C} g=${g} (final ${(1000 * 2 ** g).toExponential(1)} cells) μ=${mu}: 先突变 mean=${x.meanA.toFixed(1)} var=${x.varA.toFixed(0)} var/mean=${(x.varA / x.meanA).toFixed(1)} max=${x.max} zeros=${x.zeros}; 后诱导 mean=${x.mB.toFixed(1)} var/mean=${(x.vB / x.mB).toFixed(2)}`);
}

// ───────── W07 blending vs Mendelian ─────────
out('\n=== W07 融合 vs 颗粒 ===');
for (const t of [0, 1, 2, 5, 10]) out(`gen ${t}: blending variance = ${(1 / Math.pow(2, t)).toFixed(4)} of start; Mendelian (random mating, p=0.5 additive) = 1.0000`);
{ // F1/F2 from AA × aa with complete dominance
  out('AA×aa → F1 Aa: recessive phenotype 0%; F1×F1 → F2 AA 25% Aa 50% aa 25% → recessive 25% (3:1)');
  // start all AA and aa 50/50 (p=0.5), out of HW: het 0 → after one gen random mating het 50%
  for (const p of [0.5, 0.1, 0.01]) out(`p(A)=${p}: HW aa=${((1 - p) ** 2 * 100).toFixed(2)}% … q=${(1 - p)}; rare recessive a q=${p}: aa=${(p * p * 100).toFixed(4)}%, carriers Aa=${(2 * p * (1 - p) * 100).toFixed(2)}% → carriers/affected = ${((2 * p * (1 - p)) / (p * p)).toFixed(0)}`);
}

// ───────── addenda after the first run ─────────
out('\n=== W05 addendum: n=1 with weak feedback has a single fixed point ===');
out(`β=0.4 n=1: fixed points ${JSON.stringify(steady(0.4, 1))}; after pulse A=0.5 τ=2 → x=${pulse(0.4, 1, 0.5, 2).toFixed(3)}; during-pulse level ≈ ${(function () { let x = 0; for (let t = 0; t < 2; t += 0.01) x += 0.01 * (0.5 + 0.4 * x / (0.5 + x) - x); return x.toFixed(3); })()}`);
out('\n=== W06 addendum: μ chosen so expected mutations per culture ≈ 1–2 (zero cultures appear) ===');
for (const [C, g, mu] of [[20, 20, 1e-9], [20, 20, 2e-9], [50, 20, 2e-9]]) {
  const x = fluct(C, g, mu, 4242);
  out(`C=${C} g=${g} μ=${mu}: 先突变 counts=${x.A.join(',')} | mean=${x.meanA.toFixed(1)} var/mean=${(x.varA / x.meanA).toFixed(1)} zeros=${x.zeros} max=${x.max}; 后诱导 var/mean=${(x.vB / x.mB).toFixed(2)}`);
}
