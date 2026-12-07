// proto/w03.js — prototype + arithmetic for 03_force (下落与阻力：终端速度).
// Run: node tools/phys_qa/proto/w03.js   (light, single-file)
// Model (same as the widget): m dv/dt = m g − ½ ρ C_dA v², ρ = 1.2 kg/m³ (FACTS_mechanics §03: 「约 1.2 kg/m³」),
// g = 9.80665 (FACTS §01). Euler steps dt = 1 ms, checked against v(t) = v_t tanh(g t / v_t), v_t = √(2 m g / (ρ C_dA)).
// Object inputs are 示意 except: sphere C_d ≈ 0.47–0.5 (FACTS §03 [~]); belly-down skydiver C_dA CHOSEN so v_t ≈ 55 m/s (FACTS §03).
var G = 9.80665, RHO = 1.2;
function f(x, d){ return (+x).toFixed(d === undefined ? 3 : d); }
var OBJ = {
  steel:  ['钢球 d=5cm (0.514 kg)', 0.514, 0.47*Math.PI*0.025*0.025],
  ping:   ['乒乓球 d=4cm 2.7 g', 0.0027, 0.47*Math.PI*0.02*0.02],
  drop:   ['雨滴 d=4mm 当球', 1000*4/3*Math.PI*Math.pow(0.002, 3), 0.5*Math.PI*0.002*0.002],
  skyB:   ['跳伞者 俯卧 80 kg', 80, 0.432],
  skyH:   ['跳伞者 头朝下 80 kg', 80, 0.161],
  canopy: ['开伞 80 kg', 80, 52]
};
function vt(m, cda){ return Math.sqrt(2*m*G/(RHO*cda)); }
function sim(m, cda, T){ // Euler, returns v at T, t90, x90 (from integration)
  var v = 0, x = 0, t = 0, dt = 0.001, V = vt(m, cda), t90 = null, x90 = null;
  while(t < T - 1e-12){
    var a = G - RHO*cda*v*v/(2*m), vn = v + a*dt;
    x += 0.5*(v + vn)*dt; t += dt;
    if(t90 === null && vn >= 0.9*V){ var w = (0.9*V - v)/(vn - v); t90 = t - dt + w*dt; x90 = x - 0.5*(v + vn)*dt*(1 - w); }
    v = vn;
  }
  return {v:v, t90:t90, x90:x90};
}
console.log('--- objects ---');
Object.keys(OBJ).forEach(function(k){
  var o = OBJ[k], V = vt(o[1], o[2]), t90a = V/G*Math.atanh(0.9), x90a = V*V/G*Math.log(Math.cosh(G*t90a/V)), s = sim(o[1], o[2], Math.max(2*t90a, 1));
  console.log(o[0], ': m', o[1].toPrecision(4), 'CdA', o[2].toPrecision(4), '→ vt', f(V, 2), 'm/s (', f(V*3.6, 0), 'km/h ) t90', f(t90a, 2), '(sim', f(s.t90, 2) + ')', 'x90', f(x90a, 1), '(sim', f(s.x90, 1) + ')');
});
console.log('Euler v(5 s) skyB', f(sim(80, 0.432, 5).v, 3), ' tanh', f(vt(80, 0.432)*Math.tanh(G*5/vt(80, 0.432)), 3));
console.log('skydiver drag at 55 m/s: ½ρCdA v² =', f(0.5*RHO*0.432*55*55, 1), 'N ; mg =', f(80*G, 1), 'N');
console.log('same shape ×2 mass → ×', f(Math.SQRT2, 3), ' ping 2× mass vt', f(vt(0.0054, OBJ.ping[2]), 2), 'vs', f(vt(0.0027, OBJ.ping[2]), 2));
console.log('ping-pong weight', f(0.0027*G, 4), 'N ; drag at 5 m/s', f(0.5*RHO*OBJ.ping[2]*25, 4), 'N');
console.log('--- prose plugs ---');
console.log('ball 0.43 kg weight', f(0.43*G, 2), 'N ; kick 0 → 25 m/s in 0.01 s (示意): F =', f(0.43*25/0.01, 0), 'N');
console.log('1 N = 1 kg·m/s² ; 80 kg weight', f(80*G, 0), 'N');
// cursor preset checks: p0 Tmax = 1.25 × max t90 ; cursor 60 %
function tmax(a, b){ var t1 = vt(a[1], a[2])/G*Math.atanh(0.9), t2 = vt(b[1], b[2])/G*Math.atanh(0.9); return Math.min(30, Math.max(1, 1.25*Math.max(t1, t2))); }
[['p0 ping|steel', OBJ.ping, OBJ.steel], ['p1 skyB|skyH', OBJ.skyB, OBJ.skyH], ['p2 canopy|skyB', OBJ.canopy, OBJ.skyB]].forEach(function(q){
  var T = tmax(q[1], q[2]), tc = 0.6*T, s = sim(q[1][1], q[1][2], tc);
  console.log(q[0], 'Tmax', f(T, 2), 'cursor', f(tc, 2), 's: v1', f(s.v, 2), 'net', f(q[1][1]*G - 0.5*RHO*q[1][2]*s.v*s.v, 4), 'N of mg', f(q[1][1]*G, 3));
});
console.log('--- self-check ---');
console.log('Q1 80 kg at terminal: drag = mg =', f(80*G, 0), 'N (g 9.81:', f(80*9.81, 0) + ')');
console.log('Q2 same size 2× mass: vt ×', f(Math.SQRT2, 2));
console.log('Q3 same material & shape, d ÷4: m ∝ d³, A ∝ d² → vt ∝ √d → ×', f(Math.sqrt(0.25), 2), '; drop 4 mm', f(vt(OBJ.drop[1], OBJ.drop[2]), 2), '→ 1 mm', f(vt(1000*4/3*Math.PI*Math.pow(0.0005, 3), 0.5*Math.PI*0.0005*0.0005), 2), 'm/s');
console.log('Q1b +20 kg (same C_dA): vt ×', f(Math.sqrt(100/80), 3), ' →', f(vt(100, 0.432), 1), 'm/s');
console.log('kick force / g =', f(1075/G, 1), 'kg-weight ; 785 / 0.0265 =', f(80/0.0027, 0));
