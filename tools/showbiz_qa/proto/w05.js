// w05 一位艺人：第 1 年收入 200 万，每年涨 g。公司抽 20%（或：1000 万以内 20%，超过的部分 10%）。
// 自己开工作室：固定开支 F=300 万；离开后少了公司的帮忙，收入少 v。
// 某一年：佣金(I) - v·I > F，就想走；合同每 L 年到期一次，只有到期才走得了；想走却没到期的年份，收入停住不涨（消极怠工，假设）。看 12 年。
'use strict';
const I0=200, YEARS=12, T=1000;
function com(I,sch){ return sch==='flat' ? 0.2*I : 0.2*Math.min(I,T)+0.1*Math.max(0,I-T); }
function run(g,v,L,sch,F){ F=F||300; let want=0, leave=0, tot=0, stuck=0, last=0;
  let I=I0; for(let y=1;y<=YEARS;y++){ if(y>1&&!want) I*=1+g; const w=com(I,sch)-v*I>F+1e-9;
    if(w&&!want) want=y;
    if(w && (y-1)%L===0 && y>1){ leave=y; break; }
    if(w) stuck++;
    tot+=com(I,sch); last=I; }
  return {want,leave,stuck,tot:Math.round(tot),last:Math.round(last)}; }
function thr(v,sch,F){ F=F||300; if(sch==='flat') return 0.2>v? F/(0.2-v):Infinity; if(F/(0.2-v)<=T&&v<0.2) return F/(0.2-v); return 0.1>v?(F-100)/(0.1-v):Infinity; }
module.exports={run,thr,com};
if(require.main===module){
  console.log('门槛',thr(.05,'flat'),thr(.05,'slide'),thr(.1,'flat'));
  for(const sch of ['flat','slide']) for(const L of [1,3,5,8]) for(const g of [.1,.2,.3,.4,.5,.6,.8]) console.log(sch,'L',L,'g',g,JSON.stringify(run(g,.05,L,sch)));
  for(const v of [0,.05,.1,.15]) console.log('v',v,JSON.stringify(run(.4,v,1,'flat')));
}
