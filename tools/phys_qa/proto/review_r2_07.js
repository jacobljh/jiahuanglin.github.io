// review_r2_07.js — independent re-check of lesson 07 numbers (reviewer r2)
var W0=2*Math.PI,K=W0*W0;
console.log('k',K.toFixed(3),'T(k=39.5)',(2*Math.PI/Math.sqrt(39.5)).toFixed(4),'F 5cm',(39.5*0.05).toFixed(3));
console.log('seconds pendulum T',(2*Math.PI*Math.sqrt(0.994/9.81)).toFixed(4), 'with gn',(2*Math.PI*Math.sqrt(0.994/9.80665)).toFixed(4));
console.log('E 5cm',(0.5*39.5*0.0025).toFixed(4),'vmax',(Math.sqrt(39.5)*0.05).toFixed(4),'KE',(0.5*39.5*0.0025).toFixed(4));
console.log('after Q periods amp',(Math.exp(-Math.PI)*100).toFixed(2)+'%','energy',(Math.exp(-2*Math.PI)*100).toFixed(3)+'%','Q50 per-cycle loss',((1-Math.exp(-2*Math.PI/50))*100).toFixed(2)+'%');
function st(r,Q){var w=r*W0,g=W0/Q;return [1/Math.sqrt(Math.pow(1-r*r,2)+Math.pow(r/Q,2)),Math.atan2(g*w,W0*W0-w*w)*180/Math.PI];}
[0.3,0.9,1,1.1,2].forEach(function(r){var s=st(r,10);console.log('Q10 r',r,s[0].toFixed(3),s[1].toFixed(1));});
console.log('Q2 r1',st(1,2)[0]);
console.log('static 0.2N',(0.2/K*100).toFixed(3),'cm; x50',(50*0.2/K*100).toFixed(2));
[2,50,100].forEach(function(Q){console.log('build Q',Q,(2*Math.LN10*Q/W0).toFixed(2),'s');});
console.log('mass x4 freq',1/Math.sqrt(4),'Hz');
// Tacoma: July 1 -> Nov 7 1940 months
console.log('Tacoma days',(Date.UTC(1940,10,7)-Date.UTC(1940,6,1))/864e5);
