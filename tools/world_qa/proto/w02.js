(function(){
  var cv=document.getElementById('w02-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  var ST=[[4,'中国',8,1],[5,'朝鲜半岛',9,1],[6,'日本',10,1],[7,'东南亚大陆',8,2],[8,'东南亚海岛',9,3],
    [9,'南亚',7,2],[10,'中亚',7,1],[11,'伊朗',6,2],[12,'阿拉伯',5,3],[13,'新月沃地',5,2],
    [14,'埃及北非',4,2],[15,'土耳其',5,1],[16,'中东欧',4,0],[17,'俄罗斯',6,0],[18,'南欧',4,1],
    [19,'西欧',3,0],[20,'中美加勒比',1,2],[21,'南美',2,4],[22,'西非',3,3],[23,'中东南非',4,4],
    [24,'北美',1,1],[25,'大洋洲',10,4]];
  var LK=[[4,5,'L'],[4,10,'L'],[4,7,'X'],[7,9,'X'],[9,10,'X'],[10,11,'L'],[10,17,'L'],[11,13,'L'],[11,9,'X'],
    [13,15,'L'],[13,12,'X'],[13,14,'L'],[15,16,'L'],[16,17,'L'],[16,19,'L'],[15,18,'C'],[18,19,'X'],
    [14,22,'X'],[14,23,'X'],[22,23,'X'],[12,23,'C'],[12,9,'C'],[9,8,'C'],[8,4,'C'],[8,7,'C'],[5,6,'C'],
    [4,6,'C'],[14,18,'C'],[13,18,'C'],[12,14,'C'],[9,23,'C'],[8,25,'X'],[20,24,'L'],[20,21,'X'],
    [17,24,'B'],[19,24,'O'],[19,20,'O'],[18,20,'O'],[19,22,'O'],[22,21,'O'],[22,20,'O'],[19,23,'O'],[20,8,'O'],[24,25,'O']];
  // 每单位距离的成本（示意）：陆路 1.0 · 翻山越漠 3.0 · 近海 0.8 · 白令/极远 6.0 · 远洋：1500 年前走不通，之后 0.25
  var K={L:1.0,X:3.0,C:0.8,B:6.0};
  var OR=[[9,'佛教','南亚'],[12,'伊斯兰','阿拉伯半岛'],[10,'草原骑兵','中亚'],[19,'跨洋的船','西欧']];
  var idx={},i;for(i=0;i<ST.length;i++)idx[ST[i][0]]=i;
  var org=0,ocean=false,res={};
  var tEl=document.getElementById('w02-t');
  function dist(a,b){var p=ST[idx[a]],q=ST[idx[b]];return Math.sqrt(Math.pow(p[2]-q[2],2)+Math.pow(p[3]-q[3],2));}
  function cost(l){var t=l[2];
    if(OR[org][0]===10&&(t==='C'||t==='O'||t==='B'))return Infinity;   // 骑兵不渡海（示意）
    if(t==='O')return ocean?0.25:Infinity;
    return K[t];}
  function compute(){var n=ST.length,D=[],via=[],done=[],k;for(k=0;k<n;k++){D.push(Infinity);via.push('');done.push(false);}
    D[idx[OR[org][0]]]=0;
    for(var it=0;it<n;it++){var u=-1;for(k=0;k<n;k++)if(!done[k]&&(u<0||D[k]<D[u]))u=k;if(u<0||D[u]===Infinity)break;done[u]=true;
      LK.forEach(function(l){var a=idx[l[0]],b=idx[l[1]],c=cost(l);if(c===Infinity)return;var w=c*dist(l[0],l[1]),v=(a===u)?b:(b===u?a:-1);
        if(v>=0&&D[u]+w<D[v]-1e-9){D[v]=D[u]+w;via[v]=l[2];}});}
    var fin=[],firstSea=-1,last=-1,un=0;for(k=0;k<n;k++){if(D[k]===Infinity){un++;continue;}if(D[k]>0)fin.push(D[k]);
      if((via[k]==='C'||via[k]==='O')&&(firstSea<0||D[k]<D[firstSea]))firstSea=k;if(last<0||D[k]>D[last])last=k;}
    fin.sort(function(a,b){return a-b;});var med=fin.length?fin[Math.floor((fin.length-1)/2)]:0;
    var tot=0;for(k=0;k<n;k++)if(D[k]<Infinity)tot+=D[k];
    res={D:D,via:via,firstSea:firstSea,last:last,un:un,med:med,mean:(n-un>1)?tot/(n-un-1):0};}
  function hFor(w){return w<560?Math.round(w*0.58)+40:Math.round(w*0.45)+30;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function col(d,T){if(d===Infinity)return null;if(d>T)return '#e2e8f0';var f=Math.min(1,d/12);
    return 'rgb('+Math.round(124+f*(221-124))+','+Math.round(58+f*(214-58))+','+Math.round(237+f*(254-237))+')';}
  function draw(){compute();var T=+tEl.value,n=ST.length,k;
    document.getElementById('w02-t-v').textContent=T.toFixed(0);
    for(k=0;k<OR.length;k++)document.getElementById('w02-o'+k).setAttribute('aria-pressed',k===org?'true':'false');
    document.getElementById('w02-sea').setAttribute('aria-pressed',ocean?'true':'false');
    var got=0;for(k=0;k<n;k++)if(res.D[k]<=T)got++;
    document.getElementById('w02-n').textContent=got+' / '+n;
    document.getElementById('w02-last').textContent=res.last>=0?ST[res.last][1]+'（'+res.D[res.last].toFixed(1)+'）':'—';
    document.getElementById('w02-sea1').textContent=res.firstSea>=0?ST[res.firstSea][1]+'（'+res.D[res.firstSea].toFixed(1)+'）':'—';
    document.getElementById('w02-med').textContent=res.med.toFixed(1)+(res.un?'（'+res.un+' 站到不了）':'');
    var o=OR[org],note=o[1]+'从'+o[2]+'出发：';
    note+=res.un?'有 '+res.un+' 站始终到不了'+(o[0]===10?'（骑兵不渡海）':(ocean?'':'——远洋还没变成路'))+'。':'所有站都到得了。';
    note+='到达其余各站的平均成本 '+res.mean.toFixed(1)+'，最晚到达的是'+(res.last>=0?ST[res.last][1]:'—')+'。';
    if(!ocean&&o[0]!==10){var am=Math.min(res.D[idx[20]],res.D[idx[21]],res.D[idx[24]]);note+='美洲只能从白令一线绕过去，最早也要 '+am.toFixed(0)+'。';}
    if(o[0]===10)note+='模型只算路费，不算胜负：历史上蒙古军在 1260 年的艾因·扎鲁特被挡住，没有进入非洲；1274、1281 年两次渡海攻日本也都失败了。';
    if(o[0]===19)note+=ocean?'远洋一通，西欧从世界的西北角变成了网络的中心。':'在 1500 年以前，西欧只是旧大陆的一个角落。';
    document.getElementById('w02-note').textContent=note;
    if(!cw)return;ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var narrow=cw<560,pad=10,top=6,lh=narrow?36:24,tw=(cw-2*pad)/11,th=(ch-top-lh-pad)/5;
    function P(s){var q=ST[idx[s]];return [pad+(q[2]+0.5)*tw,top+(q[3]+0.5)*th];}
    LK.forEach(function(l){var a=P(l[0]),b=P(l[1]),t=l[2],c=cost(l);
      ctx.lineWidth=t==='L'?2:1.4;ctx.strokeStyle=t==='L'?'#94a3b8':(t==='X'?'#a16207':(t==='B'?'#64748b':'#2563eb'));
      ctx.setLineDash(t==='X'?[2,3]:(t==='C'?[1,3]:(t==='O'||t==='B'?[6,4]:[])));ctx.globalAlpha=c===Infinity?0.18:0.85;
      ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();});
    ctx.setLineDash([]);ctx.globalAlpha=1;
    var r=Math.max(6,Math.min(tw,th)*0.22);
    ST.forEach(function(s,k){var p=P(s[0]),c=col(res.D[k],T);ctx.beginPath();ctx.arc(p[0],p[1],r,0,6.283);
      if(c){ctx.fillStyle=c;ctx.fill();ctx.strokeStyle='#475569';ctx.lineWidth=1;ctx.stroke();}
      else{ctx.fillStyle='#ffffff';ctx.fill();ctx.strokeStyle='#cbd5e1';ctx.setLineDash([2,2]);ctx.stroke();ctx.setLineDash([]);}
      if(s[0]===OR[org][0]){ctx.strokeStyle='#dc2626';ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(p[0],p[1],r+3,0,6.283);ctx.stroke();}
      ctx.fillStyle='#0f172a';ctx.font=(narrow?'9px':'11px')+' sans-serif';ctx.textAlign='center';ctx.textBaseline='top';
      ctx.fillText(narrow?String(s[0]):s[1],p[0],p[1]+r+2);});
    // 图例
    var items=[['#94a3b8',[],'陆路'],['#a16207',[2,3],'翻山越漠'],['#2563eb',[1,3],'近海'],['#2563eb',[6,4],'远洋']];
    ctx.font='11px sans-serif';ctx.textBaseline='middle';ctx.textAlign='left';var x=pad,y=ch-lh+10;
    items.forEach(function(it){var w=24+ctx.measureText(it[2]).width+12;if(x+w>cw-pad){x=pad;y+=14;}
      ctx.strokeStyle=it[0];ctx.lineWidth=2;ctx.setLineDash(it[1]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+18,y);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#334155';ctx.fillText(it[2],x+22,y);x+=w;});
    var tag='颜色越深越早到 · 示意';if(x+ctx.measureText(tag).width>cw-pad){x=pad;y+=14;}ctx.fillStyle='#64748b';ctx.fillText(tag,x,y);}
  OR.forEach(function(o,k){document.getElementById('w02-o'+k).addEventListener('click',function(){org=k;draw();});});
  document.getElementById('w02-sea').addEventListener('click',function(){ocean=!ocean;draw();});
  tEl.addEventListener('input',draw);window.addEventListener('resize',resize);resize();
})();
