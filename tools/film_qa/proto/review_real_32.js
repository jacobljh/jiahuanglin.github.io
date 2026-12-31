// 复核 32：从正文独立重建（不抄课文代码）。数据：Ho/Ho/Mortimer 2011 表 1。
const rent=2.8, line=k=>56-3.4*k;
function shop(up,keep,make){ const ks=[...Array(16).keys()].map(i=>i+1).filter(k=>line(k)*rent*keep>=up); const q=ks.length, r=ks.reduce((s,k)=>s+line(k),0);
  return {q, perTape:+(r/q).toFixed(1), rentals:+r.toFixed(1), shop:+(r*rent*keep-q*up).toFixed(1), film:+(r*rent*(1-keep)+q*(up-make)).toFixed(1), sum:+(r*rent-q*make).toFixed(1)}; }
console.log('买断',shop(66.82,1,10)); console.log('分成',shop(8.46,.46,10)); console.log('只降价',shop(8.46,1,10)); console.log('一本账',shop(10,1,10)); console.log('50 美元',shop(50,1,10));
const b=shop(66.82,1,10), base=[];
for(let p=30;p<=100;p++){const o=shop(8.46,p/100,10); if(o.shop>b.shop&&o.film>b.film) base.push(p);} console.log('双方都比买断强的留成',base[0],base[base.length-1]);
console.log('回本次数',66.82/rent,8.46/(rent*.46),65/3,8/1.5);
const LP={r:[53.90,70.22,41.95,27.10,74.57],t:[5.61,7.72,5.08,3.58,13.59]}, RS={r:[68.11,69.73,34.76,21.80,59.72],t:[4.29,4.76,2.52,1.66,5.05]}, add=a=>+a.reduce((x,y)=>x+y,0).toFixed(2);
console.log('真实总出租次数（每店每片）',add(LP.r),add(RS.r),'每盒',add(LP.t),add(RS.t));
for(const c of [2,5,8,10,15,20]) console.log('翻录成本',c,'合计涨幅',(shop(8.46,.46,c).sum/shop(66.82,1,c).sum-1).toFixed(3),'只降价片方',shop(8.46,1,c).film);
