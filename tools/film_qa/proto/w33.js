// 课 33：自由进入 n=R/(F+m)。单位百万元；示意。好片：固定 5% 的概率。
'use strict';
for(const [F,m,R] of [[10,5,1500],[5,5,1500],[1,5,1500],[0.5,5,1500],[1,5,3000],[1,10,1500],[1,1,1500]]){const n=R/(F+m);console.log({F,m,R,n:+n.toFixed(1),mkt:(100*m/(F+m)).toFixed(1)+'%',per:+(R/n).toFixed(2),good:+(n*.05).toFixed(1)});}
// 雾港来信
const now=[3500,7200,2500,1800],ai=[3500,720,250,1800],s=a=>a.reduce((x,y)=>x+y,0);
console.log('制作',s(now),'→',s(ai),'总投入',s(now)+5000,'→',s(ai)+5000,((s(ai)+5000)/(s(now)+5000)).toFixed(3),'宣发占比',(5000/(s(now)+5000)).toFixed(3),(5000/(s(ai)+5000)).toFixed(3));
console.log('短剧',1055/221900);
