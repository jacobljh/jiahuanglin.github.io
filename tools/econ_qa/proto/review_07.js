// review_07.js — 审稿人独立重做 07 课蛛网模型 + 牌照限额（不读课文脚本，按规格自己写）。
// 模型：P_t = max(0, A1 − B·Q_t)，Q_t = clamp((P_{t−τ} − c)/σ, 0, cap)，历史 = 旧需求下同一上限的稳态，冲击在 t=1。
var B = 1, c = 20, A0 = 100;
function sim(sigma, tau, pct, cap, N){
  N = N || 40; cap = cap === undefined ? Infinity : cap;
  var A1 = A0*(1 + pct), Qold = Math.min((A0 - c)/(sigma + B), cap), Pold = Math.max(0, A0 - B*Qold);
  var P = {}, Q = {}, t;
  for(t = -tau; t <= 0; t++){ P[t] = Pold; Q[t] = Qold; }
  for(t = 1; t <= N; t++){
    var q = Math.max(0, Math.min(cap, (P[t - tau] - c)/sigma));
    Q[t] = q; P[t] = Math.max(0, A1 - B*q);
  }
  var Qs = (A1 - c)/(sigma + B), Ps = A1 - B*Qs;
  return {P:P, Q:Q, Qs:Qs, Ps:Ps, A1:A1, N:N, Pold:Pold, Qold:Qold};
}
function stats(s){
  var pk = -1e9, tr = 1e9, t;
  for(t = 1; t <= s.N; t++){ pk = Math.max(pk, s.P[t]); tr = Math.min(tr, s.P[t]); }
  // 周期：偏离符号变化间隔
  var sg = [], prev = 0, idx = [];
  for(t = 1; t <= s.N; t++){
    var d = s.P[t] - s.Ps, g = Math.abs(d) < 1e-9 ? 0 : (d > 0 ? 1 : -1);
    if(g){ if(prev && g !== prev) idx.push(t); prev = g; }
  }
  var per = null;
  if(idx.length >= 2){ var tot = 0; for(var i = 1; i < idx.length; i++) tot += idx[i] - idx[i-1]; per = 2*tot/(idx.length - 1); }
  return {pk:pk, tr:tr, per:per, idx:idx};
}
function show(label, s){
  var st = stats(s), arr = [];
  for(var t = 1; t <= 14; t++) arr.push(s.P[t].toFixed(1));
  console.log(label + ' | P* ' + s.Ps.toFixed(2) + ' Q* ' + s.Qs.toFixed(2) + ' | peak ' + st.pk.toFixed(1) + ' trough ' + st.tr.toFixed(1) + ' amp ' + (st.pk - st.tr).toFixed(1) + ' period ' + st.per + ' | P1..14: ' + arr.join(' '));
}
// 1. 课文数字
var s = sim(1.2, 2, 0.2); show('σ=1.2 τ=2 +20%', s);
console.log('  P1 =', s.P[1].toFixed(2), ' P3 =', s.P[3].toFixed(2), ' ratio (P3-P*)/(P1-P*) =', ((s.P[3]-s.Ps)/(s.P[1]-s.Ps)).toFixed(4), ' 1/1.2 =', (1/1.2).toFixed(4));
show('σ=2 τ=2', sim(2, 2, 0.2)); show('σ=1 τ=2', sim(1, 2, 0.2)); show('σ=0.7 τ=2', sim(0.7, 2, 0.2));
[1,2,3].forEach(function(tau){ var x = sim(1.2, tau, 0.2); var st = stats(x); console.log('τ=' + tau + ' period ' + st.per + ' (2τ=' + 2*tau + ')'); });
// 2. σ=0.7 极值：是否真的碰到 0 和 120
var x07 = sim(0.7, 2, 0.2, undefined, 40), mn = 1e9, mx = -1e9, qmn = 1e9, qmx = -1e9;
for(var t = 1; t <= 40; t++){ mn = Math.min(mn, x07.P[t]); mx = Math.max(mx, x07.P[t]); qmn = Math.min(qmn, x07.Q[t]); qmx = Math.max(qmx, x07.Q[t]); }
console.log('σ=0.7 40期内 P 范围', mn.toFixed(1), mx.toFixed(1), ' Q 范围', qmn.toFixed(1), qmx.toFixed(1));
var line = []; for(t = 1; t <= 40; t++) line.push(x07.P[t].toFixed(0)); console.log('  P(1..40):', line.join(' '));
// 3. 牌照：cap=40, σ=1.2
var k = sim(1.2, 2, 0.2, 40); var Qs = k.Qs; var price = 120 - 40, mc = 20 + 1.2*40, rent = price - mc;
console.log('cap=40: Qs', Qs.toFixed(2), 'price', price, 'mc', mc, 'rent', rent, 'dwl', (0.5*(Qs - 40)*rent).toFixed(2), 'P1..8', [1,2,3,4,5,6,7,8].map(function(i){return k.P[i].toFixed(1)}).join(' '));
// DWL 数值积分核对：∫_{cap}^{Qs} [(A1 − B q) − (c + σ q)] dq
var N = 200000, h = (Qs - 40)/N, acc = 0; for(var i = 0; i < N; i++){ var q = 40 + (i + 0.5)*h; acc += ((120 - q) - (20 + 1.2*q))*h; } console.log('  numerical DWL', acc.toFixed(3));
// 4. 限额恰等于均衡产量 / 低于旧均衡
console.log('cap = Qs exactly:', (function(){ var Q = (120-20)/(2.2); var r = (120 - Q) - (20 + 1.2*Q); return 'rent ' + r.toExponential(2); })());
var c30 = sim(1.2, 2, 0.2, 30); console.log('cap=30: Qold', c30.Qold.toFixed(1), 'Pold', c30.Pold.toFixed(1), 'P1..4', [1,2,3,4].map(function(i){return c30.P[i].toFixed(1)}).join(' '), ' rent', (120-30)-(20+36), ' dwl', (0.5*(c30.Qs-30)*((120-30)-(20+36))).toFixed(1));
// 5. 线性化递推 vs 模拟（未触边界的情形）
var maxErr = 0; [0.5, 0.8, 1.2, 1.5, 2, 3].forEach(function(sg){ [1,2,3].forEach(function(ta){ [0.05,0.2,0.4].forEach(function(pc){
  var y = sim(sg, ta, pc); for(var tt = 1; tt <= 12; tt++){ var lhs = y.P[tt] - y.Ps, rhs = -(B/sg)*(y.P[tt - ta] - y.Ps);
    if(tt > ta && y.Q[tt] > 0 && y.Q[tt] < 1e9 && (y.P[tt - ta] - c)/sg >= 0 && y.P[tt] > 0) maxErr = Math.max(maxErr, Math.abs(lhs - rhs)); } }); }); });
console.log('线性化递推最大误差（未触边界）:', maxErr.toExponential(2));
