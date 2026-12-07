// prototype: extraction race. Diffusion out of a particle; k = pi^2 D_eff(T) / r^2 (sphere, first term)
function eta(Tc){ var TK=Tc+273.15; return 2.414e-5*Math.pow(10, 247.8/(TK-140)); }
function dFactor(Tc){ return ((Tc+273.15)/366.15)*(eta(93)/eta(Tc)); }
// classes: A = % of dry mass that is extractable at 93C; D = D_eff at 93C (m2/s); g20 = fraction soluble at 20C (solubility gate)
var COFFEE = [
  {n:'酸·咖啡因(快)', A:5.2, D:3.0e-10, g20:0.85},
  {n:'甜与香(中)',   A:9.0, D:1.6e-10, g20:0.90},
  {n:'苦(慢)',       A:8.0, D:6.0e-11, g20:0.55},
  {n:'涩与重(最慢)', A:7.0, D:2.0e-11, g20:0.30}
];
function gate(c,Tc){ var x=Math.max(0,Math.min(1,(Tc-20)/73)); return c.g20+(1-c.g20)*x; }
function run(cls, r_mm, Tc, t_s){
  var r=r_mm/1000, out=[], ey=0;
  cls.forEach(function(c){ var k=Math.PI*Math.PI*c.D*dFactor(Tc)/(r*r); var F=1-Math.exp(-k*t_s); var avail=c.A*gate(c,Tc); var x=avail*F; ey+=x; out.push({n:c.n,F:F,x:x,frac:x/c.A}); });
  return {ey:ey,out:out};
}
function show(lbl,r,T,t){ var R=run(COFFEE,r,T,t); console.log(lbl.padEnd(14),'EY',R.ey.toFixed(1)+'%', R.out.map(function(o){return o.n+' '+(o.frac*100).toFixed(0)+'%';}).join(' | ')); }
show('pourover', 0.35, 93, 180);
show('espresso', 0.15, 93, 27);
show('press', 0.5, 93, 240);
show('cold brew', 0.5, 20, 12*3600);
show('cold 18h', 0.5, 20, 18*3600);
show('fine long', 0.15, 93, 600);
show('coarse short', 0.6, 93, 60);
show('cool 80', 0.35, 80, 180);
show('100C', 0.35, 100, 180);
console.log('dFactor 20/80/100', dFactor(20).toFixed(3), dFactor(80).toFixed(3), dFactor(100).toFixed(3));
