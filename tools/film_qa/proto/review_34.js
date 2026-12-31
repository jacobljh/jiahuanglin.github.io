// review_34.js — independent rebuild of lesson 34's widget, written from the prose only (not from w34.js or the page script).
// Prose: 950 万人 would come in week one if they knew; 5000 万 of marketing reaches 63% of the unreached, again and again;
// each week keeps r of the week before; 42 元 ticket; 5% + 3.3% off the top; 43% to the film side; 10% agency fee (assumed);
// queue: marketing advance, loan 0.5 亿 + 10%, equity 1 亿, 20% premium, rest half and half; 120 万 a day late, 1000 万 reserve, then the bond company.
'use strict';
// Everything here is in 万元 / 万张, and the weeks are summed one by one instead of using the closed form.
function film(marketing, keep, daysLate) {
  const known = 1 - Math.pow(Math.exp(-1), marketing / 5000);
  let week = 950 * known, tickets = 0;
  for (let i = 0; i < 400; i++) { tickets += week; week *= keep; }
  const box = tickets * 42, afterLevies = box - box * 0.05 - box * 0.033;
  const cinema = afterLevies * 0.57, filmSide = afterLevies - cinema, agency = filmSide / 10, got = filmSide - agency;
  const paid = {}; let left = got;
  for (const [who, due] of [['marketing', marketing], ['loan', 5500], ['equity', 10000], ['premium', 2000]]) { paid[who] = Math.min(left, due); left -= paid[who]; }
  const maker = left / 2, investor = paid.equity + paid.premium + left / 2;
  const late = daysLate * 120, reserve = Math.min(late, 1000);
  return { tickets, box, got, gap: got - 15000 - marketing, investor, maker, paid, cinema, agency, levies: box - afterLevies, late, reserve, bond: late - reserve };
}
const y = v => (v / 1e4).toFixed(4);
const say = (name, ...a) => { const o = film(...a); console.log(`${name}: 票房 ${y(o.box)} (${o.tickets.toFixed(1)} 万张) 片方 ${y(o.got)} 差额 ${y(o.gap)} 投资人每元 ${(o.investor / 1e4).toFixed(4)} 制片方 ${y(o.maker)} 担保 ${o.bond}`); return o; };
if (require.main === module) {
  const b = say('基准', 5000, .5, 6); say('宣发翻倍', 10000, .5, 6); say('拖 15 天', 5000, .5, 15); say('口碑更好', 5000, .65, 6);
  say('口碑 .56', 5000, .56, 6); say('自测 .60', 5000, .6, 6); say('宣发 0.9', 9000, .5, 6); say('宣发 1.4', 14000, .5, 6); say('宣发 0.1 口碑 .65', 1000, .65, 6); say('极低', 1000, .3, 20); say('极高', 20000, .8, 0);
  const t = b.tickets;
  console.log('每张票: 税金', (b.levies / t).toFixed(3), '影院', (b.cinema / t).toFixed(3), '代理', (b.agency / t).toFixed(3), '片方', (b.got / t).toFixed(3), '回本', (20000 / (b.got / t)).toFixed(1), '万张');
  console.log('成本每张:', [7200, 5000, 3500, 2500, 1800, 20000, 150].map(v => (v / t).toFixed(3)).join(' '));
  // How narrow is "no marketing budget is enough"?
  const best = (r, step, crowd = 1) => { let m = [-1e9, 0]; for (let M = step; M <= 40000; M += step) { const o = film(M, r, 0), g = o.got * crowd - 15000 - M; if (g > m[0]) m = [g, M]; } return m; };
  for (const r of [.45, .48, .5, .51, .52, .55, .56]) { const g = best(r, 1000); console.log(`口碑 ${r}: 滑杆格子上最好 宣发 ${g[1]} 差额 ${g[0].toFixed(0)} 万; 停在 5000 万 ${film(5000, r, 0).gap.toFixed(0)} 万`); }
  const fine = best(.5, 25); console.log('连续最优 宣发', fine[1], '差额', fine[0].toFixed(1), '万; 占当时总投入', (-fine[0] / (15000 + fine[1]) * 100).toFixed(2) + '%');
  let r = .5; while (best(r, 100)[0] < 0) r += .0005; console.log('宣发任选, 刚好填上的口碑', r.toFixed(4));
  r = .5; while (film(5000, r, 0).gap < 0) r += .0001; console.log('宣发 5000 万, 刚好填上的口碑', r.toFixed(4));
  let c = 1; while (best(.5, 100, c)[0] < 0) c += .0005; console.log('口碑 .5, 观众基数多百分之几就能填上', ((c - 1) * 100).toFixed(2));
}
module.exports = { film };
