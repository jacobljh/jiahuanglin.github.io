// Independent recomputation for lesson 24 (written before reading w24.js)
var pi=Math.PI,AU=149597870700,as=206264.806,pc=AU*as,ly=299792458*365.25*86400;
console.log('1pc ly',pc/ly,'Prox pc',1/.768064,'ly',pc/ly/.768064,'AU',as/.768064,'coin m',.024/(.768064/as));
var s=20e6*1609.344/.3048;console.log('lawn scale',s,'Earth',AU/s,'Nept',30.07*AU/s,'Prox km',as/.768064*AU/s/1e3,'with 1.4 m',as/.768064*1.4/1e3);
console.log('Bessel ly',pc/ly/.314,'today',pc/ly/.286156);
console.log('Hip 100pc ly',10*pc/ly,'200pc',40*pc/ly,'reach DR4 ly',1e4*pc/ly,'DR3',.1/.00003,.1/.00002);
console.log('p 1±.5 mas',1000/1.5,1000/.5,'And p mas',1000/761000,'Mly',761000*pc/ly/1e6,'need',1000/761000/10,'finer x',.01/(1000/7610000));
var S=5.670374e-8,Rs=6.957e8,Ls=4*pi*AU*AU*1361;console.log('Lsun',Ls,'R',Math.sqrt(Ls/(4*pi*S*Math.pow(5772,4)))/1e3);
[['SirA',24.74,9845],['SirB',.02448,25369],['Bet lo',65000,3779],['Bet hi',87100,3779]].forEach(function(a){var r=Math.sqrt(a[1])*Math.pow(5772/a[2],2);console.log(a[0],r,r*Rs/1e3);});
console.log('A/B',24.74/.02448,'Mars R',1.524*AU/Rs,'2 rungs',Math.hypot(5,5),'cal 0.01',Math.hypot(.5,5),'0.3mas',Math.hypot(15,5),'1mas',Math.hypot(50,5));
console.log('sketch p deg',Math.atan(68/155)*180/pi,'exaggeration',Math.atan(68/155)*as/.768);
// centroid through a blur: seeded gaussian photons, FWHM 1", N = 1e4 -> rms of the mean over 300 trials
var x=123456789;function u(){x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;}
var q=0;for(var t=0;t<300;t++){var m=0;for(var i=0;i<10000;i++)m+=Math.sqrt(-2*Math.log(u()+1e-12))*Math.cos(2*pi*u())/2.3548;q+=m*m/1e8;}console.log('centroid rms arcsec',Math.sqrt(q/300));
