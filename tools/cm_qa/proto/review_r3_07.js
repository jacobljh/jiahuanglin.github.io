// review_r3_07.js — independent re-check of 07 self-check numbers (reviewer r3).
function lcg(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function gauss(r){var u=Math.max(1e-12,r()),v=r();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}
function sim(N,J,Tw){var r=lcg(5),S=0;for(var k=0;k<400;k++){var th=2*Math.PI*r(),te=th+J*Math.PI/180*gauss(r),x=0,y=0;
 for(var i=0;i<N;i++){var p=2*Math.PI*i/N,mu=(20+20*Math.cos(te-p))*Tw,c=Math.max(0,mu+Math.sqrt(mu)*gauss(r));x+=(c-20*Tw)*Math.cos(p);y+=(c-20*Tw)*Math.sin(p);}
 var d=Math.atan2(y,x)-th;d=Math.atan2(Math.sin(d),Math.cos(d));S+=Math.abs(d)*180/Math.PI;}return S/400;}
var K=Math.sqrt(2/Math.PI),D=180/Math.PI;
function theo(N,Tw){var A=20*Tw;return K*D*Math.sqrt(A*N/2)/(A*N/2);}
console.log('Q1 N16',sim(16,0,.5).toFixed(2),'N64',sim(64,0,.5).toFixed(2),'ratio',(sim(16,0,.5)/sim(64,0,.5)).toFixed(2));
console.log('Q2 ceiling J10',(K*10).toFixed(2),'N128 J10 sim',sim(128,10,.5).toFixed(2));
console.log('Q3 theory 0.5s',theo(64,.5).toFixed(2),'1s',theo(64,1).toFixed(2),'N128 0.5s',theo(128,.5).toFixed(2),'| sim 0.5s',sim(64,0,.5).toFixed(2),'1s',sim(64,0,1).toFixed(2));
[30,60,90].forEach(function(d){console.log('cos',d,Math.cos(d*Math.PI/180).toFixed(2));});
console.log('cos45',Math.cos(Math.PI/4).toFixed(2),'0.74->', (241/323*100).toFixed(1));
