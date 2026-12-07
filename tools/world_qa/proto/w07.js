(function(){
  var cv=document.getElementById('w07-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  var N=401,CAP=200;                                   // 剖面 0–400 km，每步 1 km（示意）
  var dEl=document.getElementById('w07-days'),kEl=document.getElementById('w07-tech');
  function elev(x){var e=80+0.15*Math.abs(x-200);
    e+=1800*Math.exp(-Math.pow((x-130)/28,2))+1400*Math.exp(-Math.pow((x-270)/30,2));
    e+=900*Math.exp(-Math.pow((x-15)/22,2))+1100*Math.exp(-Math.pow((x-390)/20,2));
    e+=250*Math.exp(-Math.pow((x-95)/12,2))+300*Math.exp(-Math.pow((x-165)/10,2))+200*Math.exp(-Math.pow((x-235)/12,2))+350*Math.exp(-Math.pow((x-305)/12,2));
    return e;}
  var E=[],i;for(i=0;i<N;i++)E.push(elev(i));
  function dens(e){return e<300?100:(e<1000?12:5);}    // 人/km²：河谷水田 / 山坡游耕 / 高山（示意）
  // Tobler 步行公式 W = 6·e^(−3.5·|S+0.05|) km/h；每天走 6 小时，背着东西按八成；越高越崎岖（示意）
  function kmPerDay(S,e,tech){return 6*Math.exp(-3.5*Math.abs(S+0.05))*6*0.8*tech/(1+e/1000);}
  var T=[],res={};
  function compute(){var D=+dEl.value,tech=+kEl.value;T=[];T[CAP]=0;
    for(i=CAP+1;i<N;i++)T[i]=T[i-1]+1/kmPerDay((E[i]-E[i-1])/1000,(E[i]+E[i-1])/2,tech);
    for(i=CAP-1;i>=0;i--)T[i]=T[i+1]+1/kmPerDay((E[i]-E[i+1])/1000,(E[i]+E[i+1])/2,tech);
    var pop=0,got=0,hill=0,hillOut=0,maxE=0;
    for(i=0;i<N;i++){var p=dens(E[i]);pop+=p;if(E[i]>=300)hill+=p;if(T[i]<=D){got+=p;if(E[i]>maxE)maxE=E[i];}else if(E[i]>=300)hillOut+=p;}
    res={D:D,tech:tech,share:got/pop,hillOut:hillOut/hill,maxE:maxE,next:Math.min(T[60],T[340])};}
  function techName(k){return k<1.5?'徒步与背夫':(k<3?'驮队与小路':'公路与铁路');}
  function hFor(w){return w<560?250:300;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function draw(){compute();document.getElementById('w07-days-v').textContent=res.D+' 天';document.getElementById('w07-tech-v').textContent='×'+res.tech+'（'+techName(res.tech)+'）';
    if(!cw)return;ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var l=34,r=cw-10,top=16,base=ch-62,maxE=2100;
    function X(x){return l+(r-l)*x/(N-1);}function Y(e){return base-(base-top)*e/maxE;}
    // reach band
    ctx.fillStyle='rgba(37,99,235,0.10)';for(i=0;i<N-1;i++)if(T[i]<=res.D&&T[i+1]<=res.D)ctx.fillRect(X(i),top,X(i+1)-X(i)+0.5,base-top);
    // terrain
    ctx.beginPath();ctx.moveTo(X(0),base);for(i=0;i<N;i++)ctx.lineTo(X(i),Y(E[i]));ctx.lineTo(X(N-1),base);ctx.closePath();ctx.fillStyle='#e7d8b1';ctx.fill();
    ctx.strokeStyle='#78716c';ctx.lineWidth=1.2;ctx.beginPath();for(i=0;i<N;i++)ctx[i?'lineTo':'moveTo'](X(i),Y(E[i]));ctx.stroke();
    // reached terrain outline
    ctx.strokeStyle='#2563eb';ctx.lineWidth=3;ctx.beginPath();var on=false;for(i=0;i<N;i++){if(T[i]<=res.D){ctx[on?'lineTo':'moveTo'](X(i),Y(E[i]));on=true;}else on=false;}ctx.stroke();
    // 300 m line
    ctx.strokeStyle='#dc2626';ctx.setLineDash([5,4]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(l,Y(300));ctx.lineTo(r,Y(300));ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#dc2626';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.textBaseline='bottom';ctx.fillText('300 m',l+2,Y(300)-2);
    // axis
    ctx.fillStyle='#64748b';ctx.textAlign='right';ctx.textBaseline='middle';[0,1000,2000].forEach(function(e){ctx.fillText(e+'',l-4,Y(e));});
    // valleys / rivers
    [[60,'河谷'],[200,'都城'],[340,'河谷']].forEach(function(v){var x=X(v[0]),y=Y(E[v[0]]);ctx.fillStyle='#2563eb';ctx.beginPath();ctx.arc(x,y,3,0,6.283);ctx.fill();
      ctx.fillStyle='#0f172a';ctx.textAlign='center';ctx.textBaseline='top';ctx.fillText(v[1],x,y+5);});
    var cx=X(CAP),cy=Y(E[CAP])-9;ctx.fillStyle='#0f172a';ctx.beginPath();for(var k=0;k<10;k++){var a=-Math.PI/2+k*Math.PI/5,rr=(k%2?3:7);ctx[k?'lineTo':'moveTo'](cx+rr*Math.cos(a),cy+rr*Math.sin(a));}ctx.closePath();ctx.fill();
    // population strip
    var sy=base+8,sh=12;for(i=0;i<N-1;i++){var d=dens(E[i]);ctx.fillStyle=d>=100?'#16a34a':(d>=12?'#bef264':'#ecfccb');ctx.fillRect(X(i),sy,X(i+1)-X(i)+0.5,sh);}
    ctx.strokeStyle='#94a3b8';ctx.strokeRect(l,sy,r-l,sh);
    ctx.fillStyle='#334155';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText(cw<560?'深绿＝河谷水田':'人口密度：深绿＝河谷水田',l,sy+sh+4);
    ctx.textAlign='right';ctx.fillText(cw<560?'剖面示意':'0–400 km 剖面（示意）',r,sy+sh+4);
    ctx.fillStyle='#2563eb';ctx.textAlign='left';ctx.fillText(cw<560?'蓝＝够得着':'蓝色＝国家 '+res.D+' 天内够得着',l,sy+sh+20);
    document.getElementById('w07-share').textContent=(res.share*100).toFixed(0)+'%';
    document.getElementById('w07-hill').textContent=(res.hillOut*100).toFixed(0)+'%';
    document.getElementById('w07-next').textContent=res.next.toFixed(1)+' 天';
    document.getElementById('w07-maxe').textContent=Math.round(res.maxE/10)*10+' m';
    var note='靠'+techName(res.tech)+'，'+res.D+' 天内，都城够得着全部人口的 '+(res.share*100).toFixed(0)+'%；300 m 以上的山地人口有 '+(res.hillOut*100).toFixed(0)+'% 在国家之外。';
    note+=res.next>res.D?'翻过山脊到隔壁河谷要 '+res.next.toFixed(1)+' 天——那里是另一个王国的地盘。':'隔壁河谷只要 '+res.next.toFixed(1)+' 天，也被收了进来。';
    document.getElementById('w07-note').textContent=note;}
  dEl.addEventListener('input',draw);kEl.addEventListener('input',draw);window.addEventListener('resize',resize);resize();
})();
