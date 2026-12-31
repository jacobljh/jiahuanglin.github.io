// w18: per song 1-(1-p)(1-mp)^(n-1), ^24
var N=24;function q(p,n,m){return 1-(1-p)*Math.pow(1-m*p,n-1);}
module.exports={q};
if(require.main===module){for(const [p,n,m] of [[.8,1,1],[.8,2,1],[.8,3,1],[.8,4,1],[.8,2,0],[.8,2,.5],[.8,2,.2],[.8,4,.2],[.8,3,.5],[.9,1,1],[.9,2,1],[.9,2,0],[.95,1,1]]){const x=q(p,n,m);console.log(p,n,m,'song',x.toFixed(4),'all',(100*Math.pow(x,N)).toFixed(1)+'%','broken',(N*(1-x)).toFixed(2))}
 // tempo drift: 120 vs 121 bpm
 console.log('drift per s',1-120/121,'after 180s',180*(1-120/121),'185ms at',.185/(1-120/121));}
