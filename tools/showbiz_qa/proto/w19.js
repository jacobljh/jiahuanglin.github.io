// w19（万元，示意）: 同样一亿分钟，三条路。数字都从前面的模型搬来。
// 综艺（00）: 每分钟 6.67 厘（千次价 20 × 20 条 ÷ 60）→ 一亿分钟收 66.7；一季 5000 万、1080 分钟，平均 v 万人在看 → 摊到一亿分钟 = 5000/(1080·v)·1e4；镜头前的人占成本 37.5%（三成半到四成取中）。
// 直播间（15）: 假设每看一分钟下单一元 → 喊出来 10000；佣金两成、说话的人拿一半、退货 r、买流量 t。
// 短剧（18）: 第 18 课「三十万一部、一个月十部」的整月平均账，进账 3021 ≈ 每分钟付三角。
const w15=require('./w15.js'),w18=require('./w18.js');
function f(v,r,t,R){
 const inc=1e8*20/1000*20/60/1e4,cost=5000/(1080*v)*1e4,cast=cost*.375;
 const b=w15(r,.2,t,.5,0),c=w18(30,10,.15,R);
 return{A:{head:inc,cost,cast,left:inc-cost,castPer:cast/inc*100,leftPer:(inc-cost)/inc*100},
  B:{head:10000,back:10000-b.N,maker:b.N-b.com,tra:b.tra,host:b.host,left:b.agent,hostPer:b.host/100},
  C:{head:c.inc,reach:c.reach,shoot:c.shoot,left:c.profit,reachPer:c.reach/c.inc*100,shootPer:c.shoot/c.inc*100,leftPer:c.profit/c.inc*100}};}
module.exports=f;
if(require.main===module){
 const r2=(k,x)=>typeof x==='number'?+x.toFixed(2):x;
 for(const [n,a] of Object.entries({默认:[1000,.3,.08,1.4],找上门:[1000,.3,.02,1.4],综艺少人:[500,.3,.08,1.4],回得少:[1000,.3,.08,1.2]}))console.log(n,JSON.stringify(f(...a),r2));
 // 稳不稳：滑块全范围里，喊出来的次序变不变；直播间剩得最少的占几成
 let N=0,ord=0,least=0,most=0,who={A:0,B:0,C:0};
 for(let v=300;v<=2000;v+=100)for(let r=10;r<=60;r+=5)for(let t=0;t<=20;t++)for(let R=1.1;R<1.601;R+=.05){const q=f(v,r/100,t/100,R);N++;
  if(q.A.head<q.C.head&&q.C.head<q.B.head)ord++;const L=[['A',q.A.left],['B',q.B.left],['C',q.C.left]].sort((a,b)=>a[1]-b[1]);who[L[0][0]]++;if(L[2][0]==='B')most++;}
 console.log({N,ord:ord/N,least:who.B/N,A:who.A/N,C:who.C/N,most:most/N});
 for(const t of [5,6,6.7,6.8,7,8])console.log('t',t,f(1000,.3,t/100,1.4).B.left.toFixed(1));
 for(const R of [1.1,1.2,1.25,1.3,1.35,1.4,1.5,1.6])console.log('R',R,f(1000,.3,.08,R).C.head.toFixed(0),f(1000,.3,.08,R).C.left.toFixed(1),f(1000,.3,.08,R).C.shootPer.toFixed(1));
 for(const v of [300,600,694,700,2000])console.log('v',v,f(v,.3,.08,1.4).A.left.toFixed(1),f(v,.3,.08,1.4).A.castPer.toFixed(1));
}
