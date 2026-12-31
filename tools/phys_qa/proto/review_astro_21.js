// Independent review of lesson 21: every number recomputed. PSF by direct 2-D-free Hankel integration written from scratch.
const AS=180/Math.PI*3600, l=550e-9; const p=(...a)=>console.log(...a);
const J0=x=>{let s=0,n=Math.max(60,Math.ceil(Math.abs(x)*1.2)+40);for(let i=0;i<n;i++)s+=Math.cos(x*Math.sin(Math.PI*(i+.5)/n));return s/n;}; // integral form
p('1 arcsec at 1 km mm',1e6/AS,'flag',1.5/3.844e8, 1.5/3.844e8*AS,'1.52m',1.52/3.844e8*AS);
p('moon/flag',1896/(1.5/3.844e8*AS),31*60/(1.5/3.844e8*AS),'image f=1m nm',1.5/3.844e8*1e9);
p('138 const',1.22*l*AS*1000,'100mm 0.1" OPD nm',0.1*0.1/AS*1e9,'lam/D',l/0.1*AS);
for(const D of [.003,.007,.06,.1,.13,.2,.3,2.4,8.2,39]) p('D',D,'lim"',1.22*l/D*AS,'moon m',1.22*l/D*3.844e8);
p('D for flag',1.22*l/(1.5/3.844e8),'0.05" on moon',0.05/AS*3.844e8,'LRO 25cm@21km"',.25/21000*AS,'aperture cm',122*l/(.25/21000),'closer',3.844e8/21000);
p('useful',60/138,'200x blob arcmin',200*1.384/60,'675x 60mm arcmin',675*2.306/60,'dim',(675/120)**2, '300mm x',300*.4348);
p('dn per K',.000293/273,'per m um',.000293/273*1e6,'waves',.000293/273/l);
for(const r of [.1,.2])p('0.98 lam/r0',.98*500e-9/r*AS);
p('Keck',1.22*1.65e-6/10*AS,'Betel',1.22*575e-9/3.07*AS,'EHT uas',1.3e-3/1.07e7*AS*1e6,'VLTI ratio',140/8.2);
p('radio',1.22*.21/300,1.22*.21/300*AS/60,'130mm',138/130,'100 m',l/100*AS,1.22*l/100*AS);
function psf(D,lam,r0_500){const r0=r0_500?r0_500*(lam/500e-9)**1.2:0,fc=D/lam,fm=r0?Math.min(fc,2.5*r0/lam):fc,N=1500;
 const T=f=>{const u=f/fc;return 2/Math.PI*(Math.acos(u)-u*Math.sqrt(1-u*u))*(r0?Math.exp(-3.44*(lam*f/r0)**(5/3)):1)};
 const raw=r=>{let s=0;for(let i=0;i<N;i++){const f=(i+.5)/N*fm;s+=T(f)*f*J0(2*Math.PI*f*r/AS);}return s;};const z=raw(0);return r=>raw(r)/z;}
function rep(D,lam,r0,sep){const h=psf(D,lam,r0);let a=0,b=2*Math.max(lam/D,r0?lam/r0:0)*AS;for(let i=0;i<30;i++){const m=(a+b)/2;h(m)>.5?a=m:b=m;}
 let mx=0;for(let i=0;i<=60;i++){const x=sep/2*1.2*i/60;mx=Math.max(mx,h(x-sep/2)+h(x+sep/2));}
 p('PSF D',D,'lam',lam*1e9,'r0',r0,'sep',sep,'FWHM',(2*a).toFixed(4),'dip',(2*h(sep/2)/mx).toFixed(3));}
rep(.1,l,0,1);rep(.2,l,0,1);rep(10,l,0,1);rep(10,l,.1,1);rep(.2,l,.1,1);rep(10,l,.2,1);rep(.1,l,0,1.22*l/.1*AS);rep(10,2e-6,.1,1);
// blind pairing check: slit field vs angle, circle field at lam/D
{const D=1;for(const q of [0,.1,.5,1,1.22]){let sr=0,si=0,cr=0,ci=0,cn=0;for(let i=0;i<4000;i++){const x=(i+.5)/4000,ph=2*Math.PI*q*x;sr+=Math.cos(ph)/4000;si+=Math.sin(ph)/4000;const w=Math.sqrt(x*(1-x));cr+=w*Math.cos(ph);ci+=w*Math.sin(ph);cn+=w;}p('theta/(lam/D)',q,'slit I',(sr*sr+si*si).toFixed(4),'circle I',((cr*cr+ci*ci)/cn/cn).toFixed(4));}}
