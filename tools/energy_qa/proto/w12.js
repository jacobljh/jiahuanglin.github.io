// 12 one week: demand, solar, wind, battery (power = E/4), round trip eta
var CLEAR=[1.0,0.9,0.55,0.35,0.8,1.0,0.95];
var LULL=[1.0,0.95,0.35,0.12,0.2,0.85,1.0];
function demand(t){var h=t%24;return 100+14*Math.cos(2*Math.PI*(h-19)/24)+7*Math.cos(4*Math.PI*(h-12)/24);}
function solarCF(t){var h=t%24,d=Math.floor(t/24);if(h<6||h>18)return 0;return Math.sin(Math.PI*(h-6)/12)*CLEAR[d];}
function windCF(t){var d=Math.floor(t/24),x=0.42+0.18*Math.sin(2*Math.PI*t/53)+0.08*Math.sin(2*Math.PI*t/13+1);x*=LULL[d]+ (d<6? (LULL[d+1]-LULL[d])*((t%24)/24):0);return Math.max(0.02,Math.min(0.95,x));}
function sim(S,Wc,E,eta){var P=E/4,soc=E*0.5,ch=Math.sqrt(eta),cur=0,un=0,unH=0,maxGap=0,thr=0,dem=0,gen=0,socs=[];
 for(var tt=0;tt<168*3;tt++){var t=tt%168,meas=tt>=336;if(tt===336){cur=0;un=0;unH=0;maxGap=0;thr=0;dem=0;gen=0;socs=[];}var d=demand(t),g=S*solarCF(t)+Wc*windCF(t);dem+=d;gen+=g;var net=g-d;
  if(net>=0){var c=Math.min(net,P,(E-soc)/ch);soc+=c*ch;cur+=net-c;}
  else{var need=-net,dis=Math.min(need,P,soc*ch);soc-=dis/ch;thr+=dis;var gap=need-dis;un+=gap;if(gap>1e-6)unH++;maxGap=Math.max(maxGap,gap);}
  socs.push(soc);}
 return {cur:cur,un:un,unH:unH,maxGap:maxGap,cycles:E>0?thr/E:0,dem:dem,gen:gen};}
function needE(S,Wc,eta){var r=sim(S,Wc,0,eta);if(r.un<0.5)return 0;var lo=0,hi=60000;if(sim(S,Wc,hi,eta).un>0.5)return Infinity;for(var i=0;i<40;i++){var m=(lo+hi)/2;if(sim(S,Wc,m,eta).un>0.5)lo=m;else hi=m;}return hi;}
[[150,120,0],[150,120,400],[150,120,1200],[250,200,400],[250,200,1200],[300,250,800]].forEach(function(a){var r=sim(a[0],a[1],a[2],0.85);console.log(a.join('/'),'gen/dem',(r.gen/r.dem).toFixed(2),'curt',r.cur.toFixed(0),'unmet',r.un.toFixed(0),'unmetH',r.unH,'maxGap',r.maxGap.toFixed(0),'cycles',r.cycles.toFixed(1),'needE',needE(a[0],a[1],0.85).toFixed(0));});
