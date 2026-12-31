// Independent re-derivation for lessons 18, 19, 20 (reviewer). Uses no code from w18/w19/w20.
const D=Math.PI/180,p=(k,...v)=>console.log(k,...v.map(x=>typeof x==='number'?+x.toPrecision(6):x));
// ---- 18
const sid=86164.0905/3600, rate=360/sid;
p('rate deg/h',rate,'LA rate',rate*Math.sin(34.11*D),'LA h/turn',sid/Math.sin(34.11*D),'Paris h',sid/Math.sin(48.85*D),'T 12.2 m',2*Math.PI*Math.sqrt(12.2/9.80665));
// pendulum check: integrate the horizontal small-swing equations in the rotating frame (Coriolis only) and read the plane's turn after 1 h
(function(){const om=2*Math.PI/86164.0905,f=2*om*Math.sin(34.11*D),w2=9.80665/12.2;let s=[1,0,0,0],dt=0.01;
 const d=([x,y,u,v])=>[u,v,-w2*x+f*v,-w2*y-f*u];const add=(a,b,k)=>a.map((q,i)=>q+k*b[i]);
 // release with the Foucault-mode start (small sideways speed) so that the path stays nearly planar
 let best=0,ang=0;const n=Math.round(3600/dt);for(let i=1;i<=n;i++){const a=d(s),b=d(add(s,a,dt/2)),c=d(add(s,b,dt/2)),e=d(add(s,c,dt));s=s.map((q,j)=>q+dt/6*(a[j]+2*b[j]+2*c[j]+e[j]));if(i*dt>3600-7.1){const r=Math.hypot(s[0],s[1]);if(r>best){best=r;ang=Math.atan2(s[1],s[0])/D;}}}
 p('plane direction after 1 h (deg, minus = clockwise; mod 180)',ang);})();
// altitude by explicit 3-D vectors vs closed form
let worst=0;for(const ph of[-80,-33.87,0,1.28,39.91,75])for(const de of[-70,-16.72,38.78,89.37])for(const H of[0,30,77,180,250]){
 const z=[Math.cos(ph*D),0,Math.sin(ph*D)],s=[Math.cos(de*D)*Math.cos(H*D),Math.cos(de*D)*Math.sin(H*D),Math.sin(de*D)];
 const dot=z[0]*s[0]+z[1]*s[1]+z[2]*s[2];worst=Math.max(worst,Math.abs(dot-(Math.sin(ph*D)*Math.sin(de*D)+Math.cos(ph*D)*Math.cos(de*D)*Math.cos(H*D))));}
p('altitude formula max error',worst);
const alt=(ph,de,H)=>Math.asin(Math.sin(ph*D)*Math.sin(de*D)+Math.cos(ph*D)*Math.cos(de*D)*Math.cos(H*D))/D;
function day(ph,de,n){let up=0,dk=0,tr=((0-n*(24-sid))%sid);const N=86400;let mx=-99,mn=99;for(let i=0;i<N;i++){const t=-12+24*(i+.5)/N,a=alt(ph,de,(t-tr)*rate);if(a>0){up+=24/N;if(t>-6&&t<6)dk+=24/N;}mx=Math.max(mx,a);mn=Math.min(mn,a);}return [mx,mn,up,dk,(tr+48)%24];}
p('BJ Polaris',...day(39.91,89.37,0));p('BJ Canopus',...day(39.91,-52.7,0));p('GZ Canopus',...day(23.13,-52.7,0));
for(const n of[0,90,183])p('BJ Sirius day '+n,...day(39.91,-16.72,n));
p('min/day',(24-sid)*60,'0.986/15.04 h in min',360/365.2422/rate*60,'30 d min',30*(24-sid)*60,'15 d',15*(24-sid)*60,'12 h at day',12/(24-sid));
const F0=8.8e9;p('pupil cm2',Math.PI*.35**2,'mag6 /s',F0*Math.PI*.0035**2*10**-2.4,'ratio',100**(6/5),'mag11 per .1s',F0*Math.PI*.0035**2*10**-4.4/10);
p('selfcheck lat',Math.asin(11.3/rate)/D,'fist',2*Math.atan(5/60)/D,'button km',.01/(D/3600)/1000);
// ---- 19
for(const d of[15,50,200,300,2400,8200,39000])p('gain '+d,(d/7)**2,'mag',5*Math.log10(d/7),'reach',d/7);
const S=(d,m,q)=>q*F0*Math.PI*(d/2000)**2*10**(-.4*m),A=Math.PI*2.25,snr=(d,t,m,k,q)=>{const s=S(d,m,q),b=S(d,k,q)*A;return [s*t,b*t,s*t/Math.sqrt((s+b)*t),25*(s+b)/s/s];};
p('eye',...snr(7,.1,6,22,.1));p('dark',...snr(200,60,18,22,.8));p('city',...snr(200,60,18,18,.8));p('city x4',...snr(200,240,18,18,.8));p('city 400',...snr(400,60,18,18,.8));
p('sky 22/18',10**1.6,'city jitter',Math.sqrt(5918));
// false alarms, normal tail
const tail=z=>{let s=0;for(let x=z;x<z+12;x+=1e-4)s+=Math.exp(-x*x/2)*1e-4;return s/Math.sqrt(2*Math.PI);};p('per million >3,>5 sigma',tail(3)*1e6,tail(5)*1e6);
const sr=(180/Math.PI*3600)**2;for(const[n,om]of[['hemisphere 2pi',2*Math.PI],['flat plate, cos weighted, pi',Math.PI]]){const a=om*sr,M=22-2.5*Math.log10(a);const s=S(200,18,.8),b=s*10**(.4*(18-M));p(n+' arcsec2',a,'mag',M,'x mag18',10**(.4*(18-M)),'years to SNR5, 200 mm',25*(s+b)/s/s/3.156e7);}
// ---- 20
const R=2000,sag=R-Math.sqrt(R*R-1e4);p('sphere sag',sag,'diff um',(sag-2.5)*1e3,'OPD um',(1000-sag+Math.hypot(100,1000-sag)-2000)*1e3,'waves',(1000-sag+Math.hypot(100,1000-sag)-2000)/.55e-3);
function trace(Dm,f,K,rm=1,x0=2){const c=1/(2*f),pt=[];const z=r=>K===-1?c*r*r/2:(1-Math.sqrt(1-(1+K)*c*c*r*r))/((1+K)*c);
 for(let i=0;i<301;i++)for(let j=0;j<301;j++){const u=(i-150)/150,v=(j-150)/150,h=Math.hypot(u,v);if(h>rm||h<1e-9||u>x0)continue;const r=h*Dm/2,e=1e-4,sl=(z(r+e)-z(r-e))/(2*e),th=Math.atan(sl),t=Math.tan(2*th);// ray leaves at angle 2θ from the axis
  pt.push([u/h,v/h,r,z(r),-t]);}
 const at=F=>{let mx=0,my=0,q=0;const P=pt.map(([a,b,r,zz,t])=>{const y=r+t*(F-zz);return[a*y,b*y];});P.forEach(w=>{mx+=w[0]/P.length;my+=w[1]/P.length;});P.forEach(w=>q+=(w[0]-mx)**2+(w[1]-my)**2);return Math.sqrt(q/P.length);};
 let a=f*.99,b=f*1.01;for(let i=0;i<80;i++){const m1=a+(b-a)/3,m2=b-(b-a)/3;at(m1)<at(m2)?b=m2:a=m1;}return at(a)*1e3;}
p('sphere 200/1000 rms',trace(200,1000,0),'airy',1.22*.55*1000/200);p('parabola',trace(200,1000,-1));p('sphere 200/2000',trace(200,2000,0),'airy',1.22*.55*10);p('sphere outer 75% masked',trace(200,1000,0,.5),'airy',1.22*.55*10);
const n2=(l)=>{l*=l;return Math.sqrt(1+1.03961212*l/(l-.00600069867)+.231792344*l/(l-.0200179144)+1.01046945*l/(l-103.560653));};p('BK7',n2(.4861),n2(.5876),n2(.6563),'df/f',(n2(.4861)-n2(.6563))/(n2(.5876)-1));
p('Moon mm f1000',1000*31/60*D,'f5030',5030*31/60*D,'lens thickness diff D100 f1000',2500/(2*.5168*1000),'lambda/14 nm',550/14);
