// review r4 — lesson 14 numbers (analytic)
const N=100,A=0.01,Rc=1;
function g(B,f,R){ const w=2*Math.PI*f, pk=N*B*A*w, Pe=pk*pk/2/(R+Rc); return {pk,Pe,tq:Pe/w,Pl:Pe*R/(R+Rc),Jturn:Pe/f}; }
console.log('10ohm',g(0.2,10,10)); console.log('20rps',g(0.2,20,10)); console.log('1ohm',g(0.2,10,1)); console.log('30rps',g(0.2,30,10));
console.log('MRI/earth',1.5/30e-6,3/30e-6,'BIL earth',50e-6*1*1);
console.log('rod emf',2*0.2*0.1,'I',0.04/0.1,'F',0.2*0.4*0.1,'P',0.2*0.4*0.1*2,0.04**2/0.1);
console.log('coil 2V',100*0.2*0.01/0.1,'earth gen',100*50e-6*0.01*2*Math.PI*10, 0.2/50e-6);
