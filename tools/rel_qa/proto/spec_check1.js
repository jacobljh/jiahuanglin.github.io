// spec_check1.js — numeric prototypes for widgets 00–06 of 《宗教的逻辑》. node tools/rel_qa/proto/spec_check1.js
'use strict';
const f2 = x => (Math.round(x * 100) / 100).toFixed(2), f1 = x => x.toFixed(1), pc = x => (x * 100).toFixed(1) + '%';
function Phi(x) { // standard normal CDF (Abramowitz–Stegun 26.2.17)
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x >= 0 ? 1 - p : p;
}
function invPhi(p) { let lo = -9, hi = 9; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }

console.log('\n=== W00 信任能走多远 (acquaintance K/N, costly marker s, watcher w) ===');
// q base share trustworthy; trust iff P(C) > L/(B+L). marker: C wears iff B >= s*kc ; O wears iff G >= s.
function w00(N, o) {
  const q = o.q, B = 3, L = 4, G = 4, kc = 0.4, K = o.K, thr = L / (B + L);
  const qe = q + (1 - q) * 0.6 * o.w;              // watcher belief deters a share of opportunists
  const k = Math.min(1, K / N);
  let regime = 'none', wearC = 0, wearO = 0;
  if (o.marker) { wearC = B >= o.s * kc ? 1 : 0; wearO = G >= o.s ? 1 : 0; regime = wearC && wearO ? 'pool' : wearC ? 'sep' : 'nobody'; }
  // stranger (unknown) trust decision
  let succ = qe * k, betray = 0, strangerTrust = 0;
  const pMarked = wearC ? qe : 0, pUn = 1 - pMarked;
  if (regime === 'sep') { succ += qe * (1 - k); strangerTrust = qe; }
  else if (qe > thr) { succ += qe * (1 - k); betray += (1 - qe) * (1 - k); strangerTrust = 1; }
  const cost = o.marker ? o.s * (wearC * qe + wearO * (1 - qe)) * 0.1 : 0; // 0.1: marker cost per encounter scale
  const welfare = succ * B - betray * L - cost;
  return { succ, betray, welfare, regime, k, qe };
}
function radius(o) { let last = 0; for (let e = 1; e <= 6; e += 0.01) { const N = Math.pow(10, e); if (w00(N, o).succ >= 0.4) last = N; else break; } return last; }
const base = { q: 0.5, K: 150, marker: false, s: 6, w: 0 };
for (const [name, o] of [['熟人 only', base], ['+cheap marker s=2', { ...base, marker: true, s: 2 }], ['+costly marker s=6', { ...base, marker: true, s: 6 }], ['+too costly s=9', { ...base, marker: true, s: 9 }], ['+watcher w=0.5', { ...base, w: 0.5 }]]) {
  const r = [50, 1000, 100000].map(N => { const x = w00(N, o); return `N=${N}: succ ${pc(x.succ)} betray ${pc(x.betray)} W ${f2(x.welfare)} ${x.regime}`; });
  console.log(name.padEnd(22), '| radius', radius(o) >= 999999 ? '∞' : Math.round(radius(o)), '|', r.join(' ; '));
}

console.log('\n=== W01 定义一换，名单就变 ===');
// features: F1 unseen agents, F2 creator/supreme god, F3 set-apart sacred, F4 regular collective rite, F5 linked moral code, F6 ultimate concern, F7 organisation/specialists
const cases = [
  ['A 敬拜唯一造物主的会众', [1, 1, 1, 1, 1, 1, 1], 1],
  ['B 不讲造物主、以修行求解脱的寺院传统', [1, 0, 1, 1, 1, 1, 1], 1],
  ['C 家族祭祖', [1, 0, 1, 1, 1, 1, 0], 0.5],
  ['D 个人求签问卜', [1, 0, 1, 0, 0, 0, 0], 0],
  ['E 国家纪念日仪式', [0, 0, 1, 1, 1, 0, 1], 0],
  ['F 球迷社团', [0, 0, 1, 1, 0, 0, 1], 0],
  ['G 团体冥想课', [0, 0, 0, 1, 0, 1, 1], 0],
  ['H 看星座运势', [0, 0, 0, 0, 0, 0, 0], 0],
  ['I 不信神、每周聚会讲伦理的团体', [0, 0, 0, 1, 1, 1, 1], 0],
  ['J 万物有灵的小型社会', [1, 0, 1, 1, 1, 1, 0], 1],
];
const defs = {
  '泰勒式 F1': f => f[0] === 1,
  '一神模板 F2': f => f[1] === 1,
  '涂尔干式 F3&F4&F5': f => f[2] && f[3] && f[4],
};
for (let k = 1; k <= 7; k++) defs[`多维 ≥${k}`] = f => f.reduce((a, b) => a + b, 0) >= k;
for (const [dn, fn] of Object.entries(defs)) {
  const inc = cases.filter(c => fn(c[1])).map(c => c[0][0]);
  const miss = cases.filter(c => c[2] === 1 && !fn(c[1])).map(c => c[0][0]);
  const extra = cases.filter(c => c[2] === 0 && fn(c[1])).map(c => c[0][0]);
  console.log(dn.padEnd(18), 'in', inc.join(''), '| miss', miss.join('') || '-', '| extra', extra.join('') || '-');
}

console.log('\n=== W02 宁可错报：误差管理 ===');
function w02(p, dp, CM, CFA) {
  // x~N(0,1) no agent, N(dp,1) agent. respond iff x > t. optimal: LR = exp(dp x - dp^2/2) > (1-p)CFA/(p CM)
  const tOpt = (Math.log((1 - p) * CFA / (p * CM)) + dp * dp / 2) / dp;
  const tAcc = (Math.log((1 - p) / p) + dp * dp / 2) / dp; // min total errors
  const ev = t => { const fa = (1 - p) * (1 - Phi(t)), mi = p * Phi(t - dp); return { fa: fa * 1000, mi: mi * 1000, cost: (fa * CFA + mi * CM) * 1000, err: (fa + mi) * 1000 }; };
  return { tOpt, tAcc, opt: ev(tOpt), acc: ev(tAcc) };
}
for (const [nm, a] of [['草里有蛇 p=.05 d=1.5 100:1', [0.05, 1.5, 100, 1]], ['两种错一样贵 1:1', [0.05, 1.5, 1, 1]], ['看不清 d=0.8', [0.05, 0.8, 100, 1]], ['危险常见 p=.3', [0.3, 1.5, 100, 1]]]) {
  const r = w02(...a);
  console.log(nm.padEnd(26), `tOpt ${f2(r.tOpt)} FA/1000 ${f1(r.opt.fa)} miss ${f1(r.opt.mi)} err ${f1(r.opt.err)} cost ${f1(r.opt.cost)} || acc t ${f2(r.tAcc)} FA ${f1(r.acc.fa)} miss ${f1(r.acc.mi)} err ${f1(r.acc.err)} cost ${f1(r.acc.cost)}`);
}

console.log('\n=== W03 言行一致：CRED transmission ===');
// p' = p*r + (1-p)*c*p*(1-h), r=(1-h)aH + h aL
function w03(h, aH, aL, c, p0, G) {
  const r = (1 - h) * aH + h * aL; let p = p0; const tr = [p];
  for (let g = 0; g < G; g++) { p = Math.min(1, Math.max(0, p * r + (1 - p) * c * p * (1 - h))); tr.push(p); }
  const pstar = Math.max(0, 1 - (1 - r) / (c * (1 - h)));
  // critical h: r + c(1-h) = 1  -> (1-h)(aH + c) + h aL = 1 -> h = (aH + c - 1)/(aH + c - aL)
  const hc = (aH + c - 1) / (aH + c - aL);
  let half = null; for (let g = 0; g < tr.length; g++) if (tr[g] <= p0 / 2) { half = g; break; }
  return { r, pstar, hc, tr, half };
}
for (const h of [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.7]) {
  const x = w03(h, 0.95, 0.4, 0.5, 0.9, 12);
  console.log(`h=${h}`, 'r', f2(x.r), 'p*', pc(x.pstar), 'hc', f2(x.hc), 'gen to half', x.half, 'traj', x.tr.slice(0, 7).map(v => (v * 100).toFixed(0)).join(' '));
}

console.log('\n=== W04 昂贵的仪式：分离均衡 (exemplar) ===');
// committed share q; committed value of membership BC~U[0,20]; opportunists BO~U[0,12]; committed effective cost s*(1-phi).
// commons: each committed member contributes v=4, multiplied 1.5, shared equally among members.
function w04(s, q, phi, bcMax = 20, boMax = 12) {
  const fC = Math.max(0, Math.min(1, 1 - s * (1 - phi) / bcMax));
  const fO = Math.max(0, Math.min(1, 1 - s / boMax));
  const nC = 100 * q * fC, nO = 100 * (1 - q) * fO, n = nC + nO;
  const share = n > 0 ? nC / n : 0;
  const pot = 1.5 * 4 * share;                       // per-member return from the commons
  const netC = pot - s * (1 - phi);                  // a committed member's net (excl. private value)
  return { fC, fO, nC, nO, n, share, pot, netC };
}
for (const phi of [0.6, 0]) {
  console.log(`phi=${phi}`);
  let best = { s: 0, v: -1e9 };
  for (let s = 0; s <= 20; s += 0.5) { const x = w04(s, 0.5, phi); const v = x.netC * x.nC; if (v > best.v) best = { s, v }; }
  for (const s of [0, 2, 4, 6, 8, 10, 12, 14, 16]) {
    const x = w04(s, 0.5, phi);
    console.log(`  s=${String(s).padStart(2)} members ${f1(x.n)} (C ${f1(x.nC)} / O ${f1(x.nO)}) share ${pc(x.share)} pot ${f2(x.pot)} netC ${f2(x.netC)} total-netC ${f1(x.netC * x.nC)}`);
  }
  console.log('  best s for committed total net', best.s, f1(best.v));
}

console.log('\n=== W05 神在看着：合作 vs 群体规模 ===');
// g_i ~ U[0,2] temptation. Detect by acquaintances m(N)=min(1,K/N), penalty P. believers (share beta) add Ps.
function w05(N, o) {
  const m = Math.min(1, o.K / N), F = x => Math.max(0, Math.min(1, x / 2));
  const non = F(m * o.P), bel = F(m * o.P + (o.moral ? o.Ps : 0));
  return (1 - o.beta) * non + o.beta * bel;
}
function rad5(o) { let last = 0; for (let e = 1; e <= 6.5; e += 0.01) { const N = Math.pow(10, e); if (w05(N, o) >= 0.5) last = N; } return last; }
const b5 = { K: 150, P: 3, beta: 0, Ps: 1.5, moral: true };
for (const [nm, o] of [['无神', b5], ['70%信道德大神 Ps=1.5', { ...b5, beta: 0.7 }], ['70%信, Ps=2', { ...b5, beta: 0.7, Ps: 2 }], ['神不管道德', { ...b5, beta: 0.7, moral: false }]]) {
  console.log(nm.padEnd(22), [50, 150, 1000, 10000, 1e6].map(N => `N=${N}:${pc(w05(N, o))}`).join(' '), '| radius', Math.round(rad5(o)) > 3e6 ? '∞' : Math.round(rad5(o)));
}

console.log('\n=== W06 严格的教会：俱乐部模型 ===');
// w~U[0,1] outside options. member participation r = 1 - w(1-σ). utility u = G*Qbar*r - σ*C*w (vs 0 outside). Fixed point on Qbar.
function w06(sig, G, C, Npop = 1000) {
  let Q = 0.5, mem = null;
  for (let it = 0; it < 200; it++) {
    let sr = 0, cnt = 0;
    for (let i = 0; i < Npop; i++) { const w = (i + 0.5) / Npop, r = 1 - w * (1 - sig), u = G * Q * r - sig * C * w; if (u >= 0) { sr += r; cnt++; } }
    const nQ = cnt ? sr / cnt : 0; if (Math.abs(nQ - Q) < 1e-9) { mem = cnt; break; } Q = 0.5 * Q + 0.5 * nQ; mem = cnt;
  }
  let su = 0; for (let i = 0; i < Npop; i++) { const w = (i + 0.5) / Npop, r = 1 - w * (1 - sig), u = G * Q * r - sig * C * w; if (u >= 0) su += u; }
  return { Q, mem, avgU: mem ? su / mem : 0, totU: su / Npop };
}
for (const [G, C] of [[2, 3], [2, 4], [1.5, 3]]) {
  console.log(`G=${G} C=${C}`);
  let bA = { s: 0, v: -1 }, bT = { s: 0, v: -1 };
  for (let s = 0; s <= 1.0001; s += 0.05) { const x = w06(s, G, C); if (x.avgU > bA.v) bA = { s, v: x.avgU }; if (x.totU > bT.v) bT = { s, v: x.totU }; }
  for (const s of [0, 0.2, 0.4, 0.6, 0.8, 1.0]) { const x = w06(s, G, C); console.log(`  σ=${s.toFixed(1)} members ${x.mem} Q ${f2(x.Q)} avgU/member ${f2(x.avgU)} totU/pop ${f2(x.totU)}`); }
  console.log(`  best σ for avg member U ${bA.s.toFixed(2)} (${f2(bA.v)}); best σ for total U ${bT.s.toFixed(2)} (${f2(bT.v)})`);
}
