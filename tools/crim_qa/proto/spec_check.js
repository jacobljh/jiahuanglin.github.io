#!/usr/bin/env node
// spec_check.js — numeric prototypes of every widget model in BIBLE §5 (《犯罪心理学的逻辑》).
// Run: node tools/crim_qa/proto/spec_check.js   (light, single file). Each block prints the numbers the spec quotes
// and asserts the properties the lesson's 「反直觉」 depends on (monotonicity, crossings, non-degeneracy).
'use strict';
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.log('  ✗ FAIL: ' + m); } else console.log('  ✓ ' + m); };
const f = (x, d = 3) => (+x).toFixed(d);
function Phi(x) { // Abramowitz–Stegun 26.2.17 (same as law 10)
  const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.3989423 * Math.exp(-x * x / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return x > 0 ? 1 - p : p;
}
const phi = x => 0.3989423 * Math.exp(-x * x / 2);
function PhiInv(p) { let lo = -9, hi = 9; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Phi(m) < p) lo = m; else hi = m; } return (lo + hi) / 2; }
const dFromAUC = a => Math.SQRT2 * PhiInv(a);
const AUCfromD = d => Phi(d / Math.SQRT2);
const logistic = z => 1 / (1 + Math.exp(-z));

// ───────── W00 案子的漏斗 ─────────
console.log('\nW00 funnel: 1000 offences → reported r → suspect is the offender w.p. h (else an innocent) → charge test (d3) → conviction test (d4); both tests cut at c (lower c = 放宽)');
function w00(o) {
  const { N = 1000, r = 0.45, h = 0.6, d3 = 1.5, d4 = 2.0, c = 1.0, prev = 0 } = o;
  const off = N * (1 - prev), rep = off * r, g = rep * h, inn = rep * (1 - h);
  const p3g = 1 - Phi(c - d3), p3i = 1 - Phi(c), p4g = 1 - Phi(c - d4), p4i = 1 - Phi(c);
  const gc = g * p3g * p4g, ic = inn * p3i * p4i;
  return { off, rep, gc, ic, shareInn: ic / (gc + ic), never: 1 - gc / off };
}
const a0 = w00({ c: 1.0 }), aL = w00({ c: 0.0 }), aH = w00({ c: 2.0 }), aD = w00({ c: 1.0, d3: 2.5, d4: 3.0 });
for (const [k, v] of [['默认 c=1', a0], ['放宽 c=0', aL], ['收紧 c=2', aH], ['证据更好 d+1', aD]]) console.log(`  ${k}: 定罪真凶 ${f(v.gc, 1)} · 定罪无辜 ${f(v.ic, 1)} · 定罪者中无辜 ${f(100 * v.shareInn, 1)}% · 未走到定罪的犯罪 ${f(100 * v.never, 1)}%`);
ok(aL.gc / a0.gc < 1.7 && aL.ic / a0.ic > 8, `放宽一档：真凶 ×${f(aL.gc / a0.gc, 2)}，无辜 ×${f(aL.ic / a0.ic, 1)}（反直觉：无辜者增加得快得多）`);
ok(aD.gc > a0.gc && aD.ic <= a0.ic + 1e-9, '提高区分度：真凶增加、无辜不增加');
ok(a0.never > 0.8, '大多数犯罪走不到定罪（默认 >80%）');

// ───────── W01 一次检验 ─────────
console.log('\nW01 one test: innocent x~N(0,1), true x~N(d,1); say "是" if x≥c; base rate π; cost ratio k = C_FP/C_FN');
function w01(pi, d, c, k = 1) {
  const H = 1 - Phi(c - d), F = 1 - Phi(c), TP = 1000 * pi * H, FP = 1000 * (1 - pi) * F, FN = 1000 * pi * (1 - H);
  const beta = (1 - pi) / pi * k, cstar = Math.log(beta) / d + d / 2;
  return { H, F, TP, FP, FN, ppv: TP / (TP + FP), perTrue: FP / TP, cost: k * FP + FN, cstar, auc: AUCfromD(d) };
}
const b1 = w01(0.5, 1.5, 0.75), b2 = w01(0.01, 1.5, 0.75), b3 = w01(0.01, 3, 1.5), b4 = w01(0.5, 1.5, w01(0.5, 1.5, 0, 10).cstar, 10);
console.log(`  嫌疑人一半有罪 π=.5 d=1.5 c=.75: H ${f(b1.H)} F ${f(b1.F)} PPV ${f(b1.ppv)} AUC ${f(b1.auc)}`);
console.log(`  全员筛查 π=.01 同一检验: PPV ${f(b2.ppv)}；每 1 个真阳性牵连 ${f(b2.perTrue, 1)} 个假阳性；最优 c*(k=1) = ${f(b2.cstar, 2)} → H ${f(1 - Phi(b2.cstar - 1.5))}`);
console.log(`  好检验 π=.01 d=3 c=1.5: PPV ${f(b3.ppv)}`);
console.log(`  冤枉贵 10 倍 π=.5 d=1.5: c* ${f(b4.cstar, 2)} H ${f(b4.H)} F ${f(b4.F)} PPV ${f(b4.ppv)}`);
ok(b1.ppv > 0.75 && b2.ppv < 0.05, '同一 d′=1.5：π=.5 时阳性多为真，π=.01 时阳性 >95% 为假（反直觉）');
ok(b2.cstar > 3.5, 'π=.01、k=1 的最优阈值高到几乎从不说「是」');
console.log(`  d′↔AUC: AUC .86→d′ ${f(dFromAUC(0.86), 2)}; .70→${f(dFromAUC(0.70), 2)}; .54→${f(dFromAUC(0.54), 2)}; 正确率 54%（阈值居中）→ d′ ${f(2 * PhiInv(0.54), 2)}`);

// ───────── W02 定义的宽窄 ─────────
console.log('\nW02 definition width: lifetime prevalence p_i (示意) and chance a given offender gets a record q_i; independence');
const acts = [['严重暴力', 0.02, 0.5], ['入室盗窃', 0.04, 0.25], ['打架斗殴', 0.25, 0.08], ['小偷小摸', 0.35, 0.04], ['酒后驾车', 0.15, 0.1], ['非法下载', 0.55, 0.001]];
function w02(on) { let none = 1, noRec = 1; acts.forEach((a, i) => { if (on[i]) { none *= 1 - a[1]; noRec *= 1 - a[1] * a[2]; } }); return { ever: 1 - none, rec: 1 - noRec }; }
const d1 = w02([1, 1, 0, 0, 0, 0]), d2 = w02([1, 1, 1, 1, 1, 0]), d3 = w02([1, 1, 1, 1, 1, 1]);
for (const [k, v] of [['只算重罪', d1], ['加上常见轻罪', d2], ['全部', d3]]) console.log(`  ${k}: 曾触法 ${f(100 * v.ever, 1)}% · 有记录 ${f(100 * v.rec, 1)}% · 有记录/触法 ${f(100 * v.rec / v.ever, 1)}%`);
ok(d1.ever < 0.1 && d2.ever > 0.5, '放宽定义：「犯过罪的人」从少数变多数（反直觉）');
ok(d2.rec / d2.ever < 0.25, '有记录者只占触法者的一小部分');

// ───────── W03 暗数 ─────────
console.log('\nW03 dark figure: true incidents fall 3%/yr; reporting rises 35%→55% from year 5 (campaign); recording 80%');
function w03(o) { const { decline = 0.03, r0 = 0.35, r1 = 0.55, rec = 0.8, start = 5, years = 10 } = o; const T = [], R = [];
  for (let y = 1; y <= years; y++) { const t = 1000 * Math.pow(1 - decline, y - 1); const rr = y >= start ? r1 : r0; T.push(t); R.push(t * rr * rec); }
  return { trueChg: T[years - 1] / T[0] - 1, recChg: R[years - 1] / R[0] - 1, dark: 1 - R[years - 1] / T[years - 1] }; }
const e1 = w03({}), e2 = w03({ r1: 0.35 }), e3 = w03({ decline: 0 });
console.log(`  宣传后: 真实 ${f(100 * e1.trueChg, 1)}% · 记录 ${f(100 * e1.recChg, 1)}% · 暗数 ${f(100 * e1.dark, 1)}%`);
console.log(`  没宣传: 记录 ${f(100 * e2.recChg, 1)}%；真实不变+宣传: 记录 ${f(100 * e3.recChg, 1)}%`);
ok(e1.trueChg < -0.2 && e1.recChg > 0.15, '真实下降 >20%，记录却上升 >15%（反直觉）');

// ───────── W04 风险因素 = 弱检验 ─────────
console.log('\nW04 risk factors: base rate b, k independent factors each prevalence p and relative risk RR (multiplicative); flag = carries all checked');
function w04(b, fs) { // fs: [{p, rr, on}]
  let denom = 1; fs.forEach(x => { denom *= (1 - x.p) + x.p * x.rr; }); const b0 = b / denom;
  let pFlag = 1, rFlag = b0; fs.forEach(x => { if (x.on) { pFlag *= x.p; rFlag *= x.rr; } else { rFlag *= ((1 - x.p) + x.p * x.rr); } });
  // rFlag for unchecked factors = average over them
  return { risk: rFlag, never: 1 - rFlag, sens: pFlag * rFlag / b, ppv: rFlag, share: pFlag };
}
const F3 = on => [{ p: 0.2, rr: 3, on: on[0] }, { p: 0.2, rr: 3, on: on[1] }, { p: 0.2, rr: 3, on: on[2] }];
const g1 = w04(0.05, F3([1, 0, 0])), g3 = w04(0.05, F3([1, 1, 1]));
console.log(`  一个因素(RR3,20%人带): 风险 ${f(100 * g1.risk, 1)}% · 带者中不犯 ${f(100 * g1.never, 1)}% · 犯者中带此因素 ${f(100 * g1.sens, 1)}%`);
console.log(`  三个都带: 人群占 ${f(100 * g3.share, 2)}% · 风险 ${f(100 * g3.risk, 1)}% · 犯者中属此群 ${f(100 * g3.sens, 1)}%`);
ok(g1.never > 0.85, '风险翻三倍，带着它的人仍有 >85% 不犯（反直觉）');
ok(g3.risk > 0.4 && g3.sens < 0.1, '叠加三个因素：小群体风险高，但它只占全部犯罪者的 <10%（预防悖论）');

// ───────── W05 热点 ─────────
console.log('\nW05 hot spots: share of crime in top x of places S(x)=x^α; patrol k of places with local reduction e; displacement δ, diffusion φ');
function w05(alpha, k, e = 0.2, disp = 0.25, diff = 0.25) { const S = Math.pow(k, alpha); const prevented = 1000 * S * e * (1 - disp + diff); return { S, prevented, eff: S / k }; }
const al = Math.log(0.5) / Math.log(0.04);
const h1 = w05(1, 0.05), h2 = w05(al, 0.05), h3 = w05(al, 0.05, 0.2, 1, 0), h4 = w05(al, 0.5);
console.log(`  α 由「4% 地点占 50%」定出: α = ${f(al, 3)}`);
console.log(`  平均撒(α=1) k=5%: 预防 ${f(h1.prevented, 1)}；集中 k=5%: 地点内犯罪占 ${f(100 * h2.S, 1)}%，预防 ${f(h2.prevented, 1)}，效率 ×${f(h2.eff, 1)}；全部转移: ${f(h3.prevented, 1)}；k=50%: 效率 ×${f(h4.eff, 2)}`);
ok(h2.prevented / h1.prevented > 9, '同样警力集中在 5% 地点，效果约为平均撒的 10 倍（反直觉）');
ok(h3.prevented === 0, '「全部转移」的最坏情况下预防为 0（模型能表达批评者的担心）');

// ───────── W06 相对风险 vs 绝对风险 vs PAF ─────────
console.log('\nW06 relative vs absolute: prevalence p, relative risk r (OR≈RR when outcome rare), annual base rate of violence b');
function w06(p, r, b) { const b1 = b / (p * r + 1 - p); const rp = r * b1; const paf = p * (r - 1) / (1 + p * (r - 1)); return { rp, never: 1 - rp, paf, shareOfViol: p * rp / b }; }
const s1 = w06(0.01, 2.1, 0.02), s2 = w06(0.01, 8.9, 0.02), s3 = w06(0.03, 2.8, 0.02);
for (const [k, v] of [['重性精神病 p=1% r=2.1', s1], ['合并物质滥用 r=8.9', s2], ['p=3% r=2.8', s3]]) console.log(`  ${k}: 病人中一年施暴 ${f(100 * v.rp, 2)}% · 不施暴 ${f(100 * v.never, 1)}% · PAF ${f(100 * v.paf, 1)}%`);
ok(s1.never > 0.95 && s1.paf < 0.02, '风险翻倍，病人里 >95% 一年内不施暴；归因比例 <2%（反直觉）');
ok(s3.paf > 0.045 && s3.paf < 0.06, 'p=3%, r=2.8 时 PAF≈5%（与 Fazel & Grann 2006 的量级对照用，示意）');

// ───────── W07 串并案 ─────────
console.log('\nW07 linkage: N cases from N/m offenders (m crimes each); same-offender pairs ~N(d,1), other pairs ~N(0,1); link if score ≥ c');
function w07(N, m, d, c) { const total = N * (N - 1) / 2, same = N * (m - 1) / 2, H = 1 - Phi(c - d), F = 1 - Phi(c); const TP = same * H, FP = (total - same) * F; return { total, same, TP, FP, ppv: TP / (TP + FP), miss: same - TP }; }
const l1 = w07(50, 5, 2, 1.5), l2 = w07(5000, 5, 2, 1.5), l3 = w07(5000, 5, 3.5, 3);
console.log(`  城区 50 案: 配对 ${l1.total} · 真串并 ${l1.same} · 标记中真的 ${f(100 * l1.ppv, 1)}%`);
console.log(`  全省 5000 案: 配对 ${l2.total} · 真串并 ${l2.same} · 标记中真的 ${f(100 * l2.ppv, 2)}%；签名式高区分 d=3.5,c=3: ${f(100 * l3.ppv, 1)}%`);
ok(l1.ppv > 0.4 && l2.ppv < 0.02, '同一相似度标准，案库从 50 到 5000，标记中真串并从 ~一半跌到 <2%（反直觉）');

// ───────── W08 侧写 ─────────
console.log('\nW08 profiling: pool of N people incl. offender; statement i true of offender w.p. s_i, of a random person w.p. r_i');
function w08(N, st) { let S = 1, R = 1, felt = 0; st.forEach(x => { S *= x.s; R *= x.r; felt += x.s; }); return { felt: felt / st.length, LR: S / R, match: 1 + (N - 1) * R, post: S / (S + (N - 1) * R), pOff: S }; }
const vague = { s: 0.95, r: 0.85 }, diag = { s: 0.6, r: 0.05 };
const p1 = w08(500, [vague, vague, vague]), p2 = w08(500, [diag]), p3 = w08(500, [diag, diag]);
for (const [k, v] of [['巴纳姆三句', p1], ['一句有区分力', p2], ['两句有区分力', p3]]) console.log(`  ${k}: 听着准(每句对罪犯成立) ${f(100 * v.felt, 0)}% · LR ${f(v.LR, 2)} · 池中符合 ${f(v.match, 0)} 人 · 符合者是罪犯 ${f(100 * v.post, 2)}% · 罪犯本人符合 ${f(100 * v.pOff, 0)}%`);
ok(p1.felt > p2.felt && p1.post < p2.post, '听着越准的（巴纳姆）区分力越低（反直觉）');
ok(p3.pOff < 0.4, '有区分力的侧写也会漏掉罪犯本人（两句都对的概率 36%）——侧写只能排优先级');

// ───────── W09 讯问 ─────────
console.log('\nW09 interrogation: logit P(confess|G) = −0.85 + 0.7·acc + 0.89·info ; logit P(confess|I) = −3.9 + ln(3.03)·acc + 0·info (示意; acc=1 → false-confession odds ×3.03, Catlin 2024)');
function w09(acc, info, pi) { const pg = logistic(-0.85 + 0.7 * acc + 0.89 * info), pin = logistic(-3.9 + Math.log(3.03) * acc); const LR = pg / pin; const post = pi * pg / (pi * pg + (1 - pi) * pin); return { pg, pin, LR, post }; }
const q = [[0, 0, 0.5], [1, 0, 0.5], [2, 0, 0.5], [0, 1, 0.5], [2, 0, 0.2]].map(a => [a, w09(...a)]);
q.forEach(([a, v]) => console.log(`  施压 ${a[0]} 信息收集 ${a[1]} 基率 ${a[2]}: 有罪者认 ${f(100 * v.pg, 1)}% · 无辜者认 ${f(100 * v.pin, 1)}% · LR ${f(v.LR, 1)} · 认罪者真有罪 ${f(100 * v.post, 1)}%`));
let mono = true; for (let a = 0; a < 2; a += 0.1) { const x = w09(a, 0, 0.5), y = w09(a + 0.1, 0, 0.5); if (!(y.pg > x.pg && y.pin > x.pin && y.LR < x.LR)) mono = false; }
ok(mono, '施压↑：有罪者与无辜者认罪率都升，LR 单调下降（反直觉；也修正旧 06/07 的矛盾：任何压力下有罪者都更可能认）');
ok(q[3][1].LR > q[0][1].LR, '信息收集↑：LR 上升（真供升、假供不升）');

// ───────── W10 假供招来「印证」 ─────────
console.log('\nW10 contamination: 1000 innocent suspects who falsely confessed; later forensic & witness tests have FP rates f1,f2; with contamination ρ each later test reports "match" w.p. f + ρ(1−f)');
function w10(f1, f2, rho, prior = 0.5, LRc = 8, LR1 = 10, LR2 = 4) { const a = f1 + rho * (1 - f1), b = f2 + rho * (1 - f2);
  const both = a * b, one = a * (1 - b) + b * (1 - a), none = (1 - a) * (1 - b);
  const naive = o => { const odds = prior / (1 - prior) * o; return odds / (1 + odds); };
  return { both: 1000 * both, one: 1000 * one, none: 1000 * none, apparent: naive(LRc * LR1 * LR2), onlyConf: naive(LRc) }; }
const c0 = w10(0.05, 0.1, 0), c1 = w10(0.05, 0.1, 0.3);
console.log(`  无污染 ρ=0: 两项都「印证」 ${f(c0.both, 1)} · 一项 ${f(c0.one, 1)} · 零项 ${f(c0.none, 1)}`);
console.log(`  污染 ρ=0.3: 两项 ${f(c1.both, 1)} · 一项 ${f(c1.one, 1)} · 零项 ${f(c1.none, 1)}；三项「证据」按独立相乘的表面有罪概率 ${f(100 * c1.apparent, 1)}%（只有供词时 ${f(100 * c1.onlyConf, 1)}%）`);
ok(c1.both / c0.both > 10, 'ρ=0.3 让「两项印证」的冤案多出 10 倍以上（反直觉：最像铁案的，正是被污染的）');

// ───────── W11 列队辨认（样板课）─────────
console.log('\nW11 lineup (n=7: suspect + 6 fillers): culprit ~N(d,1), innocent suspect ~N(u,1), fillers ~N(0,1); pick max if ≥ c; confidence bins on (max − c): low [0,0.6) med [0.6,1.4) high ≥1.4; feedback adds δ to suspect picks');
function w11(o) { const { d = 2, u = 0, c = 1.2, delta = 0, pi = 0.5, nf = 6, lo = 0.6, hi = 1.4 } = o;
  const bins = (dist) => { // returns suspect-ID mass in low/med/high (reported = strength + delta) and total
    const out = [0, 0, 0]; const dx = 0.01;
    for (let x = c; x < 9; x += dx) { const m = dist(x + dx / 2) * Math.pow(Phi(x + dx / 2), nf) * dx; const rep = x + dx / 2 - c + delta; const k = rep < lo ? 0 : rep < hi ? 1 : 2; out[k] += m; }
    return out; };
  const TP = bins(x => phi(x - d)), TA = bins(x => phi(x - u));
  const acc = TP.map((t, i) => (pi * t + (1 - pi) * TA[i]) > 1e-12 ? (pi * t) / (pi * t + (1 - pi) * TA[i]) : NaN); // empty bin → widget must print 「—（这一档没人）」
  const sumTP = TP.reduce((s, v) => s + v, 0), sumTA = TA.reduce((s, v) => s + v, 0);
  return { TP, TA, acc, hit: sumTP, innID: sumTA };
}
const L = {
  pristine: w11({}), unfair: w11({ u: 1.2 }), feedback: w11({ delta: 1.2 }), poor: w11({ d: 1 }), strict: w11({ c: 1.8 }),
};
for (const [k, v] of Object.entries(L)) console.log(`  ${k}: 低/中/高信心的准确率 ${v.acc.map(a => f(100 * a, 1) + '%').join(' / ')} · 真凶被认出 ${f(100 * v.hit, 1)}% · 无辜嫌疑人被指认 ${f(100 * v.innID, 1)}% · 高信心的嫌疑人指认占 TP ${f(100 * v.TP[2], 1)}% TA ${f(100 * v.TA[2], 2)}%`);
ok(L.pristine.acc[2] > 0.95 && L.pristine.acc[0] < L.pristine.acc[2] - 0.1, '纯净程序：高信心准确率 >95%，低信心明显更低（与 Wixted & Wells 方向一致；数字示意）');
ok(L.feedback.acc[2] < L.pristine.acc[2] - 0.03, '指认后反馈：高信心桶被低强度指认灌入，准确率下降（反直觉：变的是尺，不是记忆）');
ok(Math.abs(L.feedback.hit - L.pristine.hit) < 1e-9 && Math.abs(L.feedback.innID - L.pristine.innID) < 1e-9, '反馈不改变谁被指认（d′ 与阈值不变），只改变信心的读数');
ok(L.unfair.innID > 2 * L.pristine.innID && L.unfair.acc[2] < L.pristine.acc[2], '不公平列队：无辜嫌疑人被指认翻倍以上，高信心也被拖累');

// ───────── W12 测谎 ─────────
console.log('\nW12 lie detection: human d′ from 54% (centred) ; CQT lab d′ from NRC AUC .86 ; countermeasures halve d′ (示意)');
const dHum = 2 * PhiInv(0.54), dCQT = dFromAUC(0.86);
function w12(d, pi, c) { const r = w01(pi, d, c); return r; }
const m1 = w12(dCQT, 0.5, dCQT / 2), m2 = w12(dCQT, 0.01, dCQT / 2), m3 = w12(dHum, 0.5, dHum / 2), m4 = w12(dCQT / 2, 0.5, dCQT / 4);
console.log(`  人 d′ ${f(dHum, 2)}: 正确率(真谎各半) ${f(100 * (0.5 * m3.H + 0.5 * (1 - m3.F)), 1)}%`);
console.log(`  测谎仪 d′ ${f(dCQT, 2)} 案件(π=.5): 虚报 ${f(100 * m1.F, 1)}% 漏报 ${f(100 * (1 - m1.H), 1)}% PPV ${f(100 * m1.ppv, 1)}%；单位筛查 π=.01: PPV ${f(100 * m2.ppv, 1)}%；反制 d′ 减半: PPV(π=.5) ${f(100 * m4.ppv, 1)}%`);
ok(m1.ppv > 0.75 && m2.ppv < 0.05, '测谎仪在一桩案子里远好于掷硬币，用于筛查时「没过」的人 >95% 是诚实的（反直觉）');
{ const dN = dFromAUC(0.90), cN = dN + PhiInv(0.2), FN = 1 - Phi(cN);
  console.log(`  NRC 表 S-1 预设（AUC .90, 10/10,000, H=.8）: d′ ${f(dN, 2)} c ${f(cN, 2)} 虚报 ${f(100 * FN, 1)}% → ${f(FN * 9990, 0)} 名诚实者没过（NRC 自己的表：1,598）`);
  ok(Math.abs(FN * 9990 - 1598) < 120, '等方差模型复现 NRC 筛查表的量级（≈1,600 人），但不是同一个数——课文只把 1,598 当事实'); }

// ───────── W13 鉴定员的语境 ─────────
console.log('\nW13 examiner context: comparison score ~N(d·match,1); examiner calls "吻合" if score ≥ d/2 + m − s (threshold scales with print quality d; m = conservative margin 1; s = criterion shift when told of a confession; blind → s=0)');
function w13(d, s, pi, m = 1) { const c = d / 2 + m; const H = 1 - Phi(c - s - d), F = 1 - Phi(c - s), H0 = 1 - Phi(c - d), F0 = 1 - Phi(c); return { F, F0, H, ppv: pi * H / (pi * H + (1 - pi) * F), claimedLR: H0 / F0, trueLR: H / F }; }
const x1 = w13(1.0, 0, 0.5), x2 = w13(1.0, 0.8, 0.5), x3 = w13(3.0, 0.8, 0.5), x4 = w13(3.0, 0, 0.5);
console.log(`  模糊指纹 d=1 盲检: 误判吻合 ${f(100 * x1.F, 1)}% · LR ${f(x1.claimedLR, 2)}；知道认罪 s=.8: 误判吻合 ${f(100 * x2.F, 1)}% · 法庭以为 LR ${f(x2.claimedLR, 2)} 实际 LR ${f(x2.trueLR, 2)} · PPV ${f(100 * x2.ppv, 1)}%`);
console.log(`  清楚指纹 d=3 盲检: 误判 ${f(100 * x4.F, 2)}%；知道认罪: 误判 ${f(100 * x3.F, 1)}% · 法庭以为 LR ${f(x3.claimedLR, 0)} 实际 LR ${f(x3.trueLR, 1)}`);
ok(x2.F > 3 * x1.F && x2.trueLR < x1.claimedLR, '同一枚模糊指纹：语境让误判吻合率翻 3 倍以上，实际似然比低于法庭以为的（反直觉）');
ok(x3.F < x2.F / 4, '证据越清楚，语境造成的误判越少（Dror：偏误集中在模糊的判读）');

// ───────── W14 责任能力的线 ─────────
console.log('\nW14 responsibility: impairment θ~N(0,1) among evaluated defendants; expert reading = θ + N(0,σ); lines t1 (不负刑事责任) and optional t2 (限定/从轻)');
function w14(t1, t2, sig, nGrid = 400) { const cats = th => th >= t1 ? 2 : (t2 !== null && th >= t2 ? 1 : 0);
  let ex = 0, dim = 0, agree3 = 0, mis = 0; const dx = 8 / nGrid;
  for (let i = 0; i < nGrid; i++) { const th = -4 + (i + 0.5) * dx, w = phi(th) * dx; const pr = [];
    // P(expert reading in each category | th)
    const p2 = 1 - Phi((t1 - th) / sig), p1 = t2 === null ? 0 : Phi((t1 - th) / sig) - Phi((t2 - th) / sig), p0 = 1 - p2 - p1; pr.push(p0, p1, p2);
    agree3 += w * (p0 ** 3 + p1 ** 3 + p2 ** 3); mis += w * (1 - pr[cats(th)]);
    ex += w * (th >= t1 ? 1 : 0); dim += w * (t2 !== null && th >= t2 && th < t1 ? 1 : 0); }
  return { ex, dim, agree3, mis }; }
const r1 = w14(1.5, null, 0.5), r2 = w14(1.5, 0.75, 0.5), r3 = w14(1.5, 0.75, 0.25);
for (const [k, v] of [['一条线', r1], ['两条线（中国三档）', r2], ['两条线、鉴定更准 σ=.25', r3]]) console.log(`  ${k}: 真不负责 ${f(100 * v.ex, 1)}% · 真限定 ${f(100 * v.dim, 1)}% · 三位鉴定人完全一致 ${f(100 * v.agree3, 1)}% · 单个鉴定人归错档 ${f(100 * v.mis, 1)}%`);
ok(r2.agree3 < r1.agree3 && r2.mis > r1.mis, '多分一档：鉴定人一致率下降、归错档上升（反直觉：更细的公平，换来更多分歧）');
ok(r3.agree3 > r2.agree3, '鉴定更准时一致率回升');

// ───────── W15 合议与故事 ─────────
console.log('\nW15 aggregation: n judges each correct w.p. p; with prob ρ all follow one shared story (correct w.p. p); else independent; majority (n odd)');
function binomMaj(n, p) { let s = 0; for (let k = Math.floor(n / 2) + 1; k <= n; k++) { let c = 1; for (let j = 0; j < k; j++) c = c * (n - j) / (j + 1); s += c * Math.pow(p, k) * Math.pow(1 - p, n - k); } return s; }
const w15 = (n, p, rho) => rho * p + (1 - rho) * binomMaj(n, p);
console.log(`  p=.7: 1 人 ${f(w15(1, .7, 0))} · 3 人 ${f(w15(3, .7, 0))} · 7 人 ${f(w15(7, .7, 0))} · 13 人 ${f(w15(13, .7, 0))} · 13 人 ρ=.8 ${f(w15(13, .7, .8))} · 3 人 ρ=0 vs 13 人 ρ=.8`);
ok(w15(13, .7, .8) < w15(3, .7, 0), '13 人共用一个故事（ρ=.8）不如 3 个独立的人（反直觉）');
ok(w15(7, .7, 0) > w15(3, .7, 0), '独立时人越多越准（Condorcet）');

// ───────── W16 危险性评估 ─────────
console.log('\nW16 risk tool: 1000 people, base rate π, AUC→d′, flag the top q fraction');
function w16(pi, auc, q) { const d = dFromAUC(auc); // find c such that flagged fraction = q
  let lo = -6, hi = 8; for (let i = 0; i < 80; i++) { const c = (lo + hi) / 2; const fl = pi * (1 - Phi(c - d)) + (1 - pi) * (1 - Phi(c)); if (fl > q) lo = c; else hi = c; }
  const c = (lo + hi) / 2, H = 1 - Phi(c - d), F = 1 - Phi(c); const TP = 1000 * pi * H, FP = 1000 * (1 - pi) * F, TN = 1000 * (1 - pi) * (1 - F), FN = 1000 * pi * (1 - H);
  return { d, TP, FP, TN, FN, ppv: TP / (TP + FP), npv: TN / (TN + FN), per: FP / TP }; }
const k1 = w16(0.05, 0.72, 0.2), k2 = w16(0.05, 0.85, 0.2), k3 = w16(0.3, 0.72, 0.3);
for (const [k, v] of [['π=5% AUC .72 标前 20%', k1], ['π=5% AUC .85', k2], ['π=30% AUC .72 标前 30%', k3]]) console.log(`  ${k}: 「高危」中真再犯 ${f(100 * v.ppv, 1)}% · 「低危」中真不再犯 ${f(100 * v.npv, 1)}% · 每 1 个真高危牵连 ${f(v.per, 1)} 人 · 漏掉 ${f(v.FN, 1)}`);
ok(k1.ppv < 0.2 && k1.npv > 0.95, '「高危」多半不会再犯，「低危」几乎都对（反直觉）');
ok(k3.ppv > 2 * k1.ppv, '基率越高，「高危」越有意义');

// ───────── W17 风险原则 ─────────
console.log('\nW17 risk principle: 1000 people: 400 low (15%), 400 medium (35%), 200 high (60%) baseline recidivism (示意); the programme cuts each person\'s risk by the same relative e (default 0.3); optional 示意 side-effect λ for low-risk (default 0 — FACTS has no verified harm figure); S slots');
function w17(S, policy, e = 0.3, lam = 0) { const g = [{ n: 400, b: .15, eff: e - lam }, { n: 400, b: .35, eff: e }, { n: 200, b: .60, eff: e }];
  const order = policy === 'high' ? [2, 1, 0] : policy === 'low' ? [0, 1, 2] : null; let prevented = 0, left = S;
  if (order) { for (const i of order) { const take = Math.min(left, g[i].n); prevented += take * g[i].b * g[i].eff; left -= take; } }
  else { g.forEach(x => { prevented += S * (x.n / 1000) * x.b * x.eff; }); }
  return prevented; }
const z = ['high', 'random', 'low'].map(p => [p, w17(200, p)]);
z.forEach(([p, v]) => console.log(`  名额 200，${p}: 预防再犯 ${f(v, 1)}`));
console.log(`  若对低风险者有示意副作用 λ=0.4（净效果 −10%）: low-first ${f(w17(200, 'low', 0.3, 0.4), 1)}`);
ok(z[0][1] >= 1.8 * z[1][1] && z[0][1] >= 3.9 * z[2][1], '同样的相对效果、同样 200 个名额：给高风险者预防的再犯约为随机分配的 1.9 倍、给低风险者的 4 倍（反直觉：同一个项目，效果取决于给谁）');

// ───────── W18 骗子的基率题 ─────────
console.log('\nW18 scammer (Herley 2012 model, 示意): 1e6 messages; viable fraction θ=1e-4 respond w.p. .9 and pay w.p. .5 (gain G=1000); others respond w.p. q0·p² (q0=.01, p = plausibility); each responder costs C=20');
function w18(p, theta = 1e-4, G = 1000, C = 20) { const N = 1e6, V = N * theta, resV = 0.9 * V, resN = (N - V) * 0.01 * p * p, paid = 0.5 * resV; return { res: resV + resN, paid, wasted: resN, profit: paid * G - C * (resV + resN) }; }
const y = [1, 0.5, 0.2, 0.05].map(p => [p, w18(p)]);
y.forEach(([p, v]) => console.log(`  可信度 ${p}: 回复 ${f(v.res, 0)} · 被骗 ${f(v.paid, 0)} · 白回复 ${f(v.wasted, 0)} · 骗子净收益 ${f(v.profit, 0)}`));
let best = 0, bp = 0; for (let p = 0.01; p <= 1; p += 0.01) { const v = w18(p).profit; if (v > best) { best = v; bp = p; } }
console.log(`  净收益最大的可信度 ≈ ${f(bp, 2)}`);
ok(y[0][1].profit < 0 && y[3][1].profit > 0 && bp < 0.25, '越可信的骗局对骗子越亏；最赚钱的是很不可信的版本（反直觉）');

// ───────── W19 三根杠杆 ─────────
console.log('\nW19 finale: W00 pipeline with three levers: prevention (fewer offences), Δd′ (understanding / better evidence), threshold shift');
const base = w00({}), prev = w00({ prev: 0.2 }), dd = w00({ d3: 2.0, d4: 2.5 }), tough = w00({ c: 0.5 }), lenient = w00({ c: 1.5 });
for (const [k, v] of [['基线', base], ['预防 −20%', prev], ['区分度 +0.5', dd], ['变狠 c−0.5', tough], ['变宽 c+0.5', lenient]]) console.log(`  ${k}: 发生 ${f(v.off, 0)} · 定罪真凶 ${f(v.gc, 1)} · 冤枉 ${f(v.ic, 2)} · 未定罪的犯罪 ${f(v.off - v.gc, 1)}`);
ok(dd.gc > base.gc && dd.ic <= base.ic, '只有提高区分度能同时多定真凶、不多冤枉');
ok(tough.gc > base.gc && tough.ic > base.ic && lenient.gc < base.gc && lenient.ic < base.ic, '变狠/变宽只是在两种错之间滑动');
ok(prev.ic < base.ic && prev.off - prev.gc < base.off - base.gc, '预防让冤枉与未破的犯罪一起减少');

console.log(`\nspec_check done: ${fails} failure(s)`);
process.exitCode = fails ? 1 : 0;
