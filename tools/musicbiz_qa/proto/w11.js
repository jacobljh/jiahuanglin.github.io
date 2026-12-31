// 第 11 课模型（示意）：12,000 座、每卖 100 元到手 85 元；主办方先付保底 G 与其他固定 F（万元）。
// split：主办方先收回成本、再拿成本 15% 的约定利润，超出部分艺人 85% / 主办方 15%（结构同 Connolly & Krueger 2005 的示意合同）
const CAP=12000,NET=.85;
function night(p,G,F,x,mode){const C=G+F,R=CAP*p*NET*x/1e4,T=C*1.15;if(mode==='split'&&R>T)return{R,C,art:G+.85*(R-T),pro:.15*C+.15*(R-T)};return{R,C,art:G,pro:R-C}}
const be=(p,G,F)=>(G+F)/(CAP*p*NET/1e4);
module.exports={night,be};
if(require.main===module){
 for(const G of [350,450,500])for(const x of [.6,.8,.88,.9,1]){const r=night(600,G,100,x,'flat');console.log('G',G,'x',x,'R',r.R.toFixed(1),'pro',r.pro.toFixed(1),'BE',(be(600,G,100)*100).toFixed(1))}
 const a=night(600,350,100,1,'split');console.log('350 full split',a);console.log('price 700 BE',be(700,450,100),'500/300/100',be(500,300,100));
 // 论文合同（万美元）：保底 10，成本 5，约定利润 2.25，起分点 17.25
 for(const b of [10,15,17.25,20,25]){const o=Math.max(0,b-17.25);console.log('box',b,'band',10+.85*o,'promoter',b<17.25?b-15:2.25+.15*o)}
 // 多场合账：保底 430；一半机会满座 +82，一半机会八成 −40.4，各场互不牵连
 const g=night(600,430,100,1,'flat').pro,l=night(600,430,100,.8,'flat').pro;console.log(g,l,(g+l)/2);
 for(const n of [1,10,40]){let P=0,c=1;for(let k=0;k<=n;k++){if(k*g+(n-k)*l<0)P+=c/2**n;c=c*(n-k)/(k+1)}console.log('N',n,'P(loss)',(P*100).toFixed(2))}
}
