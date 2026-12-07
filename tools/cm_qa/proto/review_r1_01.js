// review r1: lesson 01 — recompute every number in prose and self-check (Gaussian cue combination)
function fuse(cues){ var P=0,M=0; cues.forEach(function(c){var p=1/(c[1]*c[1]);P+=p;M+=p*c[0];}); return {est:M/P, sd:Math.sqrt(1/P), w:cues.map(function(c){return (1/(c[1]*c[1]))/P;})}; }
function show(l,r){ console.log(l,'est',r.est.toFixed(2),'sd',r.sd.toFixed(3),'w',r.w.map(function(x){return x.toFixed(3);}).join(',')); }
show('p0 2/4', fuse([[55,2],[50,4]])); console.log(' ratio', (fuse([[55,2],[50,4]]).sd/2).toFixed(3));
show('p1 4/4', fuse([[55,4],[50,4]])); show('p2 8/4', fuse([[55,8],[50,4]]));
show('p3 4/4+prior', fuse([[55,4],[50,4],[45,3]]));
var r=fuse([[55,4],[50,12]]); show('4/12', r); console.log(' ratio',(r.sd/4).toFixed(3),'narrower %',(100*(1-r.sd/4)).toFixed(1));
show('SC1 3/6', fuse([[55,3],[50,6]]));
show('SC2 prior sd1', fuse([[55,4],[50,4],[45,1]]));
var K=9/(9+16); console.log('SC3/§三 K',K.toFixed(2),'est',(45+K*10).toFixed(1)); show(' check via fuse', fuse([[55,4],[45,3]]));
