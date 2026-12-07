var TECH={
 sol:{capex:1300,fom:15,life:30,cf:0.25,T:1,hr:0,fuel:0,vom:0},
 win:{capex:2100,fom:40,life:25,cf:0.40,T:2,hr:0,fuel:0,vom:0},
 gas:{capex:1400,fom:25,life:30,cf:0.60,T:2,hr:6.4,fuel:3.45,vom:3},
 coal:{capex:4500,fom:60,life:40,cf:0.65,T:5,hr:9.0,fuel:1.47,vom:5},
 nuc:{capex:11000,fom:130,life:60,cf:0.90,T:7,hr:10.4,fuel:0.85,vom:3}};
function crf(r,n){var a=Math.pow(1+r,n);return r*a/(a-1);}
function idc(r,T){return T<=1?1:(Math.pow(1+r,T)-1)/(r*T);}
function lcoe(t,r,cm,fm,cf){cm=cm||1;fm=fm||1;cf=cf||t.cf;var kwh=8760*cf/1000; // MWh per kW-yr
 var cap=t.capex*cm*idc(r,t.T)*crf(r,t.life)/kwh, om=t.fom/kwh+t.vom, fu=t.hr*t.fuel*fm;return {cap:cap,om:om,fu:fu,tot:cap+om+fu};}
[0.02,0.04,0.07,0.10,0.12].forEach(function(r){var s='r='+r;for(var k in TECH){var x=lcoe(TECH[k],r);s+=' '+k+' '+x.tot.toFixed(0)+'('+Math.round(100*x.cap/x.tot)+'%)';}console.log(s);});
for(var k in TECH){var a=lcoe(TECH[k],0.07),b=lcoe(TECH[k],0.08);console.log(k,'d+1pt',(b.tot-a.tot).toFixed(1),'fuel x3',(lcoe(TECH[k],0.07,1,3).tot).toFixed(0),'capex x0.5',lcoe(TECH[k],0.07,0.5).tot.toFixed(0));}
console.log('crf 7/30',crf(.07,30),'idc nuc',idc(.07,7));
console.log('gas cf .3',lcoe(TECH.gas,.07,1,1,.3).tot.toFixed(0),'gas cf .9',lcoe(TECH.gas,.07,1,1,.9).tot.toFixed(0),'sol cf .2',lcoe(TECH.sol,.07,1,1,.2).tot.toFixed(0),'sol .3',lcoe(TECH.sol,.07,1,1,.3).tot.toFixed(0));
