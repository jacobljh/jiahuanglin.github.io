// proto 03: random access on a shared medium (pure / slotted ALOHA, Monte Carlo with Poisson arrivals),
// and a learning switch: how many frames are flooded as the table fills.
const NET = require('../../../all_lessons/networking/netsim.js');
function poissonTimes(r, G, T) { const t = []; let x = 0; for (;;) { x += -Math.log(1 - r()) / G; if (x > T) return t; t.push(x); } }
function aloha(G, slotted, seed) {
  const r = NET.rng(seed), T = 20000, ts = poissonTimes(r, G, T); let ok = 0;
  if (slotted) { const c = {}; ts.forEach(x => { const s = Math.floor(x); c[s] = (c[s] || 0) + 1; }); for (const k in c) if (c[k] === 1) ok++; }
  else for (let i = 0; i < ts.length; i++) { const prev = i ? ts[i - 1] : -1e9, next = i + 1 < ts.length ? ts[i + 1] : 1e9; if (ts[i] - prev >= 1 && next - ts[i] >= 1) ok++; }
  return ok / T;
}
for (const G of [0.25, 0.5, 1, 2]) console.log(`G=${G}: pure S=${aloha(G, false, 'a' + G).toFixed(3)} (theory ${(G * Math.exp(-2 * G)).toFixed(3)}), slotted S=${aloha(G, true, 's' + G).toFixed(3)} (theory ${(G * Math.exp(-G)).toFixed(3)})`);
console.log('max pure 1/(2e) =', (1 / (2 * Math.E)).toFixed(4), ' max slotted 1/e =', (1 / Math.E).toFixed(4));
// learning switch: H hosts on P ports, random src/dst frames; count floods
function sw(H, frames, seed) {
  const r = NET.rng(seed), table = {}; let flood = 0; const port = h => h % 8;
  const curve = [];
  for (let i = 0; i < frames; i++) { const s = Math.floor(r() * H), d = Math.floor(r() * H); table[s] = port(s); if (table[d] === undefined) flood++; if ((i + 1) % (frames / 10) === 0) curve.push((100 * flood / (i + 1)).toFixed(1)); }
  return { flood, entries: Object.keys(table).length, curve };
}
for (const H of [8, 64, 1024]) { const x = sw(H, 5000, 'sw' + H); console.log(`switch, ${H} hosts, 5000 frames: flooded ${x.flood} (${(100 * x.flood / 5000).toFixed(1)}%), table ${x.entries}, cumulative flood % by tenths ${x.curve.join(' ')}`); }
console.log('wires for full mesh: N=10', 10 * 9 / 2, 'N=100', 100 * 99 / 2, 'N=1000', 1000 * 999 / 2);
