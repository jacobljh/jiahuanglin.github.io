// Independent re-derivation for lessons 19-21, written from the prose (no lesson code).
'use strict';
// Normal cdf by Simpson integration (no erf approximation).
const pdf=x=>Math.exp(-x*x/2)/Math.sqrt(2*Math.PI);
function simpson(f,a,b,n){const h=(b-a)/n;let s=f(a)+f(b);for(let i=1;i<n;i++)s+=(i%2?4:2)*f(a+i*h);return s*h/3;}
const cdf=x=>x<-9?0:x>9?1:0.5+simpson(pdf,0,x,400);
const p=(...a)=>console.log(...a);
p('== 19'); for(const [t,n] of [[2e8,1e5],[2e8,1e6],[2e8,1e7]])p('per viewer',n,t/n);
for(const t of [1.5e7,2e8,1.5e9])p('viewers for 42 yuan, total',t,(t/42/1e4).toFixed(1),'万');
p('budget',3500+7200+2500+1800,'half',3500+30*120,'day45',3500+45*120,'HP copies',29.2/315.9,'Odyssey ratio',2.5e8*7/1.4e7,'selfcheck',6000/150,7500/40);
p('== 20'); for(const s of [0.4,1.6,2.2]){ // integrate the lognormal directly
  const m=simpson(z=>Math.exp(s*z)*pdf(z),-10,14,6000),z0=Math.log(m)/s,q=1.2815515655;
  p('sigma',s,'mean/median',m.toFixed(3),'below mean',(100*cdf(z0)).toFixed(1),'top 10%',(100*simpson(z=>Math.exp(s*z)*pdf(z),q,14,6000)/m).toFixed(1));}
p('first-day multiple',20.05e8/3.77e6,'share',154.46/518.32,343/497,'toy',1.3**10,.7**10,(1.3/.7)**10,.91**5);
const si=Math.sqrt(2*Math.log(17/6.9));p('implied sigma',si,'below mean',cdf(si/2));
p('== 21'); const SG=1.4,mu=Math.log(.6)-SG*SG/2;
// Density of true z of the pick: g(z)=pdf(z) * n * E[cdf(score)^(n-1) | z], score|z ~ N(rho z, 1-rho^2). Condition on z, not on the score.
const T=[];for(let i=0;i<=1800;i++)T.push(cdf(-9+i*.01));const C=x=>{if(x<=-9)return 0;if(x>=9)return 1;const u=(x+9)/.01,i=Math.floor(u);return T[i]+(T[Math.min(1800,i+1)]-T[i])*(u-i);};
function pick(r,n){const q=Math.sqrt(1-r*r),g=z=>pdf(z)*n*simpson(e=>pdf(e)*C(r*z+q*e)**(n-1),-7,7,280);
  const zs=[],h=.02;for(let z=-7;z<=9+1e-9;z+=h)zs.push([z,g(z)*h]);const z1=-mu/SG;
  let w=0,m=0,l=0,big=0,acc=0,med=null;for(const [z,d] of zs){const v=Math.exp(mu+SG*z);w+=d;m+=v*d;if(v>3)big+=v*d;if(med===null&&w>.5)med=v;}
  l=simpson(g,-7,z1,400);return{w,m,l,med,big};}
const A=pick(0,1),B=pick(.3,20);p('random',A,'\npick .3/20',B,'\nnet',20000*(B.m-1)-19*150);
p('share of the gain in the mean that comes from films returning >3x',(B.big-A.big)/(B.m-A.m));
for(const r of [.3,.35])for(const n of [1,5,10,15,20,25,30,35,40,60]){const o=pick(r,n);p('rho',r,'n',n,'mean',o.m.toFixed(3),'loss',o.l.toFixed(3),'net',(20000*(o.m-1)-(n-1)*150).toFixed(0));}
// accuracy: P(same sign), by integration
const acc=r=>2*simpson(z=>pdf(z)*cdf(r*z/Math.sqrt(1-r*r)),0,8,400);
p('accuracy',[.3,.32,.35,.36].map(r=>r+':'+(100*acc(r)).toFixed(1)).join(' '),'from .617',Math.sin(Math.PI*.117),'from gain over 51.3',Math.sin(Math.PI*.104));
