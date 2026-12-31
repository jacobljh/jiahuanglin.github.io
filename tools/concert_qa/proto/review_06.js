// Independent re-derivation for lesson 06 (pressure amplitudes and travel times, not the page's dB formulas).
const c=343, db=r=>20*Math.log10(r);
const amp=(r,trim=0)=>10**(trim/20)/r;
function seat(x,d,T,trim){const mainT=(x+d)/c, towT=T/1000+d/c, pm=amp(x+d), pt=amp(d,trim);
  return `x${x} d${d} T${T} g${trim}: tower-main ${((towT-mainT)*1e3).toFixed(1)}ms ${db(pt/pm).toFixed(1)}dB total +${db(Math.hypot(pt,pm)/pm).toFixed(1)}dB first ${(Math.min(mainT,towT)*1e3).toFixed(0)}ms`}
[[50,10,0,-8],[50,10,146,-8],[50,10,161,-8],[50,10,161,0],[50,5,161,-8],[50,30,161,-8],[70,30,161,-8],[70,10,219,-9]].forEach(a=>console.log(seat(...a)));
[20,40,80,183].forEach(d=>console.log(d,'m vs 10 m',db(d/10).toFixed(1),'dB, energy 1/'+(d*d/100).toFixed(0)));
const ears=1.2,h=12; console.log('hung: slant',Math.hypot(10,h-ears).toFixed(1),'diff',db(Math.hypot(80,h-ears)/Math.hypot(10,h-ears)).toFixed(1));
const ft=.3048; for(const [t,v] of [['343',343],['10C',337.4],['30C',349.1]]) console.log(t,[200,400,600].map(f=>(f*ft/v*1e3).toFixed(1)).join(' '),'80m',(80/v*1e3).toFixed(1));
console.log('air 8k',(.08*104).toFixed(1),(.183*104).toFixed(1),'1k',(.183*4.66).toFixed(2),'wavelength 80Hz',(343/80).toFixed(1),'half s',343/2, 'ring gap m',(200*ft).toFixed(0));
