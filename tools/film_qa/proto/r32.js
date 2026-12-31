// r32.js — 一盒录像带：店家一盒一盒往上加，直到下一盒的租金填不上预付。
// 公开数字：预付 66.82 / 8.46，店家留 100% / 46%，租价约 2.8（Ho, Ho & Mortimer 表 1）。估计：第 k 盒租 56 − 3.4k 次；翻录成本 10 美元。
const R = 2.8, rent = k => Math.max(0, 56 - 3.4*k);
function shop(pre, keep, cost){
  let n = 0, turns = 0;
  while (n < 30 && rent(n+1)*R*keep >= pre) { n++; turns += rent(n); }
  const money = turns*R;
  return { need:+(pre/(R*keep)).toFixed(1), n, turns:+turns.toFixed(1), avg:+(turns/n).toFixed(1), money:+money.toFixed(0),
    shop:+(money*keep - n*pre).toFixed(1), film:+(money*(1-keep) + n*(pre-cost)).toFixed(1), total:+(money - n*cost).toFixed(1) };
}
const show = (l, o) => console.log(l, JSON.stringify(o));
if (require.main === module) {
  for (const c of [5, 8, 10, 15, 20]) { console.log('— 翻录成本', c);
    show('买断', shop(66.82, 1, c)); show('分成', shop(8.46, .46, c)); show('一本账', shop(c, 1, c)); show('只降价', shop(8.46, 1, c));
    const s = shop(8.46, .46, c); show('  中介抽一成后片厂', +(s.film - s.money*.1).toFixed(1)); }
  for (const p of [40, 50, 60, 66.82, 75, 80, 90]) show('买断价 '+p, shop(p, 1, 10));
  console.log('— 预付 8.46，拖留成'); const base = shop(66.82,1,10);
  for (let k = 30; k <= 100; k += 2) { const o = shop(8.46, k/100, 10); show(k+'%', { n:o.n, shop:o.shop, film:o.film, total:o.total, both:o.shop>=base.shop && o.film>=base.film }); }
  console.log('公开数字核对: 均次', 35.6, 18.3, '回本', 66.82/2.8, 8.46/(.46*2.8), 65/3, 8/1.5);
}
module.exports = { shop, rent };
