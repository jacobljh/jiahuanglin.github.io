// 切香肠 model prototype
function run(D, T, I, a){
  a = (a==null)?0.25:a;
  var Q=100, L=0, cap=0, c=3/(1-0.7*I), steps=[], k=0, out='done';
  while(Q>40 && k<200){
    k++;
    var newCap = Math.min(4, Math.floor((k-1)/c)); // captured before step k
    cap = newCap;
    var f = 1-0.15*cap;
    var v = f*(D + a*L);
    if(v > T){ steps.push({k:k,Q:Q,v:v,cap:cap,stop:true}); out='stopped'; Q = Q + 0.5*L; break; }
    var d = Math.min(D, Q-40);
    Q -= d; L += d;
    steps.push({k:k,Q:Q,v:v,cap:cap});
  }
  return {out:out, k:k, Q:Q, L:L, cap:cap, steps:steps, c:c};
}
module.exports = run;
if(require.main===module){
  var cases=[[30,20,0.5],[5,20,0.5],[5,20,0],[5,20,1],[10,20,0],[10,20,0.5],[3,20,0.5],[3,20,1],[2,20,1],[5,15,0.5],[5,25,0.5],[8,20,0.2],[6,20,0.5],[4,20,0.5]];
  cases.forEach(function(cs){ var r=run(cs[0],cs[1],cs[2]); console.log(cs.join(','), r.out, 'k='+r.k, 'Q='+r.Q.toFixed(1), 'lost='+r.L, 'cap='+r.cap, 'c='+r.c.toFixed(2), 'vmax='+Math.max.apply(null,r.steps.map(s=>s.v)).toFixed(2)); });
}
