// Independent re-derivation for 13, 14, 15 (no lesson code reused).
const f=(x,d=2)=>x.toFixed(d);
// 13 Sabine from the physics: T = 24 ln10 / c * V / A (c = 343 m/s) and with the rounded constant 0.161
const k=24*Math.LN10/343;console.log('Sabine const',f(k,4));
for(const [n,V,A0,N] of [['untreated',120000,4500,12000],['half',120000,4500,6000],['treated',120000,9700,12000]])
 for(const [b,a] of [['mid',.4],['low',.1]]){const T0=.161*V/A0,A=A0+N*a,T=.161*V/A,e=t=>100*Math.exp(-6*Math.LN10*.25/t);
  console.log('13',n,b,'T0',f(T0),'T',f(T),'left0',f(e(T0),0)+'%','left',f(e(T),0)+'%','dB',f(10*Math.log10(A0/A),1));}
console.log('13 gates',Math.ceil(12000/660),Math.ceil(12000/660/1.5));
// 14 by enumerating every up/down state of n paths, then the shared cause on top
function silent(n,p,q){let s=0;for(let m=0;m<1<<n;m++){let w=1;for(let i=0;i<n;i++)w*=(m>>i&1)?p:1-p;if(m===(1<<n)-1)s+=w;}return 1e4*(1-(1-q)*(1-s));}
for(const [p,q] of [[.02,.002],[.02,.0002],[.1,.002],[.05,.002]])console.log('14 p',p,'q',q,[1,2,3,4].map(n=>f(silent(n,p,q),1)).join(' '));
// 15 closed form: uniform delay -> sinc, Gaussian error -> exp(-2 pi^2 s^2 / T^2)
function r(L,bpm,s){const T=60/bpm,x=Math.PI*L/343/T;return (x?Math.abs(Math.sin(x)/x):1)*Math.exp(-2*(Math.PI*s/T)**2);}
for(const a of [[100,120,.04],[100,60,.04],[0,120,.04],[20,120,.04],[0,120,.08],[0,60,.08],[100,60,.08],[0,60,.12]])console.log('15 L,bpm,s',a.join(','),'r',f(r(...a)));
console.log('15 delay',f(100/343),'beats',f(100/343/.5),f(100/343),'200m@90',f(200/343/(60/90)),'bpm for 1/4 beat',f(60/(4*200/343),1),'gap 120m',f(240/343+1.5));
