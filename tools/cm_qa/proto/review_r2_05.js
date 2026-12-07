// review r2: lesson 05 — independent fine-grid integration of the aiming task + self-check arithmetic
var R=9;
function P(cx,a,s,N){ // prob endpoint ~N((a,0),s^2 I) falls in circle centred (cx,0) radius R; N x N midpoint grid
  var h=2*R/N,sum=0;for(var i=0;i<N;i++){var x=cx-R+(i+.5)*h;for(var j=0;j<N;j++){var y=-R+(j+.5)*h;if((x-cx)*(x-cx)+y*y>R*R)continue;
  sum+=Math.exp(-((x-a)*(x-a)+y*y)/(2*s*s))/(2*Math.PI*s*s)*h*h;}}return sum;}
function best(s,pen,N){var b=null;for(var a=-9;a<=18+1e-9;a+=.25){var pt=P(0,a,s,N),pp=P(-9,a,s,N),g=100*pt-pen*pp;if(!b||g>b.g+1e-9)b={a:a,g:g,pt:pt,pp:pp};}return b;}
var N=+process.argv[2]||200;
[[2,500],[4,500],[4,100],[4,0],[6,500],[6,600]].forEach(function(c){var b=best(c[0],c[1],N),pt0=P(0,0,c[0],N),pp0=P(-9,0,c[0],N);
 console.log('sigma',c[0],'pen',c[1],'-> best',b.a,'E',b.g.toFixed(2),'hit',b.pt.toFixed(2),'pen',b.pp.toFixed(2),'| bullseye E',(100*pt0-c[1]*pp0).toFixed(2),'hit',pt0.toFixed(2),'pen',pp0.toFixed(2));});
var line=[];for(var s=2;s<=6;s+=.5)line.push(s+':'+best(s,500,N).a);console.log('P500 best aim by sigma (monotone?)',line.join(' '));
console.log('umbrella: carry 1, no-carry',(0.3*4).toFixed(2),'threshold',1/4,'; wet 10 threshold',1/10,'regret form',1/(1+9));
console.log('spam threshold 9/(9+1)=',9/(9+1));
