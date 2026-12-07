// final model for lesson 12 widget (same as will ship)
var CLEAR=[1.0,0.9,0.55,0.35,0.8,1.0,0.95];
var LULL=[1.0,0.95,0.35,0.12,0.2,0.85,1.0];
function demand(t){var h=t%24;return 100+14*Math.cos(2*Math.PI*(h-19)/24)+7*Math.cos(4*Math.PI*(h-12)/24);}
function solarCF(t){var h=t%24,d=Math.floor(t/24);if(h<6||h>18)return 0;return Math.sin(Math.PI*(h-6)/12)*CLEAR[d];}
function windCF(t){var d=Math.floor(t/24),f=(t%24)/24,l=LULL[d]+(d<6?(LULL[d+1]-LULL[d])*f:0);var x=(0.42+0.18*Math.sin(2*Math.PI*t/53)+0.08*Math.sin(2*Math.PI*t/13+1))*l;return Math.max(0.02,Math.min(0.95,x));}
function sim(S,Wc,E,eta,keep){var P=E/4,soc=E*0.5,ch=Math.sqrt(eta),out=null;
 for(var rep=0;rep<3;rep++){var cur=0,un=0,unH=0,thr=0,dem=0,gen=0,socs=[],gaps=[];
  for(var t=0;t<168;t++){var d=demand(t),g=S*solarCF(t)+Wc*windCF(t);dem+=d;gen+=g;var net=g-d,gap=0;
   if(net>=0){var c=Math.min(net,P,(E-soc)/ch);soc+=c*ch;cur+=net-c;}
   else{var need=-net,dis=Math.min(need,P,soc*ch);soc-=dis/ch;thr+=dis;gap=need-dis;un+=gap;if(gap>0.01)unH++;}
   socs.push(soc);gaps.push(gap);}
  out={cur:cur,un:un,unH:unH,cycles:E>0?thr/E:0,dem:dem,gen:gen,socs:socs,gaps:gaps};}
 return out;}
function needE(S,Wc,eta){var base=sim(S,Wc,0,eta);if(base.un<1)return 0;if(base.gen*eta<base.dem)return Infinity;var hi=200000;if(sim(S,Wc,hi,eta).un>1)return Infinity;var lo=0;for(var i=0;i<30;i++){var m=(lo+hi)/2;if(sim(S,Wc,m,eta).un>1)lo=m;else hi=m;}return hi;}
[[400,0,400],[250,200,400],[250,200,1600],[500,400,400],[150,120,400],[0,400,400]].forEach(function(a){var r=sim(a[0],a[1],a[2],0.85);var n=needE(a[0],a[1],0.85);console.log(a.join('/'),'gen/dem',(r.gen/r.dem).toFixed(2),'curt',r.cur.toFixed(0),'unmet',r.un.toFixed(0),'h',r.unH,'cyc',r.cycles.toFixed(1),'needE',isFinite(n)?n.toFixed(0):'inf');});
