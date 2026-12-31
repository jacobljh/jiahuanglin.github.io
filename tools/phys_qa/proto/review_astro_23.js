// Independent recomputation for lesson 23 (written before reading w23.js)
var h=6.62607015e-34,c=299792458,k=1.380649e-23,e=1.602176634e-19,m=9.1093837e-31,pi=Math.PI;
function B(nm,T){var l=nm*1e-9;return Math.pow(l,-5)/(Math.exp(h*c/(l*k*T))-1);}
[3500,5772,9900].forEach(function(T){console.log('blue/red',T,(B(450,T)/B(650,T)).toFixed(3));});
var T=5772,kT=k*T/e;console.log('kT eV',kT,'E/kT',10.199/kT,'boltz',Math.exp(-10.199/kT),'n2/n1',4*Math.exp(-10.199/kT),'1 in',1/(4*Math.exp(-10.199/kT)));
console.log('K photon',1239.84/393.366,'Ha',1239.84/656.279,'Lya nm',1239.84/10.199,'one Ca in',1/Math.exp(-6.113/kT));
var L=h/Math.sqrt(2*pi*m*k*T),v=L*L*L,sp=k*T/1.5;console.log('cell nm',L*1e9,'vol',v,'space',sp,'cells',sp/v,'x2',2*sp/v);
function ion(T,pe,chi,g1,g0){var L=h/Math.sqrt(2*pi*m*k*T);var pl=2*(k*T/pe)/(L*L*L)*g1/g0,b=Math.exp(-chi*e/(k*T));return {b:b,pl:pl,r:pl*b};}
console.log('Ca',ion(T,1.5,6.113,2.30,1.32),'Ca+',ion(T,1.5,11.872,1,2.30),'H',ion(T,1.5,13.598,1,2));
function st(T,pe,A){var x=ion(T,pe,13.598,1,2).r,q=4*Math.exp(-10.199*e/(k*T)),a=ion(T,pe,6.113,2.3,1.32).r,b=ion(T,pe,11.872,1,2.3).r;
 var n2=q/(1+q)/(1+x),ca=1/(1/a+1+b);return {T:T,pe:pe,n2:n2,ion:x/(1+x),ca:ca,ratio:A*ca*(2/2.3)/n2};}
var A=Math.pow(10,-5.7);
[1.5,5,20,100].forEach(function(p){var P={y:0};for(var t=5000;t<20000;t+=10){var y=st(t,p,A).n2;if(y>P.y)P={t:t,y:y};}var s=st(5772,p,A);console.log(p,'sun',s.n2.toExponential(3),'Ca+',s.ca.toFixed(4),'ratio',s.ratio.toFixed(1),'peak',P.t,P.y.toExponential(2));});
[3500,5772,9900,20000,25000,33000,40000].forEach(function(t){console.log(JSON.stringify(st(t,20,A)));});
console.log('Ca/H from 400',400*4*Math.exp(-10.199/kT)/(st(5772,1.5,A).ca*2/2.3),'H per Ca',1/(400*4*Math.exp(-10.199/kT)/(st(5772,1.5,A).ca*2/2.3)),'vs 2.0e-6; model ratio/400',348/400);
var s1=st(5772,1.5,A),s2=st(5772*1.1,1.5,A);console.log('+10%: H',s2.n2/s1.n2,'Ca',s2.ca/s1.ca, 'pure exp',Math.exp(10.199/kT*(1-1/1.1)));
var d=1e6/600;function th(l){return Math.asin(l/d)*180/pi;}console.log('grating',d,th(486.135),th(656.279),th(656.279)-th(486.135));
