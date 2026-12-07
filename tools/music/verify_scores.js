#!/usr/bin/env node
/* tools/music/verify_scores.js — 《作曲的逻辑》乐谱库的"出厂检验"。
 *
 * 对 all_lessons/music/lessons/scores_*.js 里的每一首：
 *   1. 结构：每小节拍数 = 拍号；各旋律声部等长；记号都能解析（MK.validatePiece）
 *   2. 渲染：同一份 musickit.js 在 Node 里合成（和浏览器里是同一份代码），检查无 NaN / 无削波 / 无咔哒声 / 结尾淡出
 *   3. 独立的"耳朵"：不看乐谱，只看合成出来的采样——对每个声部抽查音符，用 YIN 盲测基频（单音）或谱峰在场检验（和弦/重叠），
 *      与乐谱上的音高比对（容差 30 音分；Karplus-Strong/钢琴等带非谐性的乐器放宽）
 *   4. 第二证人：tools/music/witnesses.js 里登记了的曲子，与别人敲的 LilyPond（Mutopia/Wikipedia）逐音逐拍比对
 *
 * 用法：node tools/music/verify_scores.js [--id ode-to-joy] [--quick] [--wav out_dir] [--spec out_dir] [--verbose]
 */
'use strict';
const fs = require('fs');
const path = require('path');
const LESSONS = path.join(__dirname, '..', '..', 'all_lessons', 'music', 'lessons');
const MK = require(path.join(LESSONS, 'musickit.js'));
const AN = require('./analyze.js');
const LY = require('./lilypond_subset.js');

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : null; };

require(path.join(LESSONS, 'scores_common.js'));
fs.readdirSync(LESSONS).filter(f => /^scores_\d+\.js$/.test(f)).sort().forEach(f => require(path.join(LESSONS, f)));

const only = opt('--id');
const ids = Object.keys(MK.scores).filter(id => !only || id === only);
if (!ids.length) { console.error('no pieces' + (only ? ' matching ' + only : '')); process.exit(2); }
const witnesses = fs.existsSync(path.join(__dirname, 'witnesses.js')) ? require('./witnesses.js') : [];

const INHARMONIC = { bell: 1, celesta: 1, marimba: 1, timpani: 1, riser: 1, piano: 0.5, harp: 0.5 };   // 基频可能很弱或偏离整数倍
const db = (x) => 20 * Math.log10(Math.max(x, 1e-9));
let failures = 0, warnings = 0;
const bad = (id, msg) => { failures++; console.log('  ✗ ' + msg); };
const warn = (id, msg) => { warnings++; console.log('  ! ' + msg); };

function checkStats(id, r, samples, piece) {
  const st = AN.stats(samples);
  const sec = samples.length / r.sr;
  const tailAmp = Math.max.apply(null, Array.from(samples.slice(samples.length - 200)).map(Math.abs));
  const line = `  dur ${sec.toFixed(1)}s · peak ${db(st.peak).toFixed(1)} dBFS · rms ${db(st.rms).toFixed(1)} dBFS · dc ${st.dc.toExponential(1)} · maxJump ${st.maxJump.toFixed(3)}`;
  console.log(line);
  if (st.nan) bad(id, 'NaN samples: ' + st.nan);
  if (st.peak > 0.999) bad(id, 'clipping: peak ' + st.peak);
  if (st.clip > 0) bad(id, 'clipped samples: ' + st.clip);
  if (Math.abs(st.dc) > 0.01) bad(id, 'DC offset ' + st.dc);
  // 带噪声的打击乐（军鼓、踩镲……）本来就是相邻采样差很大的信号，不能拿咔哒声的阈值去卡它
  const noisy = (piece.voices || []).some(v => v.grid && Object.keys(v.grid).some(k => /^(snare|hat|ohat|ride|clap)$/.test(k)));
  if (st.maxJump > (noisy ? 1.6 : 0.9)) bad(id, 'click suspected: maxJump ' + st.maxJump);
  if (st.rms < 0.005) bad(id, 'almost silent: rms ' + st.rms);
  if (tailAmp > 0.02) bad(id, 'abrupt end: tail amp ' + tailAmp);
  return st;
}

function pitchOracle(id, piece, r) {
  let checked = 0, ok = 0, octave = 0, fail = 0;
  const vlist = piece.voices;
  vlist.forEach((v, vi) => {
    if (v.grid) return;
    const evs = r.events.filter(e => e.voice === vi && !e.drum && e.hz).sort((a, b) => a.t0 - b.t0);
    const stem = r.stems[vi];
    const inh = INHARMONIC[v.inst || 'piano'] || 0;
    const stride = Math.max(1, Math.floor(evs.length / 40));
    for (let k = 0; k < evs.length; k += stride) {
      const e = evs[k];
      const dur = e.t1 - e.t0;
      if (dur < 0.14) continue;
      const a = e.t0 + Math.min(0.09, dur * 0.4), b = Math.min(e.t1 - 0.01, e.t0 + 0.55);
      if (b - a < 0.05) continue;
      const overl = evs.filter(o => o !== e && o.t0 < b && o.t1 > a);
      const sameStart = evs.filter(o => o !== e && Math.abs(o.t0 - e.t0) < 1e-6);
      checked++;
      if (overl.length || sameStart.length) {                       // 多音：谱峰在场检验
        const group = [e].concat(overl, sameStart);
        const lows = group.map(g => AN.presence(stem, r.sr, a, b, g.hz));
        const minp = Math.min.apply(null, lows);
        if (minp >= 10) ok++; else { fail++; bad(id, `voice ${vi} (${v.name || v.inst}) @${e.t0.toFixed(2)}s ${e.token}: weak partial presence ${lows.map(x => x.toFixed(0)).join('/')} dB`); }
        continue;
      }
      const W = 1536, i0 = Math.max(0, Math.round(a * r.sr));
      if (i0 + W + 1200 >= stem.length) { checked--; continue; }
      const y = AN.yinF0(stem, r.sr, i0, W, Math.max(30, e.hz * 0.6), Math.min(4000, e.hz * 1.7));
      const c = AN.cents(y.hz, e.hz), tol = inh >= 1 ? 80 : 30;
      if (Math.abs(c) <= tol) ok++;
      else if (Math.abs(Math.abs(c) - 1200) < tol) { octave++; if (inh < 1) warn(id, `voice ${vi} (${v.name || v.inst}) @${e.t0.toFixed(2)}s ${e.token}: octave off (${c.toFixed(0)}¢)`); }
      else { fail++; bad(id, `voice ${vi} (${v.name || v.inst}) @${e.t0.toFixed(2)}s ${e.token}: YIN ${y.hz.toFixed(1)} Hz vs expected ${e.hz.toFixed(1)} Hz (${c.toFixed(0)}¢, conf ${y.conf.toFixed(2)})`); }
    }
  });
  console.log(`  pitch oracle: ${ok}/${checked} notes confirmed blind` + (octave ? ` (${octave} octave-ambiguous)` : ''));
}

function checkWitnesses(id, piece) {
  const mine = witnesses.filter(w => w.piece === id);
  mine.forEach(w => {
    const v = piece.voices[w.voice];
    if (!v) { bad(id, 'witness refers to missing voice ' + w.voice); return; }
    let A, B;
    try {
      A = LY.dslEvents(MK, v.notes, v);
      B = LY.parseLy(w.ly, { relative: w.relative, transpose: w.transpose || 0, lang: w.lang, dur: w.dur });
    } catch (e) { bad(id, 'witness "' + w.name + '" parse error: ' + e.message); return; }
    const res = LY.compareEvents(A, B, Object.assign({ ignoreRests: true }, w.compare || {}));
    if (res.ok) console.log(`  witness ✓ ${w.name} — ${res.nA} events identical (${w.source})`);
    else {
      bad(id, `witness ✗ ${w.name} (${w.source}): first diffs ` + JSON.stringify(res.diffs.slice(0, 3).map(d => ({ i: d.i, why: d.why, mine: d.a && { b: d.a.beat, d: d.a.d, m: d.a.midis }, theirs: d.b && { b: d.b.beat, d: d.b.d, m: d.b.midis } }))));
    }
  });
  return mine.length;
}

console.log('verifying ' + ids.length + ' piece(s)\n');
let nWit = 0;
ids.forEach(id => {
  const piece = MK.scores[id];
  console.log('• ' + id + ' — ' + (piece.title || ''));
  const v = MK.validatePiece(piece);
  if (!v.ok) { v.errors.forEach(e => bad(id, 'structure: ' + e)); return; }
  const t0 = Date.now();
  let r;
  try { r = MK.render(piece, {}); } catch (e) { bad(id, 'render threw: ' + e.message); return; }
  const ms = Date.now() - t0;
  console.log(`  rendered in ${ms} ms (${r.events.length} events, ${piece.voices.length} voices, sr ${r.sr})`);
  checkStats(id, r, r.samples, piece);
  if (!flag('--quick')) pitchOracle(id, piece, r);
  nWit += checkWitnesses(id, piece) ? 1 : 0;
  const wavDir = opt('--wav');
  if (wavDir) { fs.mkdirSync(wavDir, { recursive: true }); AN.writeWav(path.join(wavDir, id + '.wav'), r.samples, r.sr, MK); }
  const specDir = opt('--spec');
  if (specDir) { fs.mkdirSync(specDir, { recursive: true }); AN.writeSpectrogram(r.samples, r.sr, path.join(specDir, id + '.png'), { fmax: 5000 }); }
});
console.log(`\n${ids.length} piece(s), ${nWit} with second-witness checks · ${failures} failure(s), ${warnings} warning(s)`);
process.exit(failures ? 1 : 0);
