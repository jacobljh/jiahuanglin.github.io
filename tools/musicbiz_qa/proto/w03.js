// 03: F recording, P promotion (万元), r price, c copying cost per copy, n copies
const f=(F,P,r,c,n)=>({per:((F+P)*1e4/n+c).toFixed(1),net万:((r-c)*n/1e4-F-P).toFixed(1),be:Math.ceil((F+P)*1e4/(r-c)),recShare:(100*F/(F+P)).toFixed(0)});
for(const a of [[60,40,40,10,30000],[60,40,40,10,2000],[60,40,40,10,140000],[5,60,10,0,30000],[0,60,10,0,30000],[60,60,10,0,30000],[5,0,10,0,2000]])console.log(a.join(' '),JSON.stringify(f(...a)));
