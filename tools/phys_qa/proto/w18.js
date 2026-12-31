// w18.js — 课 18 原型与算术。Run: node tools/phys_qa/proto/w18.js
// 链条（一行一节，因为…所以必须问…）
// 一 因为星够不着、只有光来，所以必须问：一个光子总共能带什么？→ 方向、能量、时间、偏振，再加数目（19–28 课的地图）
// 二 因为清单里最简单的是方向，所以先问：只有方向能读出什么？→ 夹角，读不出远近 → 天球 = 缺了距离剩下的样子
// 三 因为方向会随时间变，所以加上时间：所有星绕同一点转，15°/h → 可「天转」和「地转」给出一模一样的方向
// 四 因为看天分不出谁在转，所以必须找一个不看天的实验 → 傅科摆，转速 15.04°/h × sinφ → 地在转，而且转速认得纬度
// 五 因为摆的转速只跟纬度有关，轴和竖直方向的夹角就是关键，所以问：星空自己能不能直接给出纬度？→ 天极高度 = 纬度，中天高度 = 90° − |φ − δ|
// 六 动手：把 φ、δ、日子放进同一条式子；看见「最高的时刻」天天往前挪
// 七 因为挪动说不通「一天转一圈」，所以必须问：地球一天到底转多少？→ 约 361°，恒星日短 3.93 分钟，一年多一圈
// 八 因为方向和时间都用上了，天上还是大片「空」的，所以问：那里真的没有星吗？→ 135 个光子/0.1 s：看不见是来得太稀 → 19
'use strict';
const D=Math.PI/180,P=(...a)=>console.log(...a);
const SID=23+56/60+4.0905/3600, RATE=360/SID;               // FACTS 18 恒星日
P('sidereal h',SID.toFixed(5),'rate',RATE.toFixed(4),'deg/h');
P('per day extra deg',(360/365.2422).toFixed(4),'total/day',(360+360/365.2422).toFixed(2),'min',(360/365.2422/RATE*60).toFixed(3),'(24-SID)min',((24-SID)*60).toFixed(3));
P('30 d (min)',(30*(24-SID)*60).toFixed(1),' 15 d',(15*(24-SID)*60).toFixed(1),' 90 d',(90*(24-SID)).toFixed(2),'h  365.24 d',(365.2422*(24-SID)).toFixed(2),'h');
P('--foucault'); for(const [n,f] of [['LA',34.11],['Beijing',39.91],['pole',90],['Singapore',1.28],['30',30]]){const r=RATE*Math.sin(f*D);P(n,'sin',Math.sin(f*D).toFixed(4),'deg/h',r.toFixed(3),'period h',(360/r).toFixed(2));}
P('Paris 11.3 deg/h -> lat',(Math.asin(11.3/RATE)/D).toFixed(1),' period',(360/11.3).toFixed(1));
P('pendulum 12.2 m T',(2*Math.PI*Math.sqrt(12.2/9.8)).toFixed(2),'s; turn per swing deg',(RATE*Math.sin(34.11*D)/3600*7.01).toFixed(4),'10 min',(RATE*Math.sin(34.11*D)/6).toFixed(2));
P('angles: 1cm subtends 1" at m',(0.01*206264.8).toFixed(0),' fist 10cm/60cm deg',(Math.atan(.1/.6)/D).toFixed(1),' moon 31\' deg',(31/60).toFixed(3));
// ---- widget model
function calc(phi,dec,day){const s=Math.sin(phi*D)*Math.sin(dec*D),c=Math.cos(phi*D)*Math.cos(dec*D);
  const alt=H=>Math.asin(Math.max(-1,Math.min(1,s+c*Math.cos(H*D))))/D;const mx=alt(0),mn=alt(180);
  let up=mn>=0?24:mx<=0?0:2*Math.acos(-s/c)/D/RATE;
  let tr=12-day*(24-SID);              // 中天时刻，从正午起算的小时数（12 = 午夜）
  tr=((tr%SID)+SID)%SID; let dark=0;const N=720;for(let i=0;i<N;i++){const t=6+12*(i+.5)/N;if(alt((t-tr)*RATE)>0)dark+=12/N;}
  return {mx,mn,up,tr,dark,clock:(tr+12)%24};}
const show=(n,...a)=>{const r=calc(...a);P(n,'max',r.mx.toFixed(1),'min',r.mn.toFixed(1),'up',r.up.toFixed(1),'dark',r.dark.toFixed(1),'clock',Math.floor(r.clock)+':'+String(Math.round(r.clock%1*60)).padStart(2,'0'));};
const S={polaris:89.37,vega:38.78,sirius:-16.72,canopus:-52.70},C={bj:39.91,gz:23.13,sh:31.23,sg:1.28,syd:-33.87,la:34.11};
show('bj polaris 0',C.bj,S.polaris,0);show('bj canopus',C.bj,S.canopus,0);show('gz canopus',C.gz,S.canopus,0);show('sh canopus',C.sh,S.canopus,0);
show('bj sirius 0',C.bj,S.sirius,0);show('bj sirius 90',C.bj,S.sirius,90);show('bj sirius 183',C.bj,S.sirius,183);show('syd sirius',C.syd,S.sirius,0);show('syd polaris',C.syd,S.polaris,0);show('bj vega',C.bj,S.vega,0);show('la polaris',C.la,S.polaris,0);
P('dec limit Beijing',C.bj-90,' always up dec >',90-C.bj);
P('--mags'); P('1 mag',(100**.2).toFixed(3),' sun/moon 14 mag',(10**(.4*14)).toExponential(2));
const F0=8.8e5,A=Math.PI*.35**2;P('pupil cm2',A.toFixed(4),'mag0/s',(F0*A).toExponential(3),'mag6/s',(F0*A*10**-2.4).toFixed(0),'per .1s',(F0*A*10**-2.4*.1).toFixed(0),'mag 11 per .1s',(F0*A*10**-4.4*.1).toFixed(2));
