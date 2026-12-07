// spec_check2.js — numeric prototypes for widgets 07–13. node tools/rel_qa/proto/spec_check2.js
'use strict';
const f2 = x => x.toFixed(2), f1 = x => x.toFixed(1), pc = x => (x * 100).toFixed(1) + '%', pc2 = x => (x * 100).toFixed(2) + '%';
function Phi(x) { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989422804 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return x >= 0 ? 1 - p : p; }

console.log('=== W07 篱笆：安息日的时间余量 ===');
// error in sunset estimate ε~N(0,σ) min; stop at est − m. crossing iff ε > m.
for (const sg of [2, 5, 10, 15]) {
  console.log(`σ=${sg} min:`, [0, 5, 10, 18, 40].map(m => { const p = 1 - Phi(m / sg); return `m=${m}: ${pc2(p)}/wk, ${f2(52 * p)}/yr`; }).join(' | '));
}
// margin needed for <= 1 crossing per 10 years (520 weeks)
for (const sg of [2, 5, 10, 15]) { let m = 0; while (1 - Phi(m / sg) > 1 / 520) m += 0.5; console.log(`σ=${sg}: margin for ≤1 per 10 yrs = ${m} min`); }

console.log('\n=== W08 基督教的重心南移 (PLACEHOLDER numbers — replace with FACTS_traditions) ===');
const R = { '欧洲': [403, 566], '美洲': [165, 804], '撒哈拉以南非洲': [9, 517], '亚太': [28, 285], '中东北非': [4, 13] };
const tot = y => Object.values(R).reduce((a, v) => a + v[y], 0);
console.log('total 1910', tot(0), '2010', tot(1));
const g = {}; for (const [k, v] of Object.entries(R)) { g[k] = Math.pow(v[1] / v[0], 1 / 100) - 1; console.log(k.padEnd(8), 'share1910', pc(v[0] / tot(0)), 'share2010', pc(v[1] / tot(1)), 'annual g', pc2(g[k])); }
// project with 2010 growth multipliers: future annual growth = g_k * mult (default: Europe 0, SSA 2.0%/yr, others 1.0%)
function proj(Y, gf) { const out = {}; for (const [k, v] of Object.entries(R)) out[k] = v[1] * Math.pow(1 + gf[k], Y - 2010); return out; }
const gf = { '欧洲': -0.002, '美洲': 0.006, '撒哈拉以南非洲': 0.022, '亚太': 0.01, '中东北非': 0.005 };
for (const Y of [2020, 2030, 2050]) { const p = proj(Y, gf), t = Object.values(p).reduce((a, b) => a + b); console.log(Y, Object.entries(p).map(([k, v]) => `${k} ${pc(v / t)}`).join(' ')); }

console.log('\n=== W09 斋月走过四季 + 纬度与禁食时长 ===');
const HY = 354.367, TY = 365.2422, drift = TY - HY;
console.log('drift days/yr', f2(drift), 'full cycle yrs', f1(TY / drift));
function decl(doy) { return 23.44 * Math.sin(2 * Math.PI * (284 + doy) / 365) * Math.PI / 180; }
function hourAngle(lat, dec, altDeg) { const c = (Math.sin(altDeg * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec)); if (c <= -1) return 180; if (c >= 1) return 0; return Math.acos(c) * 180 / Math.PI; }
function fast(latDeg, doy, dawnDeg) {
  const lat = latDeg * Math.PI / 180, dec = decl(doy);
  const wSet = hourAngle(lat, dec, -0.833), cDawn = (Math.sin(-dawnDeg * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
  const dawnExists = cDawn > -1 && cDawn < 1, wDawn = hourAngle(lat, dec, -dawnDeg);
  return { day: 2 * wSet / 15, fast: (wSet + wDawn) / 15, dawnExists };
}
// reference: mid-Ramadan 2025 ~ DOY 74 (PLACEHOLDER until FACTS gives 1 Ramadan 1446 date)
function midRamadanDOY(Y) { return ((74 - drift * (Y - 2025)) % TY + TY) % TY; }
for (const Y of [2025, 2030, 2035, 2041, 2047]) {
  const d = midRamadanDOY(Y);
  console.log(Y, 'midDOY', f1(d), [0, 21.4, 40, 51.5, 60].map(L => { const r = fast(L, d, 18); return `lat${L}: ${f1(r.fast)}h${r.dawnExists ? '' : '*'}`; }).join(' '));
}
for (const L of [0, 21.4, 40, 51.5, 60]) { let mn = 99, mx = 0, nod = 0; for (let d = 0; d < 365; d++) { const r = fast(L, d, 18); mn = Math.min(mn, r.fast); mx = Math.max(mx, r.fast); if (!r.dawnExists) nod++; } console.log(`lat ${L}: fast range ${f1(mn)}–${f1(mx)} h; days with no 18° dawn ${nod}`); }

console.log('\n=== W10 没有总部的统一：环状邻里 + 共享圣地 ===');
function lcg(seed) { let s = seed >>> 0; return () => { s = (1664525 * s + 1013904223) >>> 0; return s / 4294967296; }; }
function net(N, nb, H, ph, seed, removeBiggest, centre) {
  const adj = Array.from({ length: N + H }, () => []);
  const link = (a, b) => { adj[a].push(b); adj[b].push(a); };
  for (let i = 0; i < N; i++) for (let k = 1; k <= nb; k++) link(i, (i + k) % N);
  const rnd = lcg(seed);
  if (centre) { for (let i = 0; i < N; i++) if (rnd() < ph) link(i, N); }
  else for (let h = 0; h < H; h++) for (let i = 0; i < N; i++) if (rnd() < ph) link(i, N + h);
  let dead = -1;
  if (removeBiggest && (H > 0 || centre)) { let best = -1; for (let h = 0; h < (centre ? 1 : H); h++) if (adj[N + h].length > best) { best = adj[N + h].length; dead = N + h; } }
  let sum = 0, cnt = 0, within3 = 0, unreach = 0;
  for (let s = 0; s < N; s++) {
    const dist = new Array(N + H).fill(-1); dist[s] = 0; const q = [s]; let qi = 0;
    while (qi < q.length) { const u = q[qi++]; for (const v of adj[u]) if (v !== dead && dist[v] < 0) { dist[v] = dist[u] + 1; q.push(v); } }
    for (let t = 0; t < N; t++) if (t !== s) { if (dist[t] < 0) unreach++; else { sum += dist[t]; cnt++; if (dist[t] <= 3) within3++; } }
  }
  return { avg: sum / cnt, w3: within3 / (N * (N - 1)), unreach };
}
for (const [nm, a] of [['只有邻里', [200, 2, 0, 0, 7, false, false]], ['1 个中心 p=.1', [200, 2, 1, 0.1, 7, false, true]], ['1 个中心，拿掉', [200, 2, 1, 0.1, 7, true, true]], ['5 个圣地 p=.1', [200, 2, 5, 0.1, 7, false, false]], ['5 个圣地，拿掉最大', [200, 2, 5, 0.1, 7, true, false]], ['3 个圣地 p=.05', [200, 2, 3, 0.05, 7, false, false]], ['10 个 p=.05', [200, 2, 10, 0.05, 7, false, false]]]) {
  const r = net(...a); console.log(nm.padEnd(14), 'avg dist', f2(r.avg), '≤3 steps', pc(r.w3), 'unreach', r.unreach);
}

console.log('\n=== W11 僧团与施主：守戒越严，供养越多？ ===');
// H households; trust T(k)=k^0.6 ... giving per trusting household d; monk needs c; recruits R(k)=Rmax*(1-k)^1.5 ... sangha M=min(R, H*d*T/c)
function w11(k, H, d, c, Rmax, eT, eR) { const T = Math.pow(k, eT), alms = H * d * T, sup = alms / c, R = Rmax * Math.pow(1 - k, eR); return { T, sup, R, M: Math.min(sup, R), lim: sup < R ? '供养' : '出家人数' }; }
for (const [H, d] of [[1000, 0.05], [1000, 0.1], [3000, 0.05]]) {
  let best = { k: 0, M: 0 }; for (let k = 0; k <= 1.0001; k += 0.01) { const x = w11(k, H, d, 1, 120, 0.7, 1.2); if (x.M > best.M) best = { k, M: x.M }; }
  console.log(`H=${H} d=${d}: best k ${best.k.toFixed(2)} M ${f1(best.M)} |`, [0.1, 0.3, 0.5, 0.7, 0.9].map(k => { const x = w11(k, H, d, 1, 120, 0.7, 1.2); return `k=${k}: M ${f1(x.M)} (${x.lim})`; }).join(' '));
}

console.log('\n=== W12 礼与共同知识 ===');
function binomTail(n, p, k) { // P(X >= k)
  let s = 0; let c = 1; for (let i = 0; i <= n; i++) { if (i > 0) c = c * (n - i + 1) / i; if (i >= k) s += c * Math.pow(p, i) * Math.pow(1 - p, n - i); } return s; }
function w12(N, theta, tau, p, mode) {
  const need = Math.ceil(theta * N);
  if (mode === 'private') { const conf = binomTail(N - 1, p, need - 1); const show = conf >= tau; return { conf, success: show ? binomTail(N, p, need) : 0 }; }
  // public ritual: attendance with prob p each; everyone sees count; show iff count >= need
  return { conf: 1, success: binomTail(N, p, need) };
}
for (const p of [0.7, 0.8, 0.85, 0.9, 0.95, 0.99]) { const a = w12(20, 0.8, 0.9, p, 'private'), b = w12(20, 0.8, 0.9, p, 'public'); console.log(`p=${p}: private conf ${pc(a.conf)} success ${pc(a.success)} | public success ${pc(b.success)}`); }

console.log('\n=== W13 怎么数「信教的人」：单因子模型 (PLACEHOLDER marginals) ===');
// latent z~N(0,1); item j endorsed iff sqrt(ρ) z + sqrt(1-ρ) e_j > t_j, t_j = Φ^{-1}(1-m_j)
function invPhi(p) { let lo = -9, hi = 9; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
function w13(marg, rho, rule, k) {
  const t = marg.map(m => invPhi(1 - m)), a = Math.sqrt(rho), b = Math.sqrt(1 - rho); let tot = 0, wsum = 0;
  for (let i = -400; i <= 400; i++) { const z = i / 80, w = Math.exp(-z * z / 2); const ps = t.map(tj => 1 - Phi((tj - a * z) / b));
    // P(at least k of the items) by DP
    let dp = [1]; for (const p of ps) { const nd = new Array(dp.length + 1).fill(0); dp.forEach((v, j) => { nd[j] += v * (1 - p); nd[j + 1] += v * p; }); dp = nd; }
    let pk = 0; for (let j = k; j < dp.length; j++) pk += dp[j]; tot += w * pk; wsum += w; }
  return tot / wsum;
}
const items = { '自认属于某宗教': 0.10, '过去一年为神灵烧香': 0.26, '相信风水': 0.47, '祭扫祖坟': 0.70 };
const m = Object.values(items);
for (const rho of [0, 0.3, 0.6]) console.log(`ρ=${rho}: any of 4 ${pc(w13(m, rho, 'k', 1))}; ≥2 ${pc(w13(m, rho, 'k', 2))}; all 4 ${pc(w13(m, rho, 'k', 4))}; identity only ${pc(w13([0.10], rho, 'k', 1))}`);
