// Reviewer's independent check for lessons 14 and 15 (brute force, not the lessons' closed forms).
const p = (...a) => console.log(...a);
// 14: walk the account year by year: how much cash today pays every instalment?
function worth(first, need, fade, from = 1) { let cash = 0, pay = first, k = 1; for (let y = 1; y <= 6000; y++) { k /= 1 + need; if (y >= from) cash += pay * k; pay *= 1 - fade; } return cash; }
p('100 later: 1y', (100/1.08).toFixed(2), '10y', (100/1.08**10).toFixed(2), '50y', (100/1.08**50).toFixed(2), 'forever', worth(100, .08, 0).toFixed(1));
{ let c = 1000, pay = 100; for (let y = 1; y <= 40; y++) { c = c*1.08 - pay; pay *= .98; } p('1000 after 40y keeps 10x next pay:', (c/pay).toFixed(4)); }
for (const [r, d] of [[.04,.02],[.06,.02],[.08,.02],[.08,.15],[.07,.03],[.09,.03],[.08,-.03]]) {
  const v = worth(100, r, d); p('need', r, 'fade', d, 'price', v.toFixed(1), 'half point', ((worth(100, r+.005, d)/v - 1)*100).toFixed(1)+'%', 'after 20y', (worth(100, r, d, 21)/v*100).toFixed(1)+'%'); }
{ let v = 0, pay = 0; for (let y = 1; y <= 5000; y++) { pay = y === 1 ? 100 : y === 2 ? 40 : y === 3 ? 28 : pay*.98; v += pay/1.08**y; } p('new song', v.toFixed(1)); }
{ let s = 0, y = 0, pay = 100; while (s < 1250) { s += pay; pay *= .98; y++; } p('12.5x at 2% fade is paid back during year', y); }
p('no fade at 8.5%', (1/.085).toFixed(2), '| 15.63x needs a denominator of', (100/15.63).toFixed(2)+'%', '| 1.2bn/12.75', (120/12.75).toFixed(2));
p('split: income', (1.217/1.34).toFixed(3), 'multiple', (26.2/1.34).toFixed(2), '->', (19.3/1.217).toFixed(2), ((19.3/1.217)/(26.2/1.34)).toFixed(3), 'total', (19.3/26.2).toFixed(3));
// 15: pass the score along the chain; street loses at each gap, building at each stage
function pass(k, gap, weak) { let s = 100; for (let i = 1; i <= k; i++) { if (i > 1) s *= 1 - gap; s *= 1 - weak; } return s; }
function cross(k, t, w) { let lo = -5, hi = 5; for (let i = 0; i < 200; i++) { const m = (lo+hi)/2; if (pass(k, t + .12*m, 0) > pass(k, 0, w)) lo = m; else hi = m; } return lo; }
for (const [k, t, s, w] of [[6,.04,.1,.06],[6,.04,.8,.06],[6,0,.8,.06],[6,.04,.8,.15],[2,.04,.8,.06],[9,.04,.8,.06],[2,.04,.1,.06],[9,.04,.1,.06]])
  p(k, t, s, w, 'gap', ((t+.12*s)*100).toFixed(1)+'%', 'street', pass(k, t+.12*s, 0).toFixed(1), 'building', pass(k, 0, w).toFixed(1), 'cross', (cross(k, t, w)*100).toFixed(1)+'%');
// shirt: each firm searches its own best price on a grid, last seller first
{ const best = (cost, take) => { let b = [-1, 0]; for (let x = cost; x <= 100; x += .25) { const g = (x-cost)*take(x); if (g > b[0]) b = [g, x]; } return b[1]; };
  const D1 = x => 100 - x, sell1 = c => best(c, D1), D2 = c => D1(sell1(c)), sell2 = c => best(c, D2), D3 = c => D2(sell2(c));
  let a = best(0, D1); p('one firm', a, D1(a), a*D1(a)); let u = best(0, D2), v = sell1(u); p('two', u, v, D1(v), v*D1(v)); let x = best(0, D3), y = sell2(x), z = sell1(y); p('three', x, y, z, D1(z), z*D1(z)); }
p('team', 500/8, 500/20, 300/40, '| HYBE', (9705/3591).toFixed(2), (9658/26500*100).toFixed(1)+'%');
