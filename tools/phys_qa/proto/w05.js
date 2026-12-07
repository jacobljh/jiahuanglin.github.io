// proto/w05.js — 第 05 课「三条轨道：同一高度，谁先到」的模型原型 + 正文/自测算术
// 运行：node tools/phys_qa/proto/w05.js
// 模型：起点 (0, h)，终点 (D, 0)。珠子穿在无摩擦钢丝上，从静止释放；沿弧长积分 dv/dt = −g·dy/ds（半隐式欧拉，dt = 2e-5 s）。
// 轨道：直线 y = h(1 − x/D)；正弦弯 y = h(1 − x/D) − A·sin(πx/D)；摆线 x = R(φ − sinφ), y = h − R(1 − cosφ)，φ_end 由 (φ − sinφ)/(1 − cosφ) = D/h 解出。
// 「中途改变规律」：在 t* = 直线轨道用时的一半（按原 g 算）时，g 变成 g/2（三条轨道同时变）。
var G = 9.80665;
function f(x, d){ return x.toFixed(d); }

function cycloidPhi(ratio){ // solve (φ − sinφ)/(1 − cosφ) = ratio, φ in (0, 2π)
  var lo = 1e-6, hi = 2*Math.PI - 1e-6;
  for(var i = 0; i < 200; i++){ var m = (lo + hi)/2, v = (m - Math.sin(m))/(1 - Math.cos(m)); if(v < ratio) lo = m; else hi = m; }
  return (lo + hi)/2;
}
function buildTrack(kind, h, D, A){
  var N = 6000, xs = [], ys = [], i, u;
  if(kind === 2){
    var pe = cycloidPhi(D/h), R = D/(pe - Math.sin(pe));
    for(i = 0; i <= N; i++){ u = pe*i/N; xs.push(R*(u - Math.sin(u))); ys.push(h - R*(1 - Math.cos(u))); }
    // 起点附近摆线竖直，参数 φ 的均匀网格在起点附近太粗：加密
  } else {
    for(i = 0; i <= N; i++){ u = D*i/N; xs.push(u); ys.push(h*(1 - u/D) - (kind === 1 ? A*Math.sin(Math.PI*u/D) : 0)); }
  }
  var s = [0];
  for(i = 1; i <= N; i++) s.push(s[i-1] + Math.hypot(xs[i] - xs[i-1], ys[i] - ys[i-1]));
  return {x:xs, y:ys, s:s, L:s[N], N:N};
}
function run(tr, h, tStar, dt){
  var s = 0, v = 0, t = 0, j = 0, g = G, N = tr.N, maxErr = 0, ymin = h, vf;
  while(true){
    if(tStar > 0 && t >= tStar) g = G/2;
    while(j < N - 1 && tr.s[j+1] <= s) j++;
    var dyds = (tr.y[j+1] - tr.y[j])/(tr.s[j+1] - tr.s[j]);
    v += -g*dyds*dt; s += v*dt; t += dt;
    if(s >= tr.L){ // 线性插值到达时刻
      var over = (s - tr.L)/Math.max(v, 1e-9); t -= over;
      vf = v; break;
    }
    if(tStar <= 0){ // 速度核对：v 应 = √(2g(h − y))
      var fr = (s - tr.s[j])/(tr.s[j+1] - tr.s[j]), y = tr.y[j] + fr*(tr.y[j+1] - tr.y[j]);
      var ve = Math.sqrt(Math.max(0, 2*G*(h - y))); if(ve > 1) maxErr = Math.max(maxErr, Math.abs(v - ve)/ve);
      if(y < ymin) ymin = y;
    }
    if(t > 60) break;
  }
  return {T:t, v:vf, L:tr.L, maxErr:maxErr, ymin:ymin};
}
function quad(tr, h){ // ∫ ds / v，独立核对
  var T = 0; for(var i = 1; i <= tr.N; i++){ var ym = (tr.y[i] + tr.y[i-1])/2; T += (tr.s[i] - tr.s[i-1])/Math.sqrt(2*G*(h - ym)); } return T;
}

var h = 10, D = 20, dt = 2e-5;
console.log('--- 基本：h 10, D 20 ---');
var st = buildTrack(0, h, D, 0), rs = run(st, h, 0, dt);
console.log('直线 T', f(rs.T, 3), 'L', f(rs.L, 2), 'vf', f(rs.v, 3), 'quad', f(quad(st, h), 3), 'analytic', f(Math.sqrt(2*rs.L*rs.L/(G*h)), 3));
[3, 5.5, 6, 10, 15].forEach(function(A){ var tr = buildTrack(1, h, D, A), r = run(tr, h, 0, dt);
  console.log('正弦 A', A, 'T', f(r.T, 3), 'L', f(r.L, 2), 'vf', f(r.v, 3), 'maxErr', f(r.maxErr*100, 3) + '%', 'ymin', f(r.ymin, 2)); });
var best = 0, bestT = 99; for(var A = 0; A <= 15; A += 0.5){ var r2 = run(buildTrack(1, h, D, A), h, 0, 1e-4); if(r2.T < bestT){ bestT = r2.T; best = A; } }
console.log('best sine A ≈', best, 'T', f(bestT, 3));
var cy = buildTrack(2, h, D, 0), rc = run(cy, h, 0, dt), pe = cycloidPhi(D/h);
console.log('摆线 φend', f(pe, 3), 'R', f(D/(pe - Math.sin(pe)), 3), 'T', f(rc.T, 3), 'analytic T = φ√(R/g)', f(pe*Math.sqrt(D/(pe - Math.sin(pe))/G), 3), 'L', f(rc.L, 2), 'vf', f(rc.v, 3), 'ymin', f(rc.ymin, 3));
console.log('√(2gh) =', f(Math.sqrt(2*G*h), 3));

console.log('--- 规律中途变了：t* = 直线用时/2 ---');
var tS = rs.T/2;
console.log('t*', f(tS, 3));
[['直线', st], ['正弦 A=5.5', buildTrack(1, h, D, 5.5)], ['摆线', cy]].forEach(function(p){ var r = run(p[1], h, tS, dt);
  console.log(p[0], 'T', f(r.T, 3), 'vf', f(r.v, 3), '½v²/(gh)', f(r.v*r.v/(2*G*h)*100, 1) + '%'); });
console.log('直线解析：y* = 7.5, vf = √(g(2h − y*)) =', f(Math.sqrt(G*(2*h - 7.5)), 3));

console.log('--- 正文算术 ---');
console.log('§二 1 kg, 3 N, 1.5 m: W', 3*1.5, 'J; v = √(2W/m) =', f(Math.sqrt(2*4.5/1), 3));
console.log('§二 vis viva：速度加倍，mv² ×4');
console.log('§三 1 kg 从 10 m：mgh =', f(1*G*10, 1), 'J; v =', f(Math.sqrt(2*G*10), 2), 'm/s');
console.log('§四 g 减半于 y*=7.5：终点能量占原来', f((2*h - 7.5)/(2*h)*100, 1) + '%');
console.log('§六 1 kcal ≈ 4.2 kJ 能把 1 kg 举高', f(4200/G, 0), 'm; 98 J ≈', f(G*10/4.2, 1), 'cal');
console.log('§六 焦耳 4.155 vs 4.186:', f((4.186 - 4.155)/4.186*100, 2) + '%');
console.log('§一 04 迎面：9 J ≈', f(9/4.2, 1), 'cal');

console.log('--- 自测 05 ---');
console.log('Q1 从 20 m：v =', f(Math.sqrt(2*G*20), 2), '; 比 10 m 的', f(Math.sqrt(2*G*10), 2), '多 ×', f(Math.sqrt(2), 3));
var h2 = 20, s20 = run(buildTrack(0, h2, D, 0), h2, 0, dt), c20 = run(buildTrack(2, h2, D, 0), h2, 0, dt);
console.log('   widget h=20: 直线 vf', f(s20.v, 2), 'T', f(s20.T, 3), '; 摆线 vf', f(c20.v, 2), 'T', f(c20.T, 3));
console.log('Q2 30 m，损失 10%：v =', f(Math.sqrt(2*G*30*0.9), 2), '（无损失', f(Math.sqrt(2*G*30), 2), '）');
console.log('Q3 9 J 能把 1 kg 举高', f(9/G, 3), 'm');
