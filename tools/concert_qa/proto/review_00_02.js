// Independent re-derivation for lessons 00–02 (reviewer). Shares no code with the lessons.
const f=(x,d=1)=>(100*x).toFixed(d)+'%';
// 00: exact log form
for(const [n,w,c] of [[600,10,0],[600,1,0],[600,10,.9],[600,1,.9],[600,5,0],[600,20,.8],[300,10,0]])
  console.log('00',n,w,c,'all',f(Math.exp(n*Math.log1p(-w/1e4))),'seen0',f(Math.exp(n*Math.log1p(-w/1e4*(1-c)))),'err',(n*w/1e4).toFixed(2));
console.log('00 80m',(80/343).toFixed(3),'s',(170/8000*60).toFixed(2),'cm','cue gap',(7200/3500).toFixed(2),'s');
// 01: normal CDF by Simpson integration
const cdf=z=>{const N=2000,h=z/N;let s=0;for(let i=0;i<=N;i++)s+=(i===0||i===N?1:i%2?4:2)*Math.exp(-((i*h)**2)/2);return .5+s*h/3/Math.sqrt(2*Math.PI)};
for(const [k,b,m] of [[10,9,0],[10,9,1],[10,16,0],[5,9,0],[10,9,5]]){const q=cdf(b/7);console.log('01',k,b,m,'one',f(q),'all',f(q**(k-m)),'late',((k-m)*(1-q)).toFixed(2))}
const day=(s,n=0)=>new Date(Date.parse(s+'T00:00Z')+n*864e5).toISOString().slice(0,10),gap=(a,b)=>(Date.parse(b)-Date.parse(a))/864e5;
console.log('01 dates',day('2026-01-09',-77),day('2026-01-22',-77),day('2025-12-01',77),gap('2026-01-22','2026-02-16'),gap('2025-09-18','2026-01-22'),gap('2025-09-25','2026-01-22'),gap('2025-12-01','2026-01-22'),gap('2025-09-25','2025-12-01'),gap('2026-01-09','2026-01-22'),day('2026-03-01',-77),day('2026-03-01',-91));
// 02: step the reserve song by song
const sim=(s,pause,semi)=>{let r=100;const v=s.split('').map(x=>r=Math.max(0,Math.min(100,r-({H:21*2**(-semi/12),M:12,L:4})[x]+7+pause/10)));const m=Math.min(...v);return `min ${m.toFixed(1)} @${v.indexOf(m)+1} <30:${v.filter(x=>x<30).length}`};
const H='H'.repeat(8),M='M'.repeat(8),L='L'.repeat(8);
for(const [n,s] of [['front',H+M+L],['last',L+M+H],['alt','HLM'.repeat(8)],['mix','MHLMHLMHLMHLMLMLHLMLMHHH']])console.log('02',n,s.length,[...s].sort().join('').replace(/(.)\1*/g,(a,b)=>b+a.length),'30s:',sim(s,30,0));
console.log('02 front 60s',sim(H+M+L,60,0),'pause',23*60/60,'min | front -2',sim(H+M+L,30,2),'| front 50s',sim(H+M+L,50,0));
for(const s of ['HHHHHH','HHHHHHH','HHHHHLHH','HHHHHLLHH','HHHLHHLHH'])console.log('02 quiz',s,sim(s,30,0));
console.log('02 semitone',(440*2**(-1/12)).toFixed(1),f(1-2**(-1/12)),(440*2**(-2/12)).toFixed(1),f(1-2**(-2/12)));
