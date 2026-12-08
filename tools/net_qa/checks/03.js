// checks/03.js — every number lesson 03 (sharing a link) quotes. Run: node tools/net_qa/checks/03.js
'use strict';
const NET = require('../../../all_lessons/networking/netsim.js');

// ---- the widget's model, copied verbatim from the page's script ----
var GS = [0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.2, 1.4, 1.6, 1.8, 2, 2.25, 2.5, 2.75, 3];
var HS = [2, 4, 8, 16, 32, 64, 128, 256, 512, 1024, 2048, 4096];
var TT = 20000;                                   // frame times simulated per point
function arrivals(r, G) { var t = [], x = 0; for (;;) { x += -Math.log(1 - r()) / G; if (x > TT) return t; t.push(x); } }
function medium(mode, G, a) {                     // returns {S, tx, ok, frames:[[start, ok]...] for the first 40 frame times}
  var r = NET.rng('w03|' + mode + '|' + G + '|' + a), at = arrivals(r, G), st = [], i, j;
  if (mode === 'slotted') for (i = 0; i < at.length; i++) st.push(Math.ceil(at[i]));        // wait for the next slot edge
  else if (mode === 'pure') st = at;
  else {                                          // carrier sense, non-persistent: transmit only if no signal is heard
    for (i = 0; i < at.length; i++) {
      var t = at[i], busy = false;
      for (j = st.length - 1; j >= 0 && st[j] > t - 1 - a; j--) if (st[j] + a <= t) { busy = true; break; }
      if (!busy) st.push(t);                      // a deferred attempt is dropped; Poisson arrivals stand for its retry
    }
  }
  var ok = 0, frames = [];
  for (i = 0; i < st.length; i++) {
    var good = (i === 0 || st[i] - st[i - 1] >= 1) && (i === st.length - 1 || st[i + 1] - st[i] >= 1);
    if (good && st[i] + 1 <= TT) ok++;
    if (st[i] < 40) frames.push([st[i], good]);
  }
  return { S: ok / TT, tx: st.length, ok: ok, att: at.length, frames: frames };
}
function learningSwitch(H, frames) {             // one host per port; learn sources, flood unknown destinations
  var r = NET.rng('w03|switch|' + H), table = {}, entries = 0, flood = 0, copies = 0, win = [], wf = 0;
  for (var i = 0; i < frames; i++) {
    var s = Math.floor(r() * H), d = Math.floor(r() * (H - 1)); if (d >= s) d++;
    if (table[s] === undefined) { table[s] = s; entries++; }   // learn: s lives behind port s
    if (table[d] === undefined) { flood++; wf++; copies += H - 1; } else copies += 1;
    if ((i + 1) % 250 === 0) { win.push(wf / 250); wf = 0; }
  }
  return { flood: flood / frames, entries: entries, copies: copies, perUseful: copies / frames, win: win };
}
// ---- end of the widget's model ----

console.log('§1 links for a full mesh N(N-1)/2:', [10, 100, 1000].map(N => `N=${N}: ${N * (N - 1) / 2}`).join(', '), '; interfaces per machine N-1');
console.log(`§2 pure ALOHA max G=0.5: 1/(2e) = ${(1 / (2 * Math.E)).toFixed(4)}; slotted max G=1: 1/e = ${(1 / Math.E).toFixed(4)}`);
console.log('§2 theory at selected G:', [0.25, 0.5, 1, 2, 3].map(G => `G=${G}: pure ${(G * Math.exp(-2 * G)).toFixed(3)} slotted ${(G * Math.exp(-G)).toFixed(3)}`).join(' | '));
console.log('§2 at either peak a frame survives with prob 1/e, so', (100 * (1 - 1 / Math.E)).toFixed(1) + '% of transmitted frames collide');
console.log('§2 P(no other start in vulnerable period): pure e^-2G at G=0.5 =', Math.exp(-1).toFixed(3), '; slotted e^-G at G=1 =', Math.exp(-1).toFixed(3));
let t0 = process.hrtime.bigint();
['pure', 'slotted'].forEach(m => {
  const rows = GS.map(G => { const x = medium(m, G, 0); return `${G}:${x.S.toFixed(3)}`; });
  console.log(`widget ${m} Monte Carlo S:`, rows.join(' '));
});
console.log(`  (both curves: ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms)`);
[['pure', 0.5], ['pure', 1], ['pure', 2], ['slotted', 1], ['slotted', 2], ['slotted', 3]].forEach(([m, G]) => {
  const x = medium(m, G, 0); console.log(`widget ${m} G=${G}: S=${x.S.toFixed(3)} collided ${(100 * (1 - x.ok / x.tx)).toFixed(1)}% of transmitted frames`);
});
[0.01, 0.1, 1].forEach(a => {
  t0 = process.hrtime.bigint();
  let best = [0, 0]; const rows = GS.map(G => { const x = medium('csma', G, a); if (x.S > best[1]) best = [G, x.S]; return `${G}:${x.S.toFixed(3)}`; });
  const ms = Number(process.hrtime.bigint() - t0) / 1e6;
  const theo = GS.map(G => G * Math.exp(-a * G) / (G * (1 + 2 * a) + Math.exp(-a * G)));
  console.log(`widget csma a=${a}: max S ${best[1].toFixed(3)} at G=${best[0]} | ${rows.join(' ')} (${ms.toFixed(0)} ms)`);
  console.log(`  consistency: non-persistent closed form at G=3: ${theo[theo.length - 1].toFixed(3)}, Monte Carlo ${medium('csma', 3, a).S.toFixed(3)}`);
  [0.5, 1, 3].forEach(G => { const x = medium('csma', G, a); console.log(`  a=${a} G=${G}: S=${x.S.toFixed(3)}, collided ${(100 * (1 - x.ok / x.tx)).toFixed(1)}% of transmitted, deferred ${(100 * (1 - x.tx / x.att)).toFixed(1)}% of attempts`); });
});
console.log(`§3 a -> 0 limit S = G/(1+G): G=1 ${(1 / 2).toFixed(3)}, G=3 ${(3 / 4).toFixed(3)}`);

// §3 propagation vs transmission, minimum frame
const usPerKm = 5;   // assumption stated on the page: about 5 µs per km
function a(km, Mbps, bytes) { return km * usPerKm * 1e-6 / (bytes * 8 / (Mbps * 1e6)); }
console.log(`§3 a = d/(L/R): 1 km, 3 Mbit/s, 1,500 B: ${a(1, 3, 1500).toFixed(5)}; 1 km, 10 Gbit/s, 1,500 B: ${a(1, 10000, 1500).toFixed(2)}; 1 km 1 Gbit/s 1,500 B: ${a(1, 1000, 1500).toFixed(3)}`);
console.log(`§3 transmission of 1,500 B: 3 Mbit/s ${(12000 / 3e6 * 1e3).toFixed(1)} ms; 10 Gbit/s ${(12000 / 10e9 * 1e6).toFixed(1)} µs`);
[[1, 3], [1, 10], [1, 1000]].forEach(([km, M]) => console.log(`§3 min frame 2dR at ${km} km, ${M} Mbit/s: ${(2 * km * usPerKm * 1e-6 * M * 1e6).toFixed(0)} bits = ${(2 * km * usPerKm * 1e-6 * M * 1e6 / 8).toFixed(1)} bytes`));
[10, 1000, 10000].forEach(M => { const dmax = 368 / (2 * M * 1e6); console.log(`§3 46-byte (368-bit) data field at ${M} Mbit/s: d <= ${(dmax * 1e6).toFixed(3)} µs -> cable <= ${(dmax * 1e6 / usPerKm * 1000).toFixed(1)} m`); });
console.log('§3 backoff: mean waits double: 1, 2, 4, 8, 16 slots after 0..4 collisions; slot = round trip 2d = 10 µs per km');

// §4/§5 learning switch
t0 = process.hrtime.bigint();
HS.forEach(H => { const x = learningSwitch(H, 5000); console.log(`widget switch H=${H}: flooded ${(100 * x.flood).toFixed(1)}%, table ${x.entries}, copies ${x.copies} (${x.perUseful.toFixed(1)} per frame), first window ${(100 * x.win[0]).toFixed(1)}% last window ${(100 * x.win[x.win.length - 1]).toFixed(1)}%`); });
console.log(`  (all ${HS.length} switch runs: ${(Number(process.hrtime.bigint() - t0) / 1e6).toFixed(0)} ms)`);
{ const x = learningSwitch(4096, 5000); console.log('§5 4,096 hosts: not yet heard from after 5,000 frames:', 4096 - x.entries); }
console.log('§5 a frame reaches a given host: H=1024 floods each deliver to', 1024 - 1, 'ports');
console.log('§5 48-bit address space 2^48 =', (2 ** 48).toLocaleString('en-US'));
