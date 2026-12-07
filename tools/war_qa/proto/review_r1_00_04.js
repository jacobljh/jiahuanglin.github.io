// review_r1: independent re-derivation of every number in lessons 00–04 (prose + self-checks).
// node tools/war_qa/proto/review_r1_00_04.js
const f = (x, d = 3) => x.toFixed(d), pc = x => (100 * x).toFixed(1) + '%';
function log(...a) { console.log(...a); }

// ---------- 04 engine (clamped) ----------
function w04(p0, D, d, cA) {
  const p1 = Math.max(0, p0 - D);
  const W = (p0 - cA) / (1 - d), P = 1 + d * Math.max(0, p1 - cA) / (1 - d);
  const thr = (p0 - cA) > (1 - d) + 1e-12 ? (1 - d) / d * (1 - p0 + cA) : Infinity;
  return { W, P, thr, fight: W > P + 1e-12 };
}
// brute force: smallest D (grid) at which fight
function bruteThr(p0, d, cA) { for (let D = 0; D <= 1; D += 1e-5) if (w04(p0, D, d, cA).fight) return D; return Infinity; }

log('=== 04');
for (const d of [0.5, 0.8, 0.9, 0.95]) { const r = w04(0.5, 0.1, d, 0.1); log('delta', d, 'thr', f(r.thr), 'brute', f(bruteThr(0.5, d, 0.1))); }
for (const [p0, D, d, cA] of [[0.5, 0.03, 0.9, 0.1], [0.5, 0.1, 0.9, 0.1], [0.5, 0.1, 0.5, 0.1], [0.5, 0.08, 0.9, 0.3], [0.8, 0.1, 0.9, 0.1]]) {
  const r = w04(p0, D, d, cA); log(JSON.stringify({ p0, D, d, cA }), 'W', f(r.W, 2), 'P', f(r.P, 2), 'thr', f(r.thr), 'fight', r.fight);
}
log('side condition p0-cA > 1-delta: 0.5-0.1=0.4 vs 1-0.5=0.5 ->', 0.4 > 0.5);
// unclamped vs clamped disagreement example: p0=0.5,cA=0.1,d=0.9, D=0.45 (p1=0.05<cA)
{ const D = 0.45, p1 = 0.05; const Pun = 1 + 0.9 * (p1 - 0.1) / 0.1; log('large shift: unclamped P', f(Pun, 2), 'clamped P', f(w04(0.5, D, 0.9, 0.1).P, 2)); }
log('-- 04 self-checks');
{ const r1 = w04(0.6, 0.1, 0.8, 0.1), r2 = w04(0.6, 0.15, 0.8, 0.1); log('Q1 thr', f(r1.thr), 'D=.1', f(r1.W, 2), f(r1.P, 2), r1.fight, 'D=.15', f(r2.P, 2), r2.fight); }
{ const a = w04(0.5, 0.05, 0.9, 0.1), b = w04(0.5, 0.05, 0.95, 0.1); log('Q2 thr', f(a.thr), f(b.thr), 'vals', f(a.W, 2), f(a.P, 2), a.fight, f(b.W, 2), f(b.P, 2), b.fight); }
log('Q3 first-strike width', f(0.1 + 0.1 - 2 * 0.12, 2), '; f=.05 width', f(0.2 - 0.1, 2));

// ---------- 00 three gaps (with 04's clamped commitment) ----------
log('=== 00');
function gaps(p, c, sig, D, k) {
  const cA = c / 2, cB = c / 2; let pi = 0, pcm = 0, pd = 0;
  if (sig > 0) { const lo = cB * (1 - sig), hi = cB * (1 + sig); let t = Math.max(lo, Math.min(hi, (hi - cA) / 2)); t = Math.min(t, 1 - p); pi = Math.max(0, Math.min(1, (t - lo) / (hi - lo))); }
  if (D > 0 && w04(p, D, 0.9, cA).fight) pcm = 1;
  if (isFinite(k)) { pd = 1; for (let j = 0; j < k; j++) { const g = j / (k - 1); if (g >= p - cA - 1e-12 && g <= p + cB + 1e-12) { pd = 0; break; } } }
  return [pi, pcm, pd, 1 - (1 - pi) * (1 - pcm) * (1 - pd)];
}
function share(c, sig, D, k) { const acc = [0, 0, 0, 0]; for (let i = 0; i < 1000; i++) { const r = gaps(0.05 + 0.9 * (i + 0.5) / 1000, c, sig, D, k); r.forEach((v, j) => acc[j] += v); } return acc.map(v => pc(v / 1000)); }
log('all off c=.02/.2/.5', share(0.02, 0, 0, Infinity)[3], share(0.2, 0, 0, Infinity)[3], share(0.5, 0, 0, Infinity)[3]);
log('sig=1', share(0.2, 1, 0, Infinity)[0], 'sig=.5', share(0.2, 0.5, 0, Infinity)[0]);
log('D=.05', share(0.2, 0, 0.05, Infinity)[1], 'D=.2', share(0.2, 0, 0.2, Infinity)[1], 'D=.3', share(0.2, 0, 0.3, Infinity)[1]);
log('k=2', share(0.2, 0, 0, 2)[2], 'all on (sig1,D.05,k2)', share(0.2, 1, 0.05, 2)[3]);
log('-- 00 self-check: thr p=.9', f(w04(0.9, 0, 0.9, 0.1).thr), 'p=.2', w04(0.2, 0, 0.9, 0.1).thr, 'p=.2 war value', f((0.2 - 0.1) / 0.1, 2));
log('   p=.9 D=.05 fight', w04(0.9, 0.05, 0.9, 0.1).fight, '; p=.2 D=.05/.3 fight', w04(0.2, 0.05, 0.9, 0.1).fight, w04(0.2, 0.3, 0.9, 0.1).fight);

// ---------- 01 ----------
log('=== 01');
function rng(p, cA, cB, rho) { const L = Math.pow(Math.max(0, p - cA), 1 / rho), H = 1 - Math.pow(Math.max(0, 1 - p - cB), 1 / rho); return [L, H, H - L]; }
log('.5/.1/.1', rng(0.5, 0.1, 0.1, 1).map(x => f(x, 2)), '.85', rng(0.85, 0.1, 0.1, 1).map(x => f(x, 2)), '.3/.3', rng(0.5, 0.3, 0.3, 1).map(x => f(x, 2)), 'rho.5', rng(0.5, 0.1, 0.1, 0.5).map(x => f(x, 2)), '.01', rng(0.5, 0.01, 0.01, 1).map(x => f(x, 2)));
log('rho where empty (c=.1/.1):', f(Math.log(0.4) / Math.log(0.5), 4));
log('one-sided: B alone loving risk, A neutral, empty when rhoB >', f(Math.log(0.4) / Math.log(0.6), 3));
log('$100 example: EV', 0.5 * 100 - 20, 'range 30..70');
log('Q1', rng(0.7, 0.05, 0.15, 1).map(x => f(x, 2)), 'Q2', rng(0.5, 0.1, 0.15, 1).map(x => f(x, 3)), rng(0.5, 0.2, 0.3, 1).map(x => f(x, 3)), 'mid', f(0.5 + 0.025, 3), f(0.5 + 0.05, 3));

// ---------- 02 ----------
log('=== 02');
function w02(p, cA, sig, m = 0.2) {
  const lo = m * (1 - sig), hi = m * (1 + sig);
  // brute force over demands
  let best = -9, bt = 0;
  for (let t = Math.max(0, lo - 0.05); t <= Math.min(1 - p, hi) + 1e-12; t += 1e-5) {
    const acc = hi - lo < 1e-12 ? (t <= lo + 1e-12 ? 1 : 0) : Math.max(0, Math.min(1, (hi - t) / (hi - lo)));
    const eu = acc * (p + t) + (1 - acc) * (p - cA);
    if (eu > best + 1e-12) { best = eu; bt = t; }
  }
  const war = hi - lo < 1e-12 ? 0 : Math.max(0, (bt - lo) / (hi - lo));
  return { x: p + bt, war, eu: best, safe: p + lo };
}
for (const [s, c] of [[0.3, 0.2], [0.6, 0.2], [0.65, 0.2], [0.7, 0.2], [1, 0.2], [1, 0.05], [1, 0.4]]) { const r = w02(0.5, c, s); log('sig', s, 'cA', c, 'x', f(r.x), 'war', pc(r.war), 'eu', f(r.eu), 'safe', f(r.safe)); }
for (const p of [0.2, 0.8]) log('p', p, 'war', pc(w02(p, 0.2, 1).war));
log('thr (m+cA)/3m', f((0.2 + 0.2) / 0.6, 4));
log('mutual optimism width', f(0.2 - (0.6 + 0.6 - 1), 2), f(0.2 - (0.65 + 0.65 - 1), 2));
{ const r = w02(0.5, 0.1, 1); log('Q1', f(r.x), pc(r.war), f(r.eu, 4), 'gain', f(r.eu - 0.5, 4)); }
{ log('Q2 thr', f(0.3 / 0.6, 2)); const a = w02(0.5, 0.1, 0.4), b = w02(0.5, 0.1, 0.8); log('  sig.4 war', pc(a.war), 'sig.8 x', f(b.x), 'war', pc(b.war)); }

// ---------- 03: brute-force equilibrium check ----------
log('=== 03');
const PI = 0.4, VH = 1, VL = 0.4, wH = 0.5 * VH - 0.3, wL = 0.5 * VL - 0.3, G = 0.5, C = 0.5;
// Given strategies (sH, sL = prob of signaling; R = total prob a signaler is challenged; non-signalers challenged w.p.1),
// check best responses. Mode 'sink' (pay k up front) or 'tie' (pay a only if challenged & yields).
function payoffs(mode, cost, R, eps) {
  // returns [H signal, H no-signal, L signal, L no-signal]
  if (mode === 'sink') {
    const Hs = -cost + R * wH + (1 - R) * VH, Ls = -cost + R * Math.max(0, wL) + (1 - R) * VL;
    return [Hs, wH, Ls, 0];
  }
  // tie: if challenged, choose max(fight value, -a)
  const Hs = R * Math.max(wH, -cost) + (1 - R) * VH, Ls = R * Math.max(wL, -cost) + (1 - R) * VL;
  return [Hs, wH, Ls, 0];
}
function solve03(mode, cost, eps) {
  // search over equilibria of the form: H signals w.p. sH, L w.p. sL, challenger challenges a read signaler w.p. r; misread w.p. eps -> challenge.
  const sols = [];
  for (let sH = 0; sH <= 1.0001; sH += 0.01) for (let sL = 0; sL <= 1.0001; sL += 1 / 300) {
    if (sH + sL === 0) continue;
    const mu = PI * sH / (PI * sH + (1 - PI) * sL);
    // does a challenged tied L fight?
    const Lfights = mode === 'tie' && wL > -cost;
    const pFight = mu + (1 - mu) * (Lfights ? 1 : 0);
    const chEU = pFight * (-C) + (1 - pFight) * G; // challenger's payoff from challenging a signaler
    const rs = Math.abs(chEU) < 1e-3 ? null : (chEU > 0 ? [1] : [0]);
    const rlist = rs || Array.from({ length: 201 }, (_, i) => i / 200);
    for (const r of rlist) {
      const R = eps + (1 - eps) * r;
      const [Hs, Hn, Ls, Ln] = payoffs(mode, cost, R, eps);
      const tol = 2e-3;
      const okH = (sH > 0.995 && Hs >= Hn - tol) || (sH < 0.005 && Hn >= Hs - tol) || (Math.abs(Hs - Hn) < tol);
      const okL = (sL > 0.995 && Ls >= Ln - tol) || (sL < 0.005 && Ln >= Ls - tol) || (Math.abs(Ls - Ln) < tol);
      if (okH && okL) {
        const war = PI * (sH * R + (1 - sH)) * 1 + (1 - PI) * sL * R * (Lfights ? 1 : 0);
        const chal = PI * (sH * R + 1 - sH) + (1 - PI) * (sL * R + 1 - sL);
        const burned = mode === 'sink' ? (PI * sH + (1 - PI) * sL) * cost : (1 - PI) * sL * R * (Lfights ? 0 : cost);
        sols.push({ sH: +sH.toFixed(2), sL: +sL.toFixed(3), r: +r.toFixed(3), R: +R.toFixed(3), chal: pc(chal), war: pc(war), burned: burned.toFixed(3), bluffWar: pc((1 - PI) * sL * R * (Lfights ? 1 : 0)) });
      }
    }
  }
  // keep those where H signals fully (the informative family); dedupe
  const seen = new Set(); return sols.filter(s => s.sH === 1).filter(s => { const k = s.sL.toFixed(2) + '|' + s.R.toFixed(2); if (seen.has(k)) return false; seen.add(k); return true; });
}
for (const [m, c, e] of [['sink', 0.5, 0.1], ['sink', 0.2, 0.1], ['sink', 0.9, 0.1], ['sink', 0.71, 0.1], ['sink', 0.73, 0.1], ['sink', 0.37, 0.1], ['sink', 0.35, 0.1], ['tie', 0.2, 0.1], ['tie', 0.2, 0.3], ['tie', 0.05, 0.1], ['sink', 0.45, 0], ['sink', 0.3, 0], ['tie', 0.2, 0.2]]) {
  log(m, c, 'eps', e, JSON.stringify(solve03(m, c, e).slice(0, 4)));
}
log('windows eps=.1:', f(0.9 * VL, 2), f(0.9 * (VH - wH), 2));
log('03 Q1 burned k=.45', f(0.4 * 0.45, 2), ' k=.3 R', f(1 - 0.3 / 0.4, 2), 'war', pc(0.4 * 0.25));
log('03 Q2 bluff dragged eps .2', pc(0.6 * 0.2));
