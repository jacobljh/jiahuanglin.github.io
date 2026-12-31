// 复核 31–33：只按课文的文字描述重写模型，用逐格搜索求最优，不抄课件代码。金额单位：万元；人数：万人。
'use strict';
const show=(l,o)=>console.log(l,JSON.stringify(o,(k,v)=>typeof v==='number'?+v.toFixed(3):v));
// 31：没有这部片，平台少收多少
const worth=(come,stay,months,fee,viewers,ad)=>(come+stay)*months*fee+viewers*ad;
show('31 起点',{甲:worth(10,30,8,20,3000,0),乙:worth(10,45,8,20,300,0)});
show('31 多2000万人看',{甲:worth(10,30,8,20,5000,0)});
show('31 多留20万',{甲:worth(10,50,8,20,3000,0)});
show('31 广告1元',{甲:worth(10,30,8,20,3000,1),乙:worth(10,45,8,20,300,1)});
let need=0;while(worth(10,30+need,8,20,3000,0)<worth(10,45,8,20,300,0))need++;show('31 追平乙还要留住',need);
let left=1000;for(let i=0;i<12;i++)left-=left*0.046;show('31 一年后剩',left);
show('31 自测',[worth(5,15,6,20,1000,0),worth(5,15,6,20,1000,1),worth(5,15,6,20,2000,1),0.1*5-0.9*1]);
// 一张 100 元的票逐刀切
let t=100;t-=3.3+5;t*=0.43;t-=t*0.10;const k=t/100;show('k',k);show('回本票房(亿)',2/k);
for(const g of [2,5.64,10])show('影院路线 票房'+g,g*k-2);show('成本加两成',1.5*1.2-1.5);
// 32：先让影院对每个批发价做最优反应，再让片方挑批发价
const come=P=>P>=100?0:1000-10*P;
function argmax(f,lo,hi,st){let b=-Infinity,x=lo;for(let i=0;lo+i*st<=hi+1e-9;i++){const v=f(lo+i*st);if(v>b+1e-7){b=v;x=lo+i*st;}}return x;}
for(const c of [0,20]){
  const react=W=>argmax(P=>(P-W+c)*come(P),0,100,0.5);
  const W=argmax(w=>w*come(react(w)),0,100,1),P=react(W),q=come(P);
  show('32 c='+c+' 各自',{W,P,q,film:W*q,cin:(P-W+c)*q,tot:(P+c)*q});
  const M=argmax(P=>(P+c)*come(P),0,100,0.5);show('   一家',{P:M,q:come(M),tot:(M+c)*come(M)});
  let best=[0,0];for(let s=0.2;s<=0.9501;s+=0.01){const p=argmax(P=>((1-s)*P+c)*come(P),0,100,0.05),f=s*p*come(p);if(f>best[0])best=[f,s];}
  for(const s of [.5,.75]){const p=argmax(P=>((1-s)*P+c)*come(P),0,100,0.5);show('   分成 '+s,{P:p,q:come(p),film:s*p*come(p),cin:((1-s)*p+c)*come(p),tot:(p+c)*come(p)});}
  show('   片方靠分成最多能拿 [金额, 比例]',best);
}
for(const W of [20,40,50,60]){const P=argmax(P=>(P-W)*come(P),0,100,0.5);show('32 批发价 '+W,{P,q:come(P),film:W*come(P),cin:(P-W)*come(P)});}
show('32 份额',[21.70+6.47,7.41+6.00]);
// 33：从 1 部开始，平均还有得赚就再进一部
function enter(pool,make,mkt){let n=1;while(pool/(n+1)>=make+mkt-1e-9)n++;return {n,exact:pool/(make+mkt),per:pool/n,mktShare:mkt/(make+mkt),good:pool/(make+mkt)*.05};}
for(const a of [[150000,1000,500],[150000,100,500],[150000,100,1000],[300000,100,500],[150000,0,500],[150000,100,100]])show('33 '+a,enter(...a));
show('33 80/120 部',[150000/80,150000/120]);
const old=3500+7200+2500+1800+5000,now=3500+720+250+1800+5000;show('33 总投入',{old,now,少:1-now/old,宣发前:5000/old,宣发后:5000/now});show('33 短剧',1055/221900);
