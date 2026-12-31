// w05 build time: T(n)=A + B(1-q)/n + c(n-1)
const A=3,B=37,c=.3;const T=(n,q)=>A+B*(1-q)/n+c*(n-1);
function best(q){let b=1;for(let n=1;n<=16;n++)if(T(n,q)<T(b,q))b=n;return b}
module.exports={T,best};
if(require.main===module)for(const q of [0,.25,.5,.6]){const b=best(q);console.log('q',q,'best',b,T(b,q).toFixed(2),[1,2,4,6,8,10,12,16].map(n=>n+':'+T(n,q).toFixed(1)+' idle'+(100*(1-(A+B*(1-q))/(n*T(n,q)))).toFixed(0)).join(' '), 'first n<=8h',[...Array(16)].map((_,i)=>i+1).find(n=>T(n,q)<=8))}
