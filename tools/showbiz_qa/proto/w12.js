// w12: 一家公司签 n 个一样的小频道。频道独自每月挣 A=1000 元；公司每月有 H 个钟头帮忙，平均分，每个频道分到 h=H/n。
// 帮 h 个钟头，收入多出 g=h/(h+4)（一个钟头多两成，三个钟头多四成三，帮再多也不超过翻倍）。公司抽全部收入的 c。
// 公司每月剩下 = c*A*(1+g)*n - s*n - 100*H；频道到手 = A*(1+g)*(1-c)。频道不亏的条件 h >= 4c/(1-2c)（c<0.5）。
var A = 1000, WAGE = 100, HALF = 4;
function model(n, H, c, s){ var h = H/n, g = h/(h + HALF), all = A*(1 + g);
  return {h: h, g: g, net: all*(1 - c), firm: c*all*n - s*n - WAGE*H}; }
function best(H, c, s){ var b = 100, k; for(k = 200; k <= 20000; k += 100) if(model(k, H, c, s).firm > model(b, H, c, s).firm) b = k; return b; }
function even(H, c){ return H*(1 - 2*c)/(4*c); }
if (typeof module !== 'undefined' && require.main === module) {
  for (const [H,c,s] of [[3000,.3,10],[3000,.3,400],[3000,.1,10],[6000,.3,10],[3000,.3,300]]) {
    console.log('H',H,'c',c,'s',s,'best',best(H,c,s),'even n',even(H,c));
    for (const n of [100,300,500,700,1000,2000,5000,10000,20000]) { const m=model(n,H,c,s); console.log('  ',n,'h',m.h.toFixed(2),'g',(m.g*100).toFixed(1),'net',m.net.toFixed(0),'firm万',(m.firm/1e4).toFixed(1)); }
  }
  console.log('first hour, small', .3*1000*.2, 'big', .3*100000*.2);
}
