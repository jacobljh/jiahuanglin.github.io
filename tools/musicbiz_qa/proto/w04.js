// 第 04 课模型：签 n 个，每个花 1 份；机会 p 红（收回 h 份），否则收回 0.2 份。
// 同涨同跌 s：每个签约以机会 s 跟着「大家共同的运气」走，以机会 1−s 靠自己的运气；每个人红的机会始终是 p，所以平均不变。
const L=.2;
function lose(n,q,h){let P=0,k;const lf=[0];for(let i=1;i<=n;i++)lf[i]=lf[i-1]+Math.log(i);
 for(k=0;k<=n;k++){const pr=q<=0?(k===0?1:0):q>=1?(k===n?1:0):Math.exp(lf[n]-lf[k]-lf[n-k]+k*Math.log(q)+(n-k)*Math.log(1-q));if(k*h+(n-k)*L<n-1e-9)P+=pr}return P}
function risk(n,p,h,s){return p*lose(n,s+(1-s)*p,h)+(1-p)*lose(n,(1-s)*p,h)}
const mean=(p,h)=>p*h+(1-p)*L, need=(n,h)=>Math.ceil(n*(1-L)/(h-L)-1e-9), back=p=>(1-L*(1-p))/p;
module.exports={risk,mean,need,back};
if(require.main===module){
 console.log('mean',mean(.1,12),'back',[.1,.2,.35].map(p=>back(p).toFixed(2)));
 for(const n of [1,5,10,14,15,20,29,30,50,100])console.log(n,'need',need(n,12),'s0',risk(n,.1,12,0).toFixed(3),'s.5',risk(n,.1,12,.5).toFixed(3),'p20',risk(n,.2,12,0).toFixed(3),'p35',risk(n,.35,12,0).toFixed(3),'p20h6',risk(n,.2,6,0).toFixed(3),'p35h3',risk(n,.35,3,0).toFixed(3));
 for(const s of [0,.1,.2,.3,.4,.5,.6,.8])console.log('n100 s',s,risk(100,.1,12,s).toFixed(3),'n20',risk(20,.1,12,s).toFixed(3));
}
