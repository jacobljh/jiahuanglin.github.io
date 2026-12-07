// checks/13.js — every number lesson 13 quotes. Run: node tools/serving_qa/checks/13.js
// The grammar automaton and stand-in model are the page's own code (the /* core:begin */ ... /* core:end */ block), run here;
// the widget's readouts at its default setting are read back through dom_probe.
const fs = require('fs'), path = require('path');
const PAGE = path.join(__dirname, '../../../all_lessons/llm_serving/13_structured_output.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const L = new Function(core + '; return { generate, legal, contextDependent, forcedString, VOCAB, walk, tokenize };')();

// §1 compounding
const pv = (e, T) => Math.pow(1 - e, T);
console.log('§1 P(valid) eps 1% T 200 =', (100 * pv(0.01, 200)).toFixed(1) + '%', ' eps 0.1% T 200 =', (100 * pv(0.001, 200)).toFixed(1) + '%',
  ' expected attempts at 13.4% =', (1 / pv(0.01, 200)).toFixed(1));

// §3 mask size
const V = 128256;
console.log('§3 mask bits', V, 'bytes', V / 8, 'words32', Math.ceil(V / 32));
// §4 XGrammar context-dependent share
console.log('§4 1134 / 128256 =', (100 * 1134 / V).toFixed(2) + '%');

// widget statistics over 400 seeds
function stats(skill) {
  let valid = 0, fm = 0, tm = 0, fj = 0, tj = 0, ill = 0, n = 0;
  for (let seed = 1; seed <= 400; seed++) {
    const u = L.generate({ masked: false, jump: false, skill, seed, maxSteps: 40 }); if (u.valid) valid++;
    const a = L.generate({ masked: true, jump: false, skill, seed, maxSteps: 40 });
    const b = L.generate({ masked: true, jump: true, skill, seed, maxSteps: 40 });
    if (!a.valid || !b.valid) console.log('  masked run invalid! seed', seed);
    fm += a.forwards; tm += a.tokens; fj += b.forwards; tj += b.tokens;
    a.steps.forEach(st => { if (st.kind !== 'sample') return; const m = Math.max(...st.raw), e = st.raw.map(x => Math.exp(x - m)), S = e.reduce((x, y) => x + y);
      ill += e.reduce((acc, x, i) => acc + (st.ok[i] ? 0 : x), 0) / S; n++; });
  }
  return { valid: valid / 400, tpfMask: tm / fm, tpfJump: tj / fj, ill: ill / n };
}
[6, 7, 8].forEach(k => { const s = stats(k);
  console.log(`skill ${k}: unmasked valid ${(100 * s.valid).toFixed(1)}%  mean illegal mass ${(100 * s.ill).toFixed(1)}%  tokens/forward mask ${s.tpfMask.toFixed(2)}  jump ${s.tpfJump.toFixed(2)}  ratio ${(s.tpfJump / s.tpfMask).toFixed(2)}`); });
// masked trajectories independent of skill
const same = [3, 5, 7, 10].map(k => L.generate({ masked: true, jump: true, skill: k, seed: 6, maxSteps: 40 }).text);
console.log('masked text identical across skill 3..10:', same.every(x => x === same[0]), JSON.stringify(same[0]));

// default trajectory details
const G = L.generate({ masked: true, jump: true, skill: 7, seed: 6, maxSteps: 40 });
console.log('default (jump, skill 7, seed 6):', JSON.stringify(G.text), 'steps', G.steps.length, 'forwards', G.forwards, 'tokens', G.tokens, 'valid', G.valid);
G.steps.forEach((st, i) => console.log(`  step ${i}: ${st.kind} ${JSON.stringify(st.tok)}` + (st.kind === 'sample' ? ` legal ${st.legalCount}/${L.VOCAB.length} cd ${st.cd}` : ` toks ${JSON.stringify(st.toks)}`)));
const s0 = G.steps[1];
console.log('first sample legal tokens:', L.VOCAB.filter((t, i) => s0.ok[i]).join(' '));
console.log('vocab size', L.VOCAB.length);
// pitfall examples
const start = { m: 'lit', p: ['L0', 0], d: 0 };
console.log('legal at start:', L.VOCAB.filter(t => L.legal(start, t)).join('  '));
const inArr2 = L.walk(start, '{"id":1,"xs":[[5');
console.log('inside depth-2 after "5": ] ', L.legal(inArr2, ']'), ' ]] ', L.legal(inArr2, ']]'), ' ]} ', L.legal(inArr2, ']}'),
  ' cd(]]) ', L.contextDependent(inArr2, ']]'), ' cd(]) ', L.contextDependent(inArr2, ']'));
console.log('forced after "{\\"id\\":123":', JSON.stringify(L.forcedString(L.walk(start, '{"id":123'))));
console.log('unmasked runs at default seed:', [6, 7, 8].map(k => { const u = L.generate({ masked: false, jump: false, skill: k, seed: 6, maxSteps: 40 }); return k + ':' + JSON.stringify(u.text) + (u.valid ? ' ok' : ' broke'); }).join('  '));

const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
console.log('widget default readouts:', ['w13-tok', 'w13-leg', 'w13-cd', 'w13-ill', 'w13-ok', 'w13-fw'].map(id => id.slice(4) + '=' + page.text(id)).join('  '));
page.set('w13-t', 0);
console.log('widget at step 0:', ['w13-tok', 'w13-leg'].map(id => id.slice(4) + '=' + page.text(id)).join('  '));
page.set('w13-t', 1);
console.log('widget at step 1:', ['w13-tok', 'w13-leg', 'w13-cd'].map(id => id.slice(4) + '=' + page.text(id)).join('  '));
