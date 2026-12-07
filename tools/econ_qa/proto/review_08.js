// review_08.js — 审稿人独立重做 08 课：MB = 100 − Q，MPC = 20 + 0.5Q，常数外部损害 e；庇古税与两种产权下的谈判。
// 全部用网格搜索（不用闭式解）去核对课文/部件里的闭式数字。
function V(q){ var s = 0, n = 4000, h = q/n; for(var i = 0; i < n; i++){ var x = (i + 0.5)*h; s += ((100 - x) - (20 + 0.5*x))*h; } return s; }  // ∫(MB−MPC)
function W(q, e){ return V(q) - e*q; }
function argmaxW(e){ var best = -1e18, bq = 0; for(var q = 0; q <= 80.0001; q += 0.01){ var w = W(q, e); if(w > best){ best = w; bq = q; } } return {q:bq, w:best}; }
function bargain(right, e, T){
  var m = 80/1.5, opt = argmaxW(e);
  var base = right === 'fac' ? {fac:V(m), res:-e*m, q:m} : {fac:0, res:0, q:0};
  var gain = opt.w - (base.fac + base.res);              // 谈成多出的好处（整桌）
  if(gain > T) return {deal:true, q:opt.q, fac:base.fac + (gain - T)/2, res:base.res + (gain - T)/2, total:opt.w - T, gain:gain};
  return {deal:false, q:base.q, fac:base.fac, res:base.res, total:base.fac + base.res, gain:gain};
}
var e = 20, m = 80/1.5, opt = argmaxW(e);
console.log('e=20: Qm', m.toFixed(2), 'Qs(grid)', opt.q.toFixed(2), 'W(Qs)=S*', opt.w.toFixed(2), '  closed (80-e)^2/3 =', ((80-e)*(80-e)/3).toFixed(2));
console.log('DWL at Qm = W(Qs) − W(Qm) =', (opt.w - W(m, e)).toFixed(2), ' closed e^2/3 =', (e*e/3).toFixed(2), ' ½e(Qm−Qs) =', (0.5*e*(m - opt.q)).toFixed(2));
console.log('V(Qm)=', V(m).toFixed(1), ' V(40)=', V(40).toFixed(1));
console.log('居民愿付上限 e(Qm−Qs) =', (e*(m - 40)).toFixed(1), ' 工厂＋买家少产的损失 V(Qm)−V(Qs) =', (V(m) - V(40)).toFixed(1));
// 税
[10, 20, 30].forEach(function(t){ var q = (80 - t)/1.5; console.log('tax t=' + t, 'Q', q.toFixed(2), 'DWL grid', (opt.w - W(q, e)).toFixed(2), ' (e−t)²/3 =', ((e-t)*(e-t)/3).toFixed(2), ' revenue', (t*q).toFixed(1)); });
// 谈判三区间
[0, 40, 133, 134, 300, 1199, 1200, 1300, 1500].forEach(function(T){
  var f = bargain('fac', e, T), r = bargain('res', e, T);
  console.log('T=' + T + ' | 工厂有权: ' + (f.deal ? '谈成' : '谈不成') + ' Q=' + f.q.toFixed(1) + ' 总=' + f.total.toFixed(1) + ' (厂 ' + f.fac.toFixed(1) + ' / 居 ' + f.res.toFixed(1) + ')  | 居民有权: ' + (r.deal ? '谈成' : '谈不成') + ' Q=' + r.q.toFixed(1) + ' 总=' + r.total.toFixed(1) + ' (厂 ' + r.fac.toFixed(1) + ' / 居 ' + r.res.toFixed(1) + ')');
});
// 总剩余比较：T=300，居民有权（900）vs 工厂有权没谈成（1066.7）；两者交叉点 T = DWL
console.log('交叉：居民有权谈成总剩余 1200−T 与 工厂有权没谈成 1066.7 在 T=', (1200 - 1066.67).toFixed(1), '相等');
// e=40：两个门槛重合？
var e4 = 40, o4 = argmaxW(e4); console.log('e=40: Qs', o4.q.toFixed(2), 'S*', o4.w.toFixed(1), 'DWL', (e4*e4/3).toFixed(1), '(两个门槛', (e4*e4/3).toFixed(1), '与', ((80-e4)*(80-e4)/3).toFixed(1), ')');
console.log('e=40 死重/e=20 死重 =', ((e4*e4/3)/(e*e/3)));
// e 全范围扫描：d = e²/3 <= S* = (80−e)²/3 ⇔ e ≤ 40
var viol = []; for(var ee = 0; ee <= 40; ee++){ if(ee*ee/3 > (80-ee)*(80-ee)/3 + 1e-9) viol.push(ee); } console.log('e∈[0,40] 内 DWL > S* 的 e:', viol.length ? viol : '无（三区间次序 d ≤ S* 始终成立）');
// 部件版本 DWL = 0.75(q−s)²（对任意政策产量）
[0, 13.3, 40, 53.3, 60].forEach(function(q){ console.log('q=' + q, ' 0.75(q−40)² =', (0.75*(q-40)*(q-40)).toFixed(1), '  grid W(40)−W(q) =', (W(40, 20) - W(q, 20)).toFixed(1)); });
