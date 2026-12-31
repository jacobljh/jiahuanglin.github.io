// 复核 19：从第 00、15、18 课正文里的规则重新推三条路，不抄课里的代码。单位：万元。
const MIN = 1e8;                                    // 一亿分钟
// 00：千次价 20 元、每小时 20 条；一季 12×90 分钟、5000 万元
const perMinYuan = 20 / 1000 * 20 / 60, showMin = 12 * 90;
const show = v => { const inc = MIN * perMinYuan / 1e4, seasons = MIN / (showMin * v * 1e4), cost = 5000 * seasons; return { inc, cost, left: inc - cost, cast: cost * (0.35 + 0.40) / 2 }; };
// 15：喊出来 → 退货 → 佣金 → 流量、主播
const live = (gross, ret, tra) => { const com = gross * (1 - ret) * 0.2; return { inc: gross, com, left: com - gross * tra - com / 2, cast: com / 2 }; };
// 18：数值积分，边际回报从 b 按 exp(-x/5000) 往下掉，掉到 1 停；没成的投 5 收回一半
const drama = (n, cost, p, b) => { let x = 0, back = 0; const d = 0.05; while (b * Math.exp(-(x + d / 2) / 5000) > 1) { back += d * b * Math.exp(-(x + d / 2) / 5000); x += d; } const inc = n * (p * back + (1 - p) * 2.5), reach = n * (p * x + (1 - p) * 5); return { inc, reach, shoot: n * cost, left: inc - reach - n * cost }; };
const r = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, +v.toFixed(2)]));
console.log('综艺 1000 万人', r(show(1000)), '镜头前每百元', (show(1000).cast / show(1000).inc * 100).toFixed(1));
console.log('综艺 500 万人', r(show(500)), '打平万人', (5000 / (showMin * perMinYuan)).toFixed(0));
for (const t of [0.08, 0.07, 0.06, 0.02]) console.log('直播 流量', t, r(live(10000, 0.3, t)));
for (const y of [1, 0.5, 0.1]) { const g = MIN * y / 1e4, q = live(g, 0.3, 0.08); console.log('每分钟喊出', y, '元：喊出来', g, '剩', q.left.toFixed(1), '每百元', (q.left / g * 100).toFixed(2)); }
for (const b of [1.4, 1.2]) { const q = drama(10, 30, 0.15, b); console.log('短剧 b', b, r(q), '每百元 流量', (q.reach / q.inc * 100).toFixed(1), '剧组', (q.shoot / q.inc * 100).toFixed(1)); }
// 换掉「每分钟三角」：同样的账放到 k 倍的分钟上
const d0 = drama(10, 30, 0.15, 1.4); for (const k of [1, 5, 10]) console.log('短剧进账来自', k, '亿分钟：每亿分钟喊出来', (d0.inc / k).toFixed(0), '剩', (d0.left / k).toFixed(1));
let lo = 1e9, hi = 0; for (let b = 1.1; b <= 1.601; b += 0.05) { const q = drama(10, 30, 0.15, b).inc; lo = Math.min(lo, q); hi = Math.max(hi, q); } console.log('短剧进账范围', lo.toFixed(0), hi.toFixed(0), '→ 次序不变', lo > 66.7 && hi < 10000);
