// review_06.js — 审稿人独立核对 06 课：线性比例模型下的税收归宿。
// 不用闭式解：对「买家交」「卖家交」两种法律安排各自二分求出清价，再与课文数字对照。
var P0 = 10, Q0 = 100;
function Qd(p, ed){ return Q0*(1 - ed*(p/P0 - 1)); }
function Qs(p, es){ return Q0*(1 + es*(p/P0 - 1)); }
function solve(ed, es, t, legal){
  // 标价 a：买家交 → 买家付 a+t、卖家得 a；卖家交 → 买家付 a、卖家得 a−t
  var lo = -500, hi = 500, i, a, pc, pp;
  for(i = 0; i < 300; i++){
    a = (lo + hi)/2; pc = legal === 'buyer' ? a + t : a; pp = legal === 'buyer' ? a : a - t;
    if(Qd(pc, ed) > Qs(pp, es)) lo = a; else hi = a;
  }
  a = (lo + hi)/2; pc = legal === 'buyer' ? a + t : a; pp = legal === 'buyer' ? a : a - t;
  var q = Qd(pc, ed);
  return {Pc:pc, Pp:pp, Q:q, B:pc - P0, S:P0 - pp, bs:(pc - P0)/t, dQpct:(Q0 - q)/Q0, rev:t*q, dwl:0.5*t*(Q0 - q)};
}
function row(name, ed, es, t){
  var b = solve(ed, es, t, 'buyer'), s = solve(ed, es, t, 'seller');
  var same = Math.max(Math.abs(b.Pc - s.Pc), Math.abs(b.Pp - s.Pp), Math.abs(b.Q - s.Q));
  console.log(name + ' ed=' + ed + ' es=' + es + ' t=' + t + ' | 买家份额 ' + (100*s.bs).toFixed(1) + '% 卖家份额 ' + (100*(1 - s.bs)).toFixed(1) + '% | Pc ' + s.Pc.toFixed(2) + ' Pp ' + s.Pp.toFixed(2) + ' | 成交量降 ' + (100*s.dQpct).toFixed(1) + '% | 税收 ' + s.rev.toFixed(1) + ' | DWL ' + s.dwl.toFixed(2) + ' | 两种法律安排的差 ' + same.toExponential(1));
}
row('默认', 0.5, 1.5, 2); row('汽油', 0.06, 1, 2); row('成人烟', 0.32, 1, 2); row('青少年烟', 1.43, 1, 2); row('餐厅', 2, 0.5, 2);
row('都3', 3, 3, 2); row('都0.1', 0.1, 0.1, 2); row('默认t=4', 0.5, 1.5, 4);
// 税收峰值：ed=es=3
var best = 0, bt = 0; for(var t = 0; t <= 5.0001; t += 0.01){ var r = solve(3, 3, t, 'seller'); if(r.rev > best){ best = r.rev; bt = t; } } console.log('ed=es=3 税收峰值 t =', bt.toFixed(2), ' 税收 =', best.toFixed(1), '(解析 t=100/30=3.33)');
// 收入测试算术
console.log('收入测试 价格+10%：ε=0.3', (1.1*0.97).toFixed(3), ' ε=1', (1.1*0.9).toFixed(3), ' ε=2', (1.1*0.8).toFixed(3), ' 咖啡例 0.9×1.03 =', (0.9*1.03).toFixed(3));
// 滑块极值：Pp>0、Q1>0 ?
var worst = 1e9, wq = 1e9; [0.05, 3].forEach(function(ed){ [0.05, 3].forEach(function(es){ var r = solve(ed, es, 5, 'seller'); worst = Math.min(worst, r.Pp); wq = Math.min(wq, r.Q); }); }); console.log('t=5 时最小 Pp =', worst.toFixed(2), '最小 Q =', wq.toFixed(1));
