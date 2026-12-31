// w07: 广告时长的山顶（示意）。原本 3000 万人；放 m 分钟广告/小时，留下 e^(-m/T)；每分钟两条 30 秒；一季 18 小时；千次价 c；成本 1 亿
const V0 = 3000, H = 18, COST = 10000; // 万人, 小时, 万元
function f(m, T, c, n) { const v = V0 * Math.exp(-m / T), inc = v * 2 * m * H * c / 1000; return { 留下: Math.round(v), 收入万: Math.round(inc), 扣成本: Math.round(inc - COST), 走一家: Math.round(inc * (1 - 1 / n) - COST) }; }
for (const a of [[5, 10, 30, 6], [10, 10, 30, 6], [20, 10, 30, 6], [10, 10, 30, 2], [10, 10, 30, 7],[10, 10, 30, 12], [8, 5, 30, 6], [5, 5, 30, 6], [20, 20, 30, 6], [15,10,30,6]]) console.log(a.join(), JSON.stringify(f(...a)));
for (let T = 5; T <= 20; T += 5) { let b = 0, bi = 0; for (let m = 0; m <= 30; m += .5) { const i = f(m, T, 30, 6).收入万; if (i > b) { b = i; bi = m; } } console.log('peak T', T, bi, b); }
console.log('少放一成 at 10:', Math.exp(0.1) - 1, 'one more minute loses', 1 - Math.exp(-0.1));
console.log('好声音成本', 4.905 * (1 - .466), 3.245 * (1 - .168), 2.516 * (1 - .022), '毛利', 4.905 * .466, 2.516 * .022);
