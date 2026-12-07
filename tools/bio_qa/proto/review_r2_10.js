// review r2: lesson 10 prose and self-check arithmetic
const u=(N,s,p)=>s===0?p:Math.expm1(-2*N*s*p)/Math.expm1(-2*N*s);
console.log('sd N10',Math.sqrt(.25/10),'N1000',Math.sqrt(.25/1000));
console.log('H 32^19',Math.pow(1-1/32,19),'2000^19',Math.pow(1-1/2000,19));
console.log('u N1000 s.01 new',u(1000,.01,1/1000),'N20 s-.02 p.25',u(20,-.02,.25),'N1000 s-.02 p.25',u(1000,-.02,.25));
console.log('Q1 N1000 s.005',u(1000,.005,1/1000),'N20 s.005',u(20,.005,1/20));
console.log('|Ns| N20 s.02',20*.02);
