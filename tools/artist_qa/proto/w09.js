// 09 board: camp A N people, P presses each, c accounts each (c<=P); camp B 500000 x 1. rule: cap k per account (Inf = count presses).
const NB=500000;
function calc(N,P,c,k){c=Math.min(c,P);const per=Math.min(P,c*k),A=N*per,B=NB;const tot=N+NB,top=Math.round(tot*.01);const v=per>=1?[[per,N],[1,NB]]:[[1,NB],[per,N]];let left=top,s=0;for(const [x,n] of v){const q=Math.min(left,n);s+=q*x;left-=q}return{A,B,acc:N*c,ratio:NB/N,top,share:s/(A+B)}}
for(const q of [[2000,500,1,Infinity],[2000,500,1,10],[2000,500,1,1],[2000,500,260,1],[2000,500,26,10],[2000,500,249,1],[2000,500,250,1],[2000,500,251,1]])console.log(q.join(),calc(...q));
