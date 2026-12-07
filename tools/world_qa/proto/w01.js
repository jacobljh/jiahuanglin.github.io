(function(){
  var cv=document.getElementById('w01-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  var W=48,H=30,KM=50;
  var SEA=0,PLAIN=1,RIVER=2,HILL=3,MTN=4,DESERT=5,STEPPE=6,FOREST=7;
  var COST=[Infinity,2.0,0.6,3.5,10,6,1.5,5];       // 每格（约 50 km）要走几天，示意
  var VAL=[0,1.0,3.0,0.4,0.05,0.005,0.1,0.2];       // 每格能养多少人（相对值），示意
  var NAME=['海','平原农田','大河','丘陵','高山','沙漠','草原','密林'];
  var COL=['#bfdbfe','#dcfce7','#3b82f6','#e7d8b1','#a8a29e','#fde68a','#ecfccb','#86efac'];
  function blank(t){var g=[],x,y;for(y=0;y<H;y++){g.push([]);for(x=0;x<W;x++)g[y].push(t);}return g;}
  function rect(g,x0,y0,x1,y1,t){for(var y=Math.max(0,y0);y<=Math.min(H-1,y1);y++)for(var x=Math.max(0,x0);x<=Math.min(W-1,x1);x++)g[y][x]=t;}
  var PRESETS=[
    {name:'尼罗河走廊',cap:[24,8],build:function(){var g=blank(DESERT),y,dx;rect(g,0,0,W-1,1,SEA);rect(g,42,0,W-1,H-1,SEA);rect(g,36,4,41,H-1,HILL);
      for(y=2;y<H;y++){var cx=Math.round(22+3*Math.sin(y/4));g[y][cx]=RIVER;g[y][cx-1]=PLAIN;g[y][cx+1]=PLAIN;}
      for(y=2;y<8;y++){var hw=8-y;for(dx=-hw-1;dx<=hw+1;dx++){var x=25+dx;if(x>=0&&x<W)g[y][x]=(Math.abs(dx)%2===0&&Math.abs(dx)<=hw)?RIVER:PLAIN;}}
      rect(g,4,20,6,21,PLAIN);return g;}},
    {name:'华北平原与两条大河',cap:[30,10],build:function(){var g=blank(PLAIN),x;rect(g,0,0,W-1,4,STEPPE);rect(g,0,0,13,H-1,MTN);rect(g,0,18,19,H-1,MTN);rect(g,14,5,19,17,HILL);rect(g,44,0,W-1,H-1,SEA);rect(g,14,26,43,H-1,HILL);rect(g,42,2,43,4,SEA);
      for(x=14;x<44;x++){g[Math.round(10+1.5*Math.sin(x/3))][x]=RIVER;g[Math.round(20+Math.sin(x/4))][x]=RIVER;}return g;}},
    {name:'欧洲：半岛与山脉',cap:[20,12],build:function(){var g=blank(SEA),x,y;rect(g,14,4,40,22,PLAIN);rect(g,4,22,15,29,PLAIN);rect(g,12,21,16,23,MTN);
      rect(g,24,20,28,29,HILL);rect(g,25,22,27,29,PLAIN);rect(g,21,18,32,20,MTN);rect(g,2,4,9,12,PLAIN);rect(g,4,6,6,8,HILL);
      rect(g,26,0,34,6,FOREST);rect(g,30,0,32,4,MTN);rect(g,33,20,40,26,MTN);rect(g,34,24,38,29,HILL);rect(g,41,4,W-1,22,PLAIN);rect(g,13,4,13,20,SEA);
      for(y=8;y<20;y++)g[y][27]=RIVER;for(x=33;x<44;x++)g[19][x]=RIVER;return g;}},
    {name:'河谷与山脊',cap:[27,20],build:function(){var g=blank(MTN);rect(g,0,H-4,W-1,H-1,SEA);
      [6,16,27,38].forEach(function(v){for(var y=0;y<H-4;y++){var cx=v+Math.round(1.5*Math.sin(y/5+v));g[y][cx]=RIVER;g[y][cx-1]=PLAIN;g[y][cx+1]=PLAIN;g[y][cx-2]=HILL;g[y][cx+2]=HILL;}});return g;}},
    {name:'草原',cap:[24,12],build:function(){var g=blank(STEPPE),x;rect(g,0,24,W-1,H-1,PLAIN);rect(g,0,22,W-1,23,HILL);rect(g,10,6,14,9,MTN);for(x=0;x<W;x++)g[26][x]=RIVER;return g;}}
  ];
  var cur=0,grid=null,cap=null,seaOn=false,dist=null,rivalSet={};
  var daysEl=document.getElementById('w01-days'),daysV=document.getElementById('w01-days-v'),seaBtn=document.getElementById('w01-sea');
  function stepCost(a,b){if(a===SEA||b===SEA){if(!seaOn)return Infinity;return (a===SEA&&b===SEA)?0.5:1.0;}if(a===RIVER&&b===RIVER)return 0.6;return (COST[a]+COST[b])/2;}
  function solve(){var d=[],x,y,i;for(y=0;y<H;y++){d.push([]);for(x=0;x<W;x++)d[y].push(Infinity);}
    d[cap[1]][cap[0]]=0;var open=[[0,cap[0],cap[1]]];
    while(open.length){var bi=0;for(i=1;i<open.length;i++)if(open[i][0]<open[bi][0])bi=i;var c=open[bi];open[bi]=open[open.length-1];open.pop();
      var t=c[0];x=c[1];y=c[2];if(t>d[y][x])continue;
      for(var dy=-1;dy<=1;dy++)for(var dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;var nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;
        var k=stepCost(grid[y][x],grid[ny][nx])*((dx&&dy)?1.414:1);if(!isFinite(k))continue;var nt=t+k;if(nt<d[ny][nx]){d[ny][nx]=nt;open.push([nt,nx,ny]);}}}
    dist=d;}
  function stats(D){var tot=0,got=0,cells=0,x,y;for(y=0;y<H;y++)for(x=0;x<W;x++){var v=VAL[grid[y][x]];tot+=v;if(dist[y][x]<=D){got+=v;if(grid[y][x]!==SEA)cells++;}}
    var seen={},best=0,bestSet={};
    for(y=0;y<H;y++)for(x=0;x<W;x++){var id0=y*W+x;if(seen[id0]||VAL[grid[y][x]]<1||dist[y][x]<=D)continue;
      var st=[[x,y]],s=0,members=[];seen[id0]=1;
      while(st.length){var p=st.pop();s+=VAL[grid[p[1]][p[0]]];members.push(p[1]*W+p[0]);
        for(var k=0;k<4;k++){var nx=p[0]+[1,-1,0,0][k],ny=p[1]+[0,0,1,-1][k];if(nx<0||ny<0||nx>=W||ny>=H)continue;var id=ny*W+nx;if(seen[id]||VAL[grid[ny][nx]]<1||dist[ny][nx]<=D)continue;seen[id]=1;st.push([nx,ny]);}}
      if(s>best){best=s;bestSet={};members.forEach(function(m){bestSet[m]=1;});}}
    rivalSet=bestSet;return {share:tot?got/tot:0,area:cells*KM*KM,rival:tot?best/tot:0};}
  function load(i){cur=i;grid=PRESETS[i].build();cap=PRESETS[i].cap.slice();solve();
    for(var j=0;j<PRESETS.length;j++){var b=document.getElementById('w01-p'+j);if(b)b.setAttribute('aria-pressed',j===i?'true':'false');}draw();}
  var cw=0,ch=0,gx=0,gy=0,cs=8;
  function hFor(w){var c=Math.max(4,Math.floor(Math.min((w-16)/W,14)));return c*H+(w<560?70:46)+16;}
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function fmtArea(a){return a>=1e6?(a/1e6).toFixed(1)+' 百万 km²':Math.round(a/1e4)+' 万 km²';}
  function draw(){if(!grid||!cw)return;var D=+daysEl.value;daysV.textContent=D+' 天';var s=stats(D);
    ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    cs=Math.max(4,Math.floor(Math.min((cw-16)/W,14)));gx=Math.floor((cw-cs*W)/2);gy=8;
    var x,y;for(y=0;y<H;y++)for(x=0;x<W;x++){var t=grid[y][x];ctx.fillStyle=COL[t];ctx.fillRect(gx+x*cs,gy+y*cs,cs,cs);
      var d=dist[y][x];if(d<=D&&t!==SEA){ctx.fillStyle='rgba(37,99,235,'+(0.18+0.32*(1-d/D)).toFixed(3)+')';ctx.fillRect(gx+x*cs,gy+y*cs,cs,cs);}
      if(rivalSet[y*W+x]){ctx.strokeStyle='#dc2626';ctx.lineWidth=1;ctx.strokeRect(gx+x*cs+0.5,gy+y*cs+0.5,cs-1,cs-1);}}
    var px=gx+cap[0]*cs+cs/2,py=gy+cap[1]*cs+cs/2;ctx.fillStyle='#0f172a';ctx.beginPath();for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,r=(k%2?0.45:1)*Math.max(5,cs*0.9);ctx[k?'lineTo':'moveTo'](px+r*Math.cos(a),py+r*Math.sin(a));}ctx.closePath();ctx.fill();
    // legend
    var ly=gy+H*cs+12,lx=gx,items=[[1,'平原'],[2,'大河'],[3,'丘陵'],[4,'高山'],[5,'沙漠'],[6,'草原'],[7,'密林'],[0,'海']];ctx.font='11px sans-serif';ctx.textBaseline='middle';
    var perRow=cw<560?4:8,colW=Math.floor((cs*W)/perRow);
    items.forEach(function(it,i){var ix=lx+(i%perRow)*colW,iy=ly+Math.floor(i/perRow)*18;ctx.fillStyle=COL[it[0]];ctx.fillRect(ix,iy-5,10,10);ctx.fillStyle='#334155';ctx.fillText(it[1],ix+14,iy);});
    var ry=ly+Math.ceil(items.length/perRow)*18;ctx.fillStyle='rgba(37,99,235,0.45)';ctx.fillRect(lx,ry-5,10,10);ctx.fillStyle='#334155';ctx.fillText('够得着（颜色越深越近）',lx+14,ry);
    var rx=lx+Math.min(cs*W/2,170);ctx.strokeStyle='#dc2626';ctx.strokeRect(rx+0.5,ry-4.5,9,9);ctx.fillText('够不着的最大粮仓',rx+14,ry);
    document.getElementById('w01-share').textContent=(s.share*100).toFixed(0)+'%';
    document.getElementById('w01-area').textContent=fmtArea(s.area);
    document.getElementById('w01-rival').textContent=(s.rival*100).toFixed(0)+'%';
    var v=s.share>=0.7&&s.rival<0.15?'一家独大':(s.rival>=0.25?'多中心':'边缘拉锯');document.getElementById('w01-verdict').textContent=v;
    var note=PRESETS[cur].name+'：从★出发，'+D+' 天内够得着全部人口的 '+(s.share*100).toFixed(0)+'%；';
    note+=s.rival>=0.25?'够不着的地方还有一个占 '+(s.rival*100).toFixed(0)+'% 的大粮仓——那里会长出第二个中心。':(s.rival<0.05?'几乎没有够不着的大粮仓——一个中心就能统起来。':'够不着的粮仓不大，边缘会和中心拉锯。');
    if(seaOn)note+='（已打开海路：海上每格只要半天。）';document.getElementById('w01-note').textContent=note;}
  for(var j=0;j<PRESETS.length;j++)(function(j){var b=document.getElementById('w01-p'+j);if(b)b.addEventListener('click',function(){load(j);});})(j);
  daysEl.addEventListener('input',draw);
  seaBtn.addEventListener('click',function(){seaOn=!seaOn;seaBtn.setAttribute('aria-pressed',seaOn?'true':'false');solve();draw();});
  cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect();var x=Math.floor(((e.clientX-r.left)-gx)/cs),y=Math.floor(((e.clientY-r.top)-gy)/cs);
    if(x<0||y<0||x>=W||y>=H||grid[y][x]===SEA)return;cap=[x,y];solve();draw();});
  window.addEventListener('resize',resize);
  grid=PRESETS[0].build();cap=PRESETS[0].cap.slice();solve();resize();load(0);
})();
