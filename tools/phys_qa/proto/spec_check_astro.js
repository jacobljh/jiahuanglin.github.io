// spec_check_astro.js — numeric checks for the astronomy lessons 18–28 (coordinator, 2026-12-30). Run: node tools/phys_qa/proto/spec_check_astro.js
'use strict';
const P=(...a)=>console.log(...a), D2R=Math.PI/180;
const h=6.62607015e-34,c=299792458,k=1.380649e-23,G=6.6743e-11,Ms=1.98841e30,Rs=6.957e8,Ls=3.828e26,AU=1.495978707e11,sig=5.670374419e-8,mH=1.6735e-27,e=1.602176634e-19,me=9.1093837e-31;
P('== 18 sky');
{const alt=(ph,d,H)=>Math.asin(Math.sin(ph*D2R)*Math.sin(d*D2R)+Math.cos(ph*D2R)*Math.cos(d*D2R)*Math.cos(H*15*D2R))/D2R;
 const up=(ph,d)=>{const x=-Math.tan(ph*D2R)*Math.tan(d*D2R);return x<=-1?24:x>=1?0:2*Math.acos(x)/D2R/15*0.99727;};
 for(const [n,ph] of [['北京',39.9],['广州',23.1],['新加坡',1.35],['悉尼',-33.9]]) for(const [s,d] of [['北极星',89.35],['织女',38.8],['天狼',-16.7],['老人',-52.7]]) P(n,s,'max',alt(ph,d,0).toFixed(1),'min',alt(ph,d,12).toFixed(1),'up h',up(ph,d).toFixed(2));
 P('sidereal day min short', (1440-1440*365.2422/366.2422).toFixed(3),'x30 d =',(30*1440/366.2422/60).toFixed(2),'h; x365.24 = 24h');}
P('== 19 bucket');
{const N0=8.8e5*1e4; // photons/m2/s V band mag0 (placeholder until FACTS)
 const snr=(D,t,m,sky,q=0.8,ap=Math.PI*1.5**2,rn=0)=>{const A=Math.PI*D*D/4,S=q*A*N0*10**(-0.4*m),B=q*A*N0*10**(-0.4*sky)*ap;return {S,B,snr:S*t/Math.sqrt((S+B)*t+rn*rn)};};
 P('eye 7mm, mag 0/6: ph/s',(N0*Math.PI*.0035**2).toFixed(0),(N0*Math.PI*.0035**2*10**-2.4).toFixed(0),' per 0.1 s, QE~? mag6:',(N0*Math.PI*.0035**2*10**-2.4*.1).toFixed(0));
 for(const [D,t,m,s] of [[.2,60,18,21.5],[.2,240,18,21.5],[.4,60,18,21.5],[.2,60,18,18],[.2,960,18,18],[8.2,60,24,21.5],[.05,60,14,21.5]]){const r=snr(D,t,m,s);P(D,t,m,s,'S/s',r.S.toFixed(2),'B/s',r.B.toFixed(2),'snr',r.snr.toFixed(2));}
 P('area ratios vs 7mm: 50mm',(50/7)**2,'200mm',(200/7)**2,'8.2m',(8200/7)**2,'gain mag 200mm',5*Math.log10(200/7));}
P('== 20 mirror');
{// conic z = c r²/(1+sqrt(1-(1+K)c²r²)), R=2f ; on-axis rays
 function trace(D,f,K,n=400){const R=2*f,cv=1/R;const rays=[];for(let i=0;i<n;i++){const r=D/2*Math.sqrt((i+.5)/n);const q=Math.sqrt(1-(1+K)*cv*cv*r*r);const z=cv*r*r/(1+q);const dz=cv*r/q;const nl=Math.hypot(dz,1),nr=-dz/nl,nz=1/nl;let dr=0,dzv=-1;const dt=dr*nr+dzv*nz;const or=dr-2*dt*nr,oz=dzv-2*dt*nz;rays.push({r,z,or,oz});}
  const at=zf=>{let s=0;for(const q of rays){const y=q.r+q.or*(zf-q.z)/q.oz;s+=y*y;}return Math.sqrt(s/n);};
  let lo=f*.9,hi=f*1.02;for(let i=0;i<100;i++){const a=lo+(hi-lo)/3,b=hi-(hi-lo)/3;at(a)<at(b)?hi=b:lo=a;}
  const last=rays[n-1];const cross=last.z-last.r*last.oz/last.or;
  // path length to paraxial focus from plane z=f
  const path=q=>(f-q.z)+Math.hypot(q.r,q.z-f);return {rms:at((lo+hi)/2),zbest:lo,par:at(f),edgeFocus:cross,opd:path(last)-2*f};}
 for(const [D,f,K] of [[200,1000,0],[200,1000,-1],[200,800,0],[200,2000,0],[114,900,0],[200,1000,-0.5],[2400,57600,-1.0139+0]]){const t=trace(D,f,K);P('D',D,'f',f,'K',K,'rms best um',(t.rms*1e3).toFixed(3),'paraxial um',(t.par*1e3).toFixed(1),'edge focus',t.edgeFocus.toFixed(3),'OPD edge um',(t.opd*1e3).toFixed(3),'airy um',(1.22*.55e-3*f/D*1e3).toFixed(2));}
 P('moon image f=1000mm:',(1000*Math.tan(.518*D2R)).toFixed(2),'mm; mag 1000/25=40, /10=100; exit pupil 200/40=5mm');
 // singlet lens chromatic: f ∝1/(n-1), BK7 F' d C
 const [nF,nd,nC]=[1.52238,1.51680,1.51432];P('BK7 singlet f=1000 at d: F',(1000*(nd-1)/(nF-1)).toFixed(2),'C',(1000*(nd-1)/(nC-1)).toFixed(2));}
P('== 21 resolution');
{const as=206264.806;const th=(l,D)=>1.22*l/D*as;
 P('eye 7mm(2 mm)',th(550e-9,.007).toFixed(1),th(550e-9,.002).toFixed(1),' 0.1m',th(550e-9,.1).toFixed(2),' .2',th(550e-9,.2).toFixed(3),' 2.4',th(550e-9,2.4).toFixed(4),' 8.2',th(550e-9,8.2).toFixed(4),' JWST 2um',th(2e-6,6.5).toFixed(3),' FAST300m 21cm',(th(.21,300)/60).toFixed(2),'arcmin');
 P('EHT λ/D 1.3mm over 12742km uas',(1.3e-3/1.2742e7*as*1e6).toFixed(1));
 P('Flag 1.5m at 384400km mas',(1.5/3.844e8*as*1e3).toFixed(3),'D needed',(1.22*550e-9/(1.5/3.844e8)).toFixed(0),'m; D for 1 px 1 m:',(1.22*550e-9/(1/3.844e8)).toFixed(0));
 P('seeing FWHM .98λ/r0 r0=10cm',(.98*500e-9/.1*as).toFixed(2),'20cm',(.98*500e-9/.2*as).toFixed(2));
 function J0(x){x=Math.abs(x);if(x<8){const y=x*x;return (57568490574+y*(-13362590354+y*(651619640.7+y*(-11214424.18+y*(77392.33017+y*-184.9052456)))))/(57568490411+y*(1029532985+y*(9494680.718+y*(59272.64853+y*(267.8532712+y)))));}const z=8/x,y=z*z,xx=x-.785398164;return Math.sqrt(.636619772/x)*(Math.cos(xx)*(1+y*(-.1098628627e-2+y*(.2734510407e-4+y*(-.2073370639e-5+y*.2093887211e-6))))-z*Math.sin(xx)*(-.1562499995e-1+y*(.1430488765e-3+y*(-.6911147651e-5+y*(.7621095161e-6-y*.934945152e-7)))));}
 // PSF by Hankel transform of MTFtel*MTFatm; angle in arcsec
 function psf(D,l,r0,rs){const fc=D/l,n=600;const out=rs.map(r=>{let s=0;for(let i=0;i<n;i++){const u=(i+.5)/n,f=u*fc;const T=2/Math.PI*(Math.acos(u)-u*Math.sqrt(1-u*u));const A=r0?Math.exp(-3.44*Math.pow(l*f/r0,5/3)):1;s+=T*A*J0(2*Math.PI*f*r/as)*f;}return s;});return out;}
 const fwhm=(D,l,r0)=>{const p0=psf(D,l,r0,[0])[0];let lo=0,hi=60;const guess=Math.max(1.03*l/D,r0?l/r0:0)*as;hi=guess;for(let i=0;i<40;i++){const m=(lo+hi)/2;psf(D,l,r0,[m])[0]>p0/2?lo=m:hi=m;}return 2*lo;};
 const dip=(D,l,r0,sep)=>{const [a,b,z]=psf(D,l,r0,[sep/2,sep,0]);return 2*a/(z+b);};
 for(const D of [.05,.1,.2,.5,1,2.4,8.2,10]) P('D',D,'FWHM vac',fwhm(D,550e-9,0).toFixed(3),'r0=.1',fwhm(D,550e-9,.1).toFixed(3),'dip@1" vac',dip(D,550e-9,0,1).toFixed(3),'atm',dip(D,550e-9,.1,1).toFixed(3));
 P('Rayleigh dip check',dip(.1,550e-9,0,th(550e-9,.1)).toFixed(3));}
P('== 22 planck');
{const B=(l,T)=>2*h*c*c/l**5/(Math.exp(h*c/(l*k*T))-1);const W=2.897771955e-3;
 for(const T of [2.7255,45,280,310,3000,5772,10000]) P('T',T,'peak um',(W/T*1e6).toFixed(3),'W/m2',(sig*T**4).toPrecision(4));
 P('10um: B(280)/B(45)',(B(1e-5,280)/B(1e-5,45)).toExponential(2),' B(280)/B(7)',(B(1e-5,280)/B(1e-5,7)).toExponential(2),'2um 280/45',(B(2e-6,280)/B(2e-6,45)).toExponential(2));
 P('hc/λk at 10um',(h*c/1e-5/k).toFixed(0),'K; at .5um',(h*c/5e-7/k).toFixed(0),'; 280K at .5um exp',(-h*c/5e-7/k/280/Math.LN10).toFixed(0));
 P('sun L from sigma',(4*Math.PI*Rs**2*sig*5772**4).toExponential(3),' flux 1AU',(Ls/4/Math.PI/AU**2).toFixed(0));
 P('person 1.7 m2 310K skin 306 gross W',(1.7*sig*306**4).toFixed(0),'net vs 293',(1.7*sig*(306**4-293**4)).toFixed(0));}
P('== 23 saha');
{const kT=T=>k*T/e;const saha=(T,Pe,chi,Zr)=>2*k*T/Pe*Zr*Math.pow(2*Math.PI*me*k*T/h/h,1.5)*Math.exp(-chi/kT(T));
 const H2=T=>{const b=4*Math.exp(-10.2/kT(T));const f2=b/(1+b);const x=saha(T,20,13.598,1/2);return {f2,ion:x/(1+x),y:f2/(1+x)};};
 let best=[0,0];for(let T=4000;T<30000;T+=10){const y=H2(T).y;if(y>best[1])best=[T,y];}P('peak',best,);
 for(const T of [3500,4500,5772,7500,9900,15000,20000,25000]){const r=H2(T);const s1=saha(T,20,6.113,2.30/1.32),s2=saha(T,20,11.872,1/2.30);const ca2=s1/(1+s1+s1*s2);P('T',T,'n2/n',r.y.toExponential(2),'rel',(r.y/best[1]).toExponential(2),'ion',r.ion.toExponential(2),'CaII frac',ca2.toFixed(3));}
 const T=5772,r=H2(T);const s1=saha(T,20,6.113,2.30/1.32),s2=saha(T,20,11.872,1/2.30);const ca2=s1/(1+s1+s1*s2);const A=10**(6.30-12);P('Ca/H',A.toExponential(2),'1/',(1/A).toFixed(0),' CaII ground / H n=2 =',(A*ca2/r.y).toFixed(0));
 P('colour ratio B(450)/B(650):',[3500,5772,9900,20000].map(T=>{const B=l=>1/l**5/(Math.exp(h*c/(l*k*T))-1);return T+':'+(B(4.5e-7)/B(6.5e-7)).toFixed(2)}).join(' '));}
P('== 24 distance');
{P('pc in ly',(648000/Math.PI*AU/9.4607304725808e15).toFixed(4),' proxima 768.07mas -> pc',(1000/768.07).toFixed(4),'ly',(3261.56/768.07).toFixed(3));
 for(const [n,s] of [['eye 60"',60e3],['Bessel .02"',20],['Hipparcos 1mas',1],['Gaia .02mas',.02]]) P(n,'10% reach pc',(100/s).toPrecision(3),'ly',(326.156/s).toPrecision(3));
 P('coin 2.4 cm subtending .768"',(0.024/(.768/206264.8)/1000).toFixed(2),'km');
 P('100pc, 1mas:',.1,'; 200pc .2, abs err ',10,40);
 P('L->R: Betelgeuse 1e5Ls 3600K',(Math.sqrt(1e5)*(5772/3600)**2).toFixed(0),' SirB .056Ls? 25000K .0254:',(Math.sqrt(.0254)*(5772/25200)**2).toFixed(5));}
P('== 25 weigh');
{P('Sun mass',(4*Math.PI**2*AU**3/G/(365.25636*86400)**2).toExponential(4),'v earth',(2*Math.PI*AU/365.25636/86400/1e3).toFixed(2));
 const g=4.30091e-6;const vd=(r,Mb,Md,Rd)=>g*(Mb*r*r/(r+.5)**2+Md*(1-(1+r/Rd)*Math.exp(-r/Rd)))/r;
 // halo pseudo-isothermal rho0/(1+(r/a)^2): M=4πρ0a²(r-a atan(r/a)); vinf²=4πGρ0a²
 for(const r of [2,5,8.2,15,20,30,50]){const vis=vd(r,1e10,5e10,2.6);const a=6,vi=200;const ha=vi*vi*(1-a/r*Math.atan(r/a));P('r',r,'vis',Math.sqrt(vis).toFixed(0),'tot',Math.sqrt(vis+ha).toFixed(0),'Mtot',((vis+ha)*r/g).toExponential(2),'Mvis',(vis*r/g).toExponential(2),'ratio',((vis+ha)/vis).toFixed(2));}
 P('220 km/s at 8.2kpc M',(233*233*8.2/g).toExponential(2));
 P('doppler 30km/s on 656.28nm pm',(656.28e3*3e4/c).toFixed(1),' 1 m/s:',(656.28e3/c).toExponential(2),'pm');}
P('== 26 star ball');
{const mu=.6,mue=1.17,K=1.0036e7;const Bn=.206,rc=5.99; // n=1.5
 const T=(M,rho)=>mu*mH/k*((4*Math.PI)**(1/3)*Bn*G*(M*Ms)**(2/3)*rho**(1/3)-K*rho**(2/3)/mue**(5/3));
 const R=(M,rho)=>(3*M*Ms*rc/4/Math.PI/rho)**(1/3)/Rs;
 for(const M of [.01,.03,.05,.07,.08,.1,.2,.5,1,2,10]){let b=[0,0];for(let l=-1;l<8;l+=.002){const t=T(M,10**l);if(t>b[0])b=[t,10**l];}P('M',M,'Tmax',b[0].toExponential(2),'at rho',b[1].toExponential(2),'R',R(M,b[1]).toFixed(3),' T at R=1:',T(M,3*M*Ms*rc/4/Math.PI/Rs**3).toExponential(2));}
 P('KH time Gm²/RL Myr',(G*Ms*Ms/Rs/Ls/3.156e13).toFixed(1),' estimate GMmp/kR',(G*Ms*mH/k/Rs).toExponential(2));
 P('life 10Gyr M^-2.5',[.5,1,2,10,25].map(m=>m+':'+(1e10*m**-2.5).toExponential(2)).join(' '));
 P('chem burn: 1.2e8 J/kg*M/L yr',(1.2e8*.1*Ms/Ls/3.156e7).toFixed(0),' fusion .007*.1Mc²/L Gyr',(.0007*Ms*c*c/Ls/3.156e16).toFixed(1));}
P('== 27 exo');
{const Re=6.3781e6,Rj=7.1492e7,Me=5.9722e24,Mj=1.89813e27;
 const f=(n,Rp,Mp,a,M=1,R=1,T=5772)=>{a*=AU;const Pp=2*Math.PI*Math.sqrt(a**3/G/M/Ms);const K=Mp*Math.sqrt(G/(M*Ms*a));P(n,'depth%',(100*(Rp/R/Rs)**2).toFixed(4),'P d',(Pp/86400).toFixed(2),'prob%',(100*R*Rs/a).toFixed(2),'dur h',(Pp/Math.PI*R*Rs/a/3600).toFixed(1),'K m/s',K.toFixed(3),'Teq A=.3',(T*Math.sqrt(R*Rs/2/a)*.7**.25).toFixed(0),'A=0',(T*Math.sqrt(R*Rs/2/a)).toFixed(0));};
 f('Earth',Re,Me,1);f('Jupiter',Rj,Mj,5.2);f('hotJ 51Peg',Rj*1.2,.47*Mj,.052);f('Earth at M8',Re,Me,.022,.09,.119,2566);
 P('transit SNR Earth/Sun σ=30ppm per 6h... n=1,4:',(84/30).toFixed(1),(84/30*2).toFixed(1));P('rho earth',(Me/(4/3*Math.PI*Re**3)).toFixed(0),'jup',(Mj/(4/3*Math.PI*6.9911e7**3)).toFixed(0));}
P('== 28 chirp');
{const mc=(a,b)=>(a*b)**.6/(a+b)**.2;const run=(a,b,dMpc,z)=>{const M=mc(a,b)*(1+z);const tm=G*M*Ms/c**3;const tau=f=>5/256*tm*Math.pow(Math.PI*tm*f,-8/3);const fi=c**3/(6**1.5*Math.PI*G*(a+b)*(1+z)*Ms);const d=dMpc*3.0857e22;const hh=f=>4/d*(c*tm)**(5/3)*(Math.PI*f/c)**(2/3);P(a,b,'Mc det',M.toFixed(1),'tau(20)',tau(20).toFixed(3),'tau(35)',tau(35).toFixed(3),'fisco',fi.toFixed(0),'h(35)',hh(35).toExponential(2),'h(150)',hh(150).toExponential(2));
 // recover
 const f=50,t=tau(f);const fd=3/8*f/t;const rec=c**3/G*Math.pow(5/96*Math.PI**(-8/3)*f**(-11/3)*fd,.6)/Ms;P('  fdot(50)',fd.toFixed(1),'recovered',rec.toFixed(2));};
 run(36,29,410,.09);run(1.46,1.27,40,.01);P('E 3Msun J',(3*Ms*c*c).toExponential(2),' dL=hL/ (1e-21*4km)',4e-18,' proton .84fm dia 1.68e-15 ratio',(1.68e-15/4e-18).toFixed(0));
 P('neutrino: 2 per 26.7MeV flux',(2*Ls/(26.73e6*e*0.98)/(4*Math.PI*AU**2)/1e4).toExponential(2),'/cm2/s; through thumbnail 1cm2; light core R/c s',(Rs/c).toFixed(2),'8.3min',(AU/c/60).toFixed(2));
 P('random walk: R²/(l c) l=0.1cm,.5cm yr',(Rs**2/(1e-3*c)/3.156e7).toFixed(0),(Rs**2/(5e-3*c)/3.156e7).toFixed(0));}
P('== 26b ball with pp burning: contraction stops where Lnuc = L(M)');
{const mu=.6,mue=1.17,K=1.0036e7,B=.206,rcf=5.99,X=.7;
 const T=(M,rho)=>mu*mH/k*((4*Math.PI)**(1/3)*B*G*(M*Ms)**(2/3)*rho**(1/3)-K*rho**(2/3)/mue**(5/3));
 const R=(M,rho)=>(3*M*Ms*rcf/4/Math.PI/rho)**(1/3)/Rs, rhoOf=(M,r)=>3*M*Ms*rcf/4/Math.PI/(r*Rs)**3;
 const eps=(rho,t)=>{const t6=t/1e6;return t<=0?0:.241*rho*X*X*t6**(-2/3)*Math.exp(-33.8*t6**(-1/3));}; // W/kg, rho kg/m3
 const L=M=>M<.43?.23*M**2.3:M**4>0&&M<2?M**4:1.4*M**3.5;
 for(const fc of [.1,.2,.3]) {const o=[];for(const M of [.05,.07,.075,.08,.09,.1,.2,.5,1,2,5]){let hit=null,mx=0,Tm=0;for(let r=5;r>.03;r*=.998){const rho=rhoOf(M,r),t=T(M,rho);Tm=Math.max(Tm,t);const ln=eps(rho,t)*fc*M*Ms/Ls;mx=Math.max(mx,ln/L(M));if(ln>=L(M)&&t>0){hit=[r,t,rho];break;}}o.push(M+':'+(hit?'R'+hit[0].toFixed(3)+' T'+(hit[1]/1e6).toFixed(1)+'M':'never(max '+mx.toFixed(3)+',Tm '+(Tm/1e6).toFixed(1)+'M)'));}P('fc',fc,o.join(' | '));}
 // virial: energy bookkeeping n=1.5 : U=-(3/(5-n))GM²/R=-6/7 ; E=U/2
 for(const r of [3,2,1]){P('R',r,'T',(T(1,rhoOf(1,r))/1e6).toFixed(2),'E tot 1e41J',(-3/7*G*Ms*Ms/(r*Rs)/1e41).toFixed(3));}}
