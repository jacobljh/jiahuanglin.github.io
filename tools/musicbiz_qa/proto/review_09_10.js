// Independent re-derivation for lessons 09 and 10 (reviewer). No code shared with the lessons.
// 09: brute-force pure Nash equilibria of the 2x2 game.
function pay(a, b, s, F, d){ // a,b: 1 = exclusive; returns [A, B, owners, payers]
  let na = 50, nb = 50;
  if(a && b){ na = nb = (100 + d)/2; } else if(a){ na += s; nb -= s; } else if(b){ na -= s; nb += s; }
  return [3*na - a*F, 3*nb - b*F, 7*(na + nb) + (a + b)*F, na + nb];
}
function nash(s, F, d){
  const out = [];
  for(const a of [1,0]) for(const b of [1,0]){
    const p = pay(a,b,s,F,d);
    if(pay(1-a,b,s,F,d)[0] <= p[0] && pay(a,1-b,s,F,d)[1] <= p[1]) out.push((a?'独':'共')+(b?'独':'共')+' '+p.join('/'));
  }
  return out;
}
for(const c of [[20,30,-10],[20,45,-10],[20,50,-10],[20,60,-10],[20,65,-10],[8,30,-4],[20,30,-20],[20,25,20],[20,30,20],[20,10,10]])
  console.log('09 s,F,d=' + c, nash(...c));
let region = {pdWorse:0, bothBetter:0, bothEqual:0, one:0, none:0, multi:0, total:0};
for(let s=0;s<=40;s+=2) for(let F=0;F<=100;F+=5) for(let d=-20;d<=20;d+=2){
  region.total++; const e = nash(s,F,d), k = e.map(x=>x.slice(0,2)).join();
  if(k==='独独'){ const v = pay(1,1,s,F,d)[0]; region[v<150?'pdWorse':v>150?'bothBetter':'bothEqual']++; }
  else if(k==='独共,共独') region.one++; else if(k==='共共') region.none++; else region.multi++;
}
console.log('09 regions', region);
// 10: numeric best reply and equilibrium by grid search.
const V = 100, net = (n,x,y)=> (x+(n-1)*y ? V*x/(x+(n-1)*y) : V/n) - x;
function best(n,y){ let bx=0,bv=-1e9; for(let i=0;i<=100000;i++){ const x=i/1000, v=net(n,x,y); if(v>bv){bv=v;bx=x;} } return bx; }
for(const c of [[10,1,1],[10,21,1],[10,9,9],[10,4.5,4.5],[20,4.75,4.75],[2,25,25],[2,50,50],[10,2,1],[10,0,9],[10,8,9],[10,10,9]]){
  const [n,x,y]=c, t=x+(n-1)*y; console.log('10', c, 'share', (100*x/t).toFixed(1), 'net', net(n,x,y).toFixed(3), 'total', t, 'best', best(n,y)); }
for(const n of [2,10,20,50]){ let lo=0.01, hi=60; for(let i=0;i<40;i++){ const m=(lo+hi)/2; best(n,m)>m ? lo=m : hi=m; } console.log('10 n', n, 'eq each', lo.toFixed(2), 'spent %', (n*lo).toFixed(1)); }
const days = 106000*3/60/24; console.log('days to hear one day of uploads', days.toFixed(1), ' 1/0.7', (1/0.7).toFixed(4), '1.205/2.53', 1.205/2.53, '15/68', 15/68);
console.log('weekday', new Date(Date.UTC(2018,2,31)).getUTCDay(), 'gap', (Date.UTC(2018,2,31)-Date.UTC(2018,1,9))/864e5, 'share sums', 33.96+49.07, 45.77+39.65);
