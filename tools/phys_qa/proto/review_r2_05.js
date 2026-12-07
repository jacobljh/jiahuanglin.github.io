// review_r2_05.js — independent re-check of lesson 05 numbers (reviewer r2)
var G=9.80665, g=9.81, h=10, D=20;
function arc(A){var N=200000,s=0,px=0,py=h;for(var i=1;i<=N;i++){var x=D*i/N,y=h*(1-x/D)-A*Math.sin(Math.PI*x/D);s+=Math.hypot(x-px,y-py);px=x;py=y;}return s;}
var L0=Math.hypot(20,10); console.log('straight L',L0.toFixed(3),'T',(L0*Math.sqrt(2/(G*h))).toFixed(3));
console.log('A=3 L',arc(3).toFixed(3),'diff',(arc(3)-L0).toFixed(3),'A=15 L',arc(15).toFixed(3),'A=5.5 L',arc(5.5).toFixed(3));
// cycloid
function phi(r){var lo=1e-6,hi=2*Math.PI-1e-6;for(var i=0;i<200;i++){var m=(lo+hi)/2;((m-Math.sin(m))/(1-Math.cos(m))<r)?lo=m:hi=m;}return (lo+hi)/2;}
var pe=phi(2),R=D/(pe-Math.sin(pe)); console.log('cycloid phi',pe.toFixed(3),'R',R.toFixed(3),'T',(pe*Math.sqrt(R/G)).toFixed(3),'dip below finish',(2*R-h).toFixed(3),'L',(4*R*(1-Math.cos(pe/2))).toFixed(2));
// half-time g halving on straight: at T/2 traveled L/4 -> dropped h/4
var vend=Math.sqrt(2*G*2.5+2*(G/2)*7.5); console.log('straight law change vend',vend.toFixed(3),'frac',(vend*vend/(2*G*h)).toFixed(4),'with 9.81:',Math.sqrt(9.81*12.5).toFixed(3));
console.log('mgh',(1*g*10).toFixed(2),'v',Math.sqrt(2*g*10).toFixed(3));
console.log('cal: 98.1/4.186',(98.1/4.186).toFixed(1),'98.1/4.2',(98.1/4.2).toFixed(1),'4200/9.81',(4200/9.81).toFixed(1),'9/4.2',(9/4.2).toFixed(2),'9/4.186',(9/4.186).toFixed(2));
console.log('Joule vs 4.186',((4.186-4.155)/4.186*100).toFixed(2)+'%');
console.log('SC1 v20',Math.sqrt(2*g*20).toFixed(2),'ratio',Math.SQRT2.toFixed(3));
var v90=Math.sqrt(2*g*30*0.9),v100=Math.sqrt(2*g*30); console.log('SC2',v90.toFixed(2),v100.toFixed(2),'drop',((1-v90/v100)*100).toFixed(1)+'%');
console.log('SC3 h',(9/g).toFixed(3));
console.log('push 3N 1.5m v',Math.sqrt(2*4.5/1));
