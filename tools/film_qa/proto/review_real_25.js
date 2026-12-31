// Independent check for lesson 25: longest path over an explicit task graph, minutes; f scales all preparation, m makeup.
const run=(t,f=1,m=1)=>{const e={},g={art:[],light:['art'],cam:['light'],snd:['light'],walk:['cam','snd','make']};
  e.make=t.make*m-t.lead;for(const k of ['art','light','cam','snd','walk'])e[k]=Math.max(0,...g[k].map(x=>e[x]))+(t[k]||0)*f;
  return Math.max(e.walk,t.cloud)+t.take;};
const b17={art:10,light:0,cam:20,snd:6,walk:30,make:20,lead:0,take:8.5},el={art:10,light:25,cam:10,snd:6,walk:8,make:420,lead:0,take:12,cloud:0};
const S={'1917 sunny':{...b17,cloud:180},'1917 cloud 2h':{...b17,cloud:120},'1917 cloud 5h':{...b17,cloud:300},'1917 grey':{...b17,cloud:0},'Elephant wait':el,'Elephant noon':{...el,lead:420},'Elephant 30':{...el,make:30},Whiplash:{art:0,light:0,cam:3.4,snd:2,walk:1,make:0,lead:0,take:4,cloud:0}};
for(const k in S){const t=S[k],T=run(t);console.log(k,'total',T.toFixed(1),'| makeup x0.5 saves',(T-run(t,1,.5)).toFixed(1),'| all prep x0.5 saves',(T-run(t,.5,.5)).toFixed(1),'| prep x2 costs',(run(t,2,2)-T).toFixed(1));}
