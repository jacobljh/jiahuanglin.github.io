// w03 prototype: two people (A, B), fish (f) and coconuts (c) per hour, 8 hours each.
// Preferences: each wants EQUAL numbers of fish and coconuts.
// Autarky: x = 8 / (1/f + 1/c).
// Efficient joint plan: maximise X s.t. total fish = total coconuts = X (an LP).
//   H = person with the lower opportunity cost of fish (c/f); L = the other.
//   L works all 8h on coconuts; H spends t hours on fish: f_H t = c_H (8-t) + 8 c_L  =>  t = 8(c_H+c_L)/(f_H+c_H)
//   if t > 8: H fishes 8h, L spends s hours on fish: 8 f_H + f_L s = c_L (8-s)  =>  s = 8 (c_L - f_H)/(f_L + c_L)
// Trade at price p (coconuts per fish): H sells y = D/(1+p) fish, D = fishH - cocH (H's own output gap).
//   H eats X - y of each, L eats y of each. Both weakly gain iff p in [D/(X-aH) - 1, D/aL - 1].

function auto(f, c) { return 8 / (1 / f + 1 / c); }

function model(fA, cA, fB, cB) {
  var oc = [cA / fA, cB / fB];                 // coconuts given up per fish
  var a = [auto(fA, cA), auto(fB, cB)];
  var P = [{ f: fA, c: cA }, { f: fB, c: cB }];
  var same = (cA * fB === cB * fA);            // integer inputs -> exact
  var Hi = oc[0] <= oc[1] ? 0 : 1, Li = 1 - Hi; // H = lower OC of fish
  var H = P[Hi], L = P[Li];
  var out = { oc: oc, a: a, H: Hi, L: Li, same: same };
  if (same) {
    out.X = a[0] + a[1]; out.t = null; out.s = 0; out.gain = 0;
    out.prod = [{ fish: a[0], coc: a[0], hf: 0 }, { fish: a[1], coc: a[1], hf: 0 }];
    out.pLo = out.pHi = oc[0]; out.D = 0; out.hFish = a[Hi]; out.lFish = a[Li];
    return out;
  }
  var t = 8 * (H.c + L.c) / (H.f + H.c), s = 0;
  var hFish, hCoc, lFish, lCoc, tH = t, tL = 0;
  if (t <= 8) {
    hFish = H.f * t; hCoc = H.c * (8 - t); lFish = 0; lCoc = 8 * L.c;
    tH = t; tL = 0;
  } else {
    s = 8 * (L.c - H.f) / (L.f + L.c);
    hFish = 8 * H.f; hCoc = 0; lFish = L.f * s; lCoc = L.c * (8 - s);
    tH = 8; tL = s;
  }
  var X = hFish + lFish;                         // = hCoc + lCoc
  var D = hFish - hCoc;
  out.t = t; out.s = s; out.tH = tH; out.tL = tL; out.X = X; out.D = D;
  out.gain = X - a[0] - a[1];
  var prod = []; prod[Hi] = { fish: hFish, coc: hCoc }; prod[Li] = { fish: lFish, coc: lCoc };
  out.prod = prod;
  out.hFish = hFish; out.lFish = lFish;
  out.pLo = D / (hFish - a[Hi]) - 1;                       // H eats hFish - y
  out.pHi = (a[Li] - lFish > 1e-12) ? D / (a[Li] - lFish) - 1 : Infinity; // L eats lFish + y
  return out;
}
function atPrice(m, p) {
  if (m.same) return { y: 0, cH: m.a[m.H], cL: m.a[m.L], gH: 0, gL: 0 };
  var y = m.D / (1 + p), cH = m.hFish - y, cL = m.lFish + y;
  return { y: y, cH: cH, cL: cL, gH: cH - m.a[m.H], gL: cL - m.a[m.L] };
}

module.exports = { model: model, atPrice: atPrice, auto: auto };

if (require.main === module) {
  var m = model(6, 3, 2, 2);
  console.log('default: oc', m.oc, 'auto', m.a, 'H', m.H, 't', m.t, 'X', m.X, 'gain', m.gain, 'D', m.D, 'p range', m.pLo, m.pHi);
  [0.5, 0.714, 0.75, 1.0].forEach(function (p) { var r = atPrice(m, p); console.log('p', p, JSON.stringify(r)); });
  // equal split price
  var pe = (function () { var X = m.X, aH = m.a[m.H], aL = m.a[m.L]; // X - D/(1+p) - aH = D/(1+p) - aL -> D/(1+p) = (X - aH + aL)/2
    return 2 * m.D / (X - aH + aL) - 1; })();
  console.log('equal-split p', pe, JSON.stringify(atPrice(m, pe)));

  // sweep: invariants over all integer pairs 1..12
  var bad = 0, n = 0, tgt8 = 0, rngMismatch = 0, negGain = 0, maxErr = 0;
  for (var fA = 1; fA <= 12; fA++) for (var cA = 1; cA <= 12; cA++) for (var fB = 1; fB <= 12; fB++) for (var cB = 1; cB <= 12; cB++) {
    n++;
    var mm = model(fA, cA, fB, cB);
    if (!(mm.gain >= -1e-9)) negGain++;
    if (mm.same) { if (Math.abs(mm.gain) > 1e-9) bad++; continue; }
    if (!(mm.gain > 1e-9)) bad++;
    // feasibility
    if (mm.tH < -1e-9 || mm.tH > 8 + 1e-9 || mm.tL < -1e-9 || mm.tL > 8 + 1e-9) bad++;
    // time check: fish==coconuts total
    var totF = mm.prod[0].fish + mm.prod[1].fish, totC = mm.prod[0].coc + mm.prod[1].coc;
    maxErr = Math.max(maxErr, Math.abs(totF - totC), Math.abs(totF - mm.X));
    // range ordering
    if (!(mm.pLo <= mm.pHi + 1e-9)) bad++;
    // gains at endpoints
    var lo = atPrice(mm, mm.pLo), hi = atPrice(mm, mm.pHi);
    if (lo.gH < -1e-9 || lo.gL < -1e-9 || hi.gH < -1e-9 || hi.gL < -1e-9) bad++;
    // gains add up to total
    var mid = atPrice(mm, (mm.pLo + mm.pHi) / 2);
    if (Math.abs(mid.gH + mid.gL - mm.gain) > 1e-9) bad++;
    // L balance: y fish bought = p*y coconuts paid, equal bundles for L
    // H side: fish H = prodFish_H - y; coc H = prodCoc_H + p*y -> equal
    var p = (mm.pLo + mm.pHi) / 2, r = atPrice(mm, p);
    var Hf = mm.prod[mm.H].fish - r.y, Hc = mm.prod[mm.H].coc + p * r.y;
    var Lf = mm.prod[mm.L].fish + r.y, Lc = mm.prod[mm.L].coc - p * r.y;
    if (Math.abs(Hf - Hc) > 1e-8 || Math.abs(Lf - Lc) > 1e-8 || Math.abs(Hf - r.cH) > 1e-8 || Math.abs(Lf - r.cL) > 1e-8) bad++;
    // regime t<=8 : range == [oc_H, oc_L]
    if (mm.t <= 8) { if (Math.abs(mm.pLo - mm.oc[mm.H]) > 1e-9 || Math.abs(mm.pHi - mm.oc[mm.L]) > 1e-9) rngMismatch++; }
    else { tgt8++; if (!(mm.pLo >= mm.oc[mm.H] - 1e-9 && mm.pHi <= mm.oc[mm.L] + 1e-9)) rngMismatch++; }
  }
  console.log('sweep n', n, 'bad', bad, 'negGain', negGain, 'regime t>8 count', tgt8, 'range mismatches', rngMismatch, 'maxErr', maxErr);

  // brute-force LP check on a grid for random cases (max min(F,C))
  function brute(fA, cA, fB, cB) {
    var best = 0, N = 400;
    for (var i = 0; i <= N; i++) for (var j = 0; j <= N; j++) {
      var tA = 8 * i / N, tB = 8 * j / N;
      var F = fA * tA + fB * tB, C = cA * (8 - tA) + cB * (8 - tB);
      best = Math.max(best, Math.min(F, C));
    }
    return best;
  }
  var cases = [[6, 3, 2, 2], [4, 1, 1, 10], [9, 3, 3, 2], [12, 6, 2, 2], [6, 5, 3, 3], [8, 2, 2, 3], [3, 9, 5, 5], [2, 2, 6, 3]];
  cases.forEach(function (c) {
    var mm = model.apply(null, c);
    console.log(c.join(','), 'X', mm.X.toFixed(4), 'brute', brute.apply(null, c).toFixed(4), 'autarky total', (mm.a[0] + mm.a[1]).toFixed(3), 'gain', mm.gain.toFixed(3), 'pct', (mm.gain / (mm.a[0] + mm.a[1]) * 100).toFixed(1) + '%', 'range', mm.pLo.toFixed(3), mm.pHi.toFixed(3), 'oc', mm.oc.map(function (v) { return v.toFixed(3); }).join('/'), 't', mm.t && mm.t.toFixed(2));
  });
}
