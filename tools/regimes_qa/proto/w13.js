// 13 「改变的空间」 — 2-D winset of the status quo, inspired by Tsebelis's veto-player theory (NOT his equations)
// Plane [-1,1]^2, grid G x G cell centres. SQ = (0, -s).
// v1 (BIBLE spec): SQ=(0,-0.55d), n players evenly on circle rho starting at 90deg; centre toggle.
//   problems found: (a) even placement starting at the top is NOT monotone in n (n=2 puts a player right next to SQ,
//   n=3 does not: 0.2% -> 1.9% at d=1, rho=0.5); (b) n=1 sits at the top, so its winset GROWS with rho (spread means
//   nothing for one player); (c) SQ inside the hull for most of the slider box -> 0% almost everywhere;
//   (d) with n>=2 the centre toggle never changes anything, with n=1 it always does -> no "where matters" contrast.
// v2 (used): n=1 sits AT the centre (no disagreement possible); n>=2 evenly on the circle, rotated so SQ faces an
//   EDGE midpoint (angles -90+180/n+360i/n) -> monotone in n and in rho; s = d directly (0.15..0.9), rho 0.05..0.6;
//   extra player: none / centre (inside every hull -> absorbed, exact) / side (outside the hull -> shrinks).
//   KPIs: area%, area vs one-player baseline, max departure |x-SQ| over winset, absorbed count (hull test).
var G = 140;
function players(n, rho, extra){
  var P = [];
  if(n === 1) P.push([0, 0]);
  else for(var i = 0; i < n; i++){
    var a = (-90 + 180/n + 360*i/n)*Math.PI/180;
    P.push([rho*Math.cos(a), rho*Math.sin(a)]);
  }
  if(extra === 'centre') P.push([0, 0]);
  if(extra === 'side') P.push([Math.min(0.95, rho + 0.4), 0]);
  return P;
}
function winset(P, sq){
  var r2 = P.map(function(p){ var dx = sq[0]-p[0], dy = sq[1]-p[1]; return dx*dx + dy*dy; });
  var cnt = 0, far = 0;
  for(var j = 0; j < G; j++){
    var y = -1 + (j + 0.5)*2/G;
    for(var i = 0; i < G; i++){
      var x = -1 + (i + 0.5)*2/G, ok = true;
      for(var k = 0; k < P.length; k++){ var dx = x-P[k][0], dy = y-P[k][1]; if(dx*dx + dy*dy >= r2[k]){ ok = false; break; } }
      if(ok){ cnt++; var ex = x-sq[0], ey = y-sq[1], dd = Math.sqrt(ex*ex+ey*ey); if(dd > far) far = dd; }
    }
  }
  return {area: 100*cnt/(G*G), cnt: cnt, far: far};
}
// point-in-hull test: for 720 directions, p.u <= max_a a.u + eps
function inHull(p, S){
  if(!S.length) return false;
  for(var t = 0; t < 720; t++){
    var a = t*Math.PI/360, ux = Math.cos(a), uy = Math.sin(a), m = -1e9;
    for(var k = 0; k < S.length; k++) m = Math.max(m, S[k][0]*ux + S[k][1]*uy);
    if(p[0]*ux + p[1]*uy > m + 1e-9) return false;
  }
  return true;
}
module.exports = {players: players, winset: winset, inHull: inHull};
if(require.main === module){
  [0.3, 0.45, 0.6, 0.75, 0.9].forEach(function(s){
    var sq = [0, -s];
    console.log('s=' + s);
    [0.05, 0.15, 0.3, 0.45, 0.6].forEach(function(rho){
      var row = [], rc = [], rs = [], mono = true, prev = 1e9;
      for(var n = 1; n <= 6; n++){
        var w = winset(players(n, rho), sq), wc = winset(players(n, rho, 'centre'), sq), ws = winset(players(n, rho, 'side'), sq);
        row.push(w.area.toFixed(1)); rc.push(wc.cnt === w.cnt ? '=' : 'X'); rs.push(ws.area.toFixed(1));
        if(w.cnt > prev) mono = false; prev = w.cnt;
      }
      console.log('  rho=' + rho.toFixed(2) + '  n1..6 ' + row.join(' ') + (mono ? '' : '  NONMONO') + ' | centre ' + rc.join('') + ' | +side ' + rs.join(' '));
    });
  });
  // monotone in rho for each n, s?
  var bad = 0;
  for(var n = 2; n <= 6; n++) for(var s10 = 15; s10 <= 90; s10 += 5){
    var prev = 1e9;
    for(var r100 = 5; r100 <= 60; r100 += 5){ var c = winset(players(n, r100/100), [0, -s10/100]).cnt; if(c > prev + 0) bad++; prev = c; }
  }
  console.log('rho-monotonicity violations: ' + bad);
  var badn = 0;
  for(var s10b = 15; s10b <= 90; s10b += 5) for(var r = 5; r <= 60; r += 5){
    var pv = 1e9; for(var nn = 1; nn <= 6; nn++){ var cc = winset(players(nn, r/100), [0, -s10b/100]).cnt; if(cc > pv) badn++; pv = cc; }
  }
  console.log('n-monotonicity violations: ' + badn);
  var badc = 0;
  for(var s10c = 15; s10c <= 90; s10c += 5) for(var rr = 5; rr <= 60; rr += 5) for(var n3 = 1; n3 <= 6; n3++){
    if(winset(players(n3, rr/100), [0, -s10c/100]).cnt !== winset(players(n3, rr/100, 'centre'), [0, -s10c/100]).cnt) badc++;
  }
  console.log('centre-absorption violations: ' + badc);
}
