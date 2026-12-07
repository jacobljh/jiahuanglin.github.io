/* tools/music/lilypond_subset.js — 第二证人：把一小段 LilyPond 音符流读成"音符事件"，用来机械地核对 scores_*.js 里手写的乐谱。
 *
 * 为什么要这个：乐谱是我凭记忆/对照谱例敲进去的，同一个人敲两遍并不独立。Wikipedia / Mutopia（公有领域）里的 LilyPond 源码
 * 是别人敲的、独立的"第二证人"。两份独立来源逐音一致，才算"核对过"；不一致就停下来查（谁错了？还是版本不同？）。
 *
 * 只支持一个声部的"音符流"（调用者先把 \relative / \transpose / 多声部拆开）：
 *   音名（荷兰式 cis ees fis bes…；lang:'en' 时用 cs ef fs bf…）、八度记号 ' ,、时值 1 2 4 8 16 32 + 附点、休止 r R s、
 *   连音线 ~、和弦 <c e g>、\repeat unfold N { … }、相对音高 \relative（opt.relative）。
 *   其余（力度 \p、连奏 ( )、连梁 [ ]、断奏 -. 等）一律忽略。
 */
'use strict';

const STEP = { c: 0, d: 1, e: 2, f: 3, g: 4, a: 5, b: 6 };
const PC = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };

function stripComments(s) {
  return s.replace(/%\{[\s\S]*?%\}/g, ' ').replace(/%[^\n]*/g, ' ');
}

function braceBlock(s, open) {            // s[open] === '{'，返回匹配的 '}' 的下标
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '{') depth++;
    else if (s[i] === '}') { depth--; if (depth === 0) return i; }
  }
  throw new Error('unbalanced braces');
}

function expandRepeats(s) {
  const re = /\\repeat\s+unfold\s+(\d+)\s*\{/;
  for (;;) {
    const m = re.exec(s); if (!m) return s;
    const open = m.index + m[0].length - 1, close = braceBlock(s, open);
    const body = s.slice(open + 1, close), n = parseInt(m[1], 10);
    s = s.slice(0, m.index) + ' ' + new Array(n).fill(body).join(' ') + ' ' + s.slice(close + 1);
  }
}

function pitchFromName(name, lang) {      // 'fis' → {idx:3, acc:+1}
  const letter = name[0], suf = name.slice(1);
  let acc = 0;
  if (lang === 'en') {
    if (/^(s|ss)$/.test(suf)) acc = suf.length; else if (/^(f|ff)$/.test(suf)) acc = -suf.length; else if (suf) throw new Error('bad pitch ' + name);
  } else {
    if (suf === '') acc = 0;
    else if (suf === 's' && (letter === 'e' || letter === 'a')) acc = -1;
    else if (suf === 'ses' && (letter === 'e' || letter === 'a')) acc = -2;
    else if (/^(is)+$/.test(suf)) acc = suf.length / 2;
    else if (/^(es)+$/.test(suf)) acc = -suf.length / 2;
    else throw new Error('bad pitch ' + name);
  }
  return { idx: STEP[letter], acc, letter };
}

/* 解析一段音符流。返回 [{beat, d, midis:[...]}]（休止 midis=[]）。
 * opt: relative:"c'" 之类（缺省=绝对音高，c = C3，c' = C4）；transpose:半音；lang:'nl'|'en'；dur:初始时值（默认 4） */
function parseLy(src, opt) {
  opt = opt || {};
  const lang = opt.lang || 'nl';
  let s = expandRepeats(stripComments(src));
  s = s.replace(/\\[A-Za-z]+/g, ' ')                  // \p \fermata \trill \break …
       .replace(/\\[()<>!]/g, ' ')                    // \( \) \< \> \!
       .replace(/[-_^](?:[.>^_\-+!]|\d)/g, ' ')       // -. -- -> ^^ -1 …
       .replace(/[\[\]{}()]/g, ' ')                   // 连梁/连奏/括号
       .replace(/"[^"]*"/g, ' ');
  s = s.replace(/<</g, ' ').replace(/>>/g, ' ');
  s = s.replace(/</g, ' < ').replace(/>/g, ' > ').replace(/~/g, ' ~ ').replace(/\|/g, ' ');
  const toks = s.split(/\s+/).filter(Boolean);

  let refAbs = null;                                  // 相对模式：参考音的"阶"(octave*7+idx)
  const relative = opt.relative != null;
  if (relative) {
    const m = /^([a-g])((?:is|es|s|f)*)([',]*)$/.exec(opt.relative);
    if (!m) throw new Error('bad relative ' + opt.relative);
    refAbs = (3 + (m[3].match(/'/g) || []).length - (m[3].match(/,/g) || []).length) * 7 + STEP[m[1]];
  }
  let curDur = opt.dur || 4, beat = 0;
  const out = [];
  let tiePending = false, inChord = false, chord = null, chordRef = null;

  function noteToMidi(name, marks) {
    const p = pitchFromName(name, lang);
    let abs;
    const up = (marks.match(/'/g) || []).length, down = (marks.match(/,/g) || []).length;
    if (relative) {
      const ref = inChord && chordRef != null ? chordRef : refAbs;
      let best = null;
      for (let o = Math.floor(ref / 7) - 1; o <= Math.floor(ref / 7) + 1; o++) {
        const cand = o * 7 + p.idx;
        if (Math.abs(cand - ref) <= 3 && (best === null || Math.abs(cand - ref) < Math.abs(best - ref))) best = cand;
      }
      abs = best + (up - down) * 7;
    } else {
      abs = (3 + up - down) * 7 + p.idx;
    }
    const oct = Math.floor(abs / 7);
    const midi = 12 * (oct + 1) + PC[p.letter] + p.acc + (opt.transpose || 0);
    return { midi, abs };
  }
  function durOf(digits, dots, mult) {
    let d = 4 / parseInt(digits, 10), add = d;
    for (let i = 0; i < dots.length; i++) { add /= 2; d += add; }
    return d * (mult || 1);
  }
  function emit(midis, d) {
    // 与上一个事件用连音线相连且音高一致：合并
    if (tiePending && out.length && midis.length) {
      const last = out[out.length - 1];
      if (Math.abs(last.beat + last.d - beat) < 1e-9 && last.midis.length === midis.length && last.midis.every((m, i) => m === midis[i])) {
        last.d += d; beat += d; tiePending = false; return;
      }
    }
    tiePending = false;
    out.push({ beat, d, midis });
    beat += d;
  }

  for (let ti = 0; ti < toks.length; ti++) {
    const tok = toks[ti];
    if (tok === '~') { tiePending = true; continue; }
    if (tok === '<') { inChord = true; chord = []; chordRef = null; continue; }
    if (tok === '>') {                                 // 和弦结束：后面紧跟的时值在下一个 token 上（如 4. 或 8）
      inChord = false;
      let dd = curDur, nxt = toks[ti + 1], mm;
      if (nxt && (mm = /^(\d+)?(\.*)(~)?$/.exec(nxt)) && (mm[1] || mm[2])) { if (mm[1]) curDur = durOf(mm[1], '', 1); dd = mm[1] ? durOf(mm[1], mm[2], 1) : curDur * (1 + 0.5 * mm[2].length); ti++; if (mm[3]) tiePending = true; }
      else if (nxt === undefined) dd = curDur;
      const sorted = chord.map(c => c.midi);
      if (relative) refAbs = chord[0].abs;
      emit(sorted, dd);
      chord = null;
      continue;
    }
    let m = /^([a-g](?:is|es|s|f|ss|ff|isis|eses)?)([',]*)(!?\??)(\d+)?(\.*)(~)?$/.exec(tok);
    if (m && (m[4] || inChord || true)) {
      const n = noteToMidi(m[1], m[2]);
      if (inChord) {
        if (chordRef == null && relative) chordRef = refAbs;
        chord.push(n);
        if (relative) chordRef = n.abs;
        // 和弦里的音不带时值
        continue;
      }
      let d;
      if (m[4]) { curDur = durOf(m[4], '', 1); d = durOf(m[4], m[5], 1); }
      else d = curDur * (m[5] ? (2 - Math.pow(0.5, m[5].length)) : 1);
      if (relative) refAbs = n.abs;
      if (m[4] && m[5]) { /* 时值带附点：curDur 记录"基本"时值，附点只对本音生效；LilyPond 里后续无时值的音继承带附点的时值 */ curDur = d; }
      const wasTie = !!m[6];
      emit([n.midi], d);
      if (wasTie) tiePending = true;
      continue;
    }
    m = /^([rRs])(\d+)?(\.*)(?:\*(\d+)(?:\/(\d+))?)?$/.exec(tok);
    if (m) {
      let d;
      if (m[2]) { curDur = durOf(m[2], '', 1); d = durOf(m[2], m[3], 1); if (m[3]) curDur = d; }
      else d = curDur;
      if (m[4]) d *= parseInt(m[4], 10) / (m[5] ? parseInt(m[5], 10) : 1);
      emit([], d);
      continue;
    }
    if (/^\d+$/.test(tok) || /^\d+\.*$/.test(tok)) { continue; }   // 孤立的数字（\time 4 之类残留）
    throw new Error('cannot parse LilyPond token: ' + JSON.stringify(tok) + ' near #' + ti);
  }
  return out;
}

/* 把 musickit 的一个声部（DSL 文本）解析成同样形状的事件列表（和弦合并为一个事件）。 */
function dslEvents(MK, notes, vopt) {
  const pv = MK.parseVoice(notes, vopt || {});
  const merged = MK.mergeTies(pv.events);
  const byBeat = new Map();
  merged.forEach(e => {
    const key = e.beat.toFixed(6) + '|' + (e.rest ? 'r' : '');
    let g = byBeat.get(key);
    if (!g) { g = { beat: e.beat, d: e.d, midis: [] }; byBeat.set(key, g); }
    if (!e.rest) g.midis.push(Math.round(e.midi));
  });
  const out = Array.from(byBeat.values()).sort((a, b) => a.beat - b.beat);
  out.forEach(g => g.midis.sort((a, b) => a - b));
  return out;
}

/* 比较两个事件序列。返回 {ok, diffs[], nA, nB}。 opt: pitchClass（忽略八度）、ignoreDur、ignoreRests、transposeB（给 B 加半音） */
function compareEvents(A, B, opt) {
  opt = opt || {};
  const f = (list) => {
    let l = list.map(e => ({ beat: e.beat, d: e.d, midis: e.midis.map(m => m + (list === B ? (opt.transposeB || 0) : 0)).sort((a, b) => a - b) }));
    if (opt.ignoreRests) l = l.filter(e => e.midis.length);
    const from = list === B && opt.fromB !== undefined ? opt.fromB : opt.from, to = list === B && opt.toB !== undefined ? opt.toB : opt.to;   // fromB/toB：证人只是一个片段时，证人一侧用自己的拍号范围（null = 不截）
    if (from != null) l = l.filter(e => e.beat >= from - 1e-9);
    if (to != null) l = l.filter(e => e.beat < to - 1e-9);
    return l;
  };
  let a = f(A), b = f(B);
  if (opt.rebase !== false && a.length && b.length) {                // 起点对齐（witness 可能带弱起/前置休止）
    const da = a[0].beat, db = b[0].beat;
    a = a.map(e => ({ ...e, beat: e.beat - da })); b = b.map(e => ({ ...e, beat: e.beat - db }));
  }
  const pc = m => ((m % 12) + 12) % 12;
  const diffs = [];
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) {
    const x = a[i], y = b[i];
    if (!x || !y) { diffs.push({ i, a: x, b: y, why: 'length' }); break; }
    const pa = opt.pitchClass ? x.midis.map(pc) : x.midis, pb = opt.pitchClass ? y.midis.map(pc) : y.midis;
    const samePitch = pa.length === pb.length && pa.every((m, k) => m === pb[k]);
    const sameDur = opt.ignoreDur || Math.abs(x.d - y.d) < 1e-6;
    const sameBeat = opt.ignoreDur || Math.abs(x.beat - y.beat) < 1e-6;
    if (!samePitch || !sameDur || !sameBeat) { diffs.push({ i, a: x, b: y, why: !samePitch ? 'pitch' : !sameDur ? 'duration' : 'onset' }); if (diffs.length >= 6) break; }
  }
  return { ok: diffs.length === 0, diffs, nA: a.length, nB: b.length };
}

module.exports = { parseLy, dslEvents, compareEvents };
