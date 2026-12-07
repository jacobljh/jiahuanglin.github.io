(function(){
  var cv=document.getElementById('w26-canvas'); if(!cv) return;
  var ctx=cv.getContext('2d');
  // 站点：示意图上的格子（附录 A，与第 00、02 课同一张图）
  var ST={4:['中国',8,1],5:['朝鲜半岛',9,1],6:['日本',10,1],8:['东南亚海岛',9,3],9:['南亚',7,2],12:['阿拉伯',5,3],14:['埃及北非',4,2],15:['土耳其',5,1],17:['俄罗斯',6,0],19:['西欧',3,0],20:['中美加勒比',1,2],21:['南美',2,4],22:['西非',3,3],23:['中东南非',4,4],24:['北美',1,1],25:['大洋洲',10,4]};
  // 发牌：每站按本课程手牌打的分（0–3，示意，可争论）：[热, 河, 海, 墙, 邻]
  var HAND={4:[1,3,2,2,3],5:[1,1,2,1,3],6:[1,1,3,3,1],8:[3,1,3,2,1],9:[3,3,2,2,2],12:[2,0,2,2,1],14:[2,3,2,2,2],15:[1,1,3,1,3],17:[0,2,1,0,3],19:[1,2,3,1,2],20:[3,1,3,1,2],21:[2,2,2,2,0],22:[3,2,2,1,1],23:[2,2,1,2,1],24:[1,3,3,3,0],25:[2,1,3,3,0]};
  // 出牌：第 00 课的年代表 [农, 马, 经, 船, 旗]（负数＝公元前；null＝没有到过）
  var PLAY={4:[-8300,1271,50,1842,1912],5:[-3500,1231,372,1905,1948],6:[-1000,null,538,null,1868],8:[-2200,null,1297,1511,1945],9:[-7000,1206,-500,1510,1947],12:[-2500,null,622,1820,1932],14:[-5500,null,100,1830,1922],15:[-8500,1071,50,null,1923],17:[-6000,1237,988,null,1922],19:[-5500,451,496,1607,1789],20:[-6700,null,1519,1492,1804],21:[-8000,null,1532,1500,1810],22:[-2800,null,800,1482,1957],23:[-1000,null,330,1505,1960],24:[-3000,null,1565,1565,1776],25:[-5000,null,1820,1788,1901]};
  var PS=[3000,500,800,200,60];                 // 每张牌「差多少年算完全不同」
  // 国家：[代码, 名称, 站, 内陆国, 2024 人均 GDP 美元（世界银行；朝鲜为估算）, V-Dem 2025 年数据（2026 年报告表 1）：0 封闭专制、1 选举专制、2 选举民主、3 自由民主]
  var C=[['CHN','中国',4,0,13293,0],['KOR','韩国',5,0,36239,3],['PRK','朝鲜',5,0,1300,0],['JPN','日本',6,0,33797,3],
    ['SGP','新加坡',8,0,94897,1],['IDN','印度尼西亚',8,0,4925,1],['IND','印度',9,0,2592,1],['NPL','尼泊尔',9,1,1460,2],
    ['SAU','沙特阿拉伯',12,0,35528,0],['EGY','埃及',14,0,3338,1],['TUR','土耳其',15,0,15893,1],['RUS','俄罗斯',17,0,14962,1],
    ['DEU','德国',19,0,56104,3],['GBR','英国',19,0,53341,2],['CHE','瑞士',19,1,107702,3],['MEX','墨西哥',20,0,13988,1],
    ['HTI','海地',20,0,2060,0],['DOM','多米尼加',20,0,10876,2],['CRI','哥斯达黎加',20,0,18853,3],['NIC','尼加拉瓜',20,0,2848,1],
    ['BRA','巴西',21,0,10311,2],['ARG','阿根廷',21,0,13970,2],['NGA','尼日利亚',22,0,1084,2],['ETH','埃塞俄比亚',23,1,1134,1],
    ['ZAF','南非',23,0,6267,2],['BWA','博茨瓦纳',23,1,7650,2],['ZMB','赞比亚',23,1,1187,1],['ZWE','津巴布韦',23,1,2496,1],
    ['USA','美国',24,0,86170,2],['CAN','加拿大',24,0,55016,2],['AUS','澳大利亚',25,0,64610,3]];
  var VD=['封闭专制','选举专制','选举民主','自由民主'];
  function hand(i){var h=HAND[C[i][2]].slice();if(C[i][3])h[2]=0;return h;}
  function dHand(i,j){var a=hand(i),b=hand(j),s=0;for(var k=0;k<5;k++)s+=Math.abs(a[k]-b[k])/3;return s/5;}
  function dPlay(i,j){var a=PLAY[C[i][2]],b=PLAY[C[j][2]],s=0;for(var k=0;k<5;k++){var x=a[k],y=b[k];
      s+=(x===null&&y===null)?0:((x===null||y===null)?1:Math.min(1,Math.abs(x-y)/PS[k]));}return s/5;}
  function dBoard(i,j){var gi=Math.min(1,Math.abs(Math.log(C[i][4]/C[j][4]))/Math.log(50));
    if(C[i][5]===null||C[j][5]===null)return gi;return 0.5*gi+0.5*Math.abs(C[i][5]-C[j][5])/3;}
  var sel=16,w=[1,1,1];
  function rank(i,ww){var out=[],j,tot=ww[0]+ww[1]+ww[2]||1;for(j=0;j<C.length;j++)if(j!==i){
      var p=[ww[0]*dHand(i,j)/tot,ww[1]*dPlay(i,j)/tot,ww[2]*dBoard(i,j)/tot];out.push({j:j,p:p,d:p[0]+p[1]+p[2]});}
    out.sort(function(a,b){return a.d-b.d||a.j-b.j;});return out;}
  function pct(d){return Math.round(100*(1-d));}
  function best(i,ww){var r=rank(i,ww),out=[];for(var n=0;n<r.length&&r[n].d<=r[0].d+1e-9;n++)out.push(r[n].j);return out;}
  function names(js){return js.length===1?C[js[0]][1]:js.slice(0,2).map(function(j){return C[j][1];}).join('、')+(js.length>2?' 等 '+js.length+' 国并列':' 并列');}
  function hFor(cw){return cw<560?560:330;}
  var cw=0,ch=0;
  function resize(){var r=cv.getBoundingClientRect(),dpr=window.devicePixelRatio||1;cw=Math.max(280,r.width||cv.clientWidth||640);ch=hFor(cw);
    cv.width=Math.round(cw*dpr);cv.height=Math.round(ch*dpr);cv.style.height=ch+'px';ctx.setTransform(dpr,0,0,dpr,0,0);draw();}
  var PRE=[[1,0,0],[0,1,0],[0,0,1],[1,1,1]],QI=[16,1,25,14,4];
  function draw(){var i,k,el;
    w=[+document.getElementById('w26-wh').value,+document.getElementById('w26-wp').value,+document.getElementById('w26-wb').value];
    document.getElementById('w26-wh-v').textContent=w[0];document.getElementById('w26-wp-v').textContent=w[1];document.getElementById('w26-wb-v').textContent=w[2];
    for(k=0;k<5;k++){el=document.getElementById('w26-q'+k);if(el)el.setAttribute('aria-pressed',QI[k]===sel?'true':'false');}
    for(k=0;k<4;k++){el=document.getElementById('w26-p'+k);if(el)el.setAttribute('aria-pressed',(PRE[k][0]===w[0]&&PRE[k][1]===w[1]&&PRE[k][2]===w[2])?'true':'false');}
    var r=rank(sel,w),top=r[0],only=best(sel,[1,0,0]),board=best(sel,[0,0,1]);
    var none=(w[0]+w[1]+w[2])===0;
    document.getElementById('w26-near').textContent=none?'—':C[top.j][1];
    document.getElementById('w26-sim').textContent=none?'—':pct(top.d)+'%';
    var same=only.indexOf(top.j)>=0&&board.indexOf(top.j)>=0;
    var chg=none?'—':(same?'没变：只看发牌、只看牌面也都选它':'变了：只看发牌是'+names(only)+'；只看牌面是'+names(board));
    document.getElementById('w26-chg').textContent=chg;
    var far=-1,fd=-1;for(i=0;i<C.length;i++)if(i!==sel&&dHand(sel,i)===0&&dPlay(sel,i)===0&&dBoard(sel,i)>fd){fd=dBoard(sel,i);far=i;}
    document.getElementById('w26-far').textContent=far<0?'—（同一手牌的只有它）':C[far][1]+'（牌面只像 '+pct(fd)+'%）';
    var c=C[sel],h=hand(sel);
    document.getElementById('w26-card').textContent=c[1]+'｜发牌（热河海墙邻）'+h.join('-')+(c[3]?'，内陆国':'')+'｜出牌：'+ST[c[2]][0]+'站｜牌面：人均 GDP '+c[4].toLocaleString('en-US')+' 美元'+(c[0]==='PRK'?'（估算）':'')+'，'+(c[5]===null?'政体未核':VD[c[5]]);
    var note=none?'三个权重都是 0：没有读任何一层，也就谈不上像不像。':
      '按现在的权重，最像'+c[1]+'的三个是：'+r.slice(0,3).map(function(o){return C[o.j][1]+'（'+pct(o.d)+'%）';}).join('、')+'。';
    if(!none&&!same)note+='只看发牌，最像的是'+names(only)+'；只看牌面，最像的是'+names(board)+'——「像」取决于你读哪一层。';
    document.getElementById('w26-note').textContent=note;
    if(!cw)return;
    ctx.fillStyle='#f8fafc';ctx.fillRect(0,0,cw,ch);
    var narrow=cw<560,gx=10,gy=24,gw=narrow?cw-20:Math.min(cw*0.56,cw-250),gh=narrow?230:ch-50;
    var tw=gw/11,th=gh/5;
    ctx.font='11px sans-serif';ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.fillStyle='#334155';ctx.fillText(narrow?'站点示意图（不是地图）':'站点示意图（第 00 课同一张图，不是地图）',gx,15);ctx.textBaseline='top';
    for(var s in ST){var t=ST[s];ctx.fillStyle='#e2e8f0';ctx.fillRect(gx+t[1]*tw+1,gy+t[2]*th+1,tw-2,th-2);
      ctx.fillStyle='#64748b';ctx.font='9px sans-serif';ctx.textAlign='center';ctx.fillText(narrow?s:t[0],gx+(t[1]+0.5)*tw,gy+t[2]*th+3);}
    // 每站的国家点
    var pos={},cnt={};C.forEach(function(q,ii){cnt[q[2]]=(cnt[q[2]]||0)+1;});var idx={};
    C.forEach(function(q,ii){var t=ST[q[2]],n=cnt[q[2]],m=idx[q[2]]=(idx[q[2]]||0)+1;var cols=Math.min(n,3),row=Math.floor((m-1)/3),col=(m-1)%3;
      pos[ii]=[gx+t[1]*tw+tw*(col+1)/(cols+1),gy+t[2]*th+th*(0.5+0.22*row)];});
    var near=r.slice(0,3).map(function(o){return o.j;});
    ctx.lineWidth=1.5;ctx.strokeStyle='#2563eb';
    if(!none)near.forEach(function(j){ctx.beginPath();ctx.moveTo(pos[sel][0],pos[sel][1]);ctx.lineTo(pos[j][0],pos[j][1]);ctx.stroke();});
    C.forEach(function(q,ii){var p=pos[ii],isS=ii===sel,isN=!none&&near.indexOf(ii)>=0;ctx.fillStyle=isS?'#dc2626':(isN?'#2563eb':'#94a3b8');
      ctx.beginPath();ctx.arc(p[0],p[1],isS?5:(isN?4:2.5),0,6.283);ctx.fill();});
    if(!none)near.forEach(function(j,n){var p=pos[j];ctx.fillStyle='#1e3a8a';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.textBaseline='bottom';ctx.fillText(String(n+1),p[0],p[1]-5);});
    // 右侧（窄屏在下方）：前 6 名，按层拆开的距离
    var bx=narrow?10:gx+gw+16,by=narrow?gy+gh+26:28,bw=narrow?cw-20:cw-bx-10,lab=64,rows=6,rh=narrow?(ch-by-30)/rows:(ch-by-30)/rows;
    ctx.fillStyle='#334155';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.textBaseline='alphabetic';ctx.fillText('离'+c[1]+'多远（越短越像）',bx,by-6);
    var COL=['#d97706','#16a34a','#2563eb'];
    r.slice(0,rows).forEach(function(o,n){var y=by+n*rh,x0=bx+lab,L=bw-lab-40,x=x0;
      ctx.fillStyle='#0f172a';ctx.font='11px sans-serif';ctx.textAlign='right';ctx.textBaseline='middle';ctx.fillText(C[o.j][1],x0-6,y+rh/2);
      for(var k2=0;k2<3;k2++){var ww2=L*o.p[k2];ctx.fillStyle=COL[k2];ctx.fillRect(x,y+rh*0.2,ww2,rh*0.6);x+=ww2;}
      ctx.fillStyle='#475569';ctx.textAlign='left';ctx.fillText(none?'':pct(o.d)+'%',x+4,y+rh/2);});
    var ly=ch-12,lx=bx;['发牌','出牌','牌面'].forEach(function(t,k2){ctx.fillStyle=COL[k2];ctx.fillRect(lx,ly-5,10,10);ctx.fillStyle='#334155';ctx.font='10px sans-serif';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(t,lx+13,ly);lx+=48;});
    ctx.fillStyle='#64748b';ctx.font='10px sans-serif';ctx.textAlign='right';ctx.fillText('示意',cw-6,ly);}
  document.getElementById('w26-sel').addEventListener('change',function(e){sel=+e.target.value;draw();});
  ['wh','wp','wb'].forEach(function(id){document.getElementById('w26-'+id).addEventListener('input',draw);});
  for(var k=0;k<4;k++)(function(k){var el=document.getElementById('w26-p'+k);if(el)el.addEventListener('click',function(){document.getElementById('w26-wh').value=PRE[k][0];document.getElementById('w26-wp').value=PRE[k][1];document.getElementById('w26-wb').value=PRE[k][2];draw();});})(k);
  var Q=[['HTI',16],['KOR',1],['BWA',25],['CHE',14],['SGP',4]];
  Q.forEach(function(q,n){var el=document.getElementById('w26-q'+n);if(el)el.addEventListener('click',function(){sel=q[1];document.getElementById('w26-sel').value=String(q[1]);draw();});});
  window.addEventListener('resize',resize);resize();
})();
