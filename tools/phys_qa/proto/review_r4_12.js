// review r4 — lesson 12 numbers
const KE=8.9875517862e9, e=1.602176634e-19, G=6.67430e-11, mp=1.67262192595e-27, u=1.66053906892e-27;
console.log('ratio pp', KE*e*e/(G*mp*mp), 'ke from eps0', 1/(4*Math.PI*8.8541878188e-12));
const n=1/u, Q=n*1e-9*e, F=KE*Q*Q; console.log('nucleons',n,'Q',Q,'F',F,'tonnes',F/9.80665/1000,'Fg',G,'ratio',F/G);
console.log('lightning 15C electrons', 15/e, '1C', 1/e);
const E=(q1,d,r)=>KE*(1e-9/(r*r)+q1*1e-9/((r+d)**2));
console.log('1nC 10cm',E(0,0.01,0.1),'20cm',E(0,0.01,0.2),'V',KE*1e-9/0.1);
console.log('dipole 0.5 exact',E(-1,0.01,0.5),'approx',2*KE*1e-9*0.01/0.125,'single',E(0,0.01,0.5));
console.log('Q1 ratio 1m/0.5m', E(-1,0.01,1)/E(-1,0.01,0.5));
console.log('Q3 50m', E(-0.99,0.01,50)/E(0,0.01,50), '5m', E(-0.99,0.01,5)/E(0,0.01,5));
console.log('9V eV J', 9*e, '1.5eV', 1.5*e);
