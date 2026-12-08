// spec_check_b.js — node prototypes of the widget models for 《品味的逻辑》 W05–W09 (architect, 2026-12-07).
// Run: node tools/taste_qa/proto/spec_check_b.js   (light; a few seconds)
// NOTE: the W05 and W06 blocks below are v1 and are SUPERSEDED by spec_check_c.js (W05 v1 showed no blocked/interleaved gap; W06 v1 assumed an
// expert peak shift that FACTS contradicts). W07, W08, W09 here are current.
'use strict';
function lcg(seed) { let s = seed >>> 0; return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function gauss(r) { let u = 0, v = 0; while (u === 0) u = r(); v = r(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const pct = x => (100 * x).toFixed(1) + '%', f2 = x => x.toFixed(2), f3 = x => x.toFixed(3);
const H = s => console.log('\n=== ' + s);

// ───────── W05 「比较练了什么」: an online learner (delta rule with a bias term) learning to tell two styles apart ─────────
// Item = [d, n1..n4]: d is the one diagnostic feature (style A: +Δ/2, B: −Δ/2, plus noise σ), n_k are nuisance features (pure noise σ).
// Learner score = w·x + b; with feedback it updates w += η(y − score)x, b += η(y − score). Schedules over T training items:
//  - blocked: runs of B items of one style, then B of the other; - interleaved: alternate; - side-by-side: each step shows one A and one B
//    together and learns from the difference x_A − x_B (target 2), so the bias and anything the pair shares cancel;
//  - no feedback: nothing to learn from (w stays 0).
// Shared nuisance in side-by-side: the two items share a context term (lighting/day) c added to every feature; it cancels in the difference.
// Test: sensitivity d′ = (w_d·Δ) / (σ·|w|) on fresh items (bias-free), and accuracy with the learnt bias on a fresh 50/50 test set.
H('W05 delta-rule learner: blocked vs interleaved vs side-by-side vs no feedback');
function w05(sched, T, eta, opt) { opt = opt || {}; const K = 5, Delta = opt.Delta || 1, sig = opt.sig || 1, csd = opt.ctx || 0.8, B = opt.B || 8; const R = lcg(opt.seed || 5);
  let w = new Array(K).fill(0), b = 0;
  const item = (y, ctx) => { const x = new Array(K); x[0] = y * Delta / 2 + sig * gauss(R) + ctx; for (let k = 1; k < K; k++) x[k] = sig * gauss(R) + ctx; return x; };
  const upd = (x, y) => { let s = b; for (let k = 0; k < K; k++) s += w[k] * x[k]; const e = y - s; for (let k = 0; k < K; k++) w[k] += eta * e * x[k]; b += eta * e; };
  for (let t = 0; t < T; t++) {
    if (sched === 'none') break;
    if (sched === 'side') { if (t % 2) continue; const c = csd * gauss(R); const a = item(1, c), z = item(-1, c); const d = a.map((v, k) => v - z[k]);
      let s = 0; for (let k = 0; k < K; k++) s += w[k] * d[k]; const e = 2 - s; for (let k = 0; k < K; k++) w[k] += eta * e * d[k] / 2; continue; }
    const y = sched === 'blocked' ? (Math.floor(t / B) % 2 ? -1 : 1) : (t % 2 ? -1 : 1); upd(item(y, csd * gauss(R)), y); }
  const nw = Math.sqrt(w.reduce((a, v) => a + v * v, 0)); const dprime = nw > 0 ? w[0] * Delta / (Math.sqrt(sig * sig + 0) * nw) : 0;
  // accuracy on fresh items (with context noise, learnt bias)
  const R2 = lcg(99); let ok = 0; const N = 4000; for (let i = 0; i < N; i++) { const y = i % 2 ? -1 : 1; const c = csd * gauss(R2); let s = b;
    s += w[0] * (y * Delta / 2 + sig * gauss(R2) + c); for (let k = 1; k < K; k++) s += w[k] * (sig * gauss(R2) + c); if (s * y > 0) ok++; }
  return { w0: w[0], nuis: Math.sqrt(w.slice(1).reduce((a, v) => a + v * v, 0)), b, dprime, acc: nw > 0 ? ok / N : 0.5 }; }
for (const T of [24, 48, 96]) for (const s of ['blocked', 'interleaved', 'side', 'none']) {
  // average over seeds
  let acc = 0, dp = 0; const S = 60; for (let seed = 1; seed <= S; seed++) { const o = w05(s, T, 0.05, { seed }); acc += o.acc; dp += o.dprime; }
  console.log(`T=${T} ${s.padEnd(11)} acc ${pct(acc / S)}  sensitivity d'=${f2(dp / S)}`); }
console.log('-- block length sweep (T=48):'); for (const B of [1, 2, 4, 8, 12]) { let acc = 0; for (let seed = 1; seed <= 60; seed++) acc += w05('blocked', 48, 0.05, { seed, B }).acc; console.log(`  B=${B}: ${pct(acc / 60)}`); }
console.log('-- learning-rate sensitivity (T=48):'); for (const eta of [0.02, 0.05, 0.1]) { const row = ['blocked', 'interleaved', 'side'].map(s => { let a = 0; for (let seed = 1; seed <= 60; seed++) a += w05(s, 48, eta, { seed }).acc; return s + ' ' + pct(a / 60); }); console.log('  η=' + eta + ': ' + row.join(' | ')); }

// ───────── W06 two-factor exposure model: liking = fluency gain − boredom ─────────
// For an item of complexity c (1 = simple … 4 = complex) heard n times by a listener with prior experience E (extra exposures to similar material):
//   fluency F(n) = 1 − exp(−(n + E)/(τ·c))   (complex items take longer to become easy to process)
//   boredom  Bo(n) = β·(n + E)/c            (simple items wear out faster per exposure)
//   initial strangeness penalty S = κ·(c − 1)·exp(−(n+E)/(τ·c))  (an unfamiliar complex item is unpleasant at first)
//   liking L = F − Bo − S   (示意). Peak exposure n* where dL/dn = 0.
H('W06 liking vs exposures (fluency − boredom − strangeness)');
function w06L(n, c, E, p) { p = p || {}; const tau = p.tau || 4, beta = p.beta || 0.012, kap = p.kap || 0.35; const m = n + E;
  return (1 - Math.exp(-m / (tau * c))) - beta * m / c - kap * (c - 1) * Math.exp(-m / (tau * c)); }
function peakN(c, E, p) { let best = -1e9, bn = 0; for (let n = 0; n <= 200; n++) { const v = w06L(n, c, E, p); if (v > best) { best = v; bn = n; } } return { n: bn, L: best }; }
for (const E of [0, 20]) { const row = [1, 2, 4].map(c => { const pk = peakN(c, E); return `c=${c}: L(0)=${f2(w06L(0, c, E))} L(15)=${f2(w06L(15, c, E))} L(40)=${f2(w06L(40, c, E))} peak@${pk.n}`; }); console.log(`E=${E}: ` + row.join(' | ')); }
{ // which item is favourite after n exposures
  for (const n of [0, 5, 15, 40]) { const Ls = [1, 2, 4].map(c => w06L(n, c, 0)); const fav = ['简单', '中等', '复杂'][Ls.indexOf(Math.max(...Ls))]; console.log(`n=${n}: favourite ${fav} (${Ls.map(f2).join(', ')})`); } }
// Güçlütürk-style artefact: half the people like simple (L = −a·c), half like complex (L = +a·c ... ) → population mean can look like an inverted U only with unequal monotone curves; check
{ const cs = [1, 1.5, 2, 2.5, 3, 3.5, 4]; const groupA = c => 1 - 0.25 * (c - 1) * (c - 1) / 2; const groupB = c => 0.2 + 0.18 * (c - 1); const mean = cs.map(c => (2 * groupA(c) + groupB(c)) / 3);
  console.log('mix of 2/3 "simple-lovers" (concave down) + 1/3 "complex-lovers" (rising):', mean.map(f2).join(' ')); }

// ───────── W07 averageness: composites of abstract outlines ─────────
// An outline = radial profile r(θ) = 1 + Σ_{k=2..6} a_k cos(kθ) + b_k sin(kθ). A "world" has a mean profile μ (its typical shape) and
// individual variation s = 0.12 per coefficient. A viewer's prototype = the mean of the world it has seen. Rating = exp(−D²/(2·0.15²)),
// D = RMS distance between the outline and the viewer's prototype. Composite of n members = coefficient-wise average.
H('W07 composites: rating rises with n; viewers from another world prefer their own average');
function w07(n, viewerWorld, shapeWorld, seed) { const R = lcg(seed); const K = 10; const muA = [0.10, 0, 0.05, 0, 0, 0.04, 0, 0, 0, 0], muB = [-0.06, 0.08, 0, 0.06, 0.05, 0, 0, 0, 0, 0];
  const mu = shapeWorld === 'A' ? muA : muB, proto = viewerWorld === 'A' ? muA : (viewerWorld === 'B' ? muB : muA.map((v, i) => (v + muB[i]) / 2));
  let comp = new Array(K).fill(0); for (let j = 0; j < n; j++) for (let i = 0; i < K; i++) comp[i] += (mu[i] + 0.12 * gauss(R)) / n;
  const D = Math.sqrt(comp.reduce((a, v, i) => a + (v - proto[i]) * (v - proto[i]), 0) / 2); return { D, rating: Math.exp(-D * D / (2 * 0.15 * 0.15)) }; }
for (const n of [1, 2, 4, 8, 16, 32]) { let rA = 0, rB = 0, S = 100; for (let s = 1; s <= S; s++) { rA += w07(n, 'A', 'A', s).rating; rB += w07(n, 'B', 'A', s).rating; }
  console.log(`n=${n}: world-A composite rated by A-viewer ${f3(rA / S)}, by B-viewer ${f3(rB / S)}`); }
{ let r = 0; for (let s = 1; s <= 100; s++) r += w07(32, 'mix', 'A', s).rating; console.log('n=32 rated by a viewer who has seen both worlds:', f3(r / 100)); }

// ───────── W08 cumulative advantage: 48 songs, 8 worlds + 1 independent world ─────────
// Song appeal a_i (download probability once listened) from a seeded Beta-like draw in [0.1, 0.6]. Each arriving listener picks one song to
// listen to with prob ∝ (1 + d_i)^γ (γ = 0: independent; γ > 0: shown download counts); downloads with prob a_i. 2,000 listeners per world.
// "Inverted" preset (Salganik & Watts 2008 idea): world starts with the true ranking from an independent run, displayed upside down (d_i seeded
// with the counts of song (49−rank)), then runs on.  KPIs: Gini of downloads, unpredictability U (mean over songs of the spread of market share
// across the 8 worlds, as in Salganik et al. 2006), distinct #1 songs across 8 worlds, rank correlation appeal↔downloads.
H('W08 cumulative advantage worlds');
function appeals(seed) { const R = lcg(seed); const a = []; for (let i = 0; i < 48; i++) { const u = (R() + R() + R()) / 3; a.push(0.1 + 0.5 * u); } return a; }
function runWorld(a, gamma, L, seed, init) { const R = lcg(seed); const d = init ? init.slice() : new Array(48).fill(0);
  for (let l = 0; l < L; l++) { let tot = 0; const wts = d.map(x => Math.pow(1 + x, gamma)); for (const x of wts) tot += x; let u = R() * tot, i = 0; while (u > wts[i] && i < 47) { u -= wts[i]; i++; } if (R() < a[i]) d[i]++; }
  return d; }
function gini(x) { const s = x.slice().sort((p, q) => p - q), n = s.length; let num = 0, tot = 0; for (let i = 0; i < n; i++) { num += (2 * (i + 1) - n - 1) * s[i]; tot += s[i]; } return tot ? num / (n * tot) : 0; }
function spearman(x, y) { const rk = v => { const idx = v.map((val, i) => [val, i]).sort((p, q) => p[0] - q[0]); const r = new Array(v.length); idx.forEach((p, k) => r[p[1]] = k); return r; };
  const rx = rk(x), ry = rk(y), n = x.length; let s = 0; for (let i = 0; i < n; i++) s += (rx[i] - ry[i]) ** 2; return 1 - 6 * s / (n * (n * n - 1)); }
function w08(gamma, inverted, L) { const a = appeals(42); const worlds = []; let init = null;
  if (inverted) { const ind = runWorld(a, 0, L, 777); const order = ind.map((v, i) => [v, i]).sort((p, q) => q[0] - p[0]).map(p => p[1]); init = new Array(48); order.forEach((song, r) => init[song] = ind[order[47 - r]]); }
  for (let w = 0; w < 8; w++) worlds.push(runWorld(a, gamma, L, 1000 + w, init));
  const shares = worlds.map(d => { const t = d.reduce((p, q) => p + q, 0); return d.map(x => x / t); });
  let U = 0; for (let i = 0; i < 48; i++) { let s = 0; for (let w = 0; w < 8; w++) for (let v = w + 1; v < 8; v++) s += Math.abs(shares[w][i] - shares[v][i]); U += s / 28; } U /= 48;
  const g = worlds.reduce((p, d) => p + gini(d), 0) / 8; const tops = new Set(worlds.map(d => d.indexOf(Math.max(...d)))); const rho = worlds.reduce((p, d) => p + spearman(a, d), 0) / 8;
  const best = a.indexOf(Math.max(...a)); const bestTop = worlds.filter(d => d.indexOf(Math.max(...d)) === best).length; const tot = worlds.reduce((p, d) => p + d.reduce((x, y) => x + y, 0), 0) / 8;
  return { g, U, tops: tops.size, rho, bestTop, tot }; }
for (const [lab, g, inv] of [['独立', 0, false], ['弱影响 γ=0.5', 0.5, false], ['强影响 γ=1', 1, false], ['更强 γ=1.5', 1.5, false], ['颠倒排名 γ=1', 1, true]]) {
  const o = w08(g, inv, 2000); console.log(`${lab}: Gini ${f3(o.g)}  U ${(o.U * 1000).toFixed(2)}e-3  distinct #1 ${o.tops}/8  rank corr ${f2(o.rho)}  best song #1 in ${o.bestTop}/8  downloads/world ${o.tot.toFixed(0)}`); }

// ───────── W09 price as a signal: honest and dishonest sellers ─────────
// Share q of sellers make good items (cost 0.6), the rest poor items (cost 0.2). Prices: high P_H = 1.0, low P_L = 0.5. Each customer would buy
// R = 5 times. A share f of buyers can tell quality after use (from W02: f is the share who reliably notice); they stop buying an overpriced poor
// item. A poor-item seller who charges the high price gains G(f) = (P_H − c_L)(1 + (R−1)(1−f)) − (P_L − c_L)R over pricing honestly; sellers differ
// in how much they dislike cheating (κ ~ U[0, 2.5]); share of poor sellers who mimic m = clamp(G/2.5, 0, 1).
// Status value V (Veblen): some buyers keep buying a high-priced item for the price itself; then detection loses force: effective f' = f·(1 − V).
// Outputs: P(good | high price) = q / (q + (1−q)m); correlation of price and quality across all items; share of the premium paid by buyers of
// high-priced items that buys quality = P(good|high).
H('W09 price informativeness vs share of buyers who can tell');
function w09(f, q, V) { const PH = 1, PL = 0.5, cL = 0.2, R = 5; const fe = f * (1 - V); const G = (PH - cL) * (1 + (R - 1) * (1 - fe)) - (PL - cL) * R; const m = Math.max(0, Math.min(1, G / 2.5));
  const hiGood = q, hiPoor = (1 - q) * m, loPoor = (1 - q) * (1 - m); const pGoodHi = hiGood / (hiGood + hiPoor);
  // correlation between price (1 = high, 0 = low) and quality (1 good, 0 poor) — phi coefficient
  const pH = hiGood + hiPoor, pG = q; const cov = hiGood - pH * pG; const r = cov / Math.sqrt(pH * (1 - pH) * pG * (1 - pG) || 1); return { G, m, pGoodHi, r: (pH >= 1 - 1e-12 ? 0 : r) }; }
for (const [lab, f, V] of [['一眼看得出 f=0.9', 0.9, 0], ['用了才知道 f=0.5', 0.5, 0], ['几乎没人分得出 f=0.05', 0.05, 0], ['分得出但为了面子 f=0.9 V=0.6', 0.9, 0.6]]) {
  const o = w09(f, 0.4, V); console.log(`${lab}: mimic share ${pct(o.m)}  P(good|high price) ${pct(o.pGoodHi)}  price–quality r ${f2(o.r)}`); }
console.log('threshold f where mimicry stops (G=0):', f3((0.8 * 5 - 1.5) / (0.8 * 4)), ' (q=0.4)');
for (let f = 0; f <= 1.0001; f += 0.25) { const o = w09(f, 0.4, 0); console.log(`  f=${f.toFixed(2)} r=${f2(o.r)} P(good|hi)=${pct(o.pGoodHi)}`); }
