// review_r1_00_02.js — reviewer recomputation of prose and self-check numbers in lessons 00, 01, 02.
var g = 9.80665, d2r = Math.PI/180;
// 00: table, ledgers, self-check 1
var vy = 25*Math.sin(45*d2r); console.log('00 vy', vy.toFixed(3), 'T', (2*vy/g).toFixed(3), 'H', (vy*vy/2/g).toFixed(2), 'R', (625/g).toFixed(2));
console.log('00 px', (0.43*vy).toFixed(2), 'mg', (0.43*g).toFixed(3), 'KE', (0.5*0.43*625).toFixed(1), 'mgh', (0.43*g*vy*vy/2/g).toFixed(1));
[30,60].forEach(function(a){ var vx=25*Math.cos(a*d2r), w=25*Math.sin(a*d2r), T=2*w/9.81; console.log('00 SC1', a, vx.toFixed(2), w.toFixed(2), T.toFixed(3), (vx*T).toFixed(2)); });
console.log('00 air loss 70/30 (widget 41.0->25.0, 55.2->37.5)', (16/41).toFixed(3), (17.7/55.2).toFixed(3));
// 01
console.log('01 3 m/s', 3*3.6, 'MCO 1/4.45', (1/4.45).toFixed(3), 'T(1m)', (2*Math.PI*Math.sqrt(1/9.81)).toFixed(3), 'L sec', (g/Math.PI/Math.PI).toFixed(4));
console.log('01 10^(1/5)', Math.pow(10,.2).toFixed(3), '1.1^5', Math.pow(1.1,5).toFixed(3), 'yr', 365*24*3600, 'vs pi e7', ((365*24*3600)/(Math.PI*1e7)-1).toFixed(4));
console.log('01 5 m drop', Math.sqrt(5/9.81).toFixed(3), Math.sqrt(10/9.81).toFixed(3));
var f = Math.sqrt(9.83/9.78); console.log('01 SC1 factor', f.toFixed(5), 'lost s/day', (86400 - 86400/f).toFixed(1), 'min', ((86400 - 86400/f)/60).toFixed(2));
// 02
[1,0.1,0.01,0.001].forEach(function(dt){ console.log('02 avg v', dt, (9.81*(1+dt/2)).toFixed(4)); });
function stop(vk,tr,a){ var v=vk/3.6; return [v*tr, v*v/2/a, v*tr+v*v/2/a]; }
function resid(vf,vs,tr,a){ vf/=3.6; vs/=3.6; return Math.sqrt((vf-vs)*(vf+vs+2*a*tr))*3.6; }
console.log('02 50', stop(50,1.5,7).map(function(x){return x.toFixed(2)}), '60', stop(60,1.5,7).map(function(x){return x.toFixed(2)}), '100', stop(100,1.5,7).map(function(x){return x.toFixed(2)}));
console.log('02 resid 60/50', resid(60,50,1.5,7).toFixed(2), 'AASHTO', resid(60,50,2.5,3.4).toFixed(2), 'a4', resid(60,50,1.5,4).toFixed(2), 'tr0', resid(60,50,0,7).toFixed(2));
console.log('02 up-throw 15', (15/9.81).toFixed(3), (225/2/9.81).toFixed(2), '13.9/7', (50/3.6/7).toFixed(3));
