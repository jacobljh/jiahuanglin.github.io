// w14: P(all paths dead) = q + (1-q) p^n ; p own fault of one path, q shared cause
const P=(p,n,q)=>q+(1-q)*Math.pow(p,n);
module.exports={P};
if(require.main===module)for(const [p,n,q] of [[.02,1,.002],[.02,2,.002],[.02,3,.002],[.02,4,.002],[.02,2,.0002],[.02,3,.0002],[.02,2,0],[.05,2,.002],[.05,3,.002],[.1,2,.002],[.1,3,.002]]){const x=P(p,n,q);console.log(p,n,q,'per 1e4',(1e4*x).toFixed(1),'share common',(100*q/x).toFixed(0)+'%','one more saves',(1e4*(x-P(p,n+1,q))).toFixed(2))}
