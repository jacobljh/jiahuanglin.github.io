// Independent recheck of lesson 03 numbers (reviewer). node tools/net_qa/review/03_recheck.js
var NET = require('../../../all_lessons/networking/netsim.js');
function p(k, v) { console.log(k.padEnd(50), v); }
[10, 100, 1000].forEach(function (N) { p('mesh links N=' + N, N * (N - 1) / 2); });
p('pure max 1/(2e), slotted 1/e', (50 / Math.E).toFixed(2) + '%, ' + (100 / Math.E).toFixed(2) + '%');
p('collide at peak 1-e^-1', (100 * (1 - Math.exp(-1))).toFixed(2) + '%');
p('pure S at G=2', (100 * 2 * Math.exp(-4)).toFixed(2) + '%');
p('pure collide at G=1 theory 1-e^-2', (100 * (1 - Math.exp(-2))).toFixed(2) + '%');
// non-persistent CSMA, Kleinrock-Tobagi closed form (reviewer cross-check only)
function kt(G, a) { return G * Math.exp(-a * G) / (G * (1 + 2 * a) + Math.exp(-a * G)); }
var GS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.25, 2.5, 2.75, 3];
[0.01, 0.1, 1].forEach(function (a) { var b = 0, bg = 0; GS.forEach(function (G) { if (kt(G, a) > b) { b = kt(G, a); bg = G; } }); p('KT theory best on grid a=' + a, (100 * b).toFixed(1) + '% at G=' + bg); });
// my own simulation, same seeds and draw order as the widget states (exponential gaps, 20,000 frame times)
// pure/slotted: a is irrelevant, so the seed uses a = 0 (as checks/03.js; widget fixed by the reviewer to match)
function sim(mode, G, a) {
  var r = NET.rng('w03|' + mode + '|' + G + '|' + (mode === 'csma' ? a : 0)), TT = 20000, t = 0, at = [];
  while (true) { t += -Math.log(1 - r()) / G; if (t > TT) break; at.push(t); }
  var sent = [];
  at.forEach(function (x) {
    if (mode === 'pure') sent.push(x);
    else if (mode === 'slotted') sent.push(Math.ceil(x));
    else { // carrier heard if some sent frame s has x in [s+a, s+a+1)
      var heard = false; for (var q = sent.length - 1; q >= 0 && q >= sent.length - 50; q--) if (x >= sent[q] + a && x < sent[q] + a + 1) heard = true;
      if (!heard) sent.push(x);
    }
  });
  var ok = 0;
  for (var i = 0; i < sent.length; i++) {
    var clash = false;
    for (var j = i - 1; j >= 0 && sent[i] - sent[j] < 1; j--) clash = true;
    for (j = i + 1; j < sent.length && sent[j] - sent[i] < 1; j++) clash = true;
    if (!clash && sent[i] + 1 <= TT) ok++;
  }
  return { S: ok / TT, col: 1 - ok / sent.length, def: 1 - sent.length / at.length };
}
p('sim pure G=0.5', JSON.stringify(sim('pure', 0.5, 0.1)));
p('sim slotted G=1', JSON.stringify(sim('slotted', 1, 0.1)));
p('sim pure G=2 S', (100 * sim('pure', 2, 0.1).S).toFixed(1) + '%');
p('sim pure G=1 collided', (100 * sim('pure', 1, 0.1).col).toFixed(1) + '%');
['pure'].concat([0.01, 0.1, 1]).forEach(function (a) {
  var mode = a === 'pure' ? 'pure' : 'csma', aa = a === 'pure' ? 0.1 : a, b = 0, bg = 0;
  var all = GS.map(function (G) { return sim(mode, G, aa); });
  all.forEach(function (s, k) { if (s.S > b) { b = s.S; bg = GS[k]; } });
  p('sim ' + mode + ' a=' + aa + ' best / collide@G=1', (100 * b).toFixed(1) + '% at G=' + bg + ' / ' + (100 * all[GS.indexOf(1)].col).toFixed(1) + '%');
});
p('G/(1+G) at G=1', 1 / 2);
// Ethernet numbers, 5 us/km assumption
var d = 5e-6;
p('1500B at 3 Mbit/s ms', 12000 / 3e6 * 1e3);
p('a at 3 Mbit/s', (d / (12000 / 3e6)).toFixed(5));
p('1500B at 10G us; a', 12000 / 10e9 * 1e6 + '; ' + (d / (12000 / 10e9)).toFixed(2));
[3e6, 10e6, 1e9].forEach(function (R) { p('2dR bits per km at ' + R, Math.round(2 * d * R)); });
[10e6, 1e9, 10e9].forEach(function (R) { p('max length m for 368 bits at ' + R, (368 / (2 * R) / d * 1000).toFixed(1)); });
// learning switch, my implementation with the widget's seed and draw order
function sw(H, F) {
  var r = NET.rng('w03|switch|' + H), known = new Set(), fl = 0, copies = 0;
  for (var i = 0; i < F; i++) {
    var s = Math.floor(r() * H), dd = Math.floor(r() * (H - 1)); if (dd >= s) dd++;
    known.add(s);
    if (!known.has(dd)) { fl++; copies += H - 1; } else copies++;
  }
  return 'flood ' + (100 * fl / F).toFixed(2) + '% entries ' + known.size + ' copies/frame ' + (copies / F).toFixed(2) + ' unheard ' + (H - known.size);
}
[8, 64, 1024, 4096].forEach(function (H) { p('switch H=' + H, sw(H, 5000)); });
// analytic expectation of floods: sum_i (1-1/H)^i / F
[8, 64, 1024, 4096].forEach(function (H) { p('expected flood frac H=' + H, (100 * H * (1 - Math.pow(1 - 1 / H, 5000)) / 5000).toFixed(2) + '%'); });
