// 课 11 模型：同时挂 n 个牌子，只挂一个时价钱算 1；每多一个，所有牌子的价钱都打 e^(−1/n0) 折。n0 = 8·2^((契合−5)/5)·(1+新作品/2)
const n0=(fit,w)=>8*2**((fit-5)/5)*(1+w/2),pr=(n,N)=>Math.exp(-(n-1)/N),tot=(n,N)=>n*pr(n,N);
const best=N=>{let b=[0,0];for(let n=1;n<=40;n++)if(tot(n,N)>b[0]+1e-9)b=[tot(n,N),n];return b};
for(const [f,w] of [[5,0],[0,0],[10,0],[5,2],[10,2]]){const N=n0(f,w);console.log('fit',f,'w',w,'n0',N,'keep',Math.exp(-1/N).toFixed(3),'best',best(N));for(const n of [1,2,3,4,7,8,9,16,17,34])console.log('  n',n,'price',pr(n,N).toFixed(3),'tot',tot(n,N).toFixed(3),'net of n-th',(tot(n,N)-(n>1?tot(n-1,N):0)).toFixed(3),'risk2%',(1-.98**n).toFixed(3))}
