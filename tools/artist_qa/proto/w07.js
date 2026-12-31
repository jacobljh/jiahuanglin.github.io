// 07 image: log-odds belief. good LR 1.2, bad 1/B; slip per appearance p = 0.2*gap; m appearances/week, 52 weeks; 400 seeded years.
const G=Math.log(1.2);
function rng(seed){let h=(seed^0x9e3779b9)>>>0;h=Math.imul(h^(h>>>16),0x45d9f3b)>>>0;h=(h^(h>>>16))>>>0;const f=()=>{h=(h+0x6D2B79F5)>>>0;let t=h;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296};f();return f}
const sig=x=>1/(1+Math.exp(-x));
function year(seed,p,n,B){const r=rng(seed);let L=0,s=0;for(let i=0;i<n;i++){if(r()<p){L-=Math.log(B);s++}else L+=G}return[sig(L),s]}
console.log('undo',Math.log(20)/G,'after16',sig(16*G),'then slip',sig(16*G-Math.log(20)),'after 17th',sig(17*G-Math.log(20)),'breakeven p',G/(G+Math.log(20)));
for(const B of [2,5,20,30])console.log('B',B,'undo',(Math.log(B)/G).toFixed(1),'p*',(G/(G+Math.log(B))).toFixed(4));
for(const m of [1,3,5])for(const g of [0,.05,.1,.2,.3,.4,.6]){const p=.2*g,n=52*m;let a=0,hi=0,s=0;for(let k=1;k<=400;k++){const [b,q]=year(k,p,n,20);a+=b;s+=q;if(b>.5)hi++}console.log('m',m,'gap',g,'p',p.toFixed(3),'expslips',(n*p).toFixed(1),'mean belief',(a/400).toFixed(3),'years>50%',(hi/400).toFixed(3))}
for(const g of [.05,.2,.4])console.log('seed1 slips m3 gap',g,year(1,.2*g,156,20));
