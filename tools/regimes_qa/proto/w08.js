// proto w08 — 一位干部的账 (final model; mirrors the widget in 08_authoritarian_institutions.html)
// Cadre: stay loyal → yearly reward 1 + c·q·t for t = 0..40, survives each year with prob (1-h)(1-1/Y), discount β = 0.92.
//   V = Σ_{t=0..40} [β(1-h)(1-1/Y)]^t · (1 + c·q·t)
// Defect → one-time D.  Party toggle: h = 0.3·h0 (purges must go through procedure), c = 1 (promotion follows rules);
// no party: h = h0, c = 0.4 (a personal ruler's promotion promise is only partly believed).
// CHANGE vs BIBLE spec: added slider Y (expected regime life) — the regime-horizon hazard 1/Y is NOT reduced by the party;
// x-axis of the curve = the purge rate the cadre actually faces (h after the party discount).
var B = 0.92, T = 40;
function V(h, q, Y){ var x = B*(1-h)*(1-1/Y), s = 0, p = 1; for(var t=0;t<=T;t++){ s += p*(1+q*t); p *= x; } return s; }
function hmax(q, D, Y){ if(V(0,q,Y) < D) return -1; if(V(0.3,q,Y) >= D) return 1; var lo=0, hi=0.3; for(var i=0;i<50;i++){ var m=(lo+hi)/2; if(V(m,q,Y)>=D) lo=m; else hi=m; } return lo; }
function st(h0,q,D,Y,p){ var h=p?0.3*h0:h0, c=p?1:0.4, v=V(h,c*q,Y), v0=V(h,0,Y); return {h:h,V:v,stay:v>=D,hmax:hmax(c*q,D,Y),ladder:(v-v0)/v}; }
function show(lbl,h0,q,D,Y,p){ var r=st(h0,q,D,Y,p); console.log((lbl+'                    ').slice(0,22),'h',(r.h*100).toFixed(1)+'%','V',r.V.toFixed(1),'D',D, r.stay?'STAY  ':'DEFECT','hmax',r.hmax<0?'none':r.hmax>=1?'>30%':(r.hmax*100).toFixed(1)+'%','ladder',(r.ladder*100).toFixed(0)+'%'); }
show('default (no party)', .10,.25,15,50,false);
show('party on', .10,.25,15,50,true);
show('party, q=0', .10,0,15,50,true);
show('no party, q=0', .10,0,15,50,false);
show('party, Y=15', .10,.25,15,15,true);
show('party, Y=20', .10,.25,15,20,true);
show('party, h0=30%', .30,.25,15,50,true);
show('no party, h0=0', 0,.25,15,50,false);
show('party, q=.5', .10,.5,15,50,true);
show('no party, q=.5', .10,.5,15,50,false);
// horizon threshold with party on at defaults
for (var Y=5; Y<=80; Y++){ if (st(.10,.25,15,Y,true).stay){ console.log('party on: stays from Y =', Y); break; } }
// sensitivity: deferred rewards are hit hardest by hazard
console.log('V(10%)/V(0), Y=50: flat q=0', (V(.1,0,50)/V(0,0,50)).toFixed(2), ' ladder q=.25', (V(.1,.25,50)/V(0,.25,50)).toFixed(2));
