// Independent re-check of lesson 28 (reviewer; written before reading proto/w28.js)
var G=6.6743e-11,MS=1.98841e30,RS=6.957e8,c=2.99792458e8,h=6.62607e-34,MPC=3.0857e22,YR=3.15576e7,TS=G*MS/c/c/c;
function p(n,v){console.log(n,v);}
p('walk N, path, yr',[Math.pow(RS/1e-3,2),RS*RS/1e-3,RS*RS/(1e-3*c)/YR]); p('R/c',RS/c);
var E=26.2e6*1.602177e-19; p('E, nu/m2, /cm2, body',[E,2*1361/E,2*1361/E/1e4,2*1361/E/1e4*5000]);
var dL=4e-18,ph=4*Math.PI*dL/1e-6,N=1/ph/ph; p('dL/proton, phase, N, J, W',[1.68e-15/dL,ph,N,N*h*c/1e-6,N*h*c/1e-6/0.2]);
function mc(a,b){return Math.pow(a*b,.6)/Math.pow(a+b,.2);}
function tau(M,f){return 5/256*Math.pow(M*TS,-5/3)*Math.pow(Math.PI*f,-8/3);}
p('Mc src, det, tau35, TS us',[mc(36,29),mc(36,29)*1.09,tau(mc(36,29)*1.09,35),TS*1e6]);
p('min total /Mc, det, src',[Math.pow(2,1.2),Math.pow(2,1.2)*30.6,Math.pow(2,1.2)*30.6/1.09]);
[35,150].forEach(function(f){var fs=f*1.09,r=Math.pow(G*65*MS/Math.pow(Math.PI*fs,2),1/3);p('sep '+f,[r/1e3,Math.sqrt(G*65*MS/r)/c]);});
p('rs 36,29',[2*G*36*MS/c/c/1e3,2*G*29*MS/c/c/1e3]); p('v/c at 6GM/c2',1/Math.sqrt(6));
function isco(M){return c*c*c/(Math.PI*Math.pow(6,1.5)*G*M*MS);} p('fisco 71, 2.76, 93.2',[isco(71),isco(2.76),isco(93.22)]);
// neutron star (1.4) + heavy partner with the same detector chirp mass 30.6: how heavy, where does it stop?
var lo=10,hi=1e5; for(var i=0;i<200;i++){var m=Math.sqrt(lo*hi); if(mc(1.4*1.09,m)<30.6) lo=m; else hi=m;} p('partner of a 1.4 NS (det), stop Hz',[lo,isco(lo+1.53)]);
function hh(M,f,d){return 4/(d*MPC)*Math.pow(G*M*MS/c/c,5/3)*Math.pow(Math.PI*f/c,2/3);}
var M1=mc(39,32); p('w p0: Mc,stop t,h',[M1,tau(M1,35)-tau(M1,isco(71)),hh(M1,isco(71),410)]);
var M2=mc(1.38,1.38); p('w p1',[M2,tau(M2,35)-tau(M2,isco(2.76))]); p('w p3',mc(75,18.22));
p('GW170817',1.74/(1.3e8*3.16e7)); p('Ha/Hb',656.279/486.135); p('OIII mm',88*15.18/1000); p('selftest',0.2*Math.pow(2,5/3));
// alpha doublet: dE_fs ~ alpha^4, E ~ alpha^2 => ratio ~ alpha^2
p('ratio change for 1e-6',Math.pow(1+1e-6,4)/Math.pow(1+1e-6,2)-1);
p('stat+sys quad',Math.sqrt(1.3*1.3+.4*.4));
