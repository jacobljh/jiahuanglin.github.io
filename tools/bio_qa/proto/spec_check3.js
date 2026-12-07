// spec_check3.js — numeric prototypes of the widget models for lessons 15–20 of 《生命的逻辑》.
// Run: node tools/bio_qa/proto/spec_check3.js   (light; single process)
'use strict';
function LCG(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const out = (...a) => console.log(...a);

// ───────── W15 Red Queen: an asexual clone (2× fecundity) invading sexual hosts under matching-allele parasites ─────────
out('\n=== W15 红皇后：一个无性克隆能否打败有性种群 ===');
// Hosts: 2 loci × 2 alleles → 4 genotypes g ∈ {AB, Ab, aB, ab}. Parasites: 4 genotypes, matching alleles (infects only its own match).
// Sexual hosts: frequencies x_g; each gen: selection w_g = 1 − v·P_g, then random mating + recombination (r = 0.5) → linkage equilibrium of allele freqs.
// Clone: one fixed genotype (say AB) with density C relative to sexual density S; per-capita output: sexual 1·w, clone 2·w (no males).
// Parasite frequencies: P_g' ∝ P_g · (1 + V·H_g), H_g = host share of genotype g (sexual + clone).
function redQueen(v, V, gens, c0, recomb) {
  let S = 1, C = c0, x = [0.3, 0.2, 0.2, 0.3], P = [0.4, 0.2, 0.2, 0.2]; const hist = [];
  for (let t = 0; t < gens; t++) {
    const tot = S + C, H = x.map((xi, g) => (S * xi + (g === 0 ? C : 0)) / tot);
    const w = P.map(p => Math.max(0, 1 - v * p));
    // sexual
    let xs = x.map((xi, g) => xi * w[g]); const ws = xs.reduce((a, b) => a + b, 0); xs = xs.map(q => q / ws);
    if (recomb) { const pA = xs[0] + xs[1], pB = xs[0] + xs[2]; const D = xs[0] * xs[3] - xs[1] * xs[2], D2 = D * (1 - 0.5); xs = [pA * pB + D2, pA * (1 - pB) - D2, (1 - pA) * pB - D2, (1 - pA) * (1 - pB) + D2]; }
    let S2 = S * ws, C2 = C * 2 * w[0];
    const N = S2 + C2; S = S2 / N; C = C2 / N; x = xs;           // constant total host population
    let Pn = P.map((p, g) => p * (1 + V * H[g])); const pt = Pn.reduce((a, b) => a + b, 0); P = Pn.map(p => p / pt);
    hist.push(C);
    if (C < 1e-9) { C = 0; }
  }
  const tail = hist.slice(-200); return { final: C, maxC: Math.max(...hist), meanTail: tail.reduce((a, b) => a + b, 0) / tail.length };
}
for (const [v, V] of [[0.1, 5], [0.3, 5], [0.5, 5], [0.7, 5], [0.9, 5], [0.9, 2], [0.9, 10], [0.95, 20]]) {
  const x = redQueen(v, V, 3000, 0.01, true);
  out(`virulence v=${v}, parasite response V=${V}: clone share final=${(x.final * 100).toFixed(1)}%, peak=${(x.maxC * 100).toFixed(1)}%, mean of last 200 gens=${(x.meanTail * 100).toFixed(1)}%`);
}
out('-- control: sexuals without recombination (they are effectively 4 clones that pay the 2× cost):');
for (const [v, V] of [[0.9, 5], [0.95, 20]]) { const x = redQueen(v, V, 3000, 0.01, false); out(`v=${v}, V=${V} no recombination: clone share final=${(x.final * 100).toFixed(1)}%`); }

// ───────── W16 clonal selection + somatic hypermutation (bit-string affinity) ─────────
out('\n=== W16 抗体的进化 ===');
function immune(L, R, rounds, mu, keep, seed, memory) {
  const r = LCG(seed), ag = Array.from({ length: L }, () => (r() < 0.5 ? 1 : 0));
  const aff = c => c.reduce((a, b, i) => a + (b === ag[i] ? 1 : 0), 0);
  let pop = []; for (let i = 0; i < R; i++) pop.push(Array.from({ length: L }, () => (r() < 0.5 ? 1 : 0)));
  if (memory) pop = pop.map((c, i) => (i < memory.n ? memory.cells[i % memory.cells.length].slice() : c));
  const best0 = Math.max(...pop.map(aff)); const trace = [best0]; let reached = -1;
  for (let k = 1; k <= rounds; k++) {
    pop.sort((a, b) => aff(b) - aff(a)); const sel = pop.slice(0, Math.max(1, Math.round(R * keep)));
    const nxt = []; for (let i = 0; i < R; i++) { const p = sel[i % sel.length]; nxt.push(p.map(b => (r() < mu ? 1 - b : b))); }
    // keep parents (memory of the best so far) — germinal-centre cells that keep their receptor
    for (let i = 0; i < sel.length && i < nxt.length; i++) nxt[i] = sel[i].slice();
    pop = nxt; const b = Math.max(...pop.map(aff)); trace.push(b); if (b === L && reached < 0) reached = k;
  }
  pop.sort((a, b) => aff(b) - aff(a)); return { trace, reached, top: pop.slice(0, 20) };
}
for (const [lab, L, R, rounds, mu, keep] of [['只靠初始库（不突变）', 40, 1000, 30, 0, 0.1], ['高频突变 + 选择 μ=2%', 40, 1000, 30, 0.02, 0.1], ['突变太猛 μ=20%', 40, 1000, 30, 0.2, 0.1], ['突变很少 μ=0.2%', 40, 1000, 30, 0.002, 0.1], ['库很小 R=50 μ=2%', 40, 50, 30, 0.02, 0.1]]) {
  const x = immune(L, R, rounds, mu, keep, 77, null); out(`${lab}: best affinity round 0=${x.trace[0]}/${L}, round 10=${x.trace[10]}, round 30=${x.trace[30]}, full match at round ${x.reached < 0 ? '—' : x.reached}`);
}
{ const first = immune(40, 1000, 30, 0.02, 0.1, 77, null); const second = immune(40, 1000, 30, 0.02, 0.1, 77, { n: 100, cells: first.top }); out(`second exposure with 100 memory cells: best at round 0=${second.trace[0]}/40, full match at round ${second.reached} (first exposure: ${first.reached})`); }
out(`random repertoire: P(a random 40-bit receptor matches ≥30 bits) = ${(function () { let s = 0; const C = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = c * (n - k + i) / i; return c; }; for (let k = 30; k <= 40; k++) s += C(40, k); return (s / Math.pow(2, 40)).toExponential(2); })()}`);

// ───────── W17 SIR, herd immunity, overshoot ─────────
out('\n=== W17 R₀ 与群体免疫 ===');
function sir(R0, v, Dinf = 7, N = 1e6, I0 = 10) { const g = 1 / Dinf, b = R0 * g; let S = (N - I0) * (1 - v), I = I0, R = (N - I0) * v, peak = I, tPeak = 0, dt = 0.05, t = 0; while (I > 0.5 && t < 2000) { const inf = b * S * I / N * dt, rec = g * I * dt; S -= inf; I += inf - rec; R += rec; t += dt; if (I > peak) { peak = I; tPeak = t; } } const infected = (N - I0) * (1 - v) - S + I0; return { peak: peak / N, tPeak, attack: infected / N, Reff: R0 * (1 - v) }; }
function finalSize(R0, v) { // z = (1−v)(1 − e^{−R0 z}) for share of whole population infected
  let z = 0.5; for (let i = 0; i < 200; i++) z = (1 - v) * (1 - Math.exp(-R0 * z)); return z; }
for (const [lab, R0, v] of [['流感式 R₀=1.3', 1.3, 0], ['R₀=2 无免疫', 2, 0], ['R₀=2 免疫 50%（刚好在线上）', 2, 0.5], ['R₀=2 免疫 40%', 2, 0.4], ['麻疹式 R₀=15 无免疫', 15, 0], ['R₀=15 免疫 90%', 15, 0.9], ['R₀=15 免疫 95%', 15, 0.95]]) {
  const x = sir(R0, v); out(`${lab}: threshold 1−1/R₀=${((1 - 1 / R0) * 100).toFixed(1)}%, R_eff=${x.Reff.toFixed(2)}, peak infected=${(x.peak * 100).toFixed(2)}% on day ${x.tPeak.toFixed(0)}, total infected=${(x.attack * 100).toFixed(1)}% (final-size eq ${(finalSize(R0, v) * 100).toFixed(1)}%)`);
}

// ───────── W18 diffusion vs axons ─────────
out('\n=== W18 信号要多快 ===');
const Dm = 1e-9; // m²/s small molecule (FACTS lesson 02)
const ku = 25 / Math.sqrt(500), km = 6; // unmyelinated v = ku·√d (calibrated: 500 µm → 25 m/s; FACTS), myelinated v = 6·d (Hursh; FACTS)
const fmtT = s => s < 1e-3 ? (s * 1e6).toFixed(1) + ' µs' : s < 1 ? (s * 1e3).toFixed(1) + ' ms' : s < 3600 ? s.toFixed(1) + ' s' : s < 86400 * 365 ? (s / 3600).toFixed(1) + ' h' : (s / 86400 / 365).toFixed(1) + ' 年';
for (const Lm of [10e-6, 1e-3, 0.1, 1, 1.5]) out(`distance ${Lm} m: diffusion L²/2D=${fmtT(Lm * Lm / (2 * Dm))}; unmyelinated 1 µm (${(ku * 1).toFixed(2)} m/s)=${fmtT(Lm / (ku * 1))}; squid 500 µm (25 m/s)=${fmtT(Lm / 25)}; myelinated 10 µm (${km * 10} m/s)=${fmtT(Lm / (km * 10))}`);
out(`cross-section: 500 µm squid axon vs 10 µm myelinated (≈12 µm with sheath, 示意): area ratio ${(500 * 500 / (12 * 12)).toFixed(0)}× ; an unmyelinated axon that matches 60 m/s needs d=(60/ku)² = ${Math.pow(60 / ku, 2).toFixed(0)} µm`);

// ───────── W19 serial founder effect ─────────
out('\n=== W19 一次次出走 ===');
function serial(H0, Nb, tb, steps, m) { const H = [H0]; for (let k = 1; k <= steps; k++) { let h = H[k - 1] * Math.pow(1 - 1 / (2 * Nb), tb); if (m) h = (1 - m) * h + m * H[k - 1]; H.push(h); } return H; }
for (const [lab, Nb, tb, m] of [['小群出走 Nb=25, 瓶颈 5 代', 25, 5, 0], ['大群出走 Nb=250, 5 代', 250, 5, 0], ['小群 + 与上一站通婚 m=0.3', 25, 5, 0.3], ['Nb=50, 3 代', 50, 3, 0]]) { const H = serial(0.75, Nb, tb, 30, m); out(`${lab}: H after 0/10/20/30 steps = ${[0, 10, 20, 30].map(k => H[k].toFixed(3)).join(' / ')} ; retained ${(H[30] / H[0] * 100).toFixed(0)}%`); }

// ───────── W20 four clocks ─────────
out('\n=== W20 四种时钟 ===');
const sweep = (s, p0, p1) => Math.log((p1 / (1 - p1)) / (p0 / (1 - p0))) / Math.log(1 + s);
const clocks = [['细菌（20 分钟一代）', 20 / 60 / 24], ['生发中心 B 细胞（约 0.5 天一轮，示意）', 0.5], ['果蝇（约 2 周一代，示意）', 14], ['人（约 27 年一代）', 27 * 365]];
for (const s of [0.01, 0.1]) { const g = sweep(s, 0.01, 0.99); out(`s=${s}: ${g.toFixed(0)} generations → ` + clocks.map(([n, d]) => `${n} ${(g * d) < 365 ? (g * d).toFixed(1) + ' 天' : ((g * d) / 365).toPrecision(3) + ' 年'}`).join('; ')); }
