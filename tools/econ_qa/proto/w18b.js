function y(p,N){var phi=Math.pow(0.5,1/p.h),inn=p.r+p.pe,s=0;for(var t=0;t<N;t++)s+=inn+(p.i0-inn)*Math.pow(phi,t);return {E:s/N,TP:p.tp*Math.min(N,10)/10,Y:s/N+p.tp*Math.min(N,10)/10};}
var A={i0:5.375,r:0.75,pe:2,h:1.5,tp:0},B={i0:4.375,r:1.25,pe:2.25,h:1.5,tp:0.5},C={i0:4.375,r:0.75,pe:2,h:1.5,tp:0};
for (var [k,p] of Object.entries({A,B,C})) console.log(k,[1,2,10,30].map(N=>{var o=y(p,N);return N+':'+o.Y.toFixed(2)+'('+o.E.toFixed(2)+'+'+o.TP.toFixed(2)+')'}).join(' '));
