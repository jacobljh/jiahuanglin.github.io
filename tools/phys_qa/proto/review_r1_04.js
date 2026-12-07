// review_r1_04.js — reviewer recomputation of lesson 04 prose and self-check numbers.
var G = 9.80665, ln = Math.log;
function col(m1,m2,u1,u2,e){ var mu=m1*m2/(m1+m2), J=(1+e)*mu*(u1-u2), v1=u1-J/m1, v2=u2+J/m2, K0=.5*m1*u1*u1+.5*m2*u2*u2, K1=.5*m1*v1*v1+.5*m2*v2*v2; return [v1.toFixed(3),v2.toFixed(3),(1-K1/K0).toFixed(4)]; }
console.log('head-on e0', col(1,1,3,-3,0), 'rear e0', col(1,1,3,0,0), 'billiard', col(1,1,3,0,1), 'e.5', col(1,1,3,0,.5), 'bowling', col(10,.1,3,0,1));
console.log('tilt 5deg 2s drift', (2*G*Math.sin(5*Math.PI/180)*2).toFixed(3));
console.log('table', [2,5,10,20].map(function(r){return ln(r).toFixed(3)}));
[452.3,282,348].forEach(function(isp){ var ve=isp*G/1000, r=Math.exp(9.5/ve); console.log('Isp',isp,'ve',ve.toFixed(3),'m0/mf',r.toFixed(2),'prop',(100*(1-1/r)).toFixed(1)); });
console.log('SC1', col(2,1,3,0,0), 'KE', .5*2*9, .5*3*4, 'mu-loss', .5*(2/3)*9);
console.log('SC2 per s', (3*9.81*Math.sin(5*Math.PI/180)).toFixed(3), '2 s', (2*3*9.81*Math.sin(5*Math.PI/180)).toFixed(3), 'left', (6-2*3*9.81*Math.sin(5*Math.PI/180)).toFixed(3));
console.log('SC3', Math.exp(2).toFixed(3), (100*(1-Math.exp(-2))).toFixed(1), Math.exp(4).toFixed(2), (100*(1-Math.exp(-4))).toFixed(1));
