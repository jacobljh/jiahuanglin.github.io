// 11 计票机 prototype. 100 base districts (equal size) × 5 parties.
// Geography: raw weights per district, then IPF (raking) so every district sums to 1 and national shares are exact.
// Seat rule: districts = blocks of M consecutive base districts, D'Hondt within each block (M=1 → plurality).
// Legal threshold T (national vote share) applies only when M > 1.
// Strategic voting w: in each block, parties ranked below M+1 (by sincere votes) lose a fraction w of their votes,
// redistributed to the top-(M+1) parties in proportion to their votes (Cox M+1 / Duverger psychological effect).
var TARGET = [0.34, 0.30, 0.16, 0.14, 0.06], NAMES = 'ABCDE', ND = 100;
var MS = [1, 2, 4, 5, 10, 20, 25, 50, 100];
function lcgSeq(seed, n){ var s = seed, out = []; for(var i = 0; i < n; i++){ s = (s*1103515245 + 12345) & 0x7fffffff; out.push(s/0x7fffffff*2 - 1); } return out; }
var P = process.argv;
var AMP = +(P[2]||0.25), NOISE = +(P[3]||0.12);
function geography(kappa){
  var uA = lcgSeq(11, ND), uB = lcgSeq(23, ND), uD = lcgSeq(37, ND), uE = lcgSeq(53, ND);
  var raw = [], bumpMean = 0, bump = [];
  for(var d = 0; d < ND; d++){
    var b = (d >= 60 && d <= 85) ? 0.5*(1 - Math.cos(2*Math.PI*(d - 59)/27)) : 0;
    bump.push(b); bumpMean += b/ND;
  }
  for(var d2 = 0; d2 < ND; d2++){
    var s = Math.sin(2*Math.PI*d2/100);
    var FL = +(P[4]||0.12); var wc = (1 - kappa) + kappa*(FL + bump[d2])/(FL + bumpMean);
    raw.push([
      TARGET[0]*(1 + AMP*s)*(1 + NOISE*uA[d2]),
      TARGET[1]*(1 - AMP*s)*(1 + NOISE*uB[d2]),
      TARGET[2]*wc,
      TARGET[3]*(1 + 0.05*s)*(1 + 0.08*uD[d2]),
      TARGET[4]*(1 - 0.08*s)*(1 + 0.10*uE[d2])
    ]);
  }
  for(var it = 0; it < 200; it++){
    for(var i = 0; i < 5; i++){ var m = 0; for(var d3 = 0; d3 < ND; d3++) m += raw[d3][i]/ND; for(var d4 = 0; d4 < ND; d4++) raw[d4][i] *= TARGET[i]/m; }
    for(var d5 = 0; d5 < ND; d5++){ var t = 0; for(var j = 0; j < 5; j++) t += raw[d5][j]; for(var k = 0; k < 5; k++) raw[d5][k] /= t; }
  }
  return raw;
}
function dhondt(v, M, ok){
  var seats = [0,0,0,0,0];
  for(var s = 0; s < M; s++){
    var best = -1, bq = -1;
    for(var i = 0; i < 5; i++){ if(!ok[i]) continue; var q = v[i]/(seats[i] + 1); if(q > bq + 1e-12){ bq = q; best = i; } }
    if(best < 0) break; seats[best]++;
  }
  return seats;
}
function run(M, T, w, kappa){
  var g = geography(kappa), nb = ND/M, blocks = [];
  var natV = [0,0,0,0,0];
  for(var b = 0; b < nb; b++){
    var v = [0,0,0,0,0];
    for(var d = b*M; d < (b+1)*M; d++) for(var i = 0; i < 5; i++) v[i] += g[d][i];
    // strategic desertion
    var order = [0,1,2,3,4].sort(function(x,y){ return v[y] - v[x] || x - y; });
    var viable = order.slice(0, Math.min(5, M + 1)), pool = 0, vs = 0, v2 = v.slice();
    for(var r = M + 1; r < 5; r++){ var p = order[r]; pool += w*v[p]; v2[p] = v[p]*(1 - w); }
    viable.forEach(function(p){ vs += v[p]; });
    viable.forEach(function(p){ v2[p] += pool*v[p]/vs; });
    blocks.push(v2);
    for(var i2 = 0; i2 < 5; i2++) natV[i2] += v2[i2]/ND;
  }
  var ok = natV.map(function(x){ return M === 1 || x >= T - 1e-9; });
  if(!ok.some(Boolean)) ok = [true,true,true,true,true];
  var seats = [0,0,0,0,0], distEnp = 0;
  blocks.forEach(function(v){
    var s = dhondt(v, M, ok); for(var i = 0; i < 5; i++) seats[i] += s[i];
    var tot = v.reduce(function(a,c){return a+c;},0), sq = 0; v.forEach(function(x){ sq += (x/tot)*(x/tot); }); distEnp += (1/sq)/nb;
  });
  var enpV = 1/natV.reduce(function(a,x){ return a + x*x; }, 0);
  var enpS = 1/seats.reduce(function(a,x){ return a + (x/100)*(x/100); }, 0);
  var lsq = Math.sqrt(0.5*natV.reduce(function(a,x,i){ return a + Math.pow(100*x - seats[i], 2); }, 0));
  return {seats:seats, natV:natV, enpV:enpV, enpS:enpS, lsq:lsq, distEnp:distEnp};
}
function show(M, T, w, kappa, tag){
  var r = run(M, T, w, kappa);
  console.log((tag||'').padEnd(16), 'M', String(M).padStart(3), 'T', T, 'w', w, 'κ', kappa, '| votes', r.natV.map(function(x){return (100*x).toFixed(1);}).join('/'),
    '| seats', r.seats.join('/'), '| ENPv', r.enpV.toFixed(2), 'ENPs', r.enpS.toFixed(2), 'LSq', r.lsq.toFixed(1), 'dENP', r.distEnp.toFixed(2));
}
console.log('AMP', AMP, 'NOISE', NOISE);
MS.forEach(function(M){ show(M, 0, 0, 1, 'sincere'); });
console.log('-- thresholds at M=100');
[0, 0.03, 0.05, 0.07, 0.10].forEach(function(T){ show(100, T, 0, 1, 'T'); });
console.log('-- thresholds at M=5');
[0, 0.05, 0.07].forEach(function(T){ show(5, T, 0, 1, 'T'); });
console.log('-- strategic at M=1');
[0, 0.3, 0.5, 0.7, 1].forEach(function(w){ show(1, 0, w, 1, 'w'); });
console.log('-- strategic at M=2,4,5');
[2, 4, 5].forEach(function(M){ show(M, 0, 1, 1, 'w=1'); });
console.log('-- concentration of C at M=1');
[0, 0.25, 0.5, 0.75, 1].forEach(function(k){ show(1, 0, 0, k, 'κ'); });
console.log('-- C district shares (κ=1)');
var g = geography(1); console.log(g.map(function(r){ return Math.round(r[2]*100); }).join(' '));
console.log('-- A,B shares'); console.log(g.map(function(r){ return Math.round(r[0]*100)+'/'+Math.round(r[1]*100); }).join(' '));
