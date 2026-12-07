function sim(F,kappa,tau,cap,n0,D,T){ var A=100,c=20; var pi=function(x){return (A-c)*(A-c)/((x+1)*(x+1))-F;}; var n=[n0]; for(var t=0;t<T;t++){ var lag=pi(n[Math.max(0,t-tau)]); var nx=Math.max(1,n[t]+kappa*lag/D); if(cap) nx=Math.min(nx,cap); n.push(nx);} return n; }
function show(label,n,F){ var A=100,c=20; var pi=function(x){return (A-c)*(A-c)/((x+1)*(x+1))-F;}; var p=n.map(pi); console.log(label,'n*=',((A-c)/Math.sqrt(F)-1).toFixed(2),'n:',n.filter(function(_,i){return i%3===0}).slice(0,14).map(function(x){return x.toFixed(1)}).join(' '),'| profit range',Math.min.apply(null,p).toFixed(0),Math.max.apply(null,p).toFixed(0),'last',p[p.length-1].toFixed(1)); }
var F=79; // n*=7.99
[[0,0.3],[1,0.3],[2,0.3],[3,0.3],[2,0.15],[4,0.15]].forEach(function(c){ show('F=79 tau='+c[0]+' kappa='+c[1], sim(F,c[1],c[0],0,1.5,100,45), F); });
show('cap 4', sim(F,0.3,0,4,1.5,100,45), F);
show('F=300 (n*=3.6) tau0', sim(300,0.3,0,0,1.5,100,45), 300);
