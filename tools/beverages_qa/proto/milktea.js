// 16 prototype: dilution + ice + temperature over 0–30 min
var L=334, C=4.18;
var MILK={whole:{fat:3.25,lac:5.05},skim:{fat:0.08,lac:5.09},none:{fat:0,lac:0}};
var ICE={hot:-1,none:0,less:80,normal:160};
function sim(o){
  var Vt=250, Vm=o.milk, sug=o.sugar, Vs=sug*0.75; // syrup mL ~ sugar g * 0.75 (示意: 果糖浆约含 75% 糖 by mass, density ~1.35 → ~0.55 mL/g sugar ... keep 0.75)
  var Tt = o.ice===-1 ? 85 : 25, Tm = o.ice===-1? 60 : 5;
  var mL = Vt+Vm+Vs, T = (Vt*Tt+Vm*Tm+Vs*25)/mL;
  var ice = Math.max(0,ICE[o.ice]), melted=0;
  if(ice>0){ // shake: melt until liquid reaches 2 °C
    var need = mL*C*(T-2)/(L+C*2);
    if(need<=ice){ melted=need; ice-=need; T=2; }
    else { melted=ice; T = (mL*C*T - ice*L)/( (mL+ice)*C ); ice=0; }
  }
  var kA=0.5, dt=5, out=[];
  for(var s=0;s<=o.tmax*60;s+=dt){
    var V=mL+melted;
    if(s%60===0) out.push({min:s/60,V:V,T:T,ice:ice,S:o.S0*Vt/V});
    var q=kA*(o.amb-T)*dt;
    if(ice>0 && T<=2.0001){ var m=q/L; if(m>ice)m=ice; ice-=m; melted+=m; }
    else T += q/((mL+melted)*C);
  }
  return out;
}
['hot','none','less','normal'].forEach(function(k){
  var r=sim({milk:100,sugar:35,S0:2,ice:k,amb:28,tmax:30});
  console.log(k, [0,5,15,30].map(function(i){var x=r[i];return i+'min V'+x.V.toFixed(0)+' T'+x.T.toFixed(1)+' ice'+x.ice.toFixed(0)+' S'+x.S.toFixed(2)}).join(' | '));
});
