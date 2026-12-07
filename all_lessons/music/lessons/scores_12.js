/* scores_12.js — 第 12 课（算法与 AI 作曲）的试听样本与小工具：
   ① 骰子圆舞曲：本课原创的一张"小节表"（8 小节，前 7 小节各 6 个候选，按一颗骰子的点数抽；第 8 小节固定），规则在前、随机在内；
   ② 马尔可夫链：转移表不是编的，而是从这门课里你听过的五首旋律里数出来的（欢乐颂、海顿《惊愕》主题、小星星前两行、茉莉花、New Britain）。
   页面需先加载 scores_00.js、scores_06.js、scores_11.js（语料就是那里的乐谱），再加载本文件。 */
(function (MK) {
  'use strict';
  var h = MK.h, R = h.R;
  var h12 = MK.h12 = MK.h12 || {};

  /* 确定性伪随机（线性同余）：同一个种子永远给出同一串数，不用 Math.random。 */
  h12.rng = function (seed) { var s = (seed >>> 0) || 1; return function () { s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff; return s / 0x7fffffff; }; };

  /* ───────────── ① 骰子圆舞曲 ─────────────
     和声先定死：I | V7 | I | V | I | IV | V7 | I（C 大调，3/4）。每一小节的 6 个候选都只在"这一小节的和弦"里打转：
     落在拍点上的音一律是和弦音，经过音只放在八分音符的弱位置上——所以不管骰子怎么掷，拼出来的都不会难听。 */
  h12.DICE_HARM = ['I', 'V7', 'I', 'V', 'I', 'IV', 'V7', 'I'];
  h12.DICE_CHORD = [[0, 4, 7], [7, 11, 2, 5], [0, 4, 7], [7, 11, 2], [0, 4, 7], [5, 9, 0], [7, 11, 2, 5], [0, 4, 7]];   // 各小节和弦音的音级（C=0）
  h12.DICE = [
    ['C5q E5q G5q', 'G5q E5q C5q', 'E5h G5q', 'C5e D5e E5e F5e G5q', 'G5q. F5e E5q', 'E5q C5q G4q'],
    ['D5q B4q G4q', 'B4q D5q F5q', 'D5h B4q', 'F5e E5e D5e C5e B4q', 'G5q. F5e D5q', 'B4q G4q D5q'],
    ['E5q G5q E5q', 'C5q G4q C5q', 'G5h E5q', 'E5e F5e G5e F5e E5q', 'C6q. G5e E5q', 'G4q C5q E5q'],
    ['D5h.', 'B4q D5q G5q', 'G5h D5q', 'D5e C5e B4e A4e G4q', 'B4q. A4e G4q', 'D5q G4q B4q'],
    ['G5q E5q C5q', 'C5q E5q G5q', 'E5h.', 'G5e F5e E5e D5e C5q', 'E5q. D5e C5q', 'C5q G5q E5q'],
    ['F5q A5q F5q', 'C5q F5q A5q', 'A5h F5q', 'A5e G5e F5e E5e F5q', 'C6q. A5e F5q', 'F5q C5q A4q'],
    ['G5q F5q D5q', 'B4q D5q G5q', 'D5h F5q', 'G5e A5e G5e F5e D5q', 'F5q. E5e D5q', 'D5q B4q G4q'],
    ['C5h.']
  ];
  h12.DICE_BASS = ['C3q E3+G3q E3+G3q', 'G2q F3+B3q F3+B3q', 'C3q E3+G3q E3+G3q', 'G2q B2+D3q B2+D3q', 'C3q E3+G3q E3+G3q', 'F2q A2+C3q A2+C3q', 'G2q F3+B3q F3+B3q', 'C3+C2h.'];
  /* faces：7 个骰子点数（1–6）→ 右手旋律 */
  h12.diceMelody = function (faces) { return h12.DICE.map(function (opts, i) { return (i < 7 ? opts[faces[i] - 1] : opts[0]) + ' |'; }).join(' '); };
  h12.diceBass = function () { return h12.DICE_BASS.map(function (b) { return b + ' |'; }).join(' '); };
  h12.dicePiece = function (faces, id) {
    return {
      id: id || ('dice-' + faces.join('')), lesson: 12, title: '骰子圆舞曲 ' + faces.join(' '), tag: 'orig', credit: '本课原创的小节表',
      tempo: 132, meter: [3, 4], key: 'C', fx: { room: 'room', wet: 0.12 }, tail: 1.2,
      voices: [{ name: '右手', inst: 'piano', vol: 1, notes: h12.diceMelody(faces) }, { name: '左手', inst: 'piano', vol: 0.6, notes: h12.diceBass() }]
    };
  };
  h12.roll = function (seed) { var r = h12.rng(seed), f = []; for (var i = 0; i < 7; i++) f.push(1 + Math.min(5, Math.floor(r() * 6))); return f; };
  h12.ROLL_A = [3, 5, 1, 6, 2, 4, 2]; h12.ROLL_B = [6, 2, 4, 1, 5, 3, 6];
  MK.defineScore('dice-waltz', {
    lesson: 12, title: '掷两次骰子，拼出两首圆舞曲', tag: 'orig', credit: '本课原创的小节表 · 6⁷ = 279 936 种拼法',
    tempo: 132, meter: [3, 4], key: 'C', fx: { room: 'room', wet: 0.12 }, tail: 1.2,
    jianpu: { voice: 0, key: 'C' },
    sections: [{ beat: 0, name: '第一次：' + h12.ROLL_A.join(' ') }, { beat: 24, name: '第二次：' + h12.ROLL_B.join(' ') }],
    note: '左手的和声是写死的：I、V7、I、V、I、IV、V7、I。右手前 7 小节每小节有 6 个候选，按骰子点数抽一个；第 8 小节只有一个候选（落回 C）。两次掷出来的旋律几乎每小节都不同，却都“对”——因为每个候选落在拍点上的音，都是那一小节和弦里的音。',
    voices: [
      { name: '右手', inst: 'piano', vol: 1, notes: h12.diceMelody(h12.ROLL_A) + ' ' + h12.diceMelody(h12.ROLL_B) },
      { name: '左手', inst: 'piano', vol: 0.6, notes: h12.diceBass() + ' ' + h12.diceBass() }
    ]
  });

  /* ───────────── ② 马尔可夫链：从真实旋律里数出来的转移表 ─────────────
     每个音换成它在本调里的级数（do=0 … ti=6）；升降号不管（海顿那首里的升 fa 记作 fa），八度不管。 */
  h12.CORPUS = [
    { id: 'ode', name: '欢乐颂', lesson: '06', key: 'C' },
    { id: 'haydn-surprise', voice: 0, name: '海顿《惊愕》主题', lesson: '00', key: 'C' },
    { id: 'leap-and-fill', voice: 0, name: '小星星前两行', lesson: '06', key: 'C' },
    { id: 'jasmine', voice: 0, name: '茉莉花', lesson: '11', key: 'C' },
    { id: 'new-britain', voice: 0, name: 'New Britain', lesson: '11', key: 'G' }
  ];
  h12.NAMES = ['do', 're', 'mi', 'fa', 'sol', 'la', 'ti'];
  var LI = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  h12.degrees = function (c) {
    var notes = c.id === 'ode' ? h.ODE.melody : (MK.scores[c.id] && MK.scores[c.id].voices[c.voice].notes);
    if (!notes) throw new Error('corpus piece not loaded: ' + c.id);
    return MK.mergeTies(MK.parseVoice(notes, {}).events).filter(function (e) { return !e.rest; }).map(function (e) { return (LI[e.letter] - LI[c.key] + 7) % 7; });
  };
  h12.counts = function () {
    var C = []; for (var i = 0; i < 7; i++) C.push([0, 0, 0, 0, 0, 0, 0]);
    var nNotes = 0, nMoves = 0;
    h12.CORPUS.forEach(function (c) { var d = h12.degrees(c); nNotes += d.length; for (var k = 1; k < d.length; k++) { C[d[k - 1]][d[k]]++; nMoves++; } });
    return { C: C, nNotes: nNotes, nMoves: nMoves };
  };
  /* 概率表：每格先加 ALPHA 次（没见过的走法也留一点点机会），再按行归一 */
  h12.ALPHA = 0.5;
  h12.table = function () {
    var C = h12.counts().C;
    return C.map(function (row) { var s = 0; row.forEach(function (x) { s += x + h12.ALPHA; }); return row.map(function (x) { return (x + h12.ALPHA) / s; }); });
  };

  /* 按"出人意料程度" tau（0–1）从一行里挑下一个音：tau=0 直接挑概率最大的；否则把概率开 1/(1.6·tau) 次方再归一后抽样（tau 越大越平）。 */
  h12.pick = function (row, tau, u) {
    var mx = 0, mi = 0, i;
    for (i = 0; i < row.length; i++) if (row[i] > mx) { mx = row[i]; mi = i; }
    if (tau <= 0) return { idx: mi, p: row[mi], maxP: mx };
    var k = 1 / (tau * 1.6), w = row.map(function (p) { return Math.pow(p, k); }), s = 0;
    w.forEach(function (x) { s += x; });
    var acc = 0, idx = row.length - 1;
    for (i = 0; i < w.length; i++) { acc += w[i] / s; if (u <= acc) { idx = i; break; } }
    return { idx: idx, p: row[idx], maxP: mx };
  };
  /* 生成 len 个音（从 do 起）。返回 {seq, pred}：pred = 每一步"选中音的概率 ÷ 该行最大概率"的平均（1 = 每步都挑了最可能的）。 */
  h12.generate = function (tau, seed, len) {
    var T = h12.table(), r = h12.rng(seed), seq = [0], ps = 0;
    for (var i = 1; i < (len || 16); i++) { var res = h12.pick(T[seq[i - 1]], tau, r()); seq.push(res.idx); ps += res.p / res.maxP; }
    return { seq: seq, pred: ps / ((len || 16) - 1) };
  };
  /* 级数序列 → C 大调里的音（每个音取离上一个音最近的八度，限制在 G3–E5），四分音符 */
  var STEP = [0, 2, 4, 5, 7, 9, 11], NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  h12.toMidi = function (seq) {
    var prev = 60, out = [];
    seq.forEach(function (d) {
      var best = null;
      for (var o = 3; o <= 5; o++) { var m = 12 * (o + 1) + STEP[d]; if (m < 55 || m > 76) continue; if (best === null || Math.abs(m - prev) < Math.abs(best - prev)) best = m; }
      out.push(best); prev = best;
    });
    return out;
  };
  h12.toNotes = function (seq) {
    return h12.toMidi(seq).map(function (m, i) { return NAMES[m % 12] + (Math.floor(m / 12) - 1) + 'q' + (i % 4 === 3 ? ' |' : ''); }).join(' ');
  };
  h12.markovPiece = function (tau, seed) {
    return { id: 'markov-' + Math.round(tau * 100) + '-' + seed, lesson: 12, title: '马尔可夫旋律', tag: 'orig', credit: '从五首旋律数出的转移表',
      tempo: 144, meter: [4, 4], key: 'C', fx: { room: 'room', wet: 0.1 }, tail: 0.9,
      voices: [{ name: '旋律', inst: 'marimba', vol: 1, notes: h12.toNotes(h12.generate(tau, seed, 16).seq) }] };
  };

  /* 三段定好种子的马尔可夫旋律：出人意料程度 0、0.35、1。 */
  h12.THREE = [[0, 7], [0.35, 7], [1, 7]];
  MK.defineScore('markov-three', {
    lesson: 12, title: '同一张表，三种“出人意料程度”', tag: 'orig', credit: '转移表数自本课用过的五首旋律',
    tempo: 144, meter: [4, 4], key: 'C', fx: { room: 'room', wet: 0.1 }, tail: 1.0,
    jianpu: { voice: 0, key: 'C' },
    sections: [{ beat: 0, name: '0：每步挑最可能的' }, { beat: 16, name: '0.35' }, { beat: 32, name: '1：几乎乱抽' }],
    note: '三段都从 do 出发、各 16 个音，查的是同一张转移表（从欢乐颂、海顿《惊愕》主题、小星星、茉莉花、New Britain 里数出来的）。第一段每一步都挑概率最大的下一个音；第二段大体照概率走、偶尔挑个不那么可能的；第三段把概率压得很平，几乎是乱抽。',
    voices: [{ name: '旋律', inst: 'marimba', vol: 1, notes: h12.THREE.map(function (t) { return h12.toNotes(h12.generate(t[0], t[1], 16).seq); }).join(' ') }]
  });
})((typeof window !== 'undefined' && window.MusicKit) || require('./musickit.js'));
