// review r3: lesson 12 — Eigen threshold numbers quoted in prose and self-test
const Lmax=(s,m)=>-Math.log(s)/Math.log(1-m), x=(s,m,L)=>Math.max(0,(s*Math.pow(1-m,L)-1)/(s-1));
console.log('q^100',Math.pow(.99,100),'q^300',Math.pow(.99,300),'x',x(10,.01,100));
console.log('Lmax s=2,10,100',[2,10,100].map(s=>Lmax(s,.01)));
console.log('Lmax mu=.005,.001',Lmax(10,.005),Lmax(10,.001));
console.log('virus',x(10,1e-4,1e4),Lmax(10,1e-4),'genome q',Math.exp(3e9*Math.log1p(-1e-9)),Lmax(10,1e-9));
console.log('sigma for 10x',Math.pow(10,10),'check',Lmax(1e10,.01)/Lmax(10,.01));
