// 政体诊断台 prototype
function pubShare(W){ var A=0.01, Wt=2/(A*A); if(W>=Wt) return 1; var G=Math.pow(A*W/2,2), p=W*(1-A*A*W/2); return G/(G+p); }
function diag(lw, rho, b, v, c, f){
  var W=Math.pow(10,lw), s=Math.min(1,lw/7), ps=pubShare(W);
  var r={
    coup:100*(1-c)*(1-s)*(0.5+0.5*rho),
    mass:100*f*(1-ps)*(1-0.5*b),
    stall:100*(v-1)/5*s,
    erode:100*Math.max(0,(lw-4)/3)*(1-(v-1)/5)*(0.4+0.6*rho)
  };
  return {W:W, ps:ps, r:r};
}
module.exports=diag;
if(require.main===module){
  var P={
    monarchy:[1.5,0.3,0.4,1,0.8,0.5],
    junta:[2.5,0.3,0.4,1,0,0.4],
    party:[3.5,0.2,0.7,1,0.6,0.5],
    oil:[2,0.9,0.3,1,0.3,0.4],
    demmany:[7,0.05,0.8,4,1,0.1],
    demfew:[7,0.1,0.6,1,1,0.15],
    mid:[5,0.3,0.5,2,0.6,0.3]
  };
  for(var k in P){ var d=diag.apply(null,P[k]); var r=d.r; var arr=Object.keys(r).map(x=>[x,r[x]]).sort((a,b)=>b[1]-a[1]);
    console.log(k.padEnd(10), 'W='+Math.round(d.W), 'pub='+(d.ps*100).toFixed(1)+'%', Object.keys(r).map(x=>x+'='+r[x].toFixed(1)).join(' '), '| top:', arr[0][0], arr[1][0]); }
}
