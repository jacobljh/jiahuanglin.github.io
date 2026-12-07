// review r1: lesson 02 — prose + self-check numbers
var rmax=20;function sd(sv,m){return sv*(rmax/m)/3;}
[1,10,20,375].forEach(function(r){console.log('sphere r',r,'S/V',(3/r).toFixed(4),'t ms',(r*r/6000*1000).toFixed(3),'protein s',(r*r/60).toFixed(1),'sd',sd(3/r,1).toFixed(3));});
var R=375,sv=3*R*R/(R*R*R-Math.pow(R-1,3));console.log('shell sv',sv.toFixed(4),'sd',sd(sv,1).toFixed(3),'ratio to sphere',(sd(sv,1)/sd(3/R,1)).toFixed(1),'t ms',(1/2000*1000).toFixed(2));
console.log('Q1: demand x2 at r=20 sd',sd(3/20,2).toFixed(2),' r=10 sd',sd(3/10,2).toFixed(2),' (20/10)^3=',Math.pow(2,3));
console.log('split sphere N^(1/3):',[8,64,512].map(function(n){return Math.cbrt(n).toFixed(2)}).join(','));
console.log('1 m diffusion protein (D=10 um2/s) years',(1e6*1e6/60/3.15e7).toFixed(0),' 1 cm days',(1e4*1e4/60/86400).toFixed(1));
