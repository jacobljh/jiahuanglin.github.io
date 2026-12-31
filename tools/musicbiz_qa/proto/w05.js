// 第 05 课模型：一双耳朵一年能认真听 240 份小样，其中一成值得出。一年出 n 张，分给 e 个名字，每个名字一双耳朵。
// 每张从 k = 240e/n 份里挑，挑到值得的机会 q = 1 − 0.9^k。相信 B：第 1 年是从前一年 8 张攒下的 q(8)，新名字从 0.2 起；每年向 q 走一半。
// 看见标志的人每张 10000 位，先听的 = 10000·B；一张要 C 位先听才回本；盈余 = Σ张数·(先听 − C)，单位人次。
const T=240,b=.1,R=10000,B0=.2;
const q=(n,e)=>1-Math.pow(1-b,T*e/n);
function path(n,e,C,Y=6){const Q=q(n,e);let old=q(8,1),nw=B0;const out=[];for(let y=1;y<=Y;y++){const m=n/e;out.push({y,B:(old+(e-1)*nw)/e,s:m*(R*old-C)+(n-m)*(R*nw-C)});old+=.5*(Q-old);nw+=.5*(Q-nw)}return out}
const longrun=(n,e,C)=>n*(R*q(n,e)-C);
function best(e,C){let m=1;for(let n=1;n<=60;n++)if(longrun(n,e,C)>longrun(m,e,C))m=n;return m}
module.exports={q,path,longrun,best};
if(require.main===module){
 for(const [n,e] of [[8,1],[15,1],[20,1],[30,1],[40,1],[60,1],[40,5],[40,4]]){console.log(n,e,'k',(T*e/n).toFixed(1),'q',q(n,e).toFixed(3),'yrs',path(n,e,5000).map(o=>o.B.toFixed(3)+':'+(o.s/1e4).toFixed(1)).join(' '),'long',(longrun(n,e,5000)/1e4).toFixed(1))}
 for(const C of [3000,4000,5000,6000,7000,8000])console.log('C',C,'best e1',best(1,C),'e3',best(3,C),'e5',best(5,C));
}
