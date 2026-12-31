// 08 fans: two stocks. L' = L + a - (cL+u)L ; F' = F + uL - cF F. units 万.
function run(a,u,cL,cF,T){let L=0,F=0,o=[[0,0]];for(let t=0;t<T;t++){const n=u*L;const L2=L+a-(cL+u)*L;F=F+n-cF*F;L=L2;o.push([L,F])}return o}
const st=(a,u,cL,cF)=>[a/(cL+u),a*u/(cL+u)/cF];
for(const [n,...q] of [['base',10,.03,.17,.06],['a x2',20,.03,.17,.06],['cF/2',10,.03,.17,.03],['u x2',10,.06,.17,.06],['cL/2',10,.03,.085,.06]]){const s=st(...q),o=run(...q,240);let h=o.findIndex(x=>x[1]>=s[1]/2);const h25=o.findIndex(x=>x[1]>=12.5);console.log(n,'steady L,F',s.map(x=>x.toFixed(1)),'F12',o[12][1].toFixed(1),'F24',o[24][1].toFixed(1),'F60',o[60][1].toFixed(1),'half at',h,'stay',(1/q[3]).toFixed(1))}
console.log('monthly from 6-mo: light',1-(1/3)**(1/6),'super',1-(2/3)**(1/6),'per-head',(18/2)/(82/98),'yrs 5min',1287000*5/60/24/365.25);
