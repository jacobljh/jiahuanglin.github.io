// checks/13.js — every number lesson 13 quotes. Run: node tools/moe_qa/checks/13.js
// The two-engine simulation is the page's own code (the /* core:begin */ ... /* core:end */ block), run here with the
// widget's default settings; the widget's readouts are then read back through dom_probe.
const fs = require('fs'), path = require('path');
const MOE = require('../../../all_lessons/moe/moe_lab.js');
const PAGE = path.join(__dirname, '../../../all_lessons/moe/13_moe_meets_rl.html');
const html = fs.readFileSync(PAGE, 'utf8');
const core = html.split('/* core:begin */')[1].split('/* core:end */')[0];
const C = new Function('MOE', core + '; return { makeNet, rollout, simulate, NT, NSEQ, LEN };')(MOE);

// analytic (R3's measurements on Qwen3-30B-A3B: 48 layers, ~10% routers, 94% tokens, ~6 per token)
console.log('1-(1-0.1)^48 =', (100 * (1 - Math.pow(0.9, 48))).toFixed(1) + '%', ' 6/48 =', (100 * 6 / 48).toFixed(1) + '%',
  ' 1-(1-0.125)^48 =', (100 * (1 - Math.pow(0.875, 48))).toFixed(1) + '%');
console.log('R3 KL MoE / dense =', (1.535e-3 / 6.4e-4).toFixed(2));

// simulation at the widget defaults: L 48, E 128, k 8, eps 0.005
const t0 = process.hrtime.bigint();
const net = C.makeNet(128), ro = C.rollout(net, 48, 8);
const t1 = process.hrtime.bigint();
const S = C.simulate(net, ro, 48, 8, 0.005);
const t2 = process.hrtime.bigint();
console.log(`sim: ${C.NT} tokens = ${C.NSEQ} sequences x ${C.LEN}`);
console.log('defaults (eps 0.005): routers flipped', (100 * S.p).toFixed(1) + '%', ' tokens >=1', (100 * S.any).toFixed(1) + '%',
  ' mean per token', S.mean.toFixed(2), ' independent prediction', (100 * S.pred).toFixed(1) + '%');
console.log('  no-cascade (B routers on A hidden states): flipped', (100 * S.pAlong).toFixed(1) + '%', ' tokens >=1', (100 * S.anyAlong).toFixed(1) + '%',
  ' independent prediction', (100 * (1 - Math.pow(1 - S.pAlong, 48))).toFixed(1) + '%');
console.log('  log-ratio std: token', S.sdTok.toFixed(4), '(exp-1 =', (100 * (Math.exp(S.sdTok) - 1)).toFixed(1) + '%)', ' sequence', S.sdSeq.toFixed(4),
  ' ratio', (S.sdTok / S.sdSeq).toFixed(1), ' sqrt(32)', Math.sqrt(32).toFixed(1));
console.log('  with replay: token', S.sdTokRep.toFixed(4), ' sequence', S.sdSeqRep.toFixed(4), ' no-replay token / replay sequence', (S.sdTok / S.sdSeqRep).toFixed(0));
console.log('  max flips on one token', Math.max.apply(null, S.flips), ' tokens with none', S.flips.filter(f => f === 0).length);
function meanAbs(sel) { const v = S.tok.filter((x, i) => sel(S.flips[i])); return (v.reduce((a, x) => a + Math.abs(x), 0) / v.length).toFixed(4) + ' (n=' + v.length + ')'; }
console.log('  mean |log-ratio| by flips: 0 ->', meanAbs(f => f === 0), ' 1-4 ->', meanAbs(f => f >= 1 && f <= 4), ' >=5 ->', meanAbs(f => f >= 5));
console.log('eps sweep (calibration):');
[0.002, 0.003, 0.005, 0.01].forEach(e => { const R = C.simulate(net, ro, 48, 8, e);
  console.log(`  eps ${e}: routers ${(100 * R.p).toFixed(1)}%  tokens ${(100 * R.any).toFixed(1)}%  per token ${R.mean.toFixed(2)}`); });
console.log('timing (node): net+rollout', (Number(t1 - t0) / 1e6).toFixed(0), 'ms; one simulate', (Number(t2 - t1) / 1e6).toFixed(0), 'ms');

const { loadPage } = require('../../chain/dom_probe.js');
const page = loadPage(PAGE);
if (page.problems.length) console.log('page problems:', page.problems);
const ids = ['w13-p', 'w13-a', 'w13-q', 'w13-m', 'w13-st', 'w13-ss'];
console.log('widget default readouts:', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  '));
page.set('w13-r', 'on');
console.log('widget replay on:       ', ids.map(id => id.slice(4) + '=' + page.text(id)).join('  '));
