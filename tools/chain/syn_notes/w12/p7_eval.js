'use strict';
const path = require('path');
const root = path.resolve(__dirname, '../../../../all_lessons/synthetic_vision_new');
const SV = require(path.join(root, 'street.js')); require(path.join(root, 'tables.js')); require(path.join(root, 'l12_data.js')); const L = require(path.join(root, 'l12_proof.js'));
const SYS = SV.L12.systems, M = SYS.length;
const st = L.pool('street', 'S'), exam = L.evaluator('exam');
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length, sd = (a) => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
function resampleRates(pool, rng) { const n = pool.n, idx = new Array(n); for (let i = 0; i < n; i++) idx[i] = Math.floor(rng() * n); const rate = [], mg = []; for (let j = 0; j < M; j++) { let k = 0, m = 0; for (let i = 0; i < n; i++) { k += pool.bits[j][idx[i]]; m += pool.mg[j][idx[i]]; } rate.push(k / n); mg.push(m / n); } return { rate, mg }; }
console.log('exam: rho', L.spearman(exam.col, st.rate).toFixed(3), 'tau', L.kendallB(exam.col, st.rate).toFixed(3), 'rho margin', L.spearman(exam.mg, st.margin).toFixed(3));
for (const proto of ['S', 'W']) for (const w of ['aaaa', 'aaba', 'abba', 'bbba']) {
  const p = L.pool(w, proto), rho = L.spearman(p.rate, st.rate), tau = L.kendallB(p.rate, st.rate), rhoM = L.spearman(p.margin, st.margin);
  const rng = SV.rng(31337), boots = [], bootsT = [];
  for (let r = 0; r < 300; r++) { const a = resampleRates(p, rng), b = resampleRates(st, rng); boots.push(L.spearman(a.rate, b.rate)); bootsT.push(L.kendallB(a.rate, b.rate)); }
  const pick = p.rate.indexOf(Math.min(...p.rate)), best = st.rate.indexOf(Math.min(...st.rate));
  // exclude the home candidate (code === world) when present
  const keep = SYS.map((c, j) => j).filter((j) => SYS[j] !== w); const rhoEx = L.spearman(keep.map((j) => p.rate[j]), keep.map((j) => st.rate[j]));
  const ratio = p.rate.map((x, j) => x / st.rate[j]);
  console.log(proto, w, 'rho', rho.toFixed(3), 'boot mean/sd', mean(boots).toFixed(3), sd(boots).toFixed(3), 'P(rho>=.9)', mean(boots.map((x) => (x >= 0.9 ? 1 : 0))).toFixed(2), '| tau', tau.toFixed(3), 'boot', mean(bootsT).toFixed(3), sd(bootsT).toFixed(3), '| margin rho', rhoM.toFixed(3), '| pick', SYS[pick], 'street rate of pick', (100 * st.rate[pick]).toFixed(1), 'best', SYS[best], (100 * st.rate[best]).toFixed(1), '| rho w/o home', rhoEx.toFixed(3), '| ratio p_sim/p min/max', Math.min(...ratio).toFixed(2), Math.max(...ratio).toFixed(2), 'mean offset pts', (100 * mean(p.rate.map((x, j) => x - st.rate[j]))).toFixed(1));
}
