(function(){
  var cv=document.getElementById('w03-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  var NS=20;                                    // 第 5 个滑块＝其余人口，平均分成 20 个小群体
  var IX=['民族','语言','宗教'];
  // Alesina 等 2003 年数据（约 2000 年前后）：[中文名, 民族, 语言, 宗教]
  var PR=[['韩国',0.0020,0.0021,0.6604],['中国',0.1538,0.1327,0.6643],['印度',0.4182,0.8069,0.3260],['美国',0.4901,0.2514,0.8241],
    ['瑞士',0.5314,0.5441,0.6083],['尼日利亚',0.8505,0.8503,0.7421],['索马里',0.8117,0.0326,0.0028]];
  var sl=[],k,ix=0,pr=-1;for(k=1;k<=5;k++)sl.push(document.getElementById('w03-s'+k));
  function shares(){var v=sl.map(function(e){return +e.value;}),t=v.reduce(function(a,b){return a+b;},0);if(t<=0){v=[100,0,0,0,0];t=100;}return v.map(function(x){return x/t;});}
  function sumsq(s){return s[0]*s[0]+s[1]*s[1]+s[2]*s[2]+s[3]*s[3]+s[4]*s[4]/NS;}
  // 预设：沿一条从「一个群体」到「很多群体」的路径，二分出与公布值相同的 F（份额是示意，F 是真的）
  function path(t){return [100-92*t,30*t,20*t,12*t,100*t*t];}
  function fitF(F){var lo=0,hi=1,i,v,s,tot;for(i=0;i<40;i++){var m=(lo+hi)/2;v=path(m);tot=v.reduce(function(a,b){return a+b;},0);s=v.map(function(x){return x/tot;});if(1-sumsq(s)<F)lo=m;else hi=m;}
    v=path((lo+hi)/2);return v.map(function(x){return Math.round(x*10)/10;});}
  function verdict(F){return F<0.2?'几乎是一个群体':(F<0.5?'一个大群体加少数':(F<0.75?'几个大群体并存':'高度多元'));}
  function hFor(w){return w<520?250:220;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  var COL=['#7c3aed','#2563eb','#0d9488','#d97706','#94a3b8'];
  function draw(){var s=shares(),S=sumsq(s),F=1-S,big=Math.max(s[0],s[1],s[2],s[3],s[4]/NS);
    for(k=0;k<5;k++)document.getElementById('w03-s'+(k+1)+'-v').textContent=Math.round(s[k]*100)+'%';
    for(k=0;k<3;k++)document.getElementById('w03-i'+k).setAttribute('aria-pressed',k===ix?'true':'false');
    for(k=0;k<PR.length;k++)document.getElementById('w03-p'+k).setAttribute('aria-pressed',k===pr?'true':'false');
    document.getElementById('w03-f').textContent=F.toFixed(2);
    document.getElementById('w03-n').textContent=(1/S).toFixed(1);
    document.getElementById('w03-big').textContent=Math.round(big*100)+'%';
    document.getElementById('w03-v').textContent=verdict(F);
    var note='随便抽两个人，属于不同'+IX[ix]+'群体的概率是 '+F.toFixed(2)+'；相当于 '+(1/S).toFixed(1)+' 个一样大的群体。';
    if(pr>=0){var p=PR[pr];note+=p[0]+'的'+IX[ix]+'分化指数公布值为 '+p[ix+1].toFixed(2)+'（约 2000 年前后的数据，份额为示意）。';
      if(pr===6)note+='索马里的民族指数很高、语言和宗教却几乎为零：分开人群的是氏族，而不是语言或信仰。';
      if(pr===4||pr===5)note+='瑞士和尼日利亚的指数都高：这是一个读数，不是好坏的判决。';}
    document.getElementById('w03-note').textContent=note;
    if(!cw)return;ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var l=14,r=cw-14,y0=26,bh=34;ctx.font='11px sans-serif';ctx.textBaseline='bottom';ctx.fillStyle='#334155';ctx.textAlign='left';ctx.fillText('人口构成（示意）',l,y0-4);
    var x=l;for(k=0;k<5;k++){var w=(r-l)*s[k];if(k<4){ctx.fillStyle=COL[k];ctx.fillRect(x,y0,w,bh);}
      else{for(var j=0;j<NS;j++){ctx.fillStyle=j%2?'#cbd5e1':'#94a3b8';ctx.fillRect(x+w*j/NS,y0,w/NS+0.3,bh);}}x+=w;}
    ctx.strokeStyle='#475569';ctx.lineWidth=1;ctx.strokeRect(l,y0,r-l,bh);
    // 0–1 刻度
    var sy=y0+bh+56;ctx.strokeStyle='#64748b';ctx.beginPath();ctx.moveTo(l,sy);ctx.lineTo(r,sy);ctx.stroke();
    ctx.fillStyle='#64748b';ctx.textBaseline='top';ctx.textAlign='center';
    [0,0.25,0.5,0.75,1].forEach(function(v){var xx=l+(r-l)*v;ctx.beginPath();ctx.moveTo(xx,sy-3);ctx.lineTo(xx,sy+3);ctx.stroke();ctx.fillText(String(v),xx,sy+5);});
    ctx.textAlign='left';ctx.fillText(IX[ix]+'分化指数 F',l,sy+20);
    // 预设国家的公布值
    var pts=PR.map(function(p,i){return {x:l+(r-l)*p[ix+1],t:p[0],i:i};}).sort(function(a,b){return a.x-b.x;});
    var lastUp=-99,lastDn=-99;ctx.font=(cw<520?'10px':'11px')+' sans-serif';
    pts.forEach(function(p){var tw=ctx.measureText(p.t).width,up=(p.x-tw/2>lastUp+4);ctx.fillStyle=p.i===pr?'#dc2626':'#334155';
      ctx.beginPath();ctx.moveTo(p.x,sy);ctx.lineTo(p.x,up?sy-12:sy+34);ctx.strokeStyle=ctx.fillStyle;ctx.stroke();
      var tx=Math.max(l+tw/2,Math.min(r-tw/2,p.x));ctx.textAlign='center';
      if(up){ctx.textBaseline='bottom';ctx.fillText(p.t,tx,sy-13);lastUp=tx+tw/2;}else{ctx.textBaseline='top';ctx.fillText(p.t,tx,sy+35);lastDn=tx+tw/2;}});
    // 当前 F
    var fx=l+(r-l)*F;ctx.fillStyle='#7c3aed';ctx.beginPath();ctx.moveTo(fx,sy-2);ctx.lineTo(fx-7,sy-14);ctx.lineTo(fx+7,sy-14);ctx.closePath();ctx.fill();
    ctx.font='bold 11px sans-serif';ctx.textBaseline='bottom';ctx.textAlign=fx>r-40?'right':(fx<l+40?'left':'center');ctx.fillText('你：'+F.toFixed(2),fx,sy-30);
    ctx.font='10px sans-serif';ctx.fillStyle='#64748b';ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText('示意',r,ch-2);}
  sl.forEach(function(e){e.addEventListener('input',function(){pr=-1;draw();});});
  for(k=0;k<3;k++)(function(k){document.getElementById('w03-i'+k).addEventListener('click',function(){ix=k;if(pr>=0)load(pr);else draw();});})(k);
  function load(i){pr=i;var v=fitF(PR[i][ix+1]);for(var j=0;j<5;j++)sl[j].value=v[j];draw();}
  for(k=0;k<PR.length;k++)(function(k){document.getElementById('w03-p'+k).addEventListener('click',function(){load(k);});})(k);
  window.addEventListener('resize',resize);resize();
})();
