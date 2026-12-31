// r31.js — 两部亚马逊剧：价值 =（首次观看 + 留下比例×美国观众）× 月数 × 8.25 + 广告×美国观众。万人、万美元
'use strict';
const S={high:{v:800,n:115,c:7200},girls:{v:160,n:5.2,c:8100}},FEE=99/12;
const val=(s,m,k,a)=>(s.n+k*s.v)*m*FEE+a*s.v, be=(s,k,a)=>(s.c-a*s.v)/((s.n+k*s.v)*FEE);
for(const [t,m,k1,k2,a] of [['start',12,0,0,0],['6mo',6,0,0,0],['half',12,0,.5,0],['ad5',12,0,0,5],['same 10%',12,.1,.1,0]])
 console.log(t,'high',val(S.high,m,k1,a).toFixed(0),(val(S.high,m,k1,a)-7200).toFixed(0),be(S.high,k1,a).toFixed(1),'girls',val(S.girls,m,k2,a).toFixed(0),(val(S.girls,m,k2,a)-8100).toFixed(0),be(S.girls,k2,a).toFixed(1));
console.log('ratios',800/160,115/5.2,7200/115,8100/5.2,(8100/5.2)/(7200/115));
const need=8100/99-5.2;console.log('girls need stay',need,need/160, 'at 6mo',8100/49.5-5.2,'24mo',8100/198-5.2);
console.log('grand tour',7800/160,7800/160/8.25);
