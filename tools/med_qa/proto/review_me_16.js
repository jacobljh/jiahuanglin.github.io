// reviewer me: re-derive W16 numbers (continuous hazard, Gompertz-Makeham background)
var C=0.0005,A2=4e-5,B2=Math.LN2/8,H1=0.01;
function mu(x){return C+A2*Math.exp(B2*x);}
function S(age,h,t){ // survival over t years, integrate hazard
  var I=0,n=10000,dx=t/n; for(var i=0;i<n;i++){var x=age+(i+0.5)*dx; I+=(mu(x)+h)*dx;} return Math.exp(-I);}
function LY(age,h,s0){var L=0,dx=0.01; for(var t=0;age+t<110;t+=dx){L+=s0*(S(age,h,t)+S(age,h,t+dx))/2*dx;} return L;}
function gain(age,m50,h0,qs){var m=Math.min(0.9,m50*Math.pow(2,(age-50)/10)); var w=LY(age,h0,1), s=LY(age,H1,1-m); return {m:m,w:w,s:s,g:s-w,qg:s*qs-w,be:Math.log(1/(1-m))/(h0-H1)};}
console.log('50',gain(50,.01,.03,1));
console.log('85',gain(85,.01,.03,1));
console.log('85 S_wait(6)',S(85,0.03,6).toFixed(3),' S_wait(6.0)');
console.log('80 h0 .06',gain(80,.01,.06,1));
// zero crossing
var lo=80,hi=90; for(var k=0;k<40;k++){var mid=(lo+hi)/2; if(gain(mid,.01,.03,1).g>0) lo=mid; else hi=mid;} console.log('crossing',lo.toFixed(2));
console.log('be 80 h0 .06', (Math.log(1/0.92)/0.05).toFixed(2));
// 70 heart disease: treat as older age, e.g. 78
console.log('70',gain(70,.01,.03,1).g.toFixed(2),'78',gain(78,.01,.03,1).g.toFixed(2));
// widget-identical algorithm (DX 0.05, hazard at left endpoint, trapezoid)
function dW(age,m50,h0){var m=Math.min(0.9,m50*Math.pow(2,(age-50)/10)),lw=1,ls=1-m,x=age,Lw=0,Ls=0;while(x<110-1e-9){var mb=mu(x),a=lw*Math.exp(-(mb+h0)*0.05),b=ls*Math.exp(-(mb+H1)*0.05);Lw+=(lw+a)/2*0.05;Ls+=(ls+b)/2*0.05;lw=a;ls=b;x+=0.05;}return Ls-Lw;}
var lo2=80,hi2=90; for(var k2=0;k2<40;k2++){var md=(lo2+hi2)/2; if(dW(md,.01,.03)>0) lo2=md; else hi2=md;} console.log('widget crossing',lo2.toFixed(2));
for(var a=84;a<=85;a++) console.log(a,dW(a,.01,.03).toFixed(3));
