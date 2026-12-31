// independent check of lessons 10 and 11 (own code, own RNG, 4000 years)
let S=123456789; const U=()=>{S^=S<<13;S^=S>>>17;S^=S<<5;return (S>>>0)/4294967296;};
function yr(T,R,f){ const taken=new Set(); while(taken.size<T) taken.add(106+Math.floor(U()*184)); let ok=0;
 for(let i=0;i<R;i++){ const w=Math.floor(U()*365); let c=[w]; for(let e=1;e<=f;e++) c.push(w+e,w-e);
  const g=c.find(x=>x>=0&&x<365&&!taken.has(x)); if(g!==undefined){taken.add(g);ok++;} } return ok; }
const m=(T,R,f,N=4000)=>{let s=0;for(let i=0;i<N;i++)s+=yr(T,R,f);return s/N;};
console.log('123/158/1',m(123,158,1),'82',m(82,158,1),'0/269',m(0,269,1),'0/268',m(0,268,1),'0/105',m(0,105,1),'41/105',m(41,105,1));
for(const R of [190,193,195,197,200]) console.log('82 R',R,m(82,R,1).toFixed(1));
for(let f=0;f<=7;f++){ let R=115; while(m(123,R,f,800)<115) R++; const a=m(82,R,f); console.log('flex',f,'R',R,'refill',(a-115).toFixed(1),'net',(a-115-41).toFixed(1),'breakeven',((a-115)/41).toFixed(2)); }
// lesson 10
const t=(end,c)=>({ready:end+c,slack:1080-end-c,third:end+c+90+150+c+90});
const h=x=>Math.floor(x/60)+':'+String(x%60).padStart(2,'0');
for(const [n,e,c] of [['sat',900,75],['sun',900,135],['sun1x45',945,135],['sun1x60',960,135],['sun2',990,135],['5h',900,300],['c0',900,0],['c45',900,45],['c75',900,75]]){const r=t(e,c);console.log(n,h(r.ready),r.slack,h(r.third));}
console.log([18367,18997,19060,18997,18402,19060].reduce((a,b)=>a+b), 530*1.2192*2.4384, 220*1.2192*2.4384, 530*41+220*91, 251/23.5, 11*28.7, 4405.2/82, 1110/41, 76.5/148.6, 464/13470, 2587/13470);
