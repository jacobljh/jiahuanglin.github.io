// 02 忠诚的算术 — loyalty norm W/S (inspired by selectorate theory; NOT the authors' equations)
// member stays iff g >= (W/S)*g'  -> minimum loyalty payment g* = (W/S)*g'
// coalition bill = W*g* = W^2*g'/S ; leader keeps R - bill (R = 1,000,000 示意); bill > R -> 养不起
// honesty flag: challenger's own total promise = W*g'; if > R the per-head promise is itself unpayable
var R = 1e6;
function solve(W, S, gp){
  S = Math.max(S, W);
  var ratio = W/S, gstar = ratio*gp, bill = W*gstar, keep = R - bill;
  return {W:W, S:S, ratio:ratio, inv:S/W, gstar:gstar, bill:bill, keep:keep, keepShare:keep/R,
          afford: bill <= R, challTotal: W*gp, challOver: W*gp > R, overMult: bill/R};
}
function show(name, W, S, gp){
  var s = solve(W, S, gp);
  console.log(name.padEnd(14), 'W', W, 'S', S, 'W/S 1/' + s.inv.toFixed(1), (100*s.ratio).toPrecision(2) + '%',
    'g*', s.gstar.toPrecision(3), 'bill', s.bill.toPrecision(4), s.afford ? 'keep ' + (100*s.keepShare).toFixed(4) + '%' : '养不起 x' + s.overMult.toFixed(0),
    s.challOver ? '(challenger promise ' + s.challTotal.toExponential(2) + ' > R)' : '');
}
console.log('--- presets, g\' = 100 ---');
show('宫廷政治', 20, 200, 100);
show('军政府', 200, 2000, 100);
show('一党制·全民投票', 2000, 5e7, 100);
show('议会民主', 1e7, 4e7, 100);
console.log('--- teaching checks ---');
var court = solve(20,200,100), party = solve(2000,5e7,100), demo = solve(1e7,4e7,100), junta = solve(200,2000,100);
console.log('one-party per-head price vs court:', (court.gstar/party.gstar).toFixed(0) + 'x cheaper; bill court/party =', (court.bill/party.bill).toFixed(1));
console.log('court & junta same W/S -> same g*:', court.gstar === junta.gstar, '; junta bill / court bill =', junta.bill/court.bill);
console.log('democracy affordable at any g\' in [10,1000]?', [10,100,1000].map(function(g){return solve(1e7,4e7,g).afford;}));
console.log('junta, S -> 1e9:', JSON.stringify(solve(200,1e9,100)));
console.log('junta, S -> 10^6.3:', solve(200, Math.round(Math.pow(10,6.3)), 100).gstar);
// monotonicity: g* falls as S grows (W fixed), bill rises as W grows (S fixed)
var ok = true, prev = Infinity;
for (var ls = 2.3; ls <= 9; ls += 0.1){ var g = solve(200, Math.pow(10, ls), 100).gstar; if (g > prev + 1e-12) ok = false; prev = g; }
prev = -1;
for (var lw = 0.5; lw <= 7; lw += 0.1){ var b = solve(Math.pow(10, lw), 1e7, 100).bill; if (b < prev - 1e-9) ok = false; prev = b; }
console.log('monotone checks:', ok);
// affordability boundary: bill = R  <=>  log S = 2 log W + log g' - log R
[10,100,1000].forEach(function(g){ console.log('g\'=' + g + ': unaffordable when S < W^2*' + g + '/1e6; at S=4e7 that is W >', Math.sqrt(4e7*1e6/g).toFixed(0)); });
