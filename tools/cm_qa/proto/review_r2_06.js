// review r2: lesson 06 — re-implement W06 independently-ish (same spec) and check prose + self-check numbers
var GOALS=[24,4,20,12,24,9,15],NE=300,CAP=100,MV=[[1,0],[-1,0],[0,1],[0,-1]];
function step(s,a){var x=s%5,y=(s/5)|0;x=Math.min(4,Math.max(0,x+MV[a][0]));y=Math.min(4,Math.max(0,y+MV[a][1]));return y*5+x;}
function mx(q){return Math.max.apply(null,q);}
function sim(K,rep,seed){var st=seed>>>0;function r(){st=(Math.imul(st,1664525)+1013904223)>>>0;return st/4294967296;}
 var Q=[],keys=[],mdl={},mf=0,eps=[];for(var s=0;s<25;s++)Q.push([0,0,0,0]);
 for(var ep=0;ep<NE;ep++){var g=GOALS[Math.floor(ep/K)%GOALS.length],x=0,t=0;
  while(x!==g&&t<CAP){var a;if(r()<0.05)a=Math.floor(r()*4);else{var b=mx(Q[x]),c=[];for(var i=0;i<4;i++)if(Q[x][i]>=b-1e-12)c.push(i);a=c[Math.floor(r()*c.length)];}
   var y=step(x,a),rw=y===g?1:0;Q[x][a]+=0.5*(rw+0.9*(y===g?0:mx(Q[y]))-Q[x][a]);var key=x*4+a;if(!(key in mdl)){keys.push(key);keys.sort(function(p,q){return p-q;});}mdl[key]=[y,rw,y===g];
   for(var k=0;k<rep;k++){var kk=keys[Math.floor(r()*keys.length)],m=mdl[kk],ps=(kk/4)|0,pa=kk%4;Q[ps][pa]+=0.5*(m[1]+0.9*(m[2]?0:mx(Q[m[0]]))-Q[ps][pa]);}
   x=y;t++;mf++;}
  eps.push(t);if((ep+1)%K===0){keys=[];mdl={};}}
 return {mf:mf,eps:eps};}
function plan(K){var n=0;for(var ep=0;ep<NE;ep++){var g=GOALS[Math.floor(ep/K)%GOALS.length];n+=g%5+((g/5)|0);}return n;}
[[300,0],[10,0],[30,0],[30,10]].forEach(function(c){var h=sim(c[0],c[1],11),p=plan(c[0]);console.log('K',c[0],'dyna',c[1],'MF',h.mf,'MBsteps',p,'MB c3',p*4,'breakeven',(h.mf/p-1).toFixed(2));});
var h=sim(300,0,11);console.log('K300 first 12 eps',h.eps.slice(0,12).join(','));
var late=h.eps.slice(20),cnt={};late.forEach(function(e){cnt[e]=(cnt[e]||0)+1;});console.log('K300 eps 21-300 histogram',JSON.stringify(cnt));
var h10=sim(10,0,11);console.log('K10 eps at cap',h10.eps.filter(function(e){return e===100;}).length,'of 300');
console.log('Q1: 8*300*1.5 =',8*300*1.5,' breakeven 2812/2400-1 =',(2812/2400-1).toFixed(4));
console.log('Q2: 1560*13 =',1560*13,' 1560*14 =',1560*14,' 20750/1560-1 =',(20750/1560-1).toFixed(4));
