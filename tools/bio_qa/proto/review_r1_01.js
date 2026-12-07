// review r1: lesson 01 — prose and self-check numbers
function ss(P,k){var B=(P+k)/(P+2*k),A=1-B,Q=B/A,x=Math.log(Q),f=k*(B-A);return {Q:Q,x:x,f:f,up:f*x,th:Math.LN2/(2*k),B:B};}
[[1,1],[9,1],[99,1],[999,1],[99,3],[999,0.1],[198,2],[99,0.5]].forEach(function(a){var r=ss(a[0],a[1]);console.log('P',a[0],'k',a[1],'Q/K',r.Q.toFixed(2),'x',r.x.toFixed(2),'flux',r.f.toFixed(3),'up',r.up.toFixed(2),'th',r.th.toFixed(3));});
function after(P,k,n){var B=ss(P,k).B,b=0.5+(B-0.5)*Math.pow(2,-n);return (b/(1-b)).toFixed(2);}
console.log('P99 k1 after 1,3 half-lives',after(99,1,1),after(99,1,3),' P99 k0.5 after 1:',after(99,0.5,1));
var RT=8.314*310/1000;console.log('RT',RT.toFixed(3),'57/RT',(57/RT).toFixed(2),'e^',Math.exp(57/RT).toExponential(2),'BMR W',(1500*4184/86400).toFixed(1));
