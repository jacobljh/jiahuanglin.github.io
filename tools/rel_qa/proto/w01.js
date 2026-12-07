// w01.js — prototype for 01_what_counts widget 「定义一换，名单就变」 + prose/self-check numbers. node tools/rel_qa/proto/w01.js
'use strict';
const cases = [['A', [1,1,1,1,1,1,1], 1], ['B', [1,0,1,1,1,1,1], 1], ['C', [1,0,1,1,1,1,0], null], ['D', [1,0,1,0,0,0,0], 0],
  ['E', [0,0,1,1,1,0,1], 0], ['F', [0,0,1,1,0,0,1], 0], ['G', [0,0,0,1,0,1,1], 0], ['H', [0,0,0,0,0,0,0], 0],
  ['I', [0,0,0,1,1,1,1], 0], ['J', [1,0,1,1,1,1,0], 1]];
const sum = f => f.reduce((a, b) => a + b, 0);
const defs = { tylor: f => f[0] === 1, mono: f => f[1] === 1, durk: f => !!(f[2] && f[3] && f[4]) };
function evalDef(fn, cIs) {
  let inN = 0, miss = [], extra = [];
  cases.forEach(([n, f, r]) => { const ref = r === null ? cIs : r, inc = fn(f) ? 1 : 0; inN += inc; if (ref && !inc) miss.push(n); if (!ref && inc) extra.push(n); });
  return { inN, miss, extra, err: miss.length + extra.length };
}
for (const cIs of [1, 0]) {
  console.log(`--- 祭祖算宗教 = ${cIs}`);
  for (const [k, fn] of Object.entries(defs)) { const r = evalDef(fn, cIs); console.log(k.padEnd(6), 'in', r.inN, 'miss', r.miss.join('') || '-', 'extra', r.extra.join('') || '-', 'err', r.err); }
  let best = 99, bk = [];
  for (let k = 1; k <= 7; k++) { const r = evalDef(f => sum(f) >= k, cIs); console.log(`>=${k}`.padEnd(6), 'in', r.inN, 'miss', r.miss.join('') || '-', 'extra', r.extra.join('') || '-', 'err', r.err); if (r.err < best) { best = r.err; bk = [k]; } else if (r.err === best) bk.push(k); }
  console.log('best multi-dim', best, 'at k =', bk.join(','));
  // single features
  for (let j = 0; j < 7; j++) { const r = evalDef(f => f[j] === 1, cIs); console.log(`single F${j + 1}`, 'err', r.err, 'miss', r.miss.join('') || '-', 'extra', r.extra.join('') || '-'); }
}
// any rule at all (any boolean function of the 7 features) cannot separate C from J: identical vectors
console.log('C == J ?', JSON.stringify(cases[2][1]) === JSON.stringify(cases[9][1]));
// self-check: add a feature F8 "有自己的经书" (示意) — not used.
// self-check Q: 一个新案例 K「每周礼拜、有经书但没有专职神职人员的会众」 vector [1,1,1,1,1,1,0] sum 6 -> in at k=5 and 6.
console.log('K sum', sum([1,1,1,1,1,1,0]));
// self-check Q2: 若把 E 国家纪念日加上 F6 终极关怀 -> [0,0,1,1,1,1,1] sum 5 -> 多维>=5 would 多圈 E.
console.log('E+F6 sum', sum([0,0,1,1,1,1,1]));
