// 课 32：需求 q=(100−P)/100×1000 万人，多坐一人成本为零。c=每位观众的爆米花净收入，s=片方分成。示意。逐格搜索核对解析解。
'use strict';
const Q=P=>Math.max(0,100-P)*10; // 万人
function wholesale(c){const W=(100+c)/2,P=(100+W-c)/2,q=Q(P);return {P,q,film:W*q,cin:(P-W+c)*q,W};}
function merged(c){const P=(100-c)/2,q=Q(P);return {P,q,tot:(P+c)*q};}
function share(c,s){const P=Math.max(0,(100-c/(1-s))/2),q=Q(P);return {P,q,film:s*P*q,cin:((1-s)*P+c)*q};}
const f=o=>JSON.stringify(o,(k,v)=>typeof v=='number'?+v.toFixed(1):v);
for(const c of [0,20]){const w=wholesale(c);console.log('c',c,'批发',f(w),'合计',f(w.film+w.cin),'| 合并',f(merged(c)));for(const s of [.43,.5,.6,.75]){const x=share(c,s);console.log('  分账',s,f(x),'合计',f(x.film+x.cin));}}
// 网格核对
for(const c of [0,20]){let best=[-1];for(let W=0;W<=100;W+=.5){let b=[-1];for(let P=0;P<=100;P+=.25){const v=(P-W+c)*Q(P);if(v>b[0]+1e-9)b=[v,P];}const film=W*Q(b[1]);if(film>best[0]+1e-9)best=[film,W,b[1]];}console.log('网格批发 c',c,best);
let m=[-1],a=[-1];for(let P=0;P<=100;P+=.1){const v=(P+c)*Q(P);if(v>m[0]+1e-9)m=[v,P];const z=(.5*P+c)*Q(P);if(z>a[0]+1e-9)a=[z,P];}console.log(' 网格合并',m,'网格分账.5',a);}
console.log('share 2025',(21.70+6.47).toFixed(2),'2026',(7.41+6.00).toFixed(2));
