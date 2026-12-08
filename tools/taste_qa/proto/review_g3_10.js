// Reviewer G3 — independent re-derivation of W10 (一个标志说明了什么) by counting a large exact population,
// then cross-checking with the odds form (prior odds × LR). Not copied from w10.js.
function count(b,ai,ao){ var N=1000000,nin=Math.round(N*b),hin=Math.round(nin*ai),hout=Math.round((N-nin)*ao),tot=hin+hout;
  return {p:tot?hin/tot:null,out:tot?hout/tot:null,lr:ao>0?ai/ao:null,share:tot/N}; }
function odds(b,ai,ao){ var o=b/(1-b)*(ai/ao); return o/(1+o); }
function row(l,b,ai,ao){ var c=count(b,ai,ao); console.log(l.padEnd(28),'P(in|X)',(100*c.p).toFixed(1)+'%','odds-form',(100*odds(b,ai,ao)).toFixed(1)+'%','LR',c.lr.toFixed(2),'outsiders among holders',(100*c.out).toFixed(1)+'%','holders share',(100*c.share).toFixed(1)+'%'); }
row('小圈子 .1/.6/.02',0.1,0.6,0.02); row('学去一些 .1/.6/.1',0.1,0.6,0.1); row('学去很多 .1/.6/.3',0.1,0.6,0.3); row('人人都有 .1/.9/.9',0.1,0.9,0.9);
row('b .3, .6/.1',0.3,0.6,0.1); row('self2 .1/.3/.1',0.1,0.3,0.1); row('misc4 b .02 .6/.02',0.02,0.6,0.02);
row('new self1 .1/1/.1',0.1,1.0,0.1);
console.log('worked example: prior odds',(0.1/0.9).toFixed(3),'×30 =',(0.1/0.9*30).toFixed(2),'→',(0.1/0.9*30/(1+0.1/0.9*30)*100).toFixed(1)+'%');
console.log('LR needed to get back to 76.9% at b=.1: ',(0.7692/0.2308/(0.1/0.9)).toFixed(1),' → a_in needed at a_out=.1:',(0.7692/0.2308/(0.1/0.9)*0.1).toFixed(2));
