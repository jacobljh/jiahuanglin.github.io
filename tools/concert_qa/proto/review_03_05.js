// Independent re-derivation for the review of 03, 04, 05. Shares no code with the lessons or w03–w05.
// 03: earliest-start schedule by precedence graph + Box–Muller on xorshift; 04: analytic areas + fine midpoint grid; 05: closed-form optimum.
let s=123456789;const U=()=>{s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;return (s+.5)/4294967296};
const N=()=>Math.sqrt(-2*Math.log(U()))*Math.sin(2*Math.PI*U());
function change(n,c,rnd){const j=()=>Math.max(.5,1+.15*(rnd?N():0)),two=n>=2?.8:1;
 const d={off:12*j(),strip:15*c*two*j(),dress:35*c*two*j(),shoe:12*j(),pack:10*j(),back:15*j()};
 const pre={off:[],strip:['off'],dress:['strip'],shoe:n>=3?['strip']:['dress'],pack:n===1?['shoe']:['dress'],back:['shoe','pack','dress']};
 const end={};const f=k=>end[k]!==undefined?end[k]:(end[k]=Math.max(0,...pre[k].map(f))+d[k]);return f('back')}
for(const [n,c] of [[1,1],[2,1],[3,1],[4,1],[3,.5]]){const M=200000,t=[];for(let i=0;i<M;i++)t.push(change(n,c,1));
 const p=L=>t.filter(x=>x<=L).length/M;console.log('03',n,c,'nominal',change(n,c,0).toFixed(1),'mean',(t.reduce((a,b)=>a+b)/M).toFixed(1),[77,80,90].map(L=>L+': '+(100*p(L)).toFixed(1)+'% / six '+(100*p(L)**6).toFixed(1)+'%').join('  '))}
// 04
const inE=(x,y)=>((x-25)/55)**2+(y/40)**2<=1;
function hall(ok,ax,h=.25){let n=0,b=0,d=[];for(let x=-30+h/2;x<80;x+=h)for(let y=-40+h/2;y<40;y+=h)if(inE(x,y)&&ok(x,y)){n++;if(x<ax)b++;d.push(Math.hypot(x-ax,y))}d.sort((a,b)=>a-b);return{area:n*h*h,back:b/n,med:d[n>>1],max:d[n-1]}}
const base=hall(x=>x>=3,0),rw=L=>(x,y)=>x>=3&&!(x<L+1.5&&Math.abs(y)<3);
const show=(k,r)=>console.log('04',k,'area',r.area.toFixed(0),'vs base',(100*(r.area/base.area-1)).toFixed(1)+'%','median',r.med.toFixed(1),'behind',(100*r.back).toFixed(1)+'%','farthest seat',r.max.toFixed(1));
show('end',base);show('runway15',hall(rw(15),15));show('runway30',hall(rw(30),30));show('runway30 artist home',hall(rw(30),0));
show('centre',hall((x,y)=>!(Math.abs(x-25)<12&&Math.abs(y)<12),25));
console.log('04 full ellipse',(Math.PI*55*40).toFixed(0),'rulers cm',[10,30,50,80,55].map(d=>(1.7/d*60).toFixed(2)+'/'+(.24/d*60).toFixed(2)).join(' '),'screen',(8*.6/80*60).toFixed(2),'equiv distance of 0.24 m face',(.24*80/4.8).toFixed(1));
// 05
const A=3,B=37,C=.3;for(const q of [0,.5]){const nb=Math.sqrt(B*(1-q)/C);console.log('05 q',q,'continuous optimum',nb.toFixed(1),[4,6,8,11,16].map(n=>{const t=A+B*(1-q)/n+C*(n-1);return n+': '+t.toFixed(2)+' h, idle '+(100*(1-(A+B*(1-q))/(n*t))).toFixed(0)+'%'}).join('  '))}
console.log('05 min over 1..16',Math.min(...Array.from({length:16},(_,i)=>A+B/(i+1)+C*i)).toFixed(2),'107t/274',(107000/274).toFixed(0),'beam 800@1/4',800*.75,800*.25,'900@1/4',900*.75,900*.25);
