// Independent review check of lesson 25 (written before reading w25.js)
const G=6.6743e-11,GMs=1.3271244e20,Ms=GMs/G,AU=1.495978707e11,YR=3.15576e7,c=299792.458,pc=3.0857e16;
const p=(l,x)=>console.log(l,typeof x==='number'?+x.toPrecision(5):x);
const v=2*Math.PI*1.496e11/3.156e7; p('v earth',v); p('Msun',v*v*1.496e11/G); p('/earth',Ms/5.9722e24);
p('mars v',29.8/Math.sqrt(1.52)); p('30AU',Math.sqrt(GMs/(30*AU))/1e3); p('Ha',656.28*30/c);
const V=218.96e3,P=3.96*86400,a=V*P/2/Math.PI,M=V*V*a/G/Ms; p('P s',P); p('a',a); p('Mkg',M*Ms); p('M',M); p('m1',M*110.91/218.96); p('m2',M*108.05/218.96);
const s3=M/4.667; p('sin3',s3); p('sin',Math.cbrt(s3)); p('i',Math.asin(Math.cbrt(s3))*180/Math.PI);
p('SiriusB g/cc',1.018*Ms/(4/3*Math.PI*5.634e6**3)/1e3); p('sun',Ms/(4/3*Math.PI*6.957e8**3)/1e3);
const r0=8275*pc; p('MW M',(2.3e5)**2*r0/G/Ms); p('kg',(2.3e5)**2*r0/G); p('period',2*Math.PI*r0/2.3e5/YR/1e6); p('ly',8275*3.2616);
// galaxy model
const g=4.30091e-6, vis=(r,m=1)=>m*(1e10*r*r/(r+.5)**2+5e10*(1-(1+r/2.6)*Math.exp(-r/2.6))), h2=(r,h,A=3)=>h*h*(1-A/r*Math.atan(r/A));
for(const [r,m,h] of [[8.3,1,0],[8.3,1,220],[22,1,0],[22,1,220],[30,1,0],[30,1,220],[50,1,220],[8.3,2,0],[22,2,0],[22,3,0],[50,3,250]]){const vv=g*vis(r,m)/r+h2(r,h);console.log(r,m,h,'v',Math.sqrt(vv).toFixed(1),'M',(vv*r/g).toExponential(3),'vis',vis(r,m).toExponential(3),'ratio',(vv*r/g/vis(r,m)).toFixed(2));}
// Freeman thin exponential disc by numerical integration, compared with "spherical M(<r)" for the same disc
function bes(k){return [x=>I(k,x),x=>K(k,x)];} 
function I(k,x){let s=0,N=2000;for(let i=0;i<N;i++){const t=(i+.5)*Math.PI/N;s+=Math.exp(x*Math.cos(t))*Math.cos(k*t);}return s/N;}
function K(k,x){let s=0,N=4000,T=12;for(let i=0;i<N;i++){const t=(i+.5)*T/N;s+=Math.exp(-x*Math.cosh(t))*Math.cosh(k*t);}return s*T/N;}
for(const r of [5,8.3,15,22,30]){const y=r/5.2,S=5e10/(2*Math.PI*2.6**2);const d2=4*Math.PI*g*S*2.6*y*y*(I(0,y)*K(0,y)-I(1,y)*K(1,y)),b2=g*1e10*r/(r+.5)**2,s2=g*vis(r)/r;
 console.log('r',r,'sphere v',Math.sqrt(s2).toFixed(0),'true disc v',Math.sqrt(d2+b2).toFixed(0),'mass v2r/G over true vis',((d2+b2)*r/g/vis(r)).toFixed(3),'with halo sph',Math.sqrt(s2+h2(r,220)).toFixed(0),'disc',Math.sqrt(d2+b2+h2(r,220)).toFixed(0));}
const vm=2*Math.PI*3.844e8/(27.3*86400);p('moon v',vm);p('Mearth',vm*vm*3.844e8/G);p('200/rt2',200/Math.SQRT2);p('Jiao ratio 2e11/5.43e10',2/0.543);
