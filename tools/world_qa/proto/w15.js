(function(){
  var cv=document.getElementById('w15-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  // 港口：[名称, 到博斯普鲁斯北口的海上距离 km, 替代港, 陆路距离 km, 示意坐标 (0–1)]，距离为大圆近似（下限）
  var PT=[['康斯坦察',329,'塞萨洛尼基（爱琴海）',611,[0.20,0.30]],['敖德萨',598,'格但斯克（波罗的海）',1221,[0.30,0.10]],['新罗西斯克',804,'鹿特丹（北海）',2564,[0.82,0.16]]];
  var STR=279;                                   // 博斯普鲁斯北口 → 达达尼尔出口（经马尔马拉海）
  var RATE={sea:0.004,rail:0.026,truck:0.114};   // 美元/吨公里（2021 年币值）
  var MODE=[['开放','第 2、4 条：和平时期与土耳其中立时，商船自由通过'],['对交战国军舰关闭','第 19 条：交战国军舰不得通过（返回基地者除外）——2022 年 2 月 28 日起实施'],['假如：全部关闭','反事实：公约并没有给土耳其对商船关闭海峡的权利；先例是 1914 年 9 月奥斯曼政府的关闭，早于公约']];
  var port=1,mode=0,land='rail';
  function cost(){var p=PT[port],sea=(p[1]+STR)*RATE.sea,alt=p[3]*RATE[land];return {sea:sea,alt:alt,now:mode===2?alt:sea,ratio:mode===2?alt/sea:1};}
  function hFor(w){return w<520?300:300;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function draw(){var c=cost(),p=PT[port],k;
    for(k=0;k<3;k++){document.getElementById('w15-p'+k).setAttribute('aria-pressed',k===port?'true':'false');document.getElementById('w15-m'+k).setAttribute('aria-pressed',k===mode?'true':'false');}
    document.getElementById('w15-rail').setAttribute('aria-pressed',land==='rail'?'true':'false');document.getElementById('w15-truck').setAttribute('aria-pressed',land==='truck'?'true':'false');
    document.getElementById('w15-cost').textContent='约 '+c.now.toFixed(1)+' 美元/吨';
    document.getElementById('w15-ratio').textContent=mode===2?c.ratio.toFixed(1)+' 倍':'1 倍';
    document.getElementById('w15-pass').textContent=mode===0?'商船 ✓ · 军舰 ✓':(mode===1?'商船 ✓ · 交战国军舰 ✗':'商船 ✗ · 军舰 ✗');
    document.getElementById('w15-alt').textContent=mode===2?(land==='rail'?'铁路 ':'卡车 ')+p[3].toLocaleString('en-US')+' km':'走海峡';
    var note=p[0]+'：经海峡到爱琴海约 '+(p[1]+STR)+' 公里，海运约 '+c.sea.toFixed(1)+' 美元/吨。'+MODE[mode][1]+'。';
    if(mode===2)note+='没有别的海路，货只能改走陆路去'+p[2]+'：'+(land==='rail'?'铁路':'卡车')+'约 '+c.alt.toFixed(1)+' 美元/吨，是原来的 '+c.ratio.toFixed(1)+' 倍——而且这只是直线距离的下限，运力也远远不够。';
    else if(mode===1)note+='对运粮、运油的船来说，什么都没变。';
    document.getElementById('w15-note').textContent=note;
    if(!cw)return;ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var L=12,R=cw-12,T=10,B=ch-30,W=R-L,H=B-T;function X(u){return L+W*u;}function Y(v){return T+H*v;}
    // 海面（示意）：黑海、马尔马拉海、爱琴海
    ctx.fillStyle='#dbeafe';ctx.strokeStyle='#93c5fd';ctx.lineWidth=1;
    ctx.beginPath();ctx.ellipse(X(0.52),Y(0.22),W*0.36,H*0.17,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.ellipse(X(0.30),Y(0.62),W*0.07,H*0.05,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.moveTo(X(0.05),Y(1));ctx.lineTo(X(0.12),Y(0.80));ctx.lineTo(X(0.26),Y(0.74));ctx.lineTo(X(0.40),Y(0.84));ctx.lineTo(X(0.46),Y(1));ctx.closePath();ctx.fill();ctx.stroke();
    // 两道海峡
    var bN=[X(0.33),Y(0.37)],bS=[X(0.32),Y(0.57)],dN=[X(0.26),Y(0.65)],dS=[X(0.24),Y(0.76)];
    ctx.strokeStyle='#60a5fa';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(bN[0],bN[1]);ctx.lineTo(bS[0],bS[1]);ctx.moveTo(dN[0],dN[1]);ctx.lineTo(dS[0],dS[1]);ctx.stroke();
    ctx.fillStyle='#1e3a8a';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';
    ctx.fillText('黑海',X(0.55),Y(0.24));ctx.fillText('马尔马拉海',X(0.38),Y(0.62));ctx.fillText('爱琴海',X(0.18),Y(0.92));
    ctx.fillStyle='#334155';ctx.fillText(cw<520?'博斯普鲁斯':'博斯普鲁斯海峡',X(0.35),Y(0.46));ctx.fillText(cw<520?'达达尼尔':'达达尼尔海峡',X(0.05),Y(0.70));
    // 港口
    PT.forEach(function(q,i){var x=X(q[4][0]),y=Y(q[4][1]);ctx.fillStyle=i===port?'#dc2626':'#475569';ctx.beginPath();ctx.arc(x,y,i===port?5:3.5,0,6.283);ctx.fill();
      ctx.font=(i===port?'bold ':'')+'11px sans-serif';ctx.textAlign=q[4][0]>0.6?'right':'left';ctx.textBaseline='bottom';ctx.fillText(q[0],x+(q[4][0]>0.6?-6:6),y-3);});
    var P=[X(p[4][0]),Y(p[4][1])];
    // 海路
    ctx.lineWidth=2.5;ctx.strokeStyle=mode===2?'rgba(37,99,235,0.25)':'#2563eb';ctx.setLineDash(mode===2?[4,4]:[]);
    ctx.beginPath();ctx.moveTo(P[0],P[1]);ctx.lineTo(bN[0],bN[1]);ctx.lineTo(bS[0],bS[1]);ctx.lineTo(dN[0],dN[1]);ctx.lineTo(dS[0],dS[1]);ctx.lineTo(X(0.20),Y(0.90));ctx.stroke();ctx.setLineDash([]);
    // 海峡状态
    if(mode===2){ctx.strokeStyle='#dc2626';ctx.lineWidth=3;var m=[X(0.325),Y(0.47)];ctx.beginPath();ctx.moveTo(m[0]-8,m[1]-8);ctx.lineTo(m[0]+8,m[1]+8);ctx.moveTo(m[0]+8,m[1]-8);ctx.lineTo(m[0]-8,m[1]+8);ctx.stroke();
      // 陆路替代：往画面外的方向
      var tgt=port===0?[X(0.02),Y(0.86)]:(port===1?[X(0.02),Y(0.02)]:[X(0.02),Y(0.30)]);
      ctx.strokeStyle='#a16207';ctx.lineWidth=2.5;ctx.setLineDash([7,4]);ctx.beginPath();ctx.moveTo(P[0],P[1]);
      if(port===2)ctx.quadraticCurveTo(X(0.55),Y(-0.02),tgt[0],tgt[1]);else ctx.lineTo(tgt[0],tgt[1]);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#a16207';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.textBaseline=port===1?'top':'bottom';
      var lab='→ '+p[2].split('（')[0];ctx.fillText(lab,tgt[0]+2,tgt[1]+(port===1?2:-3));}
    else if(mode===1){ctx.fillStyle='#b45309';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText('⚓ 交战国军舰止步',X(0.36),Y(0.52));}
    ctx.fillStyle='#64748b';ctx.font='10px sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText('示意图，不是地图；距离为直线下限',R,ch-4);}
  for(var i=0;i<3;i++)(function(i){document.getElementById('w15-p'+i).addEventListener('click',function(){port=i;draw();});document.getElementById('w15-m'+i).addEventListener('click',function(){mode=i;draw();});})(i);
  document.getElementById('w15-rail').addEventListener('click',function(){land='rail';draw();});
  document.getElementById('w15-truck').addEventListener('click',function(){land='truck';draw();});
  window.addEventListener('resize',resize);resize();
})();
