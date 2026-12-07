// review_21.js — 独立重算第 21 课 widget 与正文数字（不依赖课文脚本）
var AL = 0.6, DEL = 0.05, T = 100;
function sim(p){
  var g = p.g/100, n = p.n/100, sR = p.sR/100, sC = p.sC/100, a = p.a/100, x = g + n + DEL;
  var kR = Math.pow(sR/x, 1/(1-AL)), kCs = Math.pow(sC/x, 1/(1-AL));
  // 富国：k 恒等于 kR（稳态）；追赶国：k0 = 0.1*kR
  var k = 0.1*kR, A = 100/Math.pow(kR, AL), yR = [], yC = [];
  for(var t = 0; t <= T; t++){
    yR.push(A*Math.pow(1+g, t)*Math.pow(kR, AL));
    yC.push(a*A*Math.pow(1+g, t)*Math.pow(k, AL));
    k = k + sC*Math.pow(k, AL) - x*k;
  }
  var yr50 = -1; for(var i = 0; i <= T; i++) if(yC[i]/yR[i] >= 0.5){ yr50 = i; break; }
  var avg = function(a0, a1){ return Math.pow(yC[a1]/yC[a0], 1/(a1-a0)) - 1; };
  // 尾部收敛速度：log 距离 ln(k_t/k*) 的逐年变化（t = 80..100）
  var kk = 0.1*kR, ld = [];
  for(var s = 0; s <= 200; s++){ ld.push(Math.log(kk/kCs)); kk = kk + sC*Math.pow(kk, AL) - x*kk; }
  // gap = ln(k*/k) = -ld ; 尾部收缩率 = 1 - gap_{t+1}/gap_t（取 t = 100）
  var tail = 1 - (ld[101]/ld[100]); var tail2 = tail;
  return { kR:kR, kCs:kCs, g110:avg(0,10), g91:avg(90,100), yr50:yr50, ratio100:yC[T]/yR[T], ratioStar:a*Math.pow(kCs/kR, AL),
    rmult:yR[T]/yR[0], lam:(1-AL)*x, tail:tail2, tailExp: tail };
}
var DEF = {g:2, n:1, sR:25, sC:20, a:100};
function mk(o){ var p = {}, k; for(k in DEF) p[k] = DEF[k]; for(k in o) p[k] = o[k]; return p; }
function pr(name, p){ var s = sim(p); console.log(name, JSON.stringify({kR:+s.kR.toFixed(2), kCs:+s.kCs.toFixed(2), g1_10:+(100*s.g110).toFixed(2), g91_100:+(100*s.g91).toFixed(2), yr50:s.yr50, ratio100:+(100*s.ratio100).toFixed(1), ratioStar:+(100*s.ratioStar).toFixed(1), Rx:+s.rmult.toFixed(2), lamTheory:+(100*s.lam).toFixed(3), lamMeasured:+(100*s.tail).toFixed(3)})); }
pr('default', DEF); pr('save25', mk({sC:25})); pr('g3', mk({g:3})); pr('g1', mk({g:1})); pr('tfp50', mk({a:50}));
// α=1/3 速度
AL = 1/3; console.log('alpha=1/3 speed %', (100*(1-AL)*(0.05+0.01+0.02)).toFixed(3)); AL = 0.6;
console.log('range of speed over n in [0,2], g in [0,4]:', (100*0.4*(0.05)).toFixed(2), (100*0.4*(0.05+0.02+0.04)).toFixed(2));
// 复利、70 法则
[1,2,3].forEach(function(g){ console.log('g='+g, 'double', (Math.log(2)/Math.log(1+g/100)).toFixed(2), '70/g', (70/g).toFixed(1), '100y', Math.pow(1+g/100,100).toFixed(2)); });
console.log('ln1.04/ln1.02', (Math.log(1.04)/Math.log(1.02)).toFixed(3), 'ln1.08/ln1.02', (Math.log(1.08)/Math.log(1.02)).toFixed(3));
// Maddison 表
var M = [['印度',937,7046],['英国',3306,38705],['巴西',867,14198],['中国',882,15977],['美国',2674,55455],['法国',1809,38555],['德国',2041,46377],['日本',1317,38404],['韩国',816,38214]];
M.forEach(function(r){ var m = r[2]/r[1]; console.log(r[0], m.toFixed(2), (100*(Math.pow(m,1/198)-1)).toFixed(3)+'%'); });
console.log('US/CN 1820', (2674/882).toFixed(2), '1950', (15240/799).toFixed(2), '2018', (55455/15977).toFixed(2));
console.log('CN 1950-2022', (100*(Math.pow(19238/799,1/72)-1)).toFixed(2), 'US', (100*(Math.pow(58487/15240,1/72)-1)).toFixed(2));
console.log('KR/UK multiple ratio', (38214/816)/(38705/3306));
// 世界银行表
var W = [['KOR 1960-2018',1037.7,32852.9,58],['GHA 1960-2018',1100.8,1915.5,58],['GHA(1915)',1100.8,1915,58],['CHN 1978-2018',386.2,9798.6,40],['CHN 1978-2024',386.2,13119.1,46]];
W.forEach(function(r){ var g = Math.pow(r[2]/r[1], 1/r[3]) - 1; console.log(r[0], 'x'+(r[2]/r[1]).toFixed(2), (100*g).toFixed(3)+'%', '70/g', (0.7/g).toFixed(1), 'exact', (Math.log(2)/Math.log(1+g)).toFixed(2)); });
console.log('KOR/GHA 1960', (1037.7/1100.8).toFixed(3), '2018', (32852.9/1915.5).toFixed(2), (32853/1915).toFixed(2));
// Hall-Jones
console.log('HJ product 1.8*2.2*8.3 =', (1.8*2.2*8.3).toFixed(2), ' no-TFP 1.8*2.2 =', (1.8*2.2).toFixed(2), ' US/Niger', (1.5*3.1*7.7).toFixed(1));
console.log('Barro 2%: half-life', (Math.log(2)/0.02).toFixed(1), '90% closure', (Math.log(10)/0.02).toFixed(1));
console.log('Pritchett 45/9 =', 45/9);
