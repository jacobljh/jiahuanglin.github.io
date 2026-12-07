// review r3: lesson 15 — first generation the clone passes 50% (v=0, 0.1), and pure two-fold arithmetic
function run(v,V,gens,recomb){var S=.99,C=.01,x=[.3,.2,.2,.3],P=[.4,.2,.2,.2],g50=-1,g99=-1;
 for(var t=0;t<gens;t++){var H=[S*x[0]+C,S*x[1],S*x[2],S*x[3]];var w=P.map(p=>Math.max(0,1-v*p));var y=x.map((xi,i)=>xi*w[i]);var ws=y.reduce((a,b)=>a+b);y=y.map(a=>a/ws);
  if(recomb){var pA=y[0]+y[1],pB=y[0]+y[2],D=(y[0]*y[3]-y[1]*y[2])*.5;y=[pA*pB+D,pA*(1-pB)-D,(1-pA)*pB-D,(1-pA)*(1-pB)+D];}
  var S2=S*ws,C2=C*2*w[0],N=S2+C2;S=S2/N;C=C2/N;x=y;var q=P.map((p,i)=>p*(1+V*H[i])),qt=q.reduce((a,b)=>a+b);P=q.map(a=>a/qt);
  if(g50<0&&C>.5)g50=t+1;if(g99<0&&C>.99)g99=t+1;}return {g50,g99};}
console.log('v=0',run(0,5,100,true),'v=0.1',run(0.1,5,100,true),'v=0.4',run(0.4,5,200,true));
var t=0;while(Math.pow(2,t)/99<=1)t++;console.log('pure 2x: first t with odds>1 =',t,'log2 99=',Math.log2(99).toFixed(2));
