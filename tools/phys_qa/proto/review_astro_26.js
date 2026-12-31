// Independent review check of lesson 26 (written before reading w26.js)
const G=6.6743e-11,Ms=1.98841e30,Rs=6.957e8,Ls=3.828e26,k=1.380649e-23,mp=1.6726e-27,YR=3.15576e7;
const p=(l,x)=>console.log(l,typeof x==='number'?+x.toPrecision(5):x);
p('Tc est',G*Ms*mp/(k*Rs)); p('/1.571e7',G*Ms*mp/(k*Rs)/1.571e7);
const tkh=G*Ms*Ms/(Rs*Ls);p('KH s',tkh);p('KH yr',tkh/YR);p('4.57e9/KH',4.57e9/(tkh/YR));
const tn=.0007*Ms*9e16/Ls;p('nuc s',tn);p('nuc yr',tn/YR);
p('Sirius A L',1.714**2*(9845/5772)**4);
for(const m of [.8,1,2,5,25,60])p('life '+m,100*m**-2.5); p('2^3.5',2**3.5);p('2^-2.5',2**-2.5);
p('Hyades',(100/6.8)**.4);p('47Tuc',(100/120)**.4);p('Pleiades',[(100/1.1)**.4,(100/1.6)**.4].join(' '));
// log-log interpolation in the Geneva table (Myr)
const T=[[.8,21553,21553],[1,8540,8788],[2,1009,1289],[5,88,109],[9,26.3,31.2]];
const inv=(age,c)=>{for(let i=0;i<T.length-1;i++){const a=T[i],b=T[i+1];if(age<=a[c]&&age>=b[c]){const s=Math.log(b[0]/a[0])/Math.log(b[c]/a[c]);return a[0]*Math.exp(s*Math.log(age/a[c]));}}};
for(const A of [110,160,680,12000])console.log('age',A,'model turn-off',inv(A,1).toFixed(2),inv(A,2).toFixed(2));
// virial check by integrating a real polytrope: 3∫P dV = |U|, for n=1.5 and n=3
for(const n of [1.5,3]){let x=1e-6,th=1,ph=0,h=1e-4;const xs=[],ths=[],m=[];while(th>0&&x<20){const f=(x,t,q)=>[q,-Math.pow(Math.max(t,0),n)-2*q/x];const a=f(x,th,ph),b=f(x+h/2,th+h/2*a[0],ph+h/2*a[1]);th+=h*b[0];ph+=h*b[1];x+=h;xs.push(x);ths.push(Math.max(th,0));m.push(-x*x*ph);}
 // units: rho_c=1,Pc=1, alpha^2=(n+1)Pc/(4πG rho_c^2) with G=1
 const al=Math.sqrt((n+1)/(4*Math.PI));let PV=0,U=0;for(let i=1;i<xs.length;i++){const r=al*xs[i],dr=al*h,Mr=4*Math.PI*al**3*m[i];PV+=ths[i]**(n+1)*4*Math.PI*r*r*dr;U+=Mr*4*Math.PI*r*r*ths[i]**n*dr/r;}
 const M=4*Math.PI*al**3*m[m.length-1],R=al*x;const Bn=1/Math.cbrt(4*Math.PI)/Math.pow(M,2/3);console.log('n',n,'3PV/U',(3*PV/U).toFixed(4),'U R/GM²',(U*R/M/M).toFixed(4),'rhoc/mean',(4/3*Math.PI*R**3/M).toFixed(2),'Bn',Bn.toFixed(4));}
// toy
const mH=1.6735e-27,rho=(M,r)=>5.99*3*M*Ms/(4*Math.PI*(r*Rs)**3);
function S(M,r){const d=rho(M,r),Pt=Math.cbrt(4*Math.PI)*.206*G*(M*Ms)**(2/3)*d**(4/3);
 const h=6.62607e-34,me=9.10938e-31,Kd=h*h/(20*me)*(3/Math.PI)**(2/3)/(1.6605e-27)**(5/3),Pd=Kd*(d/1.17)**(5/3);const U=6/7*G*(M*Ms)**2/(r*Rs);
 return {d,T:.6*mH/k*(Pt-Pd)/d,U,b:1-Pd/Pt,Kd};}
const lum=M=>M<.43?.23*M**2.3:M<2?M**4:1.4*M**3.5;
function eps(d,T){const t=(T/1e6);const pp=.241*d*.49*t**(-2/3)*Math.exp(-33.8*t**(-1/3)),cno=8.67e20*d*.7*.01*t**(-2/3)*Math.exp(-152.28*t**(-1/3));return [pp,cno];}
console.log('Kd',S(1,1).Kd,'real Sun centre eps W/kg',eps(1.622e5,1.571e7));
function run(M){let Tm=0,stop=null,rT=0;for(let r=5;r>.02;r*=.9995){const s=S(M,r);if(s.b<=0)break;if(s.T>Tm){Tm=s.T;rT=r;}const e=eps(s.d,s.T);if(!stop&&s.T>1e5&&(e[0]+e[1])*.1*M*Ms/Ls>=lum(M))stop={r,T:s.T,b:s.b,rad:s.U/2,cno:e[1]/(e[0]+e[1]),d:s.d,yr:s.U/2/(lum(M)*Ls)/YR};}return {M,Tm,rT,stop,life:100*M/lum(M)};}
for(const M of [.02,.05,.08,.1,.13,.135,.14,.145,.15,.2,.5,1,2,5])console.log(JSON.stringify(run(M)));
p('T at 5R',S(1,5).T);p('off r.158',S(1,5*(.05/5)**.75).T);p('r75',5*(.05/5)**.75);
// HR svg check: x=219-250*log(T/5772), y=158-23*log L
const X=T=>219-250*Math.log10(T/5772),Y=L=>158-23*Math.log10(L);for(const [n,t,l] of [['A',9845,24.74],['B',25369,.0245],['bet',3779,76000],['rig',12100,120000],['vega',9490,47.2],['30000',30000,1],['10000',1e4,1],['6000',6000,1],['3000',3000,1]])console.log(n,X(t).toFixed(0),Y(l).toFixed(0));
const Lc=lum(.231),Tc=5772*(Lc/.2534**2)**.25;console.log('CM Dra L,T',Lc,Tc,X(Tc),Y(Lc));
