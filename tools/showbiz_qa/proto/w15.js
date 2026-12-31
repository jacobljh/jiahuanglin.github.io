// w15（万元，示意）: 喊出来 G=10000。退掉 r；佣金 c（按退货后的成交额）；买流量 t（按喊出来的 G，退了也不还）；说话的人拿走佣金的 h。
// 代卖 = N·c − G·t − N·c·h，N=G(1−r)。自己的货：货本占售价 60%，多备 v 成卖不掉算亏；说话的人照拿 N·c·h。
const G=10000,COGS=0.6;
function f(r,c,t,h,v){const N=G*(1-r),com=N*c,tra=G*t,host=com*h,agent=com-tra-host,goods=N*COGS,extra=goods*v,own=N-goods-extra-tra-host;return{N,com,tra,host,agent,goods,extra,own,even:com*(1-h)/G};}
module.exports=f;
if(require.main===module)for(const [n,x] of Object.entries({代卖:[.3,.2,.08,.5,.2],退五成:[.5,.2,.08,.5,.2],自己找上门:[.3,.2,.02,.5,.2],明星八成:[.3,.2,.08,.8,.2],货多备四成:[.3,.2,.08,.5,.4],佣金25:[.3,.25,.08,.5,.2]}))console.log(n,JSON.stringify(f(...x),(k,v)=>typeof v==='number'?+v.toFixed(3):v));
