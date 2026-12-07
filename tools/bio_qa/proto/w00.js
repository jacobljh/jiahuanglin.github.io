// w00.js — prototype of the lesson-00 widget model (same code as in the page).
var TARGET = 'METHINKS IT IS LIKE A WEASEL', AL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ ', L = TARGET.length, MAXG = 2000;
function lcg(seed){ var s = seed >>> 0; return function(){ s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
function score(a){ var k = 0, i; for(i = 0; i < L; i++) if(a[i] === TARGET.charCodeAt(i)) k++; return k; }
function run(n, mu, select, seed){
  var r = lcg(seed), i, g, k, parent = [], kid, best, bestS, sc, pick, trace = [], hit = -1, top = 0, tries = 0;
  for(i = 0; i < L; i++) parent.push(AL.charCodeAt(Math.floor(r()*27)));
  trace.push(score(parent)); top = trace[0];
  for(g = 1; g <= MAXG; g++){
    best = null; bestS = -1; pick = Math.floor(r()*n);
    for(k = 0; k < n; k++){
      kid = parent.slice(); for(i = 0; i < L; i++) if(r() < mu) kid[i] = AL.charCodeAt(Math.floor(r()*27));
      tries++; sc = score(kid);
      if(select ? sc > bestS : k === pick){ bestS = sc; best = kid; }
    }
    parent = best; trace.push(bestS); if(bestS > top) top = bestS;
    if(select && bestS === L){ hit = g; break; }
  }
  return {hit: hit, top: top, tries: tries, last: String.fromCharCode.apply(null, parent), trace: trace};
}
if (typeof module !== 'undefined') {
  for (var s = 1; s <= 6; s++) { var a = run(100, 0.05, true, s), b = run(100, 0.05, false, s); console.log('seed', s, 'on: gens', a.hit, 'tries', a.tries, '| off: best ever', b.top, '/28 last', b.trace[b.trace.length-1]); }
  [[100,0.30],[5,0.05],[100,0.005],[200,0.05],[20,0.05]].forEach(function(c){ var a = run(c[0], c[1], true, 1); console.log('n', c[0], 'mu', c[1], '→ gens', a.hit, 'final', a.trace[a.trace.length-1], 'top', a.top); });
  console.log('27^28 =', Math.pow(27,28).toExponential(3), '; at 1e9/s:', (Math.pow(27,28)/1e9/3.15576e7).toExponential(2), 'years; 27^10 =', Math.pow(27,10).toExponential(3), '→', (Math.pow(27,10)/1e9/86400).toFixed(2), 'days at 1e9/s');
}
