// 第 12 课模型（示意）：S=12000 座；票价 P 时想买的人 Q=A(1−P/M)，M=2000；票在想买的人里随机落（抢票）。
// free：可自由转手（无摩擦）→ 二手价 R 使「还能来、出价≥R」的人数 = S；bind：实名不退不转 → 临时来不了的比例 c 变空座；back：原价退回再卖
const S=12000,M=2000;
function run(P,A,c,rule){const Q=Math.max(0,A*(1-P/M)),sold=Math.min(S,Q),miss=Q-sold,rev=P*sold/1e4;
 let R=null,moved=0,gap=0,empty=S-sold;
 if(rule==='free'){if(Q-c*sold>S){R=M-S*(M-P)/(Q-c*S);moved=S-(1-c)*S*(M-R)/(M-P);gap=moved*(R-P)/1e4}else empty=Math.max(0,S-(Q-c*sold))}
 else if(rule==='bind')empty+=c*sold;else empty+=Math.max(0,c*sold-miss);
 return{Q,sold,miss,rev,R,moved,gap,empty}}
module.exports=run;
if(require.main===module){for(const a of [[600,40000,0,'free'],[1000,40000,0,'free'],[1400,40000,0,'free'],[1600,40000,0,'free'],[600,40000,.1,'free'],[600,40000,.1,'bind'],[600,40000,.1,'back'],[600,60000,0,'free'],[1400,24000,0,'free'],[600,24000,0,'free']])console.log(a.join(' '),JSON.stringify(run(...a)));
// 抢到票的人平均肯出 (P+M)/2；自由转手以后，进场的人平均肯出 (R+M)/2
console.log('avg',(600+2000)/2,(1400+2000)/2);}
