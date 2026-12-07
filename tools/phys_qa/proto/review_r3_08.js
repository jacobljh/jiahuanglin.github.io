// reviewer r3: independent re-check of lesson 08 prose numbers and self-check answers
const L=0.65;
const v=(T,mu)=>Math.sqrt(T/(mu/1000));
console.log('v(70,0.4)',v(70,0.4).toFixed(2),'f1',(v(70,0.4)/(2*L)).toFixed(2),'f2',(2*v(70,0.4)/(2*L)).toFixed(2),'f3',(3*v(70,0.4)/(2*L)).toFixed(2));
console.log('T*4 v',v(280,0.4).toFixed(2),'f1',(v(280,0.4)/(2*L)).toFixed(2),' mu*4 f1',(v(70,1.6)/(2*L)).toFixed(2),' lam3',(2*L/3).toFixed(3));
// node max with df=4, t0=62.5ms: independent fine sampling over one period
function nodeMax(n,T,mu,df,tms,S){const vv=v(T,mu),f=n*vv/(2*L),lam=2*L/n,k=2*Math.PI/lam,w=2*Math.PI*f,f2=f+df,k2=2*Math.PI*f2/vv,w2=2*Math.PI*f2;let mx=0;for(let m=0;m<=n;m++){const x=m*lam/2;for(let j=0;j<S;j++){const t=tms/1000+j/(S*f);mx=Math.max(mx,Math.abs(Math.sin(k*x-w*t)+Math.sin(k2*x+w2*t)))}}return mx/2}
console.log('node df=4 t=62.5ms (64 samples)',(100*nodeMax(1,70,0.4,4,62.5,64)).toFixed(2),'% (4000 samples)',(100*nodeMax(1,70,0.4,4,62.5,4000)).toFixed(2),'%; envelope at x=0, |sin(pi*df*t)|:',(100*Math.abs(Math.sin(Math.PI*4*0.0625))).toFixed(1));
console.log('node df=0',nodeMax(1,70,0.4,0,0,64));
// sound
console.log('lam440 air',(343/440).toFixed(3),'water',(1481/440).toFixed(3),'steel',(6000/440).toFixed(2),'water/air',(1481/343).toFixed(2));
console.log('v(20C)',(331.3+0.606*20).toFixed(2),'v(0C)',331.3,'lam(0C)',(331.3/440).toFixed(4),'lam(20C)',(343/440).toFixed(4));
console.log('20uPa/101325',(20e-6/101325).toExponential(3),' 1/that',(101325/20e-6).toExponential(3));
console.log('lam 20Hz',(343/20).toFixed(2),'m  20kHz',(343/20000*100).toFixed(2),'cm');
console.log('self-check 1: f∝sqrt(T): T ratio for 2x f =',2**2,'; T*2 -> f ratio',Math.SQRT2.toFixed(3));
console.log('self-check 2: mean',(440+443)/2,'beat',443-440);
console.log('wave on rope: 2*0.5 =',2*0.5);
