// review r4 — lesson 10 numbers: RW update, softmax, random LL, rho/beta equivalence (with Q0 scaled and not)
const sm=(b,d)=>1/(1+Math.exp(-b*d));
console.log('RW', 0.5+0.3*0.5, 0.65+0.3*(0-0.65));
console.log('softmax dQ .3 b2,5,10', sm(2,.3).toFixed(4), sm(5,.3).toFixed(4), sm(10,.3).toFixed(4));
console.log('random LL 80', (80*Math.log(0.5)).toFixed(3));
console.log('rho half: dQ .15 b5', sm(5,.15).toFixed(4), ' b2.5 dQ .3', sm(2.5,.3).toFixed(4));
function lcg(seed){ let s=seed>>>0; return ()=>{ s=(Math.imul(s,1664525)+1013904223)>>>0; return s/4294967296; }; }
function sim(a,b,T,seed){const r=lcg(seed);let Q=[.5,.5],ch=[],rw=[],pA=.8,pB=.2;for(let t=0;t<T;t++){const pa=sm(b,Q[0]-Q[1]);const c=r()<pa?0:1;const rew=r()<(c===0?pA:pB)?1:0;Q[c]+=a*(rew-Q[c]);ch.push(c);rw.push(rew);if(t===Math.floor(T/2)){[pA,pB]=[pB,pA];}}return {ch,rw};}
function ll(a,b,rho,q0,d){let Q=[q0,q0],L=0;for(let t=0;t<d.ch.length;t++){const pa=sm(b,Q[0]-Q[1]);L+=Math.log(d.ch[t]===0?pa:1-pa);Q[d.ch[t]]+=a*(rho*d.rw[t]-Q[d.ch[t]]);}return L;}
const d=sim(.3,5,80,101);
console.log('LL rho1 b5 q0 .5', ll(.3,5,1,.5,d).toFixed(4), ' rho.5 b10 q0 .25', ll(.3,10,.5,.25,d).toFixed(4), ' rho.5 b10 q0 .5', ll(.3,10,.5,.5,d).toFixed(4));
console.log('LL rho2 b2.5 q0 1', ll(.3,2.5,2,1,d).toFixed(4), ' rho2 b2.5 q0 .5', ll(.3,2.5,2,.5,d).toFixed(4));
// Q-difference with Q0 equal for both arms: Q_A-Q_B = 0.5((1-a)^nA-(1-a)^nB)+rho*(...) -> q0 cancels? check
