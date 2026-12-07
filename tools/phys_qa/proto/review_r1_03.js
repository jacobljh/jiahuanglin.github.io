// review_r1_03.js — reviewer check for lesson 03: explicit Euler vs linearised-implicit drag update,
// and the self-check numbers. node tools/phys_qa/proto/review_r1_03.js
var G = 9.80665, RHO = 1.2, DT = 0.001;
function sim(m, c, T, implicit){
  var v = 0, x = 0, t = 0, V = Math.sqrt(2*m*G/(RHO*c)), t90 = -1, x90 = -1, k = 0.5*RHO*c/m;
  while(t < T - 1e-12){
    var vn = implicit ? (v + G*DT)/(1 + k*v*DT) : v + (G - k*v*v)*DT;
    x += 0.5*(v + vn)*DT; t += DT;
    if(t90 < 0 && vn >= 0.9*V){ var w = (0.9*V - v)/(vn - v); t90 = t - DT + w*DT; x90 = x - 0.5*(v + vn)*DT*(1 - w); }
    v = vn;
    if(Math.abs(t - 5) < DT/2) var v5 = v;
  }
  return {vt:V, t90:t90, x90:x90, v5:v5, vend:v};
}
var O = {ping:[0.0027, 0.47*Math.PI*0.0004], steel:[0.514, 0.47*Math.PI*0.000625], drop:[1000*4/3*Math.PI*8e-9, 0.5*Math.PI*4e-6], skyB:[80,0.432], skyH:[80,0.161], canopy:[80,52], extreme:[1e-5,100]};
for(var key in O){ var a = sim(O[key][0], O[key][1], 30, false), b = sim(O[key][0], O[key][1], 30, true);
  console.log(key, 'vt', a.vt.toFixed(3), '| euler t90', a.t90.toFixed(3), 'x90', a.x90.toFixed(2), 'v5', a.v5 && a.v5.toFixed(3), '| impl t90', b.t90.toFixed(3), 'x90', b.x90.toFixed(2), 'v5', b.v5 && b.v5.toFixed(3), 'vend', b.vend.toPrecision(4)); }
console.log('tanh v(5) skyB', (55.0*0+Math.sqrt(2*80*G/(RHO*0.432))*Math.tanh(G*5/Math.sqrt(2*80*G/(RHO*0.432)))).toFixed(3));
console.log('steel t90 analytic', (Math.sqrt(2*0.514*G/(RHO*0.47*Math.PI*0.000625))/G*0.5*Math.log(19)).toFixed(2));
// self-checks
console.log('SC1 drag', (80*9.81).toFixed(1), 'ratio', Math.sqrt(100/80).toFixed(3));
console.log('SC2 sqrt2', Math.SQRT2.toFixed(3), 'ping x2', Math.sqrt(2*0.0054*G/(RHO*0.47*Math.PI*0.0004)).toFixed(2));
console.log('SC3 sqrt(1/4)', Math.sqrt(0.25));
console.log('kick', 0.43*25, 0.43*25/0.01, 0.43*25/0.01/9.81, 'W ratio', (80*G)/(0.0027*G));
console.log('CdA', 2*80*G/(1.2*55*55), 'drag@55', 0.5*1.2*0.432*55*55);
