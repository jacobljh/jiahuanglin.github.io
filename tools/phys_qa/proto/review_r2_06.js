// review_r2_06.js — independent re-check of lesson 06 numbers (reviewer r2)
var P=2*Math.PI;
console.log('omega 1.5 rev/s',(1.5*P).toFixed(3));
console.log('arm 0.6',3.5*0.36,'arm 0.15',(3.5*0.0225).toFixed(4));
var I0=1+2*3.5*0.36, I1=1+2*3.5*0.0225, L=I0*1.5*P;
console.log('I',I0.toFixed(3),I1.toFixed(3),'L',L.toFixed(2),'f1',(L/I1/P).toFixed(3),'ratio',(I0/I1).toFixed(3));
console.log('K',(L*L/2/I0).toFixed(1),(L*L/2/I1).toFixed(1),'dK',(L*L/2/I1-L*L/2/I0).toFixed(1));
var w1=L/I1,w0=L/I0; console.log('pull/hand 0.15',(3.5*w1*w1*0.15).toFixed(1),'0.6',(3.5*w0*w0*0.6).toFixed(1));
console.log('Kepler 1687-1609',1687-1609);
var c=299792.458; console.log('pulsar r from 70000',(70000/(P*716.35)).toFixed(2),'from 0.24c',(0.24*c/(P*716.35)).toFixed(2), '0.24c=',(0.24*c).toFixed(0));
// SC2
var Ia=2*0.25,Ib=2*0.0625; var fa=2, fb=fa*Ia/Ib; var Ka=0.5*Ia*Math.pow(P*fa,2), Kb=0.5*Ib*Math.pow(P*fb,2);
console.log('SC2 f',fb,'Ka',Ka.toFixed(2),'Kb',Kb.toFixed(2),'W',(Kb-Ka).toFixed(2));
