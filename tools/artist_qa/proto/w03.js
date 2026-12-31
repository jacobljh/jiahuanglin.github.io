// 03: cost c/yr (万), Y years, debut rate d, success rate q; skill 1-exp(-t/1.2)
const f=(c,Y,d,q)=>({one:c*Y,debut:c*Y/d,hit:c*Y/d/q,skill:1-Math.exp(-Y/1.2),last:Math.exp(-(Y-1)/1.2)-Math.exp(-Y/1.2),first:1-Math.exp(-1/1.2)});
for(const a of [[20,3,.1,.2],[20,5,.1,.2],[20,3,.3,.2],[20,1,.1,.2],[20,2,.1,.2]])console.log(a.join('/'),f(...a));
