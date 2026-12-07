// review r2 — lesson 06 self-check + prose arithmetic (W02 proposer model with c_eff = λ·cA − b)
var P=0.5,CA=0.2,LO=0,HI=0.4;
function info(c){var t=Math.max(LO,Math.min(HI,(HI-c)/2));t=Math.min(t,1-P);var w=(t-LO)/(HI-LO),x=P+t;return {x:x,war:w,nat:(1-w)*x+w*(P-CA)};}
function show(l,b){var r=info(l*CA-b);console.log('λ='+l+' b='+b+' ceff='+(l*CA-b).toFixed(3)+' x='+r.x.toFixed(3)+' war='+(100*r.war).toFixed(1)+'% nat='+r.nat.toFixed(3));}
show(1,0);show(0.5,0);show(0.1,0);show(0.5,0.05);show(0.1,0.1);show(0,0.1);
console.log('Q1 甲 ceff',0.25*0.2,' 乙 ceff',(0.5*0.2-0.05).toFixed(3)); show(0.25,0);
console.log('Q2 national', (0.5-0.2).toFixed(2),(0.5+0.05).toFixed(2),' decider lower 0.5-0.1*0.2 =',(0.5-0.02).toFixed(2),' b* =',(0.1*0.2+0.05).toFixed(2));
console.log('sec2 full-info λ=.5: b* =',0.5*0.2+0.2,' ranges', (0.5-0.1).toFixed(2), (0.5-0.1+0.05).toFixed(2), ' λ=0 b*=',0.2);
console.log('war rise λ=1→.5 (pp):',(37.5-25).toFixed(1));
