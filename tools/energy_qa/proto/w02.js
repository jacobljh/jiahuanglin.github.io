// 02 一座城要多少地: land = N * w / p ; city = N / 10000 per km2 (示意)
// p (W/m2 of land, long-run average): wood 0.2 (示意 middle of MacKay 0.095–0.254 & Wrigley-derived 0.13–0.30),
// crops 0.5 (MacKay 'plants 0.5'; derived 100–171 W/m2 sun x 0.25–0.5% harvested), PV 9.1 (Nøland median), gas 350 (Nøland, incl pipelines)
var SRC = {wood:['薪柴林',0.2], crop:['粮食作物',0.5], pv:['光伏电站',9.1], gas:['燃气电站',350]};
function sig2(x){ var e = Math.pow(10, Math.floor(Math.log10(x)) - 1); return Math.round(x/e)*e; }
function wOf(v){ return sig2(100*Math.pow(10, v/100)); }
function nOf(v){ return sig2(Math.pow(10, 4 + v/100)); }
function run(N, w, k){
  var p = SRC[k][1], per = w/p, land = N*per/1e6, city = N/1e4, R = Math.sqrt((land + city)/Math.PI);
  return {per:per, land:land, city:city, ratio:land/city, R:R, haul: k==='wood' ? N*w*86400/16e6/1000 : null};
}
console.log('slider w: v=0', wOf(0), 'v=70', wOf(70), 'v=156', wOf(156), 'v=200', wOf(200));
console.log('slider N: v=0', nOf(0), 'v=100', nOf(100), 'v=200', nOf(200));
// Wrigley derivation
[1,2].forEach(function(t){ [16,19].forEach(function(gj){ console.log('wrigley', t, 't/acre', gj, 'GJ/t ->', (t*gj*1e9/(4046.86*8760*3600)).toFixed(3), 'W/m2'); }); });
// photosynthesis chain
[100,171].forEach(function(s){ [0.0025,0.005,0.01].forEach(function(e){ console.log('sun', s, 'eff', e, '->', (s*e).toFixed(2)); }); });
var cases = [[1e5,100,'crop'],[1e5,500,'wood'],[1e5,500,'crop'],[1e5,3600,'wood'],[1e6,3600,'wood'],[1e5,3600,'crop'],[1e5,3600,'pv'],[1e5,3600,'gas'],[1e6,3600,'gas'],[1e4,100,'gas'],[1e6,10000,'wood'],[1e6,500,'wood'],[1e4,500,'wood']];
cases.forEach(function(c){ var r = run(c[0], c[1], c[2]);
  console.log(c.join(' '), '| per', r.per.toFixed(1), 'm2 | land', r.land.toFixed(2), 'km2 | ratio', r.ratio.toFixed(2), '| R', r.R.toFixed(2), 'km', r.haul ? '| haul '+r.haul.toFixed(0)+' t/d' : ''); });
// linearity check: double w -> double land
var a = run(1e5, 500, 'wood'), b = run(1e5, 1000, 'wood'); console.log('double w -> land x', (b.land/a.land).toFixed(2));
// pop x4 -> ratio same, R x2, tonne-km x8 (mean dist 2R/3)
var c1 = run(1e5,500,'wood'), c4 = run(4e5,500,'wood'); console.log('pop x4: ratio', c1.ratio, c4.ratio, 'R x', (c4.R/c1.R).toFixed(2), 'tkm x', ((c4.haul*c4.R)/(c1.haul*c1.R)).toFixed(2));
// muscle chain: food W/m2 x 25% = mech W/m2
console.log('mech per m2', (0.5*0.25).toFixed(3));
console.log('China per cap W', (31815*1000/8760).toFixed(0));
// stacked wood volume per day for 10万 x 500 W
var J = 1e5*500*86400; console.log('m3 stacked/day', (J/7.4e9).toFixed(0), '-', (J/5.2e9).toFixed(0));
