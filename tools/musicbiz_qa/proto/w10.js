// 10 Tullock contest: n equal songs, prize V, you x, others y each
const share=(n,x,y)=>{const S=x+(n-1)*y;return S>0?x/S:1/n};
const best=(n,y,V)=>{const S=(n-1)*y;return Math.max(0,Math.sqrt(V*S)-S)};
for(const [n,x,y,V] of [[10,1,1,100],[10,21,1,100],[10,4.5,4.5,100],[10,9,9,100],[10,9,4.5,100],[10,0,9,100],[10,18,18,100],[20,4.75,4.75,100],[10,18,18,200]])
 console.log({n,x,y,V},'share',(share(n,x,y)*100).toFixed(1),'net',(V*share(n,x,y)-x).toFixed(2),'total',x+(n-1)*y,'best',best(n,y,V).toFixed(2));
for(const n of [2,10,20,50])console.log(n,'eq x',(100*(n-1)/n/n).toFixed(2),'total share',((n-1)/n*100).toFixed(0)+'%');
// brute force check of best response
for(const [n,y] of [[10,1],[10,4.5],[10,9]]){let b=0,bv=-1e9;for(let x=0;x<=60;x+=.05){const v=100*share(n,x,y)-x;if(v>bv){bv=v;b=x}}console.log('brute',n,y,b.toFixed(2),bv.toFixed(2))}
console.log('What Ifs',1.94e7*3.97/1000,'days/day',106000*3/60/24,'48%?',1.205/2.53,'0-1000',(1.205+.626+.407)/2.53,'break-even plays',1/.7, 255, 263000/255);
