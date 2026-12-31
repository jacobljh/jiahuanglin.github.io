// 复审 28：由正文与公开数字独立重算（不抄课文代码）
const us={GetOut:[49.84,175.8],Joker2:[44.56,58.3],Barbie:[258.40,636.2],Sahara:[23.35,68.7]};
const sumTo=(w1,r)=>{let s=0,x=w1;for(let i=0;i<5000;i++){s+=x;x*=r}return s};
for(const [n,[a,t]] of Object.entries(us)){const r=(t-a)/t;console.log(n,'r',r.toFixed(3),'式子',sumTo(a,+r.toFixed(2)).toFixed(2),'误差%',((sumTo(a,+r.toFixed(2))/t-1)*100).toFixed(2))}
console.log('J2 首周×2',sumTo(89.12,.24).toFixed(1),'J2 r=.72',sumTo(44.56,.72).toFixed(1),(sumTo(44.56,.72)/58.3).toFixed(2));
console.log('总比',(175.8/58.3).toFixed(2),'P&A 比',(106.3/77).toFixed(2),'倍',(77/4.5).toFixed(1),(106.3/200).toFixed(2),'芭比/GO 首周',(258.4/49.84).toFixed(2),'总',(636.2/175.8).toFixed(2));
const w=[3283.77,9515.83,37361.80,56498.53,34201.83,20469.50,11697.40,11438.13,6243.63,4407.53],p=[988375,2779008,10938166,16604824,10007329,5979732,3438828,3345126,1826082,1288803];
const cum=[4190,13700,51100,107600,141800,162300,173900,185400,191600,196000];let c=4190-w[0];
w.forEach((x,i)=>{c+=x;console.log(i+1,x,'票价',(x*1e4/p[i]).toFixed(1),'周比',i?(x/w[i-1]).toFixed(2):'-','累计',c.toFixed(0),'官方',cum[i])});
console.log('四周人次万',p.slice(0,4).reduce((a,b)=>a+b)/1e4,'十周',p.reduce((a,b)=>a+b)/1e4);
console.log('首周比',(w[0]/14409.28).toFixed(3),(14409.28/w[0]).toFixed(2),'日均比(4天/3天)',((w[0]/4)/(14409.28/3)).toFixed(3),'终局',(20.05/2.93).toFixed(2),'第二周日均比',((w[1]/7)/(w[0]/4)).toFixed(2));
console.log('阿嬷 r.51',sumTo(3283.77,.51).toFixed(0),'r.9',sumTo(3283.77,.9).toFixed(0),'×2',sumTo(6567.54,.9).toFixed(0),(sumTo(6567.54,.9)/200500).toFixed(3),'寒战',sumTo(14409.28,.51).toFixed(0),'寒战五周和',14409.28+10239.21+2923.22+1194.24+496.35);
console.log('希腊',.82/241.4,'哪吒',48.67/31.28,31.28/5,48.67/7,(48.67/7)/(31.28/5),'撒/芭',258.4/23.35,636.2/68.7);
