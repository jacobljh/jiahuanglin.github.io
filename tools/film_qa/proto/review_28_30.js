// Independent review check for lessons 28–30, written from the prose (all numbers 示意).
'use strict';
const p=(l,x)=>console.log(l.padEnd(44),x);
// 28: buckets of 0.5 亿 each wet a share (1-1/e) of whoever is still dry; weekly audience summed week by week
const dry=M=>Math.pow(1/Math.E,M/0.5), first=M=>950*42*(1-dry(M))/1e4;
const run=(M,r)=>{let s=0,w=first(M);for(let i=0;i<2000;i++){s+=w;w*=r;}return s;};
const b=run(.5,.5);
p('28 base first/total/tickets万',[first(.5),b,b*1e4/42].map(x=>x.toFixed(3)));
for(const [M,r] of [[1,.5],[.5,.65],[1,.35],[.2,.7]])p('28 M='+M+' r='+r,[run(M,r).toFixed(3),((run(M,r)/b-1)*100).toFixed(1)+'%',((run(M,r)-b)*1e4).toFixed(0)+'万']);
for(const M of [.5,1.5])p('28 +1000万 at '+M,((run(M+.1,.5)-run(M,.5))*1e4).toFixed(0)+'万');
p('28 reach .5 1 1.5',[.5,1,1.5].map(M=>((1-dry(M))*100).toFixed(1)));
p('28 quiz',[2/.6,2/.3].map(x=>x.toFixed(2)));
p('28 multipliers / 哪吒 / 春节档',[1/.24,1/.37,48.39/154.4,95.10/518.32].map(x=>x.toFixed(3)));
// 29: walk one ticket
const cut=(t,sh=.43,fee=.10)=>{const fund=t*.05,tax=t*.033,net=t-fund-tax,film=net*sh;return{fund,tax,net,cinema:net-film,film,agent:film*fee,maker:film*(1-fee)};};
const c=cut(42),k=c.maker/42;
p('29 ticket',JSON.stringify(c,(q,v)=>typeof v=='number'?+v.toFixed(3):v)); p('29 k, cinema%, agent%',[k,c.cinema/42,c.agent/42].map(x=>x.toFixed(4)));
p('29 tickets万 / BE亿 / ×prod',[2e4/c.maker,2e4/c.maker*42/1e4,2/k/1.5].map(x=>x.toFixed(3)));
p('29 28-base net, gap',[b*k,b*k-2].map(x=>x.toFixed(4)));
for(const [G,I] of [[5,2],[10,2],[6.9,2.5],[7.2,2]])p('29 G='+G+' I='+I,[G*k,G*k-I,I/k].map(x=>x.toFixed(4)));
const k45=cut(1,.45).maker;p('29 45%: k, BE, Δtickets万, 2pt per 1亿 (万)',[k45,2/k45,(2/k-2/k45)*1e4/42,.917*.02*1e4].map(x=>x.toFixed(3)));
p('29 small film BE, ×',[.5/k,.5/k/.3].map(x=>x.toFixed(3)));p('29 at 50元',[cut(50).maker,2e4/cut(50).maker].map(x=>x.toFixed(2)));
p('29 2.5× rule',[2.5*.45,1.5/.45].map(x=>x.toFixed(3)));
const kf=c.film/42;p('29 queue of 23: principal, premium 亿 gross',[(.5+.55+1)/.9/kf,(.5+.55+1.2)/.9/kf].map(x=>x.toFixed(3)));
const tix=48.489-16.713-5.248;p('29 AMC tix, after rent, F&B margin, rent%',[tix,tix-12.752,16.713-3.270,12.752/tix,1-3.27/16.713].map(x=>x.toFixed(3)));
// 30: week-by-week, optimum from the closed form
const cin=(T,w=4)=>1.8-.9*Math.exp(-T/w), home=(T,h=9,d=20)=>.09*h*Math.exp(-T/d);
const opt=(w=4,d=20,h=9)=>Math.log((.9/w)/(.09*h/d))/(1/w-1/d);
for(const T of [0,9,26])p('30 T='+T,[cin(T),home(T),cin(T)+home(T)].map(x=>x.toFixed(4)));
for(const [a,z] of [[1,2],[20,21],[9,10]])p('30 '+a+'→'+z+' cinema+ / home− 万',[(cin(z)-cin(a))*1e4,(home(a)-home(z))*1e4].map(x=>x.toFixed(1)));
p('30 optimum base,w8,d10,h16,w1',[opt(),opt(8),opt(4,10),opt(4,20,16),opt(1)].map(x=>x.toFixed(2)));
