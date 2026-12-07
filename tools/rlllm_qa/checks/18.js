// checks/18.js — every number lesson 18 quotes. Run: node tools/rlllm_qa/checks/18.js
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const PAGE = path.join(__dirname, '../../../all_lessons/rl_for_llms/18_agentic_rl.html');
const LAT = [0.1, 0.5, 1, 2, 5, 10, 30];
const ids = ['w18-g', 'w18-e', 'w18-kv', 'w18-pf', 'w18-t', 'w18-b', 'w18-f'];
function show(n, L, m) {
  const p = loadPage(PAGE); p.set('w18-m', m); p.set('w18-l', LAT.indexOf(L)); p.set('w18-n', n);
  console.log(('n=' + n + ' L=' + L + ' mask=' + m).padEnd(24), ids.map(i => i.slice(4) + '=' + p.text(i)).join('  '));
}
show(8, 5, 'on'); show(8, 5, 'off'); show(8, 30, 'on'); show(16, 5, 'on'); show(1, 5, 'off');
// analytic, independent of the page
const P = 600, g = 200, o = 500, R = 40;
function c(n, L) { const gen = (n + 1) * g / R, wait = n * L, busy = gen / (gen + wait);
  return { ctx: P + n * o + (n + 1) * g, pol: (n + 1) * g, env: n * o, reuse: P + n * o, rebuild: (n + 1) * P + (g + o) * n * (n + 1) / 2,
    total: gen + wait, busy, inflight: Math.ceil(64 / busy) }; }
const a = c(8, 5);
console.log('n=8: ctx', a.ctx, 'policy', a.pol, 'env share of unmasked', (100 * a.env / (a.env + a.pol)).toFixed(1) + '%',
  'KV MB', (a.ctx * 131072 / 1e6).toFixed(0), 'reuse', a.reuse, 'rebuild', a.rebuild, 'ratio', (a.rebuild / a.reuse).toFixed(2));
console.log('n=8 L=5: episode', a.total, 's busy', (100 * a.busy).toFixed(1) + '% inflight', a.inflight, ' 9x5 =', 9 * 5, ' 700x36 =', 700 * 36);
const b = c(8, 30); console.log('n=8 L=30: episode', b.total, 's busy', (100 * b.busy).toFixed(1) + '% inflight', b.inflight);
const d = c(16, 5); console.log('n=16: reuse', d.reuse, 'rebuild', d.rebuild);
console.log('per-turn tool share o/(g+o) =', (100 * o / (g + o)).toFixed(1) + '%');
