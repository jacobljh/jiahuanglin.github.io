var L=400,N=401;            // km, 1-km steps
function elev(x){var e=80+0.15*Math.abs(x-200);
  e+=1800*Math.exp(-Math.pow((x-130)/28,2))+1400*Math.exp(-Math.pow((x-270)/30,2));
  e+=900*Math.exp(-Math.pow((x-15)/22,2))+1100*Math.exp(-Math.pow((x-390)/20,2));
  e+=250*Math.exp(-Math.pow((x-95)/12,2))+300*Math.exp(-Math.pow((x-165)/10,2))+200*Math.exp(-Math.pow((x-235)/12,2))+350*Math.exp(-Math.pow((x-305)/12,2));
  return e;}
function dens(e){return e<300?100:(e<1000?12:5);}   // 人/km²（示意）
function speedKmDay(S,e,tech){var kmh=6*Math.exp(-3.5*Math.abs(S+0.05));return kmh*6*0.8*tech/(1+e/1000);} // 6 小时×负重八成，崎岖系数
function run(D,tech){var E=[],t=[];for(var i=0;i<N;i++)E.push(elev(i));var c=200;t[c]=0;
  for(var i=c+1;i<N;i++){var S=(E[i]-E[i-1])/1000;t[i]=t[i-1]+1/speedKmDay(S,(E[i]+E[i-1])/2,tech);}
  for(var i=c-1;i>=0;i--){var S=(E[i]-E[i+1])/1000;t[i]=t[i+1]+1/speedKmDay(S,(E[i]+E[i+1])/2,tech);}
  var pop=0,got=0,hill=0,hillOut=0,maxE=0,lo=null,hi=null;
  for(var i=0;i<N;i++){var p=dens(E[i]);pop+=p;if(E[i]>=300)hill+=p;if(t[i]<=D){got+=p;if(E[i]>maxE)maxE=E[i];}else if(E[i]>=300)hillOut+=p;}
  // neighbour valleys at x=60 and x=340
  return {share:got/pop,hillOut:hillOut/hill,maxE:maxE,t60:t[60],t340:t[340],flat:t[230]-t[200]};}
[[3,1],[5,1],[8,1],[5,2],[5,4],[12,1]].forEach(function(p){var r=run(p[0],p[1]);console.log('D='+p[0]+' tech='+p[1],'share',(r.share*100).toFixed(0)+'%','hillOut',(r.hillOut*100).toFixed(0)+'%','maxE',Math.round(r.maxE),'t60',r.t60.toFixed(1),'t340',r.t340.toFixed(1),'30km flat days',r.flat.toFixed(2));});
// hill speed check
var s=0,n=0;for(var x=100;x<=160;x++){var e=elev(x),S=(elev(x+1)-e)/1000;s+=speedKmDay(S,e,1);n++;}console.log('avg hill km/day ~',(s/n).toFixed(1),' flat km/day',speedKmDay(0,80,1).toFixed(1));
