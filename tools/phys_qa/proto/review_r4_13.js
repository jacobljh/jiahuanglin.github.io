// review r4 — lesson 13 numbers
const e=1.602176634e-19, n=8.5e28, A=Math.PI*1e-6;
const v=1/(n*e*A); console.log('drift',v,'hours per m',1/v/3600,'1mm wire',4*v,'per min mm',4*v*60*1000);
const R=1.68e-8*10/A; console.log('R 10m',R,'heat 10A',100*R);
console.log('glass ratio',1e11/1.68e-8,1e15/1.68e-8);
console.log('heater',1000/220,220*220/1000,'kettle',2000/220,220*220/2000,120*120/24.2);
console.log('1tau',1-Math.exp(-1),'5tau',1-Math.exp(-5));
for(const N of [1,2,3,4,10,20]){ const heat=0.05/N, eb=0.05+heat; console.log('N',N,'heat',heat,'eff',0.05/eb,'heatfrac',heat/eb); }
