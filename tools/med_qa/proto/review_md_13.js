// reviewer md: W13 picture (curve, relative units, log-log slope) vs KPI consistency
function inc(t, k, M){ return 100*M*Math.pow(t/70, k - 1); }
var bad = 0;
for (var k = 1; k <= 7; k++) for (var r = 1; r <= 10; r += 0.5) ['none','one','all'].forEach(function(mode){
  var M = mode === 'none' ? 1 : (mode === 'one' ? r : Math.pow(r, k));
  var kpi = Math.pow(70/40, k - 1), pic = inc(70, k, M)/inc(40, k, M);
  if (Math.abs(kpi - pic) > 1e-9) bad++;
  var slope = (Math.log10(inc(90, k, M)) - Math.log10(inc(20, k, M)))/(Math.log10(90) - Math.log10(20));
  if (Math.abs(slope - (k - 1)) > 1e-9) bad++;
  if (Math.abs(inc(70, k, M)/inc(70, k, 1) - M) > 1e-6*M) bad++;
  var dbl = k > 1 ? 60*(Math.pow(2, 1/(k - 1)) - 1) : null;
  if (dbl && Math.abs(inc(60 + dbl, k, M)/inc(60, k, M) - 2) > 1e-9) bad++;
});
console.log('mismatches', bad);
console.log('k4', Math.pow(1.75,3).toFixed(2), (60*(Math.pow(2,1/3)-1)).toFixed(2), 'k7', Math.pow(1.75,6).toFixed(2), (60*(Math.pow(2,1/6)-1)).toFixed(2));
console.log('1.5^2', 1.5*1.5, '1.5^6', Math.pow(1.5,6).toFixed(2), '64x at 40 vs 70', (64*Math.pow(40/70,5)).toFixed(2));
