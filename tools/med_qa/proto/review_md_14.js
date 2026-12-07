// reviewer md: W14 picture vs verdict consistency over a grid (same formulas as the lesson script)
var AX = 50, bad = 0, off = 0, n = 0;
function r2(v){ return Math.round(v*100)/100; }
for (var lr = -0.523; lr <= 1.301; lr += 0.013) for (var lR = 0; lR <= 1.477; lR += 0.021)
for (var p1 = 0; p1 <= 1.0001; p1 += 0.05) for (var p0 = 0; p0 <= 1.0001; p0 += 0.05) {
  var rr = r2(Math.pow(10, lr)), R = Math.round(Math.pow(10, lR)*10)/10;
  var B = (p1*(R-1)+1)/(p0*(R-1)+1), adj = rr/B, up = rr >= 1, rs = up ? rr : 1/rr, Bs = up ? B : 1/B;
  if (rs < 1.005) continue; n++;
  var x = Bs <= 1 ? 1 : (R - Bs < 1e-9 ? Infinity : Bs*(R-1)/(R-Bs));
  var adjS0 = up ? adj : 1/adj; var above = Bs > 1.0001 && adjS0 <= 1.0001; // lesson now uses this
  var adjS = up ? adj : 1/adj, wiped = adjS <= 1.0001;
  // geometric region at the true point: above curve y(x) = rs(x-1)/(x-rs), defined for x > rs
  var geo = isFinite(x) ? (x > rs && R >= rs*(x-1)/(x-rs) - 1e-6) : (R >= rs - 1e-9);
  if (above !== wiped || geo !== above) { bad++; if (bad < 5) console.log('MISMATCH', rr, R, p1.toFixed(2), p0.toFixed(2), above, wiped, geo); }
  if (!(x <= AX) && Bs > 1.0001) off++;
}
console.log('cases', n, 'mismatches', bad, 'off-plot (drawn as edge triangle)', off);
// self-check numbers
console.log('E(50)=', (50+Math.sqrt(50*49)).toFixed(2), 'SC2 B=', (1.8/1.4).toFixed(3), 'adj=', (2/(1.8/1.4)).toFixed(3), 'E(2)=', (2+Math.SQRT2).toFixed(3));
