// review r1: lesson 03 — exact solution, prose + self-check numbers
var YR=30,YF=2,C=0.01,N0=0.5;
function shared(r,S0){function used(t){return N0*(Math.exp(YF*r*t)-1)/(YF*C)+N0*(Math.exp(YR*t)-1)/(YR*C);}var lo=0,hi=1;while(used(hi)<S0)hi*=2;for(var i=0;i<200;i++){var m=(lo+hi)/2;if(used(m)<S0)lo=m;else hi=m;}var F=N0*Math.exp(YF*r*lo),R=N0*Math.exp(YR*lo);return {share:F/(F+R),bio:F+R-1};}
function own(r,S0){var dF=C*YF*S0/2,dR=C*YR*S0/2;return {share:(N0+dF)/(1+dF+dR),bio:dF+dR};}
[8,10,15,24,40].forEach(function(r){var a=shared(r,100);console.log('shared r',r,'S0 100 share',(a.share*100).toFixed(1),'bio',a.bio.toFixed(2));});
console.log('shared r24 S0 1000',(shared(24,1000).share*100).toFixed(1),' own S0 100',(own(24,100).share*100).toFixed(1),own(24,100).bio,' own S0 1000',(own(24,1000).share*100).toFixed(1),' 2/32',(2/32*100).toFixed(2));
console.log('eff 30*30.5/2880',(30*30.5/2880*100).toFixed(1),'%  30/2 =',30/2);
