// proto/w06.js — 第 06 课「旋转的滑冰者」的模型原型 + 正文/自测算术
// 运行：node tools/phys_qa/proto/w06.js
// 模型：I(r) = I_body + 2·m·r²（两臂各当成一个质点）；起转时臂长 r0、转速 f0，L = I(r0)·2πf0 固定；
// ω(r) = L / I(r)；KE(r) = L² / (2I(r))；手臂做的功 W = ∫_r^{r0} 2·m·ω(r')²·r' dr'（每只手要提供向心力 m ω² r'，
// 向内收 dr' 做功 m ω² r' dr'），用 2000 段辛普森数值积分，核对 W = ΔKE。
function f(x, d){ return x.toFixed(d); }
function model(Ib, m, r0, f0, r){
  var I0 = Ib + 2*m*r0*r0, I = Ib + 2*m*r*r, L = I0*2*Math.PI*f0, w = L/I;
  var K0 = L*L/(2*I0), K = L*L/(2*I);
  var n = 2000, a = r, b = r0, hh = (b - a)/n, S = 0;
  function g(x){ var wx = L/(Ib + 2*m*x*x); return 2*m*wx*wx*x; }
  for(var i = 0; i <= n; i++){ var x = a + i*hh, c = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2); S += c*g(x); }
  var W = S*hh/3;
  return {I0:I0, I:I, L:L, f:w/(2*Math.PI), rpm:w/(2*Math.PI)*60, K0:K0, K:K, W:W};
}
function show(name, a){ var r = model.apply(null, a);
  console.log(name, 'I0', f(r.I0, 3), 'I', f(r.I, 3), 'L', f(r.L, 2), 'spin', f(r.f, 2), 'rev/s', f(r.rpm, 0), 'rpm', 'KE', f(r.K0, 1), '->', f(r.K, 1), 'ΔKE', f(r.K - r.K0, 1), 'W', f(r.W, 1), 'ratio f', f(r.f/a[3], 2), 'ratio KE', f(r.K/r.K0, 2)); }

console.log('--- presets ---');
show('手臂张开     ', [1.0, 3.5, 0.6, 1.5, 0.6]);
show('收拢         ', [1.0, 3.5, 0.6, 1.5, 0.15]);
show('张开再收紧   ', [1.0, 3.5, 0.8, 1.5, 0.1]);
show('再张开 r=0.8 ', [1.0, 3.5, 0.6, 1.5, 0.8]);  // negative work

console.log('--- 正文算术 ---');
console.log('§一 门把手 0.8 m × 10 N =', 0.8*10, 'N·m; 推在 0.1 m 处要', 8/0.1, 'N');
console.log('§一 一只手臂 3.5 kg 在 0.6 m: m r² =', f(3.5*0.36, 3), '; 在 0.15 m:', f(3.5*0.0225, 4));
console.log('§一 1.5 rev/s =', f(1.5*2*Math.PI, 2), 'rad/s');
var r1 = model(1.0, 3.5, 0.6, 1.5, 0.15);
console.log('§二 L =', f(r1.L, 2), 'kg·m²/s');
console.log('§五 KE = L²/(2I): 张开', f(r1.K0, 1), '收拢', f(r1.K, 1));
console.log('§六 342 rpm =', f(342/60, 2), 'rev/s; 716.35 Hz =', f(716.35*60, 0), 'rpm; 周期', f(1000/716.35, 4), 'ms');
console.log('§六 模型 274–461 rpm vs 342 rpm');
// 向心力示意：收拢时每只手要拉多大的力
var w15 = r1.L/r1.I;
console.log('§五 收拢到 0.15 m 时每只手的向心力 m ω² r =', f(3.5*w15*w15*0.15, 0), 'N; 张开 0.6 m 时', f(3.5*Math.pow(2*Math.PI*1.5, 2)*0.6, 0), 'N');
// 开普勒：等面积速率 = L/(2m)
console.log('§三 面积速率 dA/dt = L/(2m)（推导，无数值）');

console.log('--- 自测 06 ---');
console.log('Q1 I 减半：ω ×2，KE ×2');
var Ia = 2*0.25, wa = 2*Math.PI*2, La = Ia*wa, Ib2 = 2*0.0625, wb = La/Ib2;
console.log('Q2 2 kg 在 0.5 m，2 rev/s → 0.25 m: I', Ia, '->', Ib2, 'spin', f(wb/(2*Math.PI), 2), 'rev/s; KE', f(0.5*Ia*wa*wa, 1), '->', f(0.5*Ib2*wb*wb, 1), 'J; 绳子做功', f(0.5*Ib2*wb*wb - 0.5*Ia*wa*wa, 1), 'J');
console.log('Q3 跳水：I 变成 1/3（示意）→ 翻转快 3 倍');
