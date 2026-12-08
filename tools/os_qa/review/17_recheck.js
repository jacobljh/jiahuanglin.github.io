// Independent recheck of lesson 17 (reviewer). Run from repo root: node tools/os_qa/review/17_recheck.js
'use strict';
const path = require('path');
const OSL = require(path.resolve(__dirname, '../../../all_lessons/operating_systems/os_lab.js'));
const { loadPage } = require(path.resolve(__dirname, '../../chain/dom_probe.js'));

// ---- the toy guest kernel, as in the page's listing and the widget's GUEST string
const SRC = 'li r0, 0\nli r1, 30\nloop: addi r0, 1\ncli\nst r0, [0]\nsti\naddi r1, -1\njnz r1, loop\nout r0\nhalt';
const code = OSL.asm(SRC).code;
const bare = OSL.run({ procs: [{ name: 'guest', code }], mode: 'bare', maxTicks: 1000 });
const ex = bare.trace.filter(e => e.kind === 'exec');
const priv = ex.filter(e => ['cli', 'sti', 'out'].includes(e.op));
const byOp = {}; priv.forEach(e => byOp[e.op] = (byOp[e.op] || 0) + 1);
console.log('bare: executed', ex.length, 'privileged', priv.length, JSON.stringify(byOp), (100 * priv.length / ex.length).toFixed(1) + '%', '| output', bare.out.map(o => o.v), '| ticks', bare.ticks);
// analytic count: 2 setup + 30 * 6 loop + out + halt
console.log('analytic: 2 + 30*6 + 2 =', 2 + 30 * 6 + 2, '; privileged 30+30+1 =', 61);
const prot = OSL.run({ procs: [{ name: 'guest', code, base: 0, bound: 32 }], mode: 'protected', quantum: 8, maxTicks: 1000 });
const kill = prot.trace.find(e => e.kind === 'kill') || prot.trace.find(e => /privileged/.test(e.why || ''));
console.log('protected: executed before kill', prot.procs[0].executed, '| kill event', JSON.stringify(kill), '| why', prot.procs[0].why);
// my own emulation cost: every executed instruction 1 tick, every privileged one T more
for (const T of [1, 10, 100, 1000]) { const t = ex.length + T * priv.length; console.log(`T=${T}: ${t} ticks, slowdown ${(t / ex.length).toFixed(2)}x`); }

// ---- slowdown model 1 + sT
for (const s of [1e-4, 1e-3, 1e-2]) console.log(`T=1000 s=${s}: ${(1 + s * 1000).toFixed(2)}x`);

// ---- 2D walk: enumerate references explicitly (not the closed form)
function walk2d(n, m) {
  if (m === 0) return n;
  let refs = 0;
  for (let lvl = 0; lvl < n; lvl++) { for (let h = 0; h < m; h++) refs++; refs++; } // host walk for the table's gPA, then the guest entry
  for (let h = 0; h < m; h++) refs++;                                                  // host walk for the data's gPA
  return refs;
}
for (const [n, m] of [[4, 4], [5, 5], [4, 3], [3, 3], [4, 0], [1, 1], [5, 0]]) console.log(`walk n=${n} m=${m}: ${walk2d(n, m)} (closed form ${m ? n * m + n + m : n})`);
for (const hit of [0.99, 0.95, 0.9]) {
  const nat = 1 + (1 - hit) * 4, nes = 1 + (1 - hit) * 24;
  console.log(`hit ${hit}: native ${nat.toFixed(3)} nested ${nes.toFixed(3)} overhead ratio ${((nes - 1) / (nat - 1)).toFixed(2)}`);
}
console.log('24 / 4 =', 24 / 4, '(the paper: "six times more")');

// ---- widget readouts
const page = loadPage(path.resolve(__dirname, '../../../all_lessons/operating_systems/17_virtual_machines_and_containers.html'));
const show = l => console.log(l, '| miss', page.text('w17-miss'), '| acc', page.text('w17-acc'), '| slow', page.text('w17-slow'), '| toy', page.text('w17-toy'), '| ctr', page.text('w17-ctr'));
show('default');
page.set('w17-c', 1); show('T=10');
page.set('w17-c', 2); show('T=100');
page.set('w17-c', 3); page.set('w17-s', -4); show('s=0.01% T=1000');
page.set('w17-s', -2); show('s=1% T=1000');
page.set('w17-t', 950); show('hit 95%');
page.set('w17-t', 990); page.set('w17-h', 3); show('host 3 (2 MiB host pages)');
page.set('w17-g', 3); show('guest 3 host 3');
page.set('w17-g', 5); page.set('w17-h', 5); show('5 x 5');
page.set('w17-g', 4); page.set('w17-h', 0); show('native');
page.set('w17-g', 1); show('first slider at min');
