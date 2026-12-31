// w04 一位客户、一份报酬：对方开价 100 万；第 i 周再谈能添 g·0.8^(i-1) 万；经纪人一周的工夫值 COST 万。
// 多谈一周，经纪人自己多得：抽佣 (0.10 + r)·添的钱；打包费 r·添的钱（r = 客户每多拿 1 元，怕丢客户的心思折成几元）。
// 合算就再谈一周。客户到手：抽佣 0.9×总报酬；打包 = 总报酬。经纪公司收到：抽佣 0.1×总报酬；打包 = 固定 F。
'use strict';
const BASE=100, DEC=0.8, COST=0.3, MAX=12, C=0.10;
function weeks(rate,g){ let n=0; while(n<MAX && rate*g*Math.pow(DEC,n) >= COST-1e-9) n++; return n; }
function pay(n,g){ let s=BASE; for(let i=0;i<n;i++) s+=g*Math.pow(DEC,i); return s; }
function run(r,g,F){ const nc=weeks(C+r,g), np=weeks(r,g), pc=pay(nc,g), pp=pay(np,g);
  return {nc,np,pc:+pc.toFixed(2),pp:+pp.toFixed(2),netC:+(pc*(1-C)).toFixed(2),netP:+pp.toFixed(2),agC:+(pc*C).toFixed(2),agP:F}; }
module.exports={weeks,pay,run};
if(require.main===module){
  for(const g of [1,3,6,8,10]) for(const r of [0,0.02,0.04,0.05,0.06,0.08,0.10,0.15]) console.log('g',g,'r',r,JSON.stringify(run(r,g,30)));
}
