(function(){
  var cv=document.getElementById('w00-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  // 22 站（示意位置：11 列 × 5 行，不是真实地图）
  var ST=[[4,'中国',8,1],[5,'朝鲜半岛',9,1],[6,'日本',10,1],[7,'东南亚大陆',8,2],[8,'东南亚海岛',9,3],
    [9,'南亚',7,2],[10,'中亚',7,1],[11,'伊朗',6,2],[12,'阿拉伯',5,3],[13,'新月沃地',5,2],
    [14,'埃及北非',4,2],[15,'土耳其',5,1],[16,'中东欧',4,0],[17,'俄罗斯',6,0],[18,'南欧',4,1],
    [19,'西欧',3,0],[20,'中美加勒比',1,2],[21,'南美',2,4],[22,'西非',3,3],[23,'中东南非',4,4],
    [24,'北美',1,1],[25,'大洋洲',10,4]];
  var FN=['农','马','经','船','旗'],FC=['#d97706','#78716c','#7c3aed','#2563eb','#dc2626'];
  // 每站五股外力的大致到达年份（负数＝公元前；null＝没有到达）。来源见 FACTS_frame §00。
  var DATA={/*FILL*/};
  var sel=0,cw=0,ch=0;
  var tEl=document.getElementById('w00-time');
  function yearOf(v){v=+v; if(v<=250)return Math.round(-10000+v/250*7000); if(v<=450)return Math.round(-3000+(v-250)/200*3000); if(v<=700)return Math.round((v-450)/250*1500); return Math.round(1500+(v-700)/300*525);}
  function fmtY(y){return y<0?'公元前 '+(-y)+' 年':'公元 '+y+' 年';}
  function arrived(i,y){var d=DATA[ST[i][0]]||[],n=0,k;for(k=0;k<5;k++)if(d[k]!==null&&d[k]!==undefined&&d[k]<=y)n++;return n;}
  function hFor(w){return w<560?Math.round(w*0.62)+20:Math.round(w*0.46)+20;}
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  var geo={};
  function draw(){if(!cw)return;var y=yearOf(tEl.value);document.getElementById('w00-time-v').textContent=fmtY(y);
    ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var narrow=cw<560,pad=8,cols=11,rows=5,tw=(cw-2*pad)/cols,th=(ch-28-2*pad)/rows;geo={pad:pad,tw:tw,th:th};
    // route
    ctx.strokeStyle='#cbd5e1';ctx.lineWidth=1.5;ctx.setLineDash([4,3]);ctx.beginPath();
    ST.forEach(function(s,i){var x=pad+(s[2]+0.5)*tw,yy=pad+(s[3]+0.5)*th;ctx[i?'lineTo':'moveTo'](x,yy);});ctx.stroke();ctx.setLineDash([]);
    var best=0;ST.forEach(function(s,i){var n=arrived(i,y);if(n>best)best=n;});
    ST.forEach(function(s,i){var x=pad+s[2]*tw+2,yy=pad+s[3]*th+2,w=tw-4,h=th-4,n=arrived(i,y);
      ctx.fillStyle=i===sel?'#eef2ff':'#ffffff';ctx.strokeStyle=i===sel?'#2563eb':'#cbd5e1';ctx.lineWidth=i===sel?2:1;
      ctx.beginPath();ctx.rect(x,yy,w,h);ctx.fill();ctx.stroke();
      var d=DATA[s[0]]||[],sw=Math.max(3,(w-6)/5);
      for(var k=0;k<5;k++){var on=d[k]!==null&&d[k]!==undefined&&d[k]<=y;ctx.fillStyle=on?FC[k]:'#e2e8f0';ctx.fillRect(x+3+k*sw,yy+h-Math.max(5,h*0.22)-2,sw-1,Math.max(5,h*0.22));}
      ctx.fillStyle='#0f172a';ctx.font=(narrow?'9px':'11px')+' sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
      var lab=narrow?String(s[0]).padStart(2,'0'):s[1];ctx.fillText(lab,x+w/2,yy+h*0.38);
      if(n===best&&best>0){ctx.fillStyle='#dc2626';ctx.beginPath();ctx.arc(x+w-5,yy+5,2.5,0,6.283);ctx.fill();}});
    // legend
    ctx.textAlign='left';ctx.font='11px sans-serif';var lx=pad,ly=ch-12;
    FN.forEach(function(f,k){ctx.fillStyle=FC[k];ctx.fillRect(lx+k*(narrow?52:64),ly-5,10,10);ctx.fillStyle='#334155';ctx.fillText(f,lx+k*(narrow?52:64)+14,ly);});
    if(!narrow){ctx.fillStyle='#64748b';ctx.fillText('示意位置，不是真实地图',lx+5*64+8,ly);}
    var s=ST[sel],d=DATA[s[0]]||[],got=[];for(var k=0;k<5;k++)if(d[k]!==null&&d[k]!==undefined&&d[k]<=y)got.push(FN[k]+'（'+fmtY(d[k])+'）');
    document.getElementById('w00-sel').textContent=String(s[0]).padStart(2,'0')+' '+s[1];
    document.getElementById('w00-layers').textContent=arrived(sel,y)+' / 5';
    var thick=ST.filter(function(x,i){return best>0&&arrived(i,y)===best;}).map(function(x){return x[1];});
    document.getElementById('w00-thick').textContent=best?thick.slice(0,3).join('、')+(thick.length>3?' 等 '+thick.length+' 站':''):'—';
    document.getElementById('w00-note').textContent=fmtY(y)+'，第 '+String(s[0]).padStart(2,'0')+' 站「'+s[1]+'」'+(got.length?'已经落下：'+got.join('、')+'。':'还没有任何一股外力到达。');}
  function pick(i){sel=(i+ST.length)%ST.length;draw();}
  document.getElementById('w00-prev').addEventListener('click',function(){pick(sel-1);});
  document.getElementById('w00-next').addEventListener('click',function(){pick(sel+1);});
  tEl.addEventListener('input',draw);
  cv.addEventListener('click',function(e){var r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
    var c=Math.floor((x-geo.pad)/geo.tw),rw=Math.floor((y-geo.pad)/geo.th);ST.forEach(function(s,i){if(s[2]===c&&s[3]===rw)pick(i);});});
  window.addEventListener('resize',resize);resize();
})();
