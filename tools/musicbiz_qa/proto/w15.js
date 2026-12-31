// w15 一条街 / 一栋楼（示意）：理想的整条链 = 100
// 街：每次交接丢 t + F*s（t 议价与重复加价吓走的人，s 几段要多合身，F=12%）；共 k-1 次交接
// 楼：没有交接损耗，但每一段比街上最好的弱 w；共 k 段
const F=.12;
const street=(k,t,s)=>100*Math.pow(1-t-F*s,k-1), house=(k,w)=>100*Math.pow(1-w,k);
const cross=(k,t,w)=>(1-t-Math.pow(1-w,k/(k-1)))/F;
for(const [n,k,t,s,w] of [['A 街',6,.04,.1,.06],['B 楼',6,.04,.8,.06],['C 不讲价仍输',6,0,.8,.06],['D 队伍弱',6,.04,.8,.15],['k2',2,.04,.8,.06],['k9',9,.04,.8,.06]])
 console.log(n,k,t,s,w,'street',street(k,t,s).toFixed(1),'house',house(k,w).toFixed(1),'s*',cross(k,t,w).toFixed(3));
// 重复加价：来的人 = 100-p
for(let k=1;k<=3;k++){const q=100/2**k;console.log('stages',k,'price',100-q,'buyers',q,'total',q*(100-q))}
