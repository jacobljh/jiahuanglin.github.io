// 课 31：一部片在平台上的价值 = (拉来的新用户 + 因它没退订的人) × 多留月数 × 每人每月净收入 + 观众 × 每人广告收入。单位：万人、元、万元。全部示意。
'use strict';
const r=20,cost=8000,B={v:300,k:45,nw:10};
function val(v,k,nw,m,ad){return {nw:nw*m*r,keep:k*m*r,ad:v*ad,tot:(nw+k)*m*r+v*ad};}
function run(l,casual,k,m,ad){const A=val(casual+k,k,10,m,ad),b=val(B.v,B.k,B.nw,m,ad);console.log(l,'甲看',casual+k,'占比',(100*k/(casual+k)).toFixed(2)+'%','甲值',A.tot,'乙值',b.tot,'减成本',A.tot-cost,b.tot-cost,'每观众',(A.tot/(casual+k)).toFixed(1),(b.tot/B.v).toFixed(1));}
run('默认',2970,30,8,0);run('多2000万顺手看',4970,30,8,0);run('多留20万',2950,50,8,0);run('广告1元',2970,30,8,1);run('广告2元',2970,30,8,2);
console.log('打平所需留住人数',45,'打平广告',(8800-6400)/(3000-300));
// 退订
const c=0.046;console.log('平均停留',(1/c).toFixed(1),'一年后',(100*(1-c)**12).toFixed(1)+'%','降到4.1%',(1/0.041).toFixed(1));
// 雾港来信：院线 vs 成本加两成
const k=(1-.033-.05)*.43*.9;for(const g of [2,5.64,10])console.log('票房',g,'片方净',(g*k).toFixed(3),'减2亿',(g*k-2).toFixed(2));console.log('成本加两成',1.5*1.2);
console.log('Netflix 每小时',(24.8/97).toFixed(3));
