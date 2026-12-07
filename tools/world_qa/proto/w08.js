(function(){
  var cv=document.getElementById('w08-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  var mEl=document.getElementById('w08-month'),dEl=document.getElementById('w08-days');
  var MS=[0,31,59,90,120,151,181,212,243,273,304,334],SPAN=913;   // 每年按 365 天；图上画 30 个月
  // 季风窗口（一年中的第几天，示意）：南海 11 月—3 月刮东北风（往南）、6—9 月刮西南风（往北）；
  // 孟加拉湾 10 月下旬—2 月中刮东北风（往西）、5 月中—10 月下旬刮西南风（往东）。
  var WIN={S:[304,90],W:[297,46],E:[134,297],N:[151,273]};
  function occ(w,y){var s=WIN[w][0],e=WIN[w][1];return [y*365+s,(e>s?y:y+1)*365+e];}
  // 船只在「整段航程都顺风」时才出发：出发日与到达日落在同一个季风窗口里
  function ok(t,w,D){var y=Math.floor(t/365),k,o;for(k=-1;k<=0;k++){o=occ(w,y+k);if(t>=o[0]&&t+D<=o[1])return true;}return false;}
  function next(t,w,D){for(var k=t;k<t+1500;k++)if(ok(k,w,D))return k;return -1;}
  var R={};
  function voyage(M,D){var t0=MS[M-1];
    var d1=next(t0,'S',D),a1=d1+D,d2=next(a1,'W',D),a2=d2+D,d3=next(a2,'E',D),a3=d3+D,d4=next(a3,'N',D),a4=d4+D,n1=next(a4,'S',D);
    var f=next(a1,'N',D),en=next(f+D,'S',D);
    // 「多久跑一趟」：这一趟从出发到下一次能再出发，占用了船几年
    return {M:M,D:D,t0:t0,d1:d1,a1:a1,d2:d2,a2:a2,d3:d3,a3:a3,d4:d4,a4:a4,sw:(d2-a1)+(d4-a3),home:d1-t0,rt:a4-d1,
      yrs:Math.ceil((n1-d1)/365-0.05),relayRt:f+D-d1,relayYrs:Math.ceil((en-d1)/365-0.05)};}
  function compute(){R=voyage(+mEl.value,+dEl.value);R.best=[];for(var k=1;k<12;k++){var m=((R.M-1-k)%12+12)%12+1,v=voyage(m,R.D);if(v.sw<=30&&v.home<=20){R.best.push(m);break;}}}   // 往前找最近一个「不用在海峡久等」的出发月份
  function mo(days){return days/30.44;}
  function when(t){var d=((t%365)+365)%365,m=11;while(MS[m]>d)m--;var x=d-MS[m];return (m+1)+' 月'+(x<10?'上旬':(x<20?'中旬':'下旬'));}
  function half(x){return Math.round(x*2)/2;}
  function fmt(x){var h=half(x);return (h%1?h.toFixed(1):h.toFixed(0));}
  function hFor(w){return w<480?310:290;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function legend(items,l,r,y0){ctx.font='11px sans-serif';ctx.textBaseline='middle';var x=l,y=y0;
    items.forEach(function(it){var w=22+ctx.measureText(it.label).width+12;if(x+w>r&&x>l){x=l;y+=16;}
      if(it.rect){ctx.fillStyle=it.rect;ctx.fillRect(x,y-5,16,10);ctx.strokeStyle='#cbd5e1';ctx.lineWidth=1;ctx.strokeRect(x,y-5,16,10);}
      else{ctx.strokeStyle=it.line;ctx.lineWidth=it.w;ctx.setLineDash(it.dash||[]);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+16,y);ctx.stroke();ctx.setLineDash([]);}
      ctx.fillStyle='#334155';ctx.textAlign='left';ctx.fillText(it.label,x+20,y);x+=w;});
    return y;}
  function draw(){compute();
    document.getElementById('w08-month-v').textContent=R.M+' 月';document.getElementById('w08-days-v').textContent=R.D+' 天';
    document.getElementById('w08-thru').textContent='约 '+fmt(mo(R.rt))+' 个月';
    document.getElementById('w08-relay').textContent='约 '+fmt(mo(R.relayRt))+' 个月';
    document.getElementById('w08-wait').textContent=fmt(mo(R.sw))+' 个月';
    document.getElementById('w08-trips').textContent=R.yrs+' 年 / '+R.relayYrs+' 年';
    var note='';
    if(R.home>20)note+=R.M+' 月出发赶不上一整段顺风的东北季风，船先在中国港口干等了 '+fmt(mo(R.home))+' 个月。';
    if(R.sw>30){note+='船在'+when(R.a1)+'到达海峡，往西的东北季风已经装不下一段 '+R.D+' 天的航程，只能在海峡「住冬」——一共在海峡等风 '+fmt(mo(R.sw))+' 个月，直航一个来回约 '+fmt(mo(R.rt))+' 个月。';
      note+=R.best.length?'要是 '+R.best[0]+' 月就出发，还赶得上同一季风——差一个月，多等一年。':'航段长到 '+R.D+' 天，几月出发都一样：一季东北季风装不下两段。';
      note+='改成接力，中国船在海峡卸货、等西南季风回家，约 '+fmt(mo(R.relayRt))+' 个月一个来回，货物交给海峡的仓库去等印度来的船。等风的地方，就是转口港。';}
    else{note+='航段 '+R.D+' 天、'+R.M+' 月出发：一季东北季风装得下两段航程，直航船不必在海峡久等，一年就能往返（等风的时间挪到了印度那一头）。这时海峡只是路过的地方——'+(R.D<40?'把航段拖到 40 天试试。':'把出发月份推迟一个月试试。');}
    document.getElementById('w08-note').textContent=note;
    if(!cw)return;ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var l=52,r=cw-12,t0=R.t0,t1=t0+SPAN;
    var items=[{rect:'#dbeafe',label:'东北季风'},{rect:'#fde68a',label:'西南季风'},{line:'#0f172a',w:2.5,label:'直航船'},{line:'#0d9488',w:1.5,dash:[5,3],label:'接力船'},{line:'#dc2626',w:4,label:'在海峡等风'}];
    var ly=legend(items,l,r,12),top=ly+20,base=ch-26;
    var yC=top,yS=(top+base)/2,yI=base;
    function X(t){return l+(r-l)*(t-t0)/SPAN;}
    // 季风色带：上带＝南海（中国—海峡），下带＝孟加拉湾（海峡—印度）
    function band(w,col,ya,yb){var y,o,a,b;for(y=-1;y<4;y++){o=occ(w,Math.floor(t0/365)+y);a=Math.max(o[0],t0);b=Math.min(o[1],t1);if(b>a){ctx.fillStyle=col;ctx.fillRect(X(a),ya,X(b)-X(a),yb-ya);}}}
    band('S','#dbeafe',yC,yS);band('N','#fde68a',yC,yS);band('W','#dbeafe',yS,yI);band('E','#fde68a',yS,yI);
    // 行与年份线
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=1;[yC,yS,yI].forEach(function(y){ctx.beginPath();ctx.moveTo(l,y);ctx.lineTo(r,y);ctx.stroke();});
    ctx.fillStyle='#0f172a';ctx.font='12px sans-serif';ctx.textAlign='right';ctx.textBaseline='middle';
    [[yC,'中国'],[yS,'海峡'],[yI,'印度']].forEach(function(v){ctx.fillText(v[1],l-6,v[0]);});
    ctx.fillStyle='#64748b';ctx.font='10px sans-serif';ctx.fillText('南海',l-6,(yC+yS)/2);ctx.fillText('孟加拉湾',l-6,(yS+yI)/2);
    var y0=Math.floor(t0/365),k,ttl=['','次年','第三年','第四年'];
    for(k=1;k<4;k++){var tj=(y0+k)*365;if(tj>t0&&tj<t1){ctx.strokeStyle='#64748b';ctx.setLineDash([3,3]);ctx.beginPath();ctx.moveTo(X(tj),yC-6);ctx.lineTo(X(tj),yI);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#475569';ctx.textBaseline='bottom';var lb=ttl[k]+' 1 月',fits=X(tj)+3+ctx.measureText(lb).width<=r;ctx.textAlign=fits?'left':'right';ctx.fillText(lb,fits?X(tj)+3:X(tj)-3,yC-3);}}
    // 月份刻度
    var step=cw<480?6:3;ctx.textAlign='center';ctx.textBaseline='top';ctx.font='10px sans-serif';
    for(k=0;k<31;k++){var mi=(R.M-1+k)%12,tm=(y0+Math.floor((R.M-1+k)/12))*365+MS[mi];if(tm<t0||tm>t1)continue;
      ctx.strokeStyle='#94a3b8';ctx.beginPath();ctx.moveTo(X(tm),yI);ctx.lineTo(X(tm),yI+3);ctx.stroke();
      if(k%step===0){ctx.fillStyle='#64748b';ctx.fillText((mi+1)+'月',X(tm),yI+5);}}
    ctx.save();ctx.beginPath();ctx.rect(l,0,r-l,ch);ctx.clip();
    // 接力船：中国船在南海来回，印度船在孟加拉湾来回（略微错开，免得和直航线重叠）
    ctx.strokeStyle='#0d9488';ctx.lineWidth=1.5;ctx.setLineDash([5,3]);
    function relay(first,go,back,yh,yf,off){var e=first,g;ctx.beginPath();while(e>=0&&e<t1){g=next(e+R.D,back,R.D);ctx.moveTo(X(e),yh+off);ctx.lineTo(X(e+R.D),yf+off);ctx.lineTo(X(g),yf+off);ctx.lineTo(X(g+R.D),yh+off);
      var nx=next(g+R.D,go,R.D);if(nx<t1)ctx.lineTo(X(nx),yh+off);e=nx;}ctx.stroke();}
    relay(R.d1,'S','N',yC,yS,-4);relay(next(t0,'E',R.D),'E','W',yI,yS,4);ctx.setLineDash([]);
    // 直航船
    ctx.strokeStyle='#94a3b8';ctx.lineWidth=2;ctx.setLineDash([2,3]);ctx.beginPath();ctx.moveTo(X(t0),yC);ctx.lineTo(X(R.d1),yC);ctx.stroke();ctx.setLineDash([]);
    var P=[[R.d1,yC],[R.a1,yS],[R.d2,yS],[R.a2,yI],[R.d3,yI],[R.a3,yS],[R.d4,yS],[R.a4,yC]];
    ctx.strokeStyle='#0f172a';ctx.lineWidth=2.5;ctx.beginPath();P.forEach(function(p,i){ctx[i?'lineTo':'moveTo'](X(p[0]),p[1]);});ctx.stroke();
    ctx.strokeStyle='#dc2626';ctx.lineWidth=4;[[R.a1,R.d2],[R.a3,R.d4]].forEach(function(s){if(s[1]-s[0]>0){ctx.beginPath();ctx.moveTo(X(s[0]),yS);ctx.lineTo(X(s[1]),yS);ctx.stroke();}});
    ctx.fillStyle='#0f172a';ctx.beginPath();ctx.arc(X(R.d1),yC,3.5,0,6.283);ctx.fill();
    ctx.beginPath();ctx.arc(X(R.a4),yC,3.5,0,6.283);ctx.fill();ctx.restore();
    ctx.fillStyle='#475569';ctx.font='10px sans-serif';ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText('示意',r,ch-2);}
  mEl.addEventListener('input',draw);dEl.addEventListener('input',draw);window.addEventListener('resize',resize);resize();
})();
