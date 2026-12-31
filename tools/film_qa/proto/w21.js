// w21: pick the best-scored of n scripts. outcome = exp(mu+σz), mean 0.6; score = ρz+sqrt(1-ρ²)e. Exact integral vs Monte Carlo.
'use strict';
const {Phi,rngH,norm}=require('./w20.js');
const SIG=1.4,MEAN=0.6,MU=Math.log(MEAN)-SIG*SIG/2,Z0=-MU/SIG;
function exact(rho,n){let m=0,l=0,w=0;const d=0.01,q=Math.sqrt(1-rho*rho);for(let s=-7;s<=7;s+=d){const f=n*Math.exp(-s*s/2)/Math.sqrt(2*Math.PI)*Math.pow(Phi(s),n-1)*d;w+=f;m+=f*Math.exp(MU+SIG*rho*s+SIG*SIG*q*q/2);l+=f*(q>1e-9?Phi((Z0-rho*s)/q):(s<Z0?1:0));}return [m/w,l/w];}
function mc(rho,n,T){const r=rngH(5);let m=0,l=0;for(let t=0;t<T;t++){let b=-9,bz=0;for(let i=0;i<n;i++){const z=norm(r),e=norm(r),s=rho*z+Math.sqrt(1-rho*rho)*e;if(s>b){b=s;bz=z;}}const v=Math.exp(MU+SIG*bz);m+=v;l+=v<1;}return [m/T,l/T];}
const pc=x=>(100*x).toFixed(1)+'%';
for(const rho of [0,0.2,0.3,0.36,0.5,0.7,0.9])for(const n of [1,5,20,50]){const [m,l]=exact(rho,n),net=2*m-2-n*0.015;console.log('ρ',rho,'n',n,'mean',m.toFixed(2),'loss',pc(l),'acc',pc(0.5+Math.asin(rho)/Math.PI),'dev 万',n*150,'net 亿',net.toFixed(2));}
console.log('MC check',mc(0.3,20,200000).map(x=>x.toFixed(3)),mc(0.9,20,100000).map(x=>x.toFixed(3)));
console.log('61.7% ↔ ρ',Math.sin(0.117*Math.PI).toFixed(2));
console.log('--- page numbers: net = 2*mean - 2 - (n-1)*0.015 (亿)');
for(const [rho,n] of [[0,1],[0,20],[0.3,1],[0.3,20],[0.3,60],[0.35,20],[0.9,20]]){const [m,l]=exact(rho,n);console.log(rho,n,m.toFixed(3),pc(l),'dead',(n-1)*150,'net 万',Math.round((2*m-2-(n-1)*0.015)*1e4));}
{let best=[-9];for(let n=1;n<=60;n++){const v=2*exact(0.3,n)[0]-2-(n-1)*0.015;if(v>best[0])best=[v,n];}console.log('best n at ρ=.3',best);}
