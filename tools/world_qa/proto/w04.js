(function(){
  var cv=document.getElementById('w04-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  var W=40,H=30,A=[W-1,0],B=[6,H-1];   // A = 黑河（东北角），B = 腾冲（西南），示意
  var tEl=document.getElementById('w04-th'),iEl=document.getElementById('w04-irr');
  function side(x,y){var dx=B[0]-A[0],dy=B[1]-A[1],L=Math.sqrt(dx*dx+dy*dy);return ((x-A[0])*dy-(y-A[1])*dx)/L;} // >0 = 线的东南侧
  function plateau(x,y){return side(x,y)<-3&&y>9&&x<22;}
  function irrigable(x,y){var ry=Math.round(10+3*Math.sin(x/5));if(y===ry&&x>3)return true;return (y===5||y===8)&&x>=2&&x<=15&&x%3!==0;}
  function rain(x,y){return 400*Math.exp(side(x,y)/6);}           // 年降水（mm），示意：沿线约 400 mm，向东南递增
  var cells=[],res={};
  function compute(){var T=+tEl.value,irr=+iEl.value/100,pop=0,popSE=0,a=0,aSE=0,farm=0,x,y;cells=[];
    for(y=0;y<H;y++)for(x=0;x<W;x++){var P=rain(x,y),hi=plateau(x,y),f=hi?0:Math.max(0,Math.min(1,(P-T)/600));
      if(!hi&&irrigable(x,y))f=Math.max(f,0.7*irr);
      var d=f>0?(0.5+4*f)*(P>1000?1.4:1):(hi?0.04:(P>120?0.2:0.01));
      cells.push({x:x,y:y,d:d,f:f,hi:hi,P:P});pop+=d;a++;if(side(x,y)>0){popSE+=d;aSE++;}if(f>0)farm++;}
    res={pop:popSE/pop,area:aSE/a,farm:farm/a,T:T,irr:irr};}
  function hFor(w){return w<560?Math.round(w*0.78)+44:Math.round(w*0.62)+30;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  function shade(d){var t=Math.min(1,d/5);var r=Math.round(254-t*(254-180)),g=Math.round(243-t*(243-83)),b=Math.round(199-t*(199-9));return 'rgb('+r+','+g+','+b+')';}
  function draw(){compute();document.getElementById('w04-th-v').textContent=res.T+' mm';document.getElementById('w04-irr-v').textContent=Math.round(res.irr*100)+'%';
    if(!cw)return;ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var narrow=cw<560,cs=Math.floor(Math.min((cw-20)/W,(ch-(narrow?44:30)-10)/H)),gx=Math.floor((cw-cs*W)/2),gy=8;
    cells.forEach(function(c){ctx.fillStyle=c.hi?'#e7e5e4':(c.d<0.05?'#f5f5f4':shade(c.d));ctx.fillRect(gx+c.x*cs,gy+c.y*cs,cs,cs);
      if(c.f>0&&c.P<res.T){ctx.fillStyle='rgba(8,145,178,0.55)';ctx.fillRect(gx+c.x*cs+cs*0.3,gy+c.y*cs+cs*0.3,cs*0.4,cs*0.4);}});
    // 门槛等雨线：rain = T 的格子边界
    ctx.strokeStyle='#16a34a';ctx.lineWidth=2;ctx.beginPath();var started=false;
    for(var yy=0;yy<H;yy++){for(var xx=W-1;xx>0;xx--){if(rain(xx,yy)>=res.T&&rain(xx-1,yy)<res.T){var px=gx+xx*cs,py=gy+yy*cs+cs/2;ctx[started?'lineTo':'moveTo'](px,py);started=true;break;}}}
    ctx.stroke();
    // 胡焕庸线
    ctx.strokeStyle='#dc2626';ctx.setLineDash([6,4]);ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(gx+(A[0]+1)*cs,gy+A[1]*cs);ctx.lineTo(gx+B[0]*cs,gy+(B[1]+1)*cs);ctx.stroke();ctx.setLineDash([]);
    ctx.font='11px sans-serif';ctx.fillStyle='#0f172a';ctx.textAlign='right';ctx.textBaseline='top';ctx.fillText('黑河',gx+W*cs-cs*2,gy+2);
    ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillText('腾冲',gx+B[0]*cs-4,gy+H*cs-2);
    ctx.fillStyle='#64748b';ctx.textAlign='left';ctx.textBaseline='top';ctx.fillText('西北',gx+4,gy+4);ctx.textAlign='right';ctx.textBaseline='bottom';ctx.fillStyle='#ffffff';ctx.fillText('东南',gx+W*cs-4,gy+H*cs-4);
    // legend
    var ly=gy+H*cs+10;ctx.textBaseline='middle';ctx.textAlign='left';ctx.font='11px sans-serif';
    var items=[['#dc2626','胡焕庸线（示意）','dash'],['#16a34a','门槛等雨线','line'],[shade(4),'人口越密颜色越深','box'],['rgba(8,145,178,0.55)','靠灌溉的绿洲','box']];
    items.forEach(function(it,i){var ix=gx+(narrow?(i%2)*Math.floor(cs*W/2):i*Math.floor(cs*W/4)),iy=ly+(narrow?Math.floor(i/2)*16:0);
      ctx.strokeStyle=it[0];ctx.fillStyle=it[0];if(it[2]==='box')ctx.fillRect(ix,iy-5,10,10);else{ctx.lineWidth=2;if(it[2]==='dash')ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(ix,iy);ctx.lineTo(ix+12,iy);ctx.stroke();ctx.setLineDash([]);}
      ctx.fillStyle='#334155';ctx.fillText(it[1],ix+16,iy);});
    document.getElementById('w04-pop').textContent=(res.pop*100).toFixed(1)+'%';
    document.getElementById('w04-area').textContent=(res.area*100).toFixed(0)+'%';
    document.getElementById('w04-farm').textContent=(res.farm*100).toFixed(0)+'%';
    document.getElementById('w04-nw').textContent=((1-res.pop)*100).toFixed(1)+'%';
    var note='农作物至少要 '+res.T+' mm 雨时，线东南用 '+(res.area*100).toFixed(0)+'% 的面积养着 '+(res.pop*100).toFixed(1)+'% 的人口（模型）。';
    note+=res.T<=320?'门槛降下来，雨养农业越过了这条线，西北的人口份额才升上去一些。':(res.T>=520?'门槛抬高，农区退到线的东南很远，可线两侧的人口比例几乎不动——人早就挤在雨多的一侧了。':'绿色的等雨线和红色的胡焕庸线几乎重合：这条人口线，本质上是一条降水线。');
    if(res.irr>0.5)note+=' 灌溉把河边和山脚的绿洲变成了线西北少数稠密的点。';
    document.getElementById('w04-note').textContent=note;}
  tEl.addEventListener('input',draw);iEl.addEventListener('input',draw);window.addEventListener('resize',resize);resize();
})();
