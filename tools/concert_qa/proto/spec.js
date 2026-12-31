const P=(...a)=>console.log(...a);
function erf(x){const s=x<0?-1:1;x=Math.abs(x);const t=1/(1+0.3275911*x);return s*(1-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-0.284496736)*t+0.254829592)*t*Math.exp(-x*x));}
const Phi=z=>0.5*(1+erf(z/Math.SQRT2));
P('W00 cues');for(const [n,p] of [[600,.99],[600,.999],[600,.9999]])P(n,p,(p**n).toFixed(4),'exp',n*(1-p));
P(' caught c=.9, p=.999',(1-.001*.1)**600, 'p=.99 c=.9',(1-.01*.1)**600,'p=.99 c=.99',(1-.0001)**600);
P('W01 merge bias: k parallel tasks each mean 0 slip? P(all on time) .9^k', .9**5,.9**10,.9**20);
// W02 voice reserve
function reserve(seq,start=100,rec=6){let r=start,min=r,out=[];for(const x of seq){r=Math.min(100,r-x);min=Math.min(min,r);out.push(r)}return[min,r]}
// W04 visual angle
P('W04 angle');for(const d of [10,30,50,80,120,200])P(d,(2*Math.atan(1.7/2/d)*180/Math.PI).toFixed(2),'deg = cm at arm 60cm',(1.7/d*60).toFixed(2), 'screen 8m face(1m→head fills 5m)',(5/d*60).toFixed(1));
// W06
P('W06');for(const d of [1,10,20,40,80,120])P(d,'dB',(-20*Math.log10(d)).toFixed(1),'ms',(d/343*1000).toFixed(0));
// W07 round trip
for(const d of [15,40,80])P('round trip',d,(2*d/343*1000).toFixed(0),'ms; bpm where = 1 beat',(60/(2*d/343)).toFixed(0));
// W08 drift
P('drift 50ppm 2h',7200*50e-6,'frames25',7200*50e-6*25);
// W09
for(const lux of [500,1000,1500,2000])P('face nits',lux,(lux*.35/Math.PI).toFixed(0),'screen 1500 stops',Math.log2(1500/(lux*.35/Math.PI)).toFixed(2));
// W10 Banister
function ban(loads,k1=1,k2=2,t1=42,t2=7){let f=0,g=0;for(const w of loads){f=f*Math.exp(-1/t1)+w;g=g*Math.exp(-1/t2)+w}return[f,g,k1*f-k2*g]}
const base=Array(56).fill(10);for(const cut of [0,3,7,10,14,21,28])for(const lv of [0,.4]){const l=base.map((w,i)=>i>=56-cut?w*lv:w);if(cut||!lv)P('ban taper',cut,lv,ban(l).map(x=>x.toFixed(0)).join(' '))}
{const l=base.map((w,i)=>i>=49?w*1.5:w);P('cram',ban(l).map(x=>x.toFixed(0)).join(' '))}
// W11
P('walk 30m @1.2',30/1.2,'8 bars@120',8*4*.5,'@1.5',30/1.5);
// W12 n interfaces
P('ifaces 8',28);
// W13 Sabine 12000 seats V=120000
{const V=120000;for(const [A,l] of [[4500,'empty'],[4500+12000*.4,'full 0.4']])P(l,.161*V/A)}
// W14
P('red',.02**2,'common .002',.02**2+.002,'show 1 path',.02);
// W15 crowd clap
P('clap across 100m',100/343*1000);
// W16
for(const T of [3,5,8]) for(const R of [10,12]) P('cams shot',T,'reset',R,Math.ceil(R/T)+1);
// W18
for(const p of [.8,.9])for(const n of [1,2,3])P('patch',p,n,((1-(1-p)**n)**24).toFixed(4));
