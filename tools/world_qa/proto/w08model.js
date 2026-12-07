// w08 model prototype: monsoon windows + through vs relay ships
var MS=[0,31,59,90,120,151,181,212,243,273,304,334];
var WIN={S:[304,90],W:[297,46],E:[134,297],N:[151,273]};
function valid(t,w,D){var y=Math.floor(t/365),s=WIN[w][0],e=WIN[w][1],k,a,b;
  for(k=-1;k<=0;k++){a=(y+k)*365+s;b=(e>s)?(y+k)*365+e:(y+k+1)*365+e;if(e>s&&k<0)continue;if(t>=a&&t+D<=b)return true;}
  if(e>s){a=y*365+s;b=y*365+e;return t>=a&&t+D<=b;}return false;}
function next(t,w,D){for(var k=t;k<t+1200;k++)if(valid(k,w,D))return k;return -1;}
function sim(M,D){var t0=MS[M-1],d1=next(t0,'S',D),a1=d1+D,d2=next(a1,'W',D),a2=d2+D,d3=next(a2,'E',D),a3=d3+D,d4=next(a3,'N',D),a4=d4+D,n1=next(a4,'S',D);
  var e1=d1,f=next(e1+D,'N',D),en=next(f+D,'S',D);
  return {home:d1-t0,sw:(d2-a1)+(d4-a3),india:d3-a2,rt:a4-d1,cyc:n1-d1,relayRt:f+D-e1,relayCyc:en-e1};}
[[12,40],[12,30],[12,20],[11,20],[11,40],[1,40],[2,40],[4,60],[12,60],[11,10]].forEach(function(p){var r=sim(p[0],p[1]);
  console.log('M='+p[0]+' D='+p[1],'home',r.home,'straitWait',r.sw,(r.sw/30.44).toFixed(1)+'mo','india',r.india,'thruRT',(r.rt/30.44).toFixed(1),'thruCyc',(r.cyc/30.44).toFixed(1),'trips/yr',(365/r.cyc).toFixed(2),'relayRT',(r.relayRt/30.44).toFixed(1),'relayCyc',(r.relayCyc/30.44).toFixed(1));});
