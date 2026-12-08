// spec_check_a.js — node prototypes of the widget models for 《品味的逻辑》 W00–W04 (architect, 2026-12-07).
// Run: node tools/taste_qa/proto/spec_check_a.js   (light; no lock needed)
// NOTE: the W01, W03 and W04 blocks below are v1. spec_check_c.js holds their v2 (calibrated to FACTS_perception); BIBLE §5 quotes v2.
'use strict';
function lcg(seed) { let s = seed >>> 0; return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
// normal CDF (Abramowitz–Stegun 7.1.26 via erf)
function erf(x) { const s = x < 0 ? -1 : 1; x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return s * y; }
const Phi = z => 0.5 * (1 + erf(z / Math.SQRT2));
const phi = z => Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
function PhiInv(p) { let lo = -8, hi = 8; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const pct = x => (100 * x).toFixed(1) + '%';
const f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
const H = s => console.log('\n=== ' + s);

// ───────── W00 「两个因子」: accuracy of picking the item that is better FOR THE PURPOSE ─────────
// Items: K dims, x ~ N(0,1). Purpose quality Q = v·x (|v|=1). Judge score S = u·(x + e), e ~ N(0, σ²) per dim per item, |u| = 1,
// relevance r = cos(u, v); discrimination d′ ⇒ σ = 1/d′. For a pair: ΔS = u·Δx + u·Δe, Var(u·Δe) = 2σ².
// Var(u·Δx) = 2, Cov(ΔS, ΔQ) = 2r, Var(u·Δe) = 2σ² ⇒ ρ = corr(ΔS, ΔQ) = r / √(1 + σ²) = r · D,  D = d′/√(1 + d′²).
// (v1 of this spec wrote D = 1/√(1 + 2/d′²): it forgot that Δx also has variance 2; the seeded Monte Carlo caught it.)  P(agree in sign) = 1/2 + asin(ρ)/π  (bivariate normal orthant).
H('W00 two factors: accuracy = 1/2 + asin(r·D)/π, D = d/sqrt(1+d^2)');
function w00(dp, r) { const D = dp <= 0 ? 0 : dp / Math.sqrt(1 + dp * dp); const rho = r * D; return { D, rho, acc: 0.5 + Math.asin(rho) / Math.PI }; }
function w00mc(dp, r, N, seed) { // seeded Monte Carlo check, K = 6
  const R = lcg(seed), K = 6; const v = [1, 1, 0, 0, 0, 0].map(x => x / Math.SQRT2); const w = [0, 0, 1, 1, 0, 0].map(x => x / Math.SQRT2);
  const u = v.map((x, k) => r * x + Math.sqrt(1 - r * r) * w[k]); const sig = dp > 0 ? 1 / dp : 1e9; let ok = 0;
  for (let n = 0; n < N; n++) { let dS = 0, dQ = 0; for (let k = 0; k < K; k++) { const a = gauss(R), b = gauss(R); const ea = gauss(R) * sig, eb = gauss(R) * sig;
    dQ += v[k] * (a - b); dS += u[k] * (a + ea - b - eb); } if (dS * dQ > 0) ok++; } return ok / N; }
for (const [lab, dp, r] of [['分得细，看错地方', 3, 0.1], ['看对地方，分不清', 0.3, 1], ['两样都有', 2, 0.9], ['一样也没有', 0.3, 0.1], ['完全不相关', 3, 0], ['分辨为零', 0, 1], ['满分附近', 5, 1]]) {
  const o = w00(dp, r); console.log(`${lab.padEnd(10)} d'=${dp} r=${r}: D=${f3(o.D)} ρ=${f3(o.rho)} acc=${pct(o.acc)}  MC(20000)=${pct(w00mc(dp, r, 20000, 7))}`); }

// ───────── W01 Weber: JND staircase ─────────
// Observer: internal noise σ(I) = √(σ0² + (c·I)²); 2AFC P(correct | Δ) = Φ(Δ / (σ√2)). JND(75%) = Φ⁻¹(.75)·√2·σ ≈ 0.954σ.
// Weber fraction k is the slider: c = k / 0.954 (so JND75 = k·I when σ0 = 0). 2-down-1-up converges to 70.7% (Levitt 1971).
H('W01 Weber staircase');
const z75 = PhiInv(0.75), z707 = PhiInv(Math.sqrt(0.5));
function sigmaW(I, k, s0) { const c = k / (z75 * Math.SQRT2); return Math.sqrt(s0 * s0 + (c * I) * (c * I)); }
function jnd(I, k, s0, p) { return PhiInv(p) * Math.SQRT2 * sigmaW(I, k, s0); }
function pNotice(I, d, k, s0) { return Phi(d / (Math.SQRT2 * sigmaW(I, k, s0))); }
function staircase(I, k, s0, trials, seed) { const R = lcg(seed); let d = 0.5 * I + 2, run = 0, last = 0, revs = []; const trace = [];
  for (let t = 0; t < trials; t++) { const ok = R() < pNotice(I, d, k, s0); trace.push([d, ok]);
    if (ok) { run++; if (run === 2) { run = 0; if (last === 1) revs.push(d); last = -1; d = d / 1.25; } }
    else { run = 0; if (last === -1) revs.push(d); last = 1; d = d * 1.25; } }
  const tail = revs.slice(-6); const est = tail.length ? Math.exp(tail.reduce((a, b) => a + Math.log(b), 0) / tail.length) : d; return { est, revs: revs.length, trace }; }
for (const [lab, I] of [['淡茶 10 g/L', 10], ['甜奶茶 80 g/L', 80], ['接近阈值 1 g/L', 1]]) {
  const k = 0.15, s0 = 0.3; const st = staircase(I, k, s0, 80, 11);
  console.log(`${lab}: JND75=${f2(jnd(I, k, s0, .75))} g/L (Weber frac ${pct(jnd(I, k, s0, .75) / I)}), JND70.7=${f2(jnd(I, k, s0, Math.sqrt(.5)))}, staircase est=${f2(st.est)} (${st.revs} reversals), P(notice +5 g/L)=${pct(pNotice(I, 5, k, s0))}`); }
console.log('check: σ0=0 ⇒ JND75/I = k exactly:', f3(jnd(40, 0.15, 0, .75) / 40), '; staircase target ratio JND70.7/JND75 =', f3(z707 / z75));
{ let s = 0; for (let seed = 1; seed <= 200; seed++) s += staircase(40, 0.15, 0, 80, seed).est; console.log('mean staircase est at I=40, k=.15, σ0=0 over 200 seeds:', f2(s / 200), 'vs theory JND70.7', f2(jnd(40, .15, 0, Math.sqrt(.5)))); }

// ───────── W02 triangle test / 3-AFC / 2-AFC: proportion correct from d′ (Thurstonian), binomial pass rates ─────────
H('W02 Thurstonian P(correct) and binomial test');
function integ(f, a, b, n) { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; }
function pTri(dp) { const a = Math.sqrt(3), b = dp * Math.sqrt(2 / 3); return 2 * integ(z => (Phi(-z * a + b) + Phi(-z * a - b)) * phi(z), 0, 8, 800); } // Ennis 1993 form
function p3afc(dp) { return integ(z => phi(z - dp) * Phi(z) * Phi(z), -8, 10, 1200); }
function p2afc(dp) { return Phi(dp / Math.SQRT2); }
function binomTail(n, k, p) { let s = 0; for (let j = k; j <= n; j++) { let c = 1; for (let i = 0; i < j; i++) c = c * (n - i) / (i + 1); s += c * Math.pow(p, j) * Math.pow(1 - p, n - j); } return s; }
function critK(n, g, alpha) { for (let k = 0; k <= n; k++) if (binomTail(n, k, g) <= alpha) return k; return n + 1; }
for (const dp of [0, 0.5, 1, 1.5, 2, 3]) console.log(`d'=${dp}: triangle ${pct(pTri(dp))}  3-AFC ${pct(p3afc(dp))}  2-AFC ${pct(p2afc(dp))}`);
// proportion of "true discriminators" model (guessing model): Pc = pd + (1-pd)/3
for (const [lab, n, dp, meth] of [['只做 1 轮', 1, 1.5, 'tri'], ['6 轮', 6, 1.5, 'tri'], ['12 轮', 12, 1.5, 'tri'], ['24 轮', 24, 1.5, 'tri'], ['同一对换问法 6 轮 3-AFC', 6, 1.5, '3afc'], ['24 轮 3-AFC', 24, 1.5, '3afc']]) {
  const g = meth === 'tri' || meth === '3afc' ? 1 / 3 : 0.5; const pc = meth === 'tri' ? pTri(dp) : p3afc(dp); const k = critK(n, g, 0.05);
  console.log(`${lab}: Pc=${pct(pc)} pass line ${k > n ? '无法及格' : k + '/' + n}; guesser passes ${k > n ? '—' : pct(binomTail(n, k, g))}; true taster passes ${k > n ? '0%' : pct(binomTail(n, k, pc))}`); }
console.log('guesser: 1/1 correct =', pct(1 / 3), '; 3/3 =', pct(binomTail(3, 3, 1 / 3)), '; ≥2/3 =', pct(binomTail(3, 2, 1 / 3)), '; lady tasting tea 1/70 =', pct(1 / 70));
console.log('ISO-style critical values α=.05 triangle: n=6→', critK(6, 1 / 3, .05), ' n=12→', critK(12, 1 / 3, .05), ' n=24→', critK(24, 1 / 3, .05), ' n=30→', critK(30, 1 / 3, .05));
{ const pd = 0.5, pc = pd + (1 - pd) / 3; console.log(`guessing-model taster pd=0.5 → Pc=${pct(pc)}: passes 6 rounds (≥${critK(6, 1 / 3, .05)}) ${pct(binomTail(6, critK(6, 1 / 3, .05), pc))}`); }

// ───────── W03 prior × evidence: label shift shrinks as discrimination sharpens ─────────
// Sample's true quality s = 5 (0–10). Label prior: cheap μ = 3, expensive μ = 7, label trust σL. Sensory evidence noise σs (novice 2, trained 1, expert 0.5);
// ambiguous dimension (整体品质) multiplies σs by 2. Posterior mean = w·μ + (1−w)·s, w = (1/σL²)/(1/σL² + 1/σs²). Label gap = w·(7 − 3).
H('W03 precision-weighted label effect');
function w03(sigS, sigL, amb) { const s = sigS * (amb ? 2 : 1); const w = (1 / (sigL * sigL)) / (1 / (sigL * sigL) + 1 / (s * s)); return { w, hi: w * 7 + (1 - w) * 5, lo: w * 3 + (1 - w) * 5, gap: w * 4 }; }
for (const [lab, sS, amb] of [['新手', 2, 0], ['受过训练', 1, 0], ['专家', 0.5, 0], ['专家评整体品质', 0.5, 1], ['新手评整体品质', 2, 1]]) {
  const o = w03(sS, 1.5, amb); console.log(`${lab}: weight on label ${pct(o.w)}, expensive ${f2(o.hi)}, cheap ${f2(o.lo)}, gap ${f2(o.gap)}`); }
console.log('blind: no prior → posterior = evidence, gap 0. σL→∞ (does not believe labels) → gap→0:', f3(w03(2, 100, 0).gap));

// ───────── W04 chunking: recall of a 25-piece board in one glance ─────────
// A "game" board is built from templates (familiar patterns) of 2–5 pieces drawn from a library of 300; a "random" board scatters the same pieces,
// and only by chance do 2 adjacent pieces form a known pattern (prob q = 0.05 per pair-slot). The viewer knows each template with prob
// e·(size-weighted): small templates known earlier (P_know = e^(size−1) … no: P_know(size) = min(1, e·2/size)?). Spec: P_know(size) = e^((size−1)/2).
// Short-term store holds C units (C = 4 示意); a known template = 1 unit carrying `size` pieces; unknown pieces cost 1 unit each.
// Greedy: fill the store with the largest known chunks first. Recall = pieces carried. Average over 200 seeded boards.
H('W04 chunk recall');
function w04(e, structured, C, seed, boards) { const R = lcg(seed); let tot = 0;
  for (let b = 0; b < boards; b++) { const chunks = []; let left = 25;
    if (structured) { while (left > 0) { const sz = Math.min(left, 2 + Math.floor(R() * 4)); chunks.push(R() < (e > 0 ? Math.pow(e, (sz - 1) / 2) : 0) ? sz : -sz); left -= sz; } }
    else { for (let i = 0; i < 12; i++) chunks.push(R() < 0.05 * (e > 0 ? Math.sqrt(e) : 0) ? 2 : -2); chunks.push(-1); }
    // known chunks give size per unit; unknown chunks give 1 piece per unit
    const known = chunks.filter(x => x > 0).sort((a, b) => b - a); let units = C, got = 0;
    for (const k of known) { if (units <= 0) break; got += k; units--; } got += Math.max(0, units); tot += Math.min(25, got); }
  return tot / boards; }
for (const [lab, e] of [['新手', 0.05], ['中级', 0.5], ['大师', 1.0]]) console.log(`${lab} e=${e}: game ${f2(w04(e, true, 4, 3, 400))} pieces, random ${f2(w04(e, false, 4, 3, 400))} pieces`);
console.log('capacity 7 (old 7±2 view), master game:', f2(w04(1, true, 7, 3, 400)), '; novice game:', f2(w04(0.05, true, 7, 3, 400)));
