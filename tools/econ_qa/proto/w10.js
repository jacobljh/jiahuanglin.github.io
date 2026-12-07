// lemons: p_{t+1} = min(1, theta*p_t/2) in the uninspected pool; share realised = rho + (1-rho)*p^2
function run(theta, rho, p0, n){ var p=p0, out=[p]; for(var i=0;i<n;i++){ p=Math.min(1, theta*p/2); out.push(p);} return out; }
[[1.5,0],[1.9,0],[2.0,0],[2.2,0],[1.5,0.6]].forEach(function(c){
  var path=run(c[0],c[1],1,12), p=path[path.length-1];
  console.log('theta',c[0],'rho',c[1],'p12=',p.toFixed(4),'share realised=', (c[1]+(1-c[1])*p*p).toFixed(4), path.slice(0,6).map(function(x){return x.toFixed(3)}).join(' '));
});
