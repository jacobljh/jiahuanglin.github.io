// review r2: recompute lesson 06 widget batches and self-check numbers
function rng(sd){ var s = sd >>> 0; return function(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return (s + 0.5)/4294967296; }; }
function pois(l, r){ if(l<=0) return 0; if(l>50){ var z=Math.sqrt(-2*Math.log(r()))*Math.cos(6.283185307*r()); return Math.max(0,Math.round(l+Math.sqrt(l)*z)); }
  var L=Math.exp(-l),k=0,p=1; do{k++;p*=r();}while(p>L); return k-1; }
function run(C,g,mu,seed){ var r=rng(seed),A=[],B=[]; for(var c=0;c<C;c++){var R=0;for(var t=0;t<g;t++)R=2*R+pois(mu*1000*Math.pow(2,t),r);A.push(R);} var m=A.reduce((a,b)=>a+b)/C; for(c=0;c<C;c++)B.push(pois(m,r)); return {A,B,m}; }
var d=run(20,20,5e-9,1); console.log('default A', d.A.join(','), 'B', d.B.join(','));
console.log('A sorted', d.A.slice().sort((a,b)=>b-a).join(','));
var e=run(20,20,1e-9,1); console.log('mu1e-9 A', e.A.join(','), 'mean', e.m, 'B', e.B.join(','));
var ev=1e-9*1000*(Math.pow(2,20)-1); console.log('events', ev, 'P0', Math.exp(-ev), '20*P0', 20*Math.exp(-ev), '20*e^-6.55', 20*Math.exp(-6.55));
console.log('2^10',1024,'2^3',8,'ratio',128,'2^19',Math.pow(2,19));
console.log('6.2e9*1e-9',6.2,'6.2e9*1.2e-8',6.2e9*1.2e-8);
// mu=1e-7: expected events per generation
for(var t=0;t<20;t++) if(1e-7*1000*Math.pow(2,t)>=0.5) {console.log('first gen with >=0.5 expected events at 1e-7:',t); break;}
