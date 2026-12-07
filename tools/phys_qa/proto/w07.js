// proto/w07.js — 第 07 课「共振曲线：推的节奏」的模型原型 + 正文/自测算术
// 运行：node tools/phys_qa/proto/w07.js
// 模型：m = 1 kg，固有频率 f0 = 1 Hz（ω0 = 2π rad/s，k = mω0² ≈ 39.48 N/m），阻尼 γ = ω0/Q（阻力 = −mγv），推力 F0·cos(ωt)。
// 稳态：A = (F0/m)/√((ω0² − ω²)² + (γω)²)，相位落后 φ = atan2(γω, ω0² − ω²)。
// 从静止起步的时间曲线：半隐式欧拉，dt = T0/400；「稳定时间」= 最后一个振幅（按推力周期分窗取 max|x|）落在稳态 ±10% 以外的窗口的结束时刻。
function f(x, d){ return x.toFixed(d); }
var W0 = 2*Math.PI, M = 1, K = M*W0*W0;
function steady(r, Q, F0){
  var w = r*W0, g = W0/Q, A = (F0/M)/Math.sqrt(Math.pow(W0*W0 - w*w, 2) + Math.pow(g*w, 2));
  var ph = Math.atan2(g*w, W0*W0 - w*w)*180/Math.PI;
  return {A:A, ratio:A/(F0/K), lag:ph, g:g};
}
function sim(r, Q, F0){
  var w = r*W0, g = W0/Q, dt = 1/400, Td = 2*Math.PI/w, st = steady(r, Q, F0);
  var Tsim = Math.max(20*Td, 3*2*Math.LN10/g, 12), n = Math.ceil(Tsim/dt), x = 0, v = 0, t = 0;
  var win = [], wmax = 0, wend = Td, peak = 0;
  for(var i = 0; i < n; i++){
    var a = (F0*Math.cos(w*t) - K*x - M*g*v)/M;
    v += a*dt; x += v*dt; t += dt;
    if(Math.abs(x) > wmax) wmax = Math.abs(x);
    if(Math.abs(x) > peak) peak = Math.abs(x);
    if(t >= wend){ win.push(wmax); wmax = 0; wend += Td; }
  }
  var last = -1; for(var j = 0; j < win.length; j++){ if(win[j] < 0.9*st.A || win[j] > 1.1*st.A) last = j; }
  var settle = (last + 1)*Td;
  var simA = win[win.length - 1];
  return {settle:settle, simA:simA, peak:peak, st:st};
}
function show(name, r, Q, F0){ var s = sim(r, Q, F0);
  console.log(name, 'r', r, 'Q', Q, '×', f(s.st.ratio, 2), 'lag', f(s.st.lag, 1) + '°', 'A', f(s.st.A*100, 2), 'cm', 'simA', f(s.simA*100, 2), 'settle', f(s.settle, 1), 's', 'peak/A', f(s.peak/s.st.A, 2)); }

var F0 = 0.2;
console.log('k =', f(K, 2), 'N/m; 静态偏移 F0/k =', f(F0/K*100, 3), 'cm (F0 = 0.2 N)');
console.log('--- spec check Q = 10 ---');
[0.3, 0.9, 1.0, 1.1, 2.0].forEach(function(r){ show('Q10', r, 10, F0); });
console.log('--- presets ---');
show('推得太慢', 0.3, 10, F0);
show('正好共振', 1.0, 50, F0);
show('推得太快', 2.0, 10, F0);
show('阻尼很大', 1.0, 2, F0);
console.log('theory 2 ln10/γ, Q50:', f(2*Math.LN10/(W0/50), 2), 's; Q100:', f(2*Math.LN10/(W0/100), 2), 's');
show('Q100 共振', 1.0, 100, F0);
show('1.1, Q200', 1.1, 200, F0);

console.log('--- 正文算术 ---');
console.log('§一 k = 39.5 N/m 拉 5 cm：F =', f(K*0.05, 2), 'N');
console.log('§二 T = 2π√(m/k) =', f(2*Math.PI*Math.sqrt(M/K), 3), 's');
console.log('§二 单摆 L = 0.994 m：T =', f(2*Math.PI*Math.sqrt(0.994/9.80665), 3), 's (秒摆 2 s)');
console.log('§二 振幅 5 cm：v_max = ωA =', f(W0*0.05, 3), 'm/s; ½kA² =', f(0.5*K*0.0025, 4), 'J; ½mv² =', f(0.5*M*Math.pow(W0*0.05, 2), 4), 'J');
console.log('§三 Q 个周期后振幅 e^{-π} =', f(Math.exp(-Math.PI)*100, 1), '%; 能量 e^{-2π} =', f(Math.exp(-2*Math.PI)*100, 2), '%');
console.log('§三 Q = 50 每周期能量剩 e^{-2π/Q} =', f(Math.exp(-2*Math.PI/50)*100, 1), '%（损失', f((1 - Math.exp(-2*Math.PI/50))*100, 1), '%）');
console.log('§四 共振时 A = Q F0/k：Q = 50, F0 = 0.2 N →', f(50*F0/K*100, 1), 'cm');
console.log('§六 2^15 =', Math.pow(2, 15));

console.log('--- 自测 07 ---');
console.log('Q1 秋千周期 3 s：每 3 s 推一次（1/3 Hz =', f(1/3, 3), 'Hz）');
console.log('Q2 Q 50→100：共振振幅 ×2；起振时间', f(2*Math.LN10/(W0/50), 1), '→', f(2*Math.LN10/(W0/100), 1), 's');
console.log('Q3 质量 ×4：ω0 ÷2，周期 1 s → ', f(2*Math.PI*Math.sqrt(4/K), 3), 's');
