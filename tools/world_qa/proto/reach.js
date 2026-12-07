// prototype of lesson 01 widget model: power-projection reach on a terrain grid
var W=48,H=30;
// terrain codes
var SEA=0,PLAIN=1,RIVER=2,HILL=3,MTN=4,DESERT=5,STEPPE=6,FOREST=7;
var COST=[Infinity,2.0,0.6,3.5,10,6,1.5,5];   // days per 50-km cell (示意)
var VAL=[0,1.0,3.0,0.4,0.05,0.02,0.15,0.2];  // relative people/grain per cell (示意)
function blank(t){var g=[];for(var y=0;y<H;y++){g.push([]);for(var x=0;x<W;x++)g[y].push(t);}return g;}
function rect(g,x0,y0,x1,y1,t){for(var y=Math.max(0,y0);y<=Math.min(H-1,y1);y++)for(var x=Math.max(0,x0);x<=Math.min(W-1,x1);x++)g[y][x]=t;}
function presetNile(){var g=blank(DESERT);rect(g,0,0,W-1,1,SEA);rect(g,42,0,W-1,H-1,SEA);rect(g,36,4,41,H-1,HILL);
  for(var y=2;y<H;y++){var cx=Math.round(22+3*Math.sin(y/4));g[y][cx]=RIVER;g[y][cx-1]=PLAIN;g[y][cx+1]=PLAIN;}
  for(var y=2;y<8;y++){var hw=8-y;for(var dx=-hw-1;dx<=hw+1;dx++){var x=22+Math.round(3*Math.sin(2))+dx;if(x>=0&&x<W)g[y][x]=(Math.abs(dx)%2===0&&Math.abs(dx)<=hw)?RIVER:PLAIN;}}
  rect(g,4,20,6,21,PLAIN); // an oasis
  return {g:g,cap:[24,8],name:'尼罗河走廊'};}
function presetChina(){var g=blank(PLAIN);rect(g,0,0,W-1,4,STEPPE);rect(g,0,0,13,H-1,MTN);rect(g,0,18,19,H-1,MTN);rect(g,14,5,19,17,HILL);rect(g,44,0,W-1,H-1,SEA);rect(g,14,26,43,H-1,HILL);rect(g,42,2,43,4,SEA);
  for(var x=14;x<44;x++){g[Math.round(10+1.5*Math.sin(x/3))][x]=RIVER;g[Math.round(20+Math.sin(x/4))][x]=RIVER;}
  rect(g,0,0,W-1,1,STEPPE);return {g:g,cap:[30,10],name:'华北平原与两条大河'};}
function presetEurope(){var g=blank(SEA);
  rect(g,14,4,40,22,PLAIN);               // core plain
  rect(g,4,22,15,29,PLAIN);               // Iberia
  rect(g,12,21,16,23,MTN);                // Pyrenees
  rect(g,24,20,28,29,HILL);rect(g,25,22,27,29,PLAIN); // Italy
  rect(g,21,18,32,20,MTN);                // Alps
  rect(g,2,4,9,12,PLAIN);rect(g,4,6,6,8,HILL); // Britain (island)
  rect(g,26,0,34,6,FOREST);rect(g,30,0,32,4,MTN); // Scandinavia
  rect(g,33,20,40,26,MTN);rect(g,34,24,38,29,HILL); // Balkans
  rect(g,41,4,W-1,22,PLAIN);              // eastern plain
  rect(g,13,4,13,20,SEA);                 // Channel/Atlantic gap
  for(var y=8;y<20;y++)g[y][27]=RIVER;    // a Rhine-like river
  for(var x=33;x<44;x++)g[19][x]=RIVER;   // a Danube-like river
  return {g:g,cap:[20,12],name:'欧洲：半岛与山脉'};}
function presetValleys(){var g=blank(MTN);rect(g,0,H-4,W-1,H-1,SEA);
  var valleys=[6,16,27,38];valleys.forEach(function(v){for(var y=0;y<H-4;y++){var cx=v+Math.round(1.5*Math.sin(y/5+v));g[y][cx]=RIVER;g[y][cx-1]=PLAIN;g[y][cx+1]=PLAIN;g[y][cx-2]=HILL;g[y][cx+2]=HILL;}});
  return {g:g,cap:[27,20],name:'河谷与山脊'};}
function presetSteppe(){var g=blank(STEPPE);rect(g,0,24,W-1,H-1,PLAIN);rect(g,0,22,W-1,23,HILL);rect(g,10,6,14,9,MTN);
  for(var x=0;x<W;x++)g[26][x]=RIVER; return {g:g,cap:[24,12],name:'草原'};}
var PRESETS=[presetNile,presetChina,presetEurope,presetValleys,presetSteppe];
function reach(P,seaOn){var g=P.g,d=[],i;for(var y=0;y<H;y++){d.push([]);for(var x=0;x<W;x++)d[y].push(Infinity);}
  var cx=P.cap[0],cy=P.cap[1];d[cy][cx]=0;var open=[[0,cx,cy]];
  function cost(a,b){if(a===SEA||b===SEA){if(!seaOn)return Infinity;if(a===SEA&&b===SEA)return 0.5;return 1.0;} if(a===RIVER&&b===RIVER)return 0.6; return (COST[a]+COST[b])/2;}
  while(open.length){var bi=0;for(i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;var cur=open[bi];open[bi]=open[open.length-1];open.pop();
    var t=cur[0],x=cur[1],y=cur[2];if(t>d[y][x])continue;
    for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;
      var c=cost(g[y][x],g[ny][nx])*((dx&&dy)?1.414:1);if(!isFinite(c))continue;var nt=t+c;if(nt<d[ny][nx]){d[ny][nx]=nt;open.push([nt,nx,ny]);}}}
  return d;}
function stats(P,d,D){var g=P.g,tot=0,got=0,cells=0;for(var y=0;y<H;y++)for(var x=0;x<W;x++){var v=VAL[g[y][x]];tot+=v;if(d[y][x]<=D){got+=v;if(g[y][x]!==SEA)cells++;}}
  // largest connected cluster of valuable cells (v>=1) outside reach
  var seen={},best=0;for(var y=0;y<H;y++)for(var x=0;x<W;x++){if(seen[y*W+x]||VAL[g[y][x]]<1||d[y][x]<=D)continue;var st=[[x,y]],s=0;seen[y*W+x]=1;
    while(st.length){var p=st.pop();s+=VAL[g[p[1]][p[0]]];for(var k=0;k<4;k++){var nx=p[0]+[1,-1,0,0][k],ny=p[1]+[0,0,1,-1][k];if(nx<0||ny<0||nx>=W||ny>=H)continue;var id=ny*W+nx;if(seen[id]||VAL[g[ny][nx]]<1||d[ny][nx]<=D)continue;seen[id]=1;st.push([nx,ny]);}}
    if(s>best)best=s;}
  return {share:got/tot,area:cells*2500,rival:best/tot};}
for(var k=0;k<PRESETS.length;k++){var P=PRESETS[k]();var line=P.name+': ';[false,true].forEach(function(sea){var d=reach(P,sea);[10,20,30,45].forEach(function(D){var s=stats(P,d,D);line+=(sea?'S':'')+D+'d '+(s.share*100).toFixed(0)+'%/r'+(s.rival*100).toFixed(0)+'%  ';});});console.log(line);}
