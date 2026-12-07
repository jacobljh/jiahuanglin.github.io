/* scores_10.js — 第 10 课（从记谱到制作）的试听样本：
   同一串 MIDI 换三个音源；一个人录四遍当一支乐队（多轨叠录）；采样器（一段"录音"按不同的键快放/慢放）；
   同一句话放进五个房间（混响）；滤波器慢慢打开；build-up → drop。
   本课另加了一件"乐器"（MK.INST.sampler10）和几个小工具（MK.h10），都只在本文件里，不改共享引擎。 */
(function (MK) {
  'use strict';
  var h = MK.h, R = h.R, ODE = h.ODE;
  var h10 = MK.h10 = MK.h10 || {};

  /* ───────────── 工具 ───────────── */

  /* C 大调里把一串音整体移动若干"级"（不是半音）：E4q → 下移两级 → C4q。只认没有升降号的音名。 */
  var LET = 'CDEFGAB';
  h10.diatonic = function (notes, steps) {
    return notes.split(/\s+/).filter(Boolean).map(function (tok) {
      var m = /^([A-G])(\d)(.*)$/.exec(tok);
      if (!m) return tok;
      var idx = LET.indexOf(m[1]) + 7 * parseInt(m[2], 10) + steps;
      return LET[((idx % 7) + 7) % 7] + Math.floor(idx / 7) + m[3];
    }).join(' ');
  };

  /* 余音长度：从 tFrom 秒（最后一个音的起音）起，10 ms 窗口的均方根一路往下掉；以起音后 0.1 秒内最响的窗口为准，
     返回"最后一次还高于（最响 − dropDb）"的时刻离 tFrom 几秒。干声只剩乐器自己的余音；房间越大、墙越硬，这个数越长。 */
  h10.tailTime = function (x, sr, tFrom, dropDb) {
    var hop = Math.round(sr * 0.01), lv = [], i, k, top = 0;
    for (i = Math.round(tFrom * sr); i + hop <= x.length; i += hop) { var s = 0; for (k = i; k < i + hop; k++) s += x[k] * x[k]; lv.push(Math.sqrt(s / hop)); }
    for (i = 0; i < Math.min(10, lv.length); i++) if (lv[i] > top) top = lv[i];
    var thr = top * Math.pow(10, -(dropDb || 40) / 20), last = 0;
    for (i = 0; i < lv.length; i++) if (lv[i] > thr) last = i;
    return (last + 1) * 0.01;
  };

  /* ───────────── 采样器：一段固定的"录音"，按哪个键就以多快的速度放 ─────────────
     "录音"本身是合成的：一个约 0.75 秒的元音"啊"（音高 C4 = 261.63 Hz，三个共振峰 750 / 1200 / 2600 Hz），
     确定性生成（固定相位，没有随机数）。采样器不重新"唱"，只改变读取速度：按高八度 = 读快一倍 → 音高 ×2、长度 ÷2，
     共振峰也一起 ×2（于是嗓音像"花栗鼠"）。这就是磁带、唱片快放的物理。 */
  var SREF = 261.63, SLEN = 0.75, srcCache = {};
  function sourceTake(sr) {
    if (srcCache[sr]) return srcCache[sr];
    var n = Math.round(SLEN * sr), out = new Float32Array(n), F = [[750, 110, 1], [1200, 140, 0.55], [2600, 220, 0.3]], i;
    for (var k = 1; k <= 24; k++) {
      var fk = k * SREF; if (fk > 0.45 * sr) break;
      var a = 0; F.forEach(function (f) { var u = (fk - f[0]) / f[1]; a += f[2] / (1 + u * u); });
      a = (a + 0.02) * Math.pow(k, -0.5);
      var w = 2 * Math.PI * fk / sr, ph = 1.3 * k;
      for (i = 0; i < n; i++) out[i] += a * Math.sin(w * i + ph);
    }
    var nA = Math.round(0.03 * sr), nR = Math.round(0.14 * sr), pk = 0;
    for (i = 0; i < n; i++) {
      var g = i < nA ? i / nA : 1 - 0.25 * (i - nA) / (n - nA);
      if (i > n - nR) g *= (n - i) / nR;
      out[i] *= g; if (Math.abs(out[i]) > pk) pk = Math.abs(out[i]);
    }
    for (i = 0; i < n; i++) out[i] /= pk;
    return (srcCache[sr] = out);
  }
  h10.SAMPLER_REF = SREF; h10.SAMPLER_LEN = SLEN;
  MK.INST.sampler10 = function (sr, f, dur, vel) {
    var src = sourceTake(sr), rate = f / SREF, n = Math.floor((src.length - 1) / rate), out = new Float32Array(n), g = 0.42 * (0.35 + 0.65 * vel);
    for (var i = 0; i < n; i++) { var p = i * rate, j = Math.floor(p), u = p - j; out[i] = g * (src[j] * (1 - u) + src[j + 1] * u); }
    return out;                                   // 一次性（one-shot）：不管谱上写多长，录音放完就停
  };

  /* ① MIDI ≠ 音频：同一串音符（欢乐颂 a′，15 个音），先后交给三个"音源"。 */
  var A2 = ODE.A2, REST4 = R(4, 'rw |');
  MK.defineScore('midi-three-sources', {
    lesson: 10, title: '同一串 MIDI，三个音源', tag: 'pd', credit: '欢乐颂 a′ · 贝多芬 1824 · 音符一个没动',
    tempo: 112, meter: [4, 4], key: 'C', fx: { room: 'room', wet: 0.1 }, tail: 1.0,
    sections: [{ beat: 0, name: '音源 ①：钢琴' }, { beat: 16, name: '音源 ②：弦乐群' }, { beat: 32, name: '音源 ③：方波合成器' }],
    note: '三遍是同一串“演奏指令”：同样的 15 个音、同样的起止时刻、同样的力度。卷帘图上三段的音符块一模一样——变的只有“谁来发声”。这正是 MIDI 与音频的分工：MIDI 只记“弹哪个音、何时、多大力”，声音由音源现做。',
    voices: [
      { name: '钢琴', inst: 'piano', vol: 1, notes: A2 + ' ' + REST4 + ' ' + REST4 },
      { name: '弦乐群', inst: 'strings', vol: 1, notes: REST4 + ' ' + A2 + ' ' + REST4 },
      { name: '方波', inst: 'square', vol: 0.6, notes: REST4 + ' ' + REST4 + ' ' + A2 }
    ]
  });

  /* ② 多轨叠录：一个人录了四遍。每一遍都和前面录好的轨道一起放（四个开关就是调音台上的四条轨）。 */
  var HARM = h10.diatonic(A2, 2);                 // 高三度的和声（C 大调里每个音上移两级）
  var BASS = 'C3h E3h | G2h B2h | C3h A2h | G2h C3h |';
  var KIT = { kick: R(12, '................').split(' ').concat(R(4, 'x.......x.......').split(' ')),
              snare: R(12, '................').split(' ').concat(R(4, '....x.......x...').split(' ')),
              hat: R(12, '................').split(' ').concat(R(4, 'x.x.x.x.x.x.x.x.').split(' ')) };
  MK.defineScore('overdub-band', {
    lesson: 10, title: '一个人，录四遍，成一支乐队', tag: 'pd', credit: '欢乐颂 a′ · 本课加了和声、低音与鼓',
    tempo: 104, meter: [4, 4], key: 'C', toggles: true, fx: { room: 'room', wet: 0.1 }, tail: 1.0,
    sections: [{ beat: 0, name: '第 1 遍：旋律' }, { beat: 16, name: '+ 第 2 轨：和声' }, { beat: 32, name: '+ 第 3 轨：低音' }, { beat: 48, name: '+ 第 4 轨：鼓' }],
    note: '同一句欢乐颂放四遍。第一遍只有旋律；之后每一遍都多一条“后来才录”的轨：高三度的和声、低音、鼓。四条轨谁也没有和谁同时演奏过，是在时间轴上对齐、叠起来的。上面四个开关就像调音台：关掉任何一条，其余几条照常。',
    voices: [
      { name: '旋律（第 1 轨）', inst: 'flute', vol: 1, notes: R(4, A2) },
      { name: '和声（第 2 轨）', inst: 'clarinet', vol: 0.7, notes: REST4 + ' ' + R(3, HARM) },
      { name: '低音（第 3 轨）', inst: 'bass', vol: 0.9, notes: REST4 + ' ' + REST4 + ' ' + R(2, BASS) },
      { name: '鼓（第 4 轨）', grid: KIT, perBeat: 4, bars: 16, vol: 0.6 }
    ]
  });

  /* ③ 采样器：同一段"录音"（一声"啊"），按不同的键。 */
  MK.defineScore('sampler-speed', {
    lesson: 10, title: '采样器：同一段录音，按不同的键', tag: 'demo', credit: '一段 0.75 秒的“啊”· 只改读取速度',
    tempo: 100, meter: [4, 4], key: 'C', tail: 0.6,
    sections: [{ beat: 0, name: '原速（C4）' }, { beat: 4, name: '快一倍（C5）' }, { beat: 8, name: '慢一半（C3）' }, { beat: 12, name: '当乐器弹' }],
    note: '第一下是“录音”原样：一声 0.75 秒的“啊”。第二下按高八度：同一段录音读快一倍——音高翻倍，长度只剩一半，嗓音也变尖了。第三下按低八度：读慢一半，长度翻倍，嗓音变得又粗又闷。最后把它当乐器弹一句：每个音的长短都不一样，因为音越高，录音放得越快。',
    voices: [{ name: '采样器', inst: 'sampler10', vol: 1, notes: 'C4h rh | C5h rh | C3w | C4h E4h | G4h C5h | G4h E4h | C4w |' }]
  });

  /* ④ 同一句话，五个房间：给 w10-rooms 小部件用（MusicPlayer.clip(piece, {room})）。 */
  MK.defineScore('rooms-phrase', {
    lesson: 10, title: '短短一句钢琴（给"房间"小部件用）', tag: 'orig', credit: 'C E G C · 断奏',
    tempo: 100, meter: [4, 4], key: 'C', tail: 0.3,
    note: '四个断奏的音，然后一拍半的空白：空白里听到的，全是房间的回声。',
    voices: [{ name: '钢琴', inst: 'piano', vol: 1, gate: 0.5, notes: 'C4e E4e G4e C5e C5q rq |' }]
  });
  h10.ROOM_LIST = [['dry', '干声（贴着话筒）'], ['room', '小房间'], ['bathroom', '浴室'], ['hall', '音乐厅'], ['church', '教堂']];
  h10.roomTail = function (room) {                // 余音长度（秒）：从最后一个音的起音算起，到比它弱 40 dB 为止
    var p = MK.scores['rooms-phrase'], r = MK.render(p, { room: room }), last = 0;
    r.events.forEach(function (e) { if (e.t0 > last) last = e.t0; });
    return h10.tailTime(r.samples, r.sr, last, 40);
  };

  /* ⑤ 滤波器慢慢打开：同一个和弦循环（C–G–Am–F 两遍），只有和弦那一轨过低通，截止频率 8 小节里从 200 Hz 升到 8000 Hz。 */
  var PUMP = function (ch) { return R(8, ch + 'e') + ' |'; };
  var LOOP = [PUMP('C4+E4+G4'), PUMP('B3+D4+G4'), PUMP('C4+E4+A4'), PUMP('C4+F4+A4')].join(' ');
  MK.defineScore('filter-sweep', {
    lesson: 10, title: '滤波器扫频：从隔着墙到扑面而来', tag: 'orig', credit: 'C–G–Am–F × 2 · 低通 200 → 8000 Hz',
    tempo: 120, meter: [4, 4], key: 'C', tail: 0.8,
    sections: [{ beat: 0, name: '截止 200 Hz' }, { beat: 16, name: '≈ 1300 Hz' }, { beat: 30, name: '→ 8000 Hz' }],
    note: '和弦、节奏、音量设定从头到尾没变，变的只有一个旋钮：低通滤波器的截止频率，从 200 Hz 慢慢拧到 8000 Hz。开头像隔壁传来的，结尾像贴在耳边。底鼓不过滤器，一直在。',
    voices: [
      { name: '和弦（过滤波器）', inst: 'saw', vol: 1, notes: R(2, LOOP), sweep: [[0, 200], [32, 8000]] },
      { name: '底鼓', grid: { kick: 'x...x...x...x...' }, perBeat: 4, bars: 8, vol: 0.5 }
    ]
  });

  /* ⑥ build-up → drop：12 小节（126 BPM）。
     1–8 小节：和弦一直在，滤波器从 250 Hz 慢慢打开；军鼓越敲越密（四分 → 八分 → 十六分）；第 5 小节起底鼓抽走；第 8 小节后半一片空白。
     9–12 小节：drop——底鼓、拍手、反拍镲、低音一起进来，滤波器全开。 */
  var CH = ['C4+E4+G4', 'B3+D4+G4', 'C4+E4+A4', 'C4+F4+A4'], ROOT = ['C2', 'G2', 'A2', 'F2'];
  var buildCh = [], dropCh = [], dropBass = [];
  for (var b = 0; b < 8; b++) buildCh.push(b === 7 ? CH[3] + 'h rh |' : CH[b % 4] + 'w |');
  for (b = 0; b < 4; b++) { dropCh.push(R(8, CH[b] + 'e') + ' |'); dropBass.push(R(4, 're ' + ROOT[b] + 'e') + ' |'); }
  var Z = '................', FOUR = 'x...x...x...x...';
  function bars(list) { var o = []; list.forEach(function (p) { for (var i = 0; i < p[1]; i++) o.push(p[0]); }); return o; }
  MK.defineScore('build-drop', {
    lesson: 10, title: 'build-up → drop：只用声音的质感讲一个“张力—解决”', tag: 'orig', credit: '126 BPM · 8 小节蓄力 + 4 小节释放',
    tempo: 126, meter: [4, 4], key: 'C', tail: 1.0,
    sections: [{ beat: 0, name: '蓄力' }, { beat: 16, name: '底鼓抽走 · 军鼓加密' }, { beat: 30, name: '空白' }, { beat: 32, name: 'drop' }],
    note: '和弦进行（C–G–Am–F）从头到尾没换过。前 8 小节只做三件事：滤波器一点点打开（越来越亮），军鼓越敲越密（四分 → 八分 → 十六分），第 5 小节起把底鼓抽走（脚下突然空了）。第 8 小节后半拍什么都没有——然后 drop：底鼓、拍手、低音、全开的和弦一起砸下来。',
    voices: [
      { name: '和弦', inst: 'saw', vol: 0.9, notes: '!v=0.55 !ramp=0.95@30 ' + buildCh.join(' ') + ' !v=0.9 ' + dropCh.join(' '), sweep: [[0, 250], [30, 5000], [32, 12000], [48, 12000]] },
      { name: '低音', inst: 'synbass', vol: 1, notes: R(8, 'rw |') + ' ' + dropBass.join(' ') },
      { name: '底鼓', grid: { kick: bars([[FOUR, 4], [Z, 4], [FOUR, 4]]) }, perBeat: 4, bars: 12, vol: 1 },
      { name: '军鼓 / 拍手', grid: {
          snare: bars([['o...o...o...o...', 2], ['o.o.o.o.o.o.o.o.', 2], ['xxxxxxxxxxxxxxxx', 3], ['XXXXXXXX........', 1], [Z, 4]]),
          clap: bars([[Z, 8], ['....x.......x...', 4]]) }, perBeat: 4, bars: 12, vol: 0.7, dyn: 1 },
      { name: '踩镲', grid: { ohat: bars([[Z, 8], ['..x...x...x...x.', 4]]) }, perBeat: 4, bars: 12, vol: 0.6 }
    ]
  });
})((typeof window !== 'undefined' && window.MusicKit) || require('./musickit.js'));
