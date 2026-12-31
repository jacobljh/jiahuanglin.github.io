// 课 12 模型（万元）。甲：多谈第 k 周多出 20·0.8^(k−1)；每周花经纪人 2 万的工夫。乙：16 份邀约，第 k 份 100·0.9^(k−1)；每接一份，以后每年少挣 L，艺人还要干 10 年，经纪人预计留 Y 年
const wk=s=>{let k=0;while(k<30&&s*20*.8**k>=2)k++;return k},gain=k=>{let s=0;for(let i=0;i<k;i++)s+=20*.8**i;return s};
const nd=(L,Y)=>{let k=0;while(k<16&&100*.9**k>L*Y)k++;return k},now=n=>{let s=0;for(let i=0;i<n;i++)s+=100*.9**i;return s};
for(const c of [.1,.15,.2,.25,.5])console.log('c',c,'agent weeks',wk(c),'joint',wk(1),'gain',gain(wk(c)).toFixed(1),gain(wk(1)).toFixed(1));
for(const L of [3,4.5,6])for(const Y of [1,2,3,5,7,8,10]){const a=nd(L,Y),b=nd(L,10),v=n=>now(n)-10*L*n;console.log('L',L,'Y',Y,'agent',a,'artist',b,'now',now(a).toFixed(0),now(b).toFixed(0),'10y',v(a).toFixed(0),v(b).toFixed(0))}
for(let c=5;c<=50;c+=5){const k=wk(c/100);console.log('抽成',c,'周',k,'这一单总额',(100+gain(k)).toFixed(1),'艺人到手',((1-c/100)*(100+gain(k))).toFixed(1),'经纪人',((c/100)*(100+gain(k))).toFixed(1))}
