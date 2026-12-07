// 07 镇压越多，看得越少 — prototype.
// Spec (BIBLE §5 07): e(r)=d(1-r)^2; U=0.8 d (1-r)^2; I=0.35 k r^2; B=0.6 d (1-(1-r)^2)(1-i); r* = argmin U+I+B.
// Extension: co-optation c chosen jointly: d1 = d(1 - BUY*b*c), cost K = G*c^2; toggle sel (targeted censorship):
// expression e = d1 (1 - s r)^2 with s = 1 (off) / S_SEL (on); U = 0.8 d1 (1-r)^2 in both modes; B = 0.6 (1-i)(d1 - e).
var BUY = 0.8, G = 0.15, S_SEL = 0.35;
function parts(r, c, P){
  var s = P.sel ? S_SEL : 1, d1 = P.d*(1 - BUY*P.b*c), xr = (1-r)*(1-r), xe = (1-s*r)*(1-s*r);
  var e = d1*xe, U = 0.8*d1*xr, I = 0.35*P.k*r*r, Bl = 0.6*(1-P.i)*(d1 - e), K = G*c*c;
  return {d1:d1, e:e, U:U, I:I, B:Bl, K:K, T:U+I+Bl+K};
}
function cstar(r, P){
  var s = P.sel ? S_SEL : 1, xr = (1-r)*(1-r), xe = (1-s*r)*(1-s*r);
  var phi = 0.8*xr + 0.6*(1-P.i)*(1-xe);
  return Math.max(0, Math.min(1, P.d*BUY*P.b*phi/(2*G)));
}
function solve(P){
  var best = null;
  for(var j = 0; j <= 1000; j++){
    var r = j/1000, c = cstar(r, P), o = parts(r, c, P);
    if(!best || o.T < best.T - 1e-12){ best = o; best.r = r; best.c = c; }
  }
  return best;
}
function show(lbl, P){
  var o = solve(P);
  console.log(lbl.padEnd(26), 'r*', o.r.toFixed(2), 'c*', o.c.toFixed(2), '| d', P.d, 'd1', o.d1.toFixed(3), 'seen', o.e.toFixed(3),
    'seen/d1', (o.e/o.d1*100).toFixed(0)+'%', '| U', o.U.toFixed(3), 'I', o.I.toFixed(3), 'B', o.B.toFixed(3), 'K', o.K.toFixed(3), 'T', o.T.toFixed(3));
  return o;
}
var D = {d:0.5, b:0.5, i:0.3, k:0.8, sel:false};
function W(o){ var P = Object.assign({}, D); for(var k in o) P[k] = o[k]; return P; }
console.log('-- default'); show('default', D);
console.log('-- sweep i'); [0,0.3,0.6,0.9].forEach(function(v){ show('i='+v, W({i:v})); });
console.log('-- sweep d'); [0.1,0.3,0.5,0.7,0.9].forEach(function(v){ show('d='+v, W({d:v})); });
console.log('-- sweep k'); [0.2,0.5,0.8,1.2,1.5].forEach(function(v){ show('k='+v, W({k:v})); });
console.log('-- sweep b'); [0,0.25,0.5,0.75,1].forEach(function(v){ show('b='+v, W({b:v})); });
console.log('-- sel on'); show('sel on', W({sel:true})); [0,0.3,0.9].forEach(function(v){ show('sel i='+v, W({sel:true,i:v})); });
console.log('-- spec only (b=0, sel off): r* closed form (0.4+1.2i)d/((0.4+1.2i)d+0.7k)');
[0,0.3,0.6,0.9].forEach(function(v){ var o = show('spec i='+v, W({b:0,i:v})); var a=(0.4+1.2*v)*0.5; console.log('   closed', (a/(a+0.7*0.8)).toFixed(3)); });
console.log('-- U shape check at default: T(r) with c*(r)');
[0,0.1,0.2,0.3,0.4,0.5,0.6,0.8,1].forEach(function(r){ var c=cstar(r,D), o=parts(r,c,D); console.log('  r',r,'c',c.toFixed(2),'T',o.T.toFixed(3),'U',o.U.toFixed(3),'I',o.I.toFixed(3),'B',o.B.toFixed(3)); });
console.log('-- extremes');
show('d.9 b0 i0 k.2', W({d:0.9,b:0,i:0,k:0.2})); show('d.9 b1 i.9 k.2', W({d:0.9,b:1,i:0.9,k:0.2}));
show('d.1 b1 i.9 k1.5', W({d:0.1,b:1,i:0.9,k:1.5})); show('d.9 b1 i.9 k.2 sel', W({d:0.9,b:1,i:0.9,k:0.2,sel:true}));
console.log('-- ruler knows = e + i(d1 - e)  (public + what surveillance digs out); B = 0.6 (d1 - known)');
function kn(lbl, P){ var o = solve(P), known = o.e + P.i*(o.d1 - o.e);
  console.log(lbl.padEnd(20), 'r*', o.r.toFixed(2), 'c*', o.c.toFixed(2), 'd1', o.d1.toFixed(2), 'public', o.e.toFixed(2), '('+(o.e/o.d1*100).toFixed(0)+'%)', 'known', known.toFixed(2), '('+(known/o.d1*100).toFixed(0)+'%)', 'T', o.T.toFixed(2)); }
kn('default', D);
[0,0.3,0.6,0.9].forEach(function(v){ kn('i='+v, W({i:v})); });
[0,1].forEach(function(v){ kn('b='+v, W({b:v})); });
[0.2,1.5].forEach(function(v){ kn('k='+v, W({k:v})); });
[0.1,0.9].forEach(function(v){ kn('d='+v, W({d:v})); });
kn('sel', W({sel:true})); kn('sel i0', W({sel:true,i:0})); kn('sel i.9', W({sel:true,i:0.9}));
