// Independent re-derivation for lessons 11, 12, 13 (reviewer). No code shared with the lessons.
const L=(...a)=>console.log(...a), f1=x=>x.toFixed(1);
// 11: work in yuan, seat by seat.
function promoter(price,G,F,seats,split){
  const take=price*0.85*seats, paid=(G+F)*1e4; let act=G*1e4;
  if(split) act+=0.85*Math.max(0,take-paid*1.15);
  return [(take-act-F*1e4)/1e4, act/1e4];
}
for(const [p,G,F] of [[600,450,100],[600,350,100],[600,500,100],[600,430,100],[500,300,100]]){
  let n=0; while(n<=12000 && promoter(p,G,F,n,false)[0]<0) n++;
  L('11 G',G,'p',p,'first seat count that breaks even',n,(n/120).toFixed(2)+'%',
    '60/80/88/90/100%:',[.6,.8,.88,.9,1].map(x=>f1(promoter(p,G,F,12000*x,false)[0])).join(' '));
}
L('11 split, full, G350: promoter/act',promoter(600,350,100,12000,true).map(f1), 'flat',promoter(600,350,100,12000,false).map(f1));
L('11 full houses to cover one 60% night at 450:',f1(182.8/62));
// many nights, by recursion over nights (total = sum of +82 / -40.4)
for(const [G,ns] of [[430,[1,10,40]],[450,[1,10,40]]]){
  const up=promoter(600,G,100,12000)[0], dn=promoter(600,G,100,9600)[0];
  for(const n of ns){ let d=new Map([[0,1]]);
    for(let i=0;i<n;i++){const e=new Map(); for(const [k,q] of d){e.set(k+1,(e.get(k+1)||0)+q/2); e.set(k,(e.get(k)||0)+q/2);} d=e;}
    let loss=0; for(const [k,q] of d) if(k*up+(n-k)*dn<0) loss+=q;
    L('11 nights G',G,'n',n,'mean per night',f1((up+dn)/2),'P(total<0)',(100*loss).toFixed(2)+'%'); }
}
for(const b of [10,15,17.25,20,25]){const over=Math.max(0,b-17.25),band=10+.85*over;L('11 contract box',b,'band',band.toFixed(3),'promoter',(b-5-band).toFixed(3));}
L('11 per head',324.48e8/4338.58e4,'plays at 4 fen',324.48e8/4338.58e4/.04,'Xu Song share',40/93);
L('11 Taihe revenue',14.19/8.61-1,'gross',14.19*.274/(8.61*.38)-1);
// 12: explicit people. WTP evenly spaced 0..2000; lottery holders = same fraction at every WTP.
function night(P,A,c,rule){
  const w=[];for(let i=0;i<A;i++)w.push(2000*(i+.5)/A);
  const want=w.filter(x=>x>=P), q=Math.min(1,12000/want.length), sold=want.length*q, rev=P*sold/1e4;
  const out={want:want.length,miss:want.length-sold,rev,empty:12000-sold};
  if(rule==='bind'){out.empty+=c*sold;return out}
  if(rule==='back'){out.empty+=Math.max(0,c*sold-out.miss);return out}
  // everyone free to come (share 1-c of holders and all non-holders); top 12000 of them end up inside
  const able=want.map(x=>[x,q*(1-c)+(1-q)]).reverse(); let s=0,k=0; while(k<able.length&&s<12000){s+=able[k][1];k++}
  if(s<12000||k>=able.length){out.empty=Math.max(0,12000-s);return out}
  out.R=able[k-1][0]; const kept=able.slice(0,k).length*q*(1-c); out.moved=12000-kept; out.gap=out.moved*(out.R-P)/1e4;
  out.avgBefore=want.reduce((a,b)=>a+b)/want.length; out.avgAfter=able.slice(0,k).reduce((a,b)=>a+b[0],0)/k; return out;
}
for(const a of [[600,40000,0,'free'],[1000,40000,0,'free'],[1400,40000,0,'free'],[600,60000,0,'free'],[600,40000,.1,'free'],[600,40000,.1,'bind'],[600,40000,.1,'back'],[1400,24000,0,'free'],[600,24000,0,'free'],[1600,40000,0,'free']]){
  const r=night(...a); L('12',a.join(' '),Object.entries(r).map(([k,v])=>k+'='+Math.round(v*10)/10).join(' ')); }
// 13: sum the listeners' money year by year.
function deal(fee,view,s,keep,alt,small){ if(!small&&fee>alt+20) return 0; let t=0,y=2; for(let i=0;i<400;i++){t+=y;y*=keep} return fee+view*s*t; }
for(const [fee,view,s,keep] of [[10,3000,.01,.6],[0,3000,.01,.6],[10,3000,.001,.6],[60,3000,.01,.6],[70,3000,.01,.6],[10,500,.02,.6],[10,3000,.01,.8],[10,900,.01,.6]])
  L('13 B',fee,view,s,keep,'=',deal(fee,view,s,keep,40).toFixed(1),' A =',deal(50,100,s,keep,0,true).toFixed(1));
L('13 merch',16/811,'gap years',2012-1985,2022-2012,2022-1985);
