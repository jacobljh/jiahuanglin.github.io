/* scores_11.js — 第 11 课（风格画廊）的试听样本：
   同一具骨架 C–G–Am–F（I–V–vi–IV）先光着放一遍，再穿上六件"衣服"（古典、流行、摇滚、布鲁斯、爵士、电子）；
   然后是更深一层的差别：五声音阶（江南民歌《茉莉花》、美国赞美诗曲调 New Britain）、阿拉伯 Rast 调式的"半降"音、7/8 加法拍。
   六种风格每首 9 小节：骨架两遍（8 小节）+ 落回 C 的一小节。每小节第一拍的最低音必须是骨架的根音（tools/music/physics.js 核对）。 */
(function (MK) {
  'use strict';
  var h = MK.h, R = h.R;
  var h11 = MK.h11 = MK.h11 || {};

  function rep(a, n) { var o = []; for (var i = 0; i < n; i++) o.push(a); return o; }
  /* 四小节 × 2 + 结尾一小节：bars = [C 小节, G 小节, Am 小节, F 小节]，end = 第 9 小节 */
  function loop2(bars, end) { var b = bars.join(' '); return b + ' ' + b + ' ' + end; }
  /* 把一个 4 小节的鼓型（每小节一串）铺满 9 小节，第 9 小节换成 last */
  function grid9(pat, last) { return rep(pat, 8).concat([last == null ? '................' : last]); }

  h11.ROOTS = ['C', 'G', 'A', 'F'];
  h11.STYLES = ['classical', 'pop', 'rock', 'blues', 'jazz', 'edm'];
  /* 各风格把旋钮拧到了哪（给小部件的 KPI 面板用；数字以乐谱为准，物理预言核对速度/摇摆/四踩/强力和弦） */
  h11.KNOBS = {
    classical: { name: '古典', groove: '规整正拍 · 直', harm: '功能三和弦', tex: '钢琴 · 阿尔贝蒂分解和弦' },
    pop: { name: '流行', groove: '4/4 · 第 2、4 拍军鼓（backbeat）', harm: '四个三和弦', tex: '钢琴块状和弦 · 长笛旋律' },
    rock: { name: '摇滚', groove: 'backbeat · 八分音符推进', harm: '强力和弦（根＋五度，没有三度）', tex: '锯齿波“失真” · riff' },
    blues: { name: '布鲁斯', groove: 'shuffle 摇摆（长—短，2:1）', harm: '七和弦 ＋ 蓝调音 ♭3、♭5', tex: '钢琴 · 单簧管 · 稀疏' },
    jazz: { name: '爵士', groove: '摇摆 · 叮叮—嗒 的吊镲 · 行走低音', harm: '九和弦（去根音的七、九音）', tex: '钢琴切分和弦 · 长笛' },
    edm: { name: '电子', groove: 'four-on-the-floor（每拍一下底鼓）', harm: '三和弦拆成十六分音符琶音', tex: '锯齿波琶音 · 反拍低音' }
  };

  /* ⓪ 光着的骨架 */
  MK.defineScore('skeleton-bare', {
    lesson: 11, title: '骨架：C–G–Am–F，什么衣服都没穿', tag: 'orig', credit: 'I–V–vi–IV · 块状和弦 + 根音',
    tempo: 90, meter: [4, 4], key: 'C', fx: { room: 'room', wet: 0.12 }, tail: 1.2,
    sections: [{ beat: 0, name: 'I' }, { beat: 4, name: 'V' }, { beat: 8, name: 'vi' }, { beat: 12, name: 'IV' }, { beat: 16, name: 'I' }],
    note: '四个和弦各一小节，最后落回 C。没有鼓、没有旋律、没有节奏花样：这就是下面六种风格共用的那具骨架。',
    voices: [
      { name: '和弦', inst: 'piano', vol: 0.8, notes: 'C4+E4+G4w | B3+D4+G4w | C4+E4+A4w | C4+F4+A4w | C4+E4+G4w |' },
      { name: '根音', inst: 'bass', vol: 0.6, notes: 'C3w | G2w | A2w | F2w | C3w |' }
    ]
  });

  var BASE = { lesson: 11, meter: [4, 4], key: 'C', tail: 1.2 };
  function style(id, o) { var p = {}; for (var k in BASE) p[k] = BASE[k]; for (k in o) p[k] = o[k]; p.styleOf = id; MK.defineScore('style-' + id, p); }

  /* ① 古典：阿尔贝蒂低音（低—高—中—高），右手一条级进为主的旋律。 */
  style('classical', {
    title: '古典：阿尔贝蒂低音 + 歌唱的旋律', tag: 'orig', credit: '同一骨架 · 88 BPM', tempo: 88, fx: { room: 'hall', wet: 0.14 },
    voices: [
      { name: '右手', inst: 'piano', vol: 1, notes: loop2(['E5q. F5e G5q E5q |', 'D5h B4q G4q |', 'C5q. D5e E5q C5q |', 'A4h. C5q |'], 'C5w |') },
      { name: '左手（阿尔贝蒂）', inst: 'piano', vol: 0.75, notes: loop2([R(2, 'C3e G3e E3e G3e') + ' |', R(2, 'G2e D3e B2e D3e') + ' |', R(2, 'A2e E3e C3e E3e') + ' |', R(2, 'F2e C3e A2e C3e') + ' |'], 'C3+E3+G3w |') }
    ]
  });

  /* ② 流行：底鼓 1、3，军鼓 2、4，八分踩镲；钢琴四分音符块状和弦。 */
  style('pop', {
    title: '流行：backbeat + 块状和弦', tag: 'orig', credit: '同一骨架 · 100 BPM', tempo: 100, fx: { room: 'room', wet: 0.1 },
    voices: [
      { name: '旋律', inst: 'flute', vol: 1, notes: loop2(['E5q E5q D5q C5q |', 'D5h B4h |', 'C5q C5q D5q E5q |', 'C5h. rq |'], 'C5w |') },
      { name: '钢琴', inst: 'piano', vol: 0.7, notes: loop2([R(4, 'C4+E4+G4q') + ' |', R(4, 'B3+D4+G4q') + ' |', R(4, 'C4+E4+A4q') + ' |', R(4, 'C4+F4+A4q') + ' |'], 'C4+E4+G4w |') },
      { name: '贝斯', inst: 'bass', vol: 0.9, notes: loop2(['C2h C2h |', 'G2h G2h |', 'A2h A2h |', 'F2h F2h |'], 'C2w |') },
      { name: '鼓', grid: { kick: grid9('x.......x.......', 'x...............'), snare: grid9('....x.......x...'), hat: grid9('x.x.x.x.x.x.x.x.') }, perBeat: 4, bars: 9, vol: 0.6 }
    ]
  });

  /* ③ 摇滚：强力和弦（根＋五度＋八度，没有三度）八分音符一路推，贝斯跟根音。 */
  var PW = ['C3+G3+C4', 'G2+D3+G3', 'A2+E3+A3', 'F2+C3+F3'];
  style('rock', {
    title: '摇滚：强力和弦，八分音符一路推', tag: 'orig', credit: '同一骨架 · 132 BPM', tempo: 132, fx: { room: 'room', wet: 0.08 },
    voices: [
      { name: '强力和弦', inst: 'saw', vol: 0.8, gate: 0.85, notes: loop2(PW.map(function (c) { return R(8, c + 'e') + ' |'; }), 'C3+G3+C4w |') },
      { name: '贝斯', inst: 'synbass', vol: 0.9, gate: 0.85, notes: loop2(['C2', 'G2', 'A2', 'F2'].map(function (n) { return R(8, n + 'e') + ' |'; }), 'C2w |') },
      { name: '鼓', grid: { kick: grid9('x.....x.x.......', 'x...............'), snare: grid9('....x.......x...'), hat: grid9('x.x.x.x.x.x.x.x.') }, perBeat: 4, bars: 9, vol: 0.7 }
    ]
  });

  /* ④ 布鲁斯：shuffle（每拍里的后半拍挪到三分之二处），四个根上都配七和弦，旋律里有 ♭3（E♭）与 ♭5（G♭）。 */
  var SW = 0.667;
  style('blues', {
    title: '布鲁斯：shuffle、七和弦、蓝调音', tag: 'orig', credit: '同一骨架 · 84 BPM · 摇摆 2:1', tempo: 84, fx: { room: 'room', wet: 0.12 },
    voices: [
      { name: '单簧管', inst: 'clarinet', vol: 1, notes: loop2(['G4q3 Bb4e3 C5q Eb5q3 E5e3 C5q |', 'D5q~ D5q3 B4e3 G4h |', 'C5q3 Eb5e3 E5q3 G5e3 Gb5q E5q |', 'C5h. rq |'], 'C5w |') },   // 旋律的长—短直接写成三连音（2/3 + 1/3 拍），与 swing 0.667 等价
      { name: '钢琴（七和弦）', inst: 'piano', vol: 0.55, gate: 0.6, swing: SW, notes: loop2([R(8, 'C3+E3+G3+Bb3e') + ' |', R(8, 'G2+B2+D3+F3e') + ' |', R(8, 'A2+C3+E3+G3e') + ' |', R(8, 'F2+A2+C3+Eb3e') + ' |'], 'C3+E3+G3+Bb3w |') },
      { name: '贝斯', inst: 'bass', vol: 1, notes: loop2(['C2q E2q G2q A2q |', 'G1q B1q D2q E2q |', 'A1q C2q E2q G2q |', 'F1q A1q C2q D2q |'], 'C2w |') },
      { name: '鼓', grid: { kick: grid9('x.......x.......', 'x...............'), snare: grid9('....x.......x...'), hat: grid9('x.x.x.x.x.x.x.x.') }, perBeat: 4, bars: 9, swing: SW, vol: 0.55 }
    ]
  });

  /* ⑤ 爵士：吊镲"叮—叮嗒—叮—叮嗒"摇摆，行走低音（每拍一个音，走向下一个根音），去根音的九和弦切分着按。 */
  style('jazz', {
    title: '爵士：摇摆的吊镲、行走低音、九和弦', tag: 'orig', credit: '同一骨架 · 120 BPM · 摇摆 2:1', tempo: 120, fx: { room: 'room', wet: 0.12 },
    voices: [
      { name: '长笛', inst: 'flute', vol: 0.9, swing: SW, notes: loop2(['E5q G5e A5e B5q A5q |', 'G5q F5e D5e B4h |', 'C5q E5e G5e B5q A5q |', 'A5h G5h |'], 'E5w |') },
      { name: '钢琴（九和弦）', inst: 'piano', vol: 0.6, swing: SW, notes: loop2(['E4+G4+B4+D5q. E4+G4+B4+D5e rh |', 'B3+D4+F4+A4q. B3+D4+F4+A4e rh |', 'C4+E4+G4+B4q. C4+E4+G4+B4e rh |', 'A3+C4+E4+G4q. A3+C4+E4+G4e rh |'], 'E4+G4+B4+D5w |') },
      { name: '行走低音', inst: 'bass', vol: 1, notes: loop2(['C2q D2q E2q F#2q |', 'G2q F2q D2q B1q |', 'A1q B1q C2q E2q |', 'F2q E2q D2q B1q |'], 'C2w |') },
      { name: '吊镲 / 踩镲', grid: { ride: grid9('x.xxx.xx', 'x.......'), hat: grid9('..x...x.', '........') }, perBeat: 2, bars: 9, swing: SW, vol: 0.5 }
    ]
  });

  /* ⑥ 电子：每拍一下底鼓（four-on-the-floor），拍手在 2、4，反拍开镲，三和弦拆成十六分音符琶音，低音落在反拍。 */
  var ARP = ['C4s E4s G4s C5s', 'B3s D4s G4s B4s', 'C4s E4s A4s C5s', 'C4s F4s A4s C5s'];
  style('edm', {
    title: '电子：四踩底鼓 + 十六分音符琶音', tag: 'orig', credit: '同一骨架 · 126 BPM', tempo: 126, fx: { room: 'room', wet: 0.1 },
    voices: [
      { name: '琶音', inst: 'saw', vol: 0.6, gate: 0.8, notes: loop2(ARP.map(function (a) { return R(4, a) + ' |'; }), 'C4+E4+G4w |') },
      { name: '主旋律', inst: 'square', vol: 0.35, notes: loop2(['G5h E5h |', 'D5w |', 'E5h C5h |', 'C5w |'], 'C5w |') },
      { name: '低音（反拍）', inst: 'synbass', vol: 1, notes: loop2(['C2', 'G2', 'A2', 'F2'].map(function (n) { return R(4, 're ' + n + 'e') + ' |'; }), 'C2w |') },
      { name: '鼓', grid: { kick: grid9('x...x...x...x...', 'x...............'), clap: grid9('....x.......x...'), ohat: grid9('..x...x...x...x.') }, perBeat: 4, bars: 9, vol: 0.7 }
    ]
  });

  /* ⑦ 五声音阶 · 江南民歌《茉莉花》。谱据 Wikipedia "Mo Li Hua" 条目里的 LilyPond 谱例（C 调，2/2），
     由 tools/music/lilypond_subset.js 机械转写（反复记号已展开），physics.js 里再与原 LilyPond 逐音比对。 */
  MK.defineScore('jasmine', {
    lesson: 11, title: '《茉莉花》：一个八度只用五个音', tag: 'folk', credit: '江南民歌 · 传统',
    tempo: 100, meter: [4, 4], key: 'C', fx: { room: 'hall', wet: 0.14 }, tail: 1.4,
    jianpu: { voice: 0, key: 'C' },
    sections: [{ beat: 0, name: '好一朵…' }, { beat: 16, name: '…' }, { beat: 32, name: '…' }],
    note: '这是传统旋律的<b>合成演示</b>。整首只用 C D E G A 五个音（简谱 1 2 3 5 6），没有 F（4）和 B（7）。少了这两个音，也就没有“导音 7 拼命想回 1”的那股拉力；最后落在 5（G）上，而不是 1。',
    voices: [{ name: '旋律', inst: 'flute', vol: 1, notes: 'E4q E4e G4e A4e C5e C5e A4e | G4q G4e A4e G4q rq | E4q E4e G4e A4e C5e C5e A4e | G4q G4e A4e G4q rq | G4q G4q G4q E4e G4e | A4q A4q G4h | E4q D4e E4e G4q E4e D4e | C4q C4e D4e C4h | E4e D4e C4e E4e D4q. E4e | G4q A4e C5e G4h | D4q E4e G4e D4e E4e C4e A3e | G3h A3q C4q | D4q. E4e C4e D4e C4e A3e | G3h rh |' }]
  });

  /* ⑧ 五声音阶 · New Britain（《奇异恩典》的曲调，1829 年首次出版）。谱据 Wikipedia "Amazing Grace" 条目里的 LilyPond 谱例
     （G 大调，3/4，起拍 D），同样机械转写并逐音比对。起拍前补了两拍休止，用 skip 跳过。 */
  MK.defineScore('new-britain', {
    lesson: 11, title: 'New Britain（《奇异恩典》的曲调）：另一片大陆的五声音阶', tag: 'pd', credit: '美国赞美诗曲调 · 1829 年首次出版',
    tempo: 66, meter: [3, 4], key: 'G', skip: 2, fx: { room: 'hall', wet: 0.16 }, tail: 1.6,
    jianpu: { voice: 0, key: 'G' },
    note: '这是曲调的<b>合成演示</b>（只有旋律，不唱词）。G 大调，可整首只用 G A B D E 五个音（简谱 1 2 3 5 6），同样没有 4 和 7。和《茉莉花》隔着半个地球，用的是同一种“五个音”的取法。',
    voices: [{ name: '旋律', inst: 'organ', vol: 1, notes: 'rh D4q | G4h B4e G4e | B4h A4q | G4h E4q | D4h D4q | G4h B4e G4e | B4h A4q | D5h B4q | D5q. B4e D5e B4e | G4h D4q | E4q. G4e G4e E4e | D4h D4q | G4h B4e G4e | B4h A4q | G4h. |' }]
  });

  /* ⑨ 阿拉伯 Rast 调式：上行的第 3、7 级是"半降"（记谱约定：比平均律低 50 音分），下行时第 7 级用降 B。
     先放一遍 C 大调做对照。这是音阶演示，不是哪一首传统曲子。 */
  MK.defineScore('maqam-rast', {
    lesson: 11, title: 'Rast 调式：钢琴键盘上找不到的两个音', tag: 'demo', credit: 'E、B “半降” · 记谱约定 −50 音分',
    tempo: 76, meter: [4, 4], key: 'C', fx: { room: 'hall', wet: 0.14 }, tail: 1.4,
    sections: [{ beat: 0, name: 'C 大调（平均律）' }, { beat: 8, name: 'Rast 上行' }, { beat: 16, name: 'Rast 下行' }, { beat: 24, name: '在第 3 级上停一停' }],
    note: '先是 C 大调音阶（十二平均律）。然后是 Rast：上行时 E 和 B 各低大约四分之一个全音（半个半音），落在钢琴两个键之间；下行时第 7 级改用降 B。底下一直有 C–G 的持续音，方便你比较。注意：“恰好低 50 音分”只是记谱约定，真实演奏的高度随地区、年代和乐手而不同。',
    voices: [
      { name: '旋律', inst: 'flute', vol: 1, notes: 'C4q D4q E4q F4q | G4q A4q B4q C5q | C4q D4q E4^-50q F4q | G4q A4q B4^-50q C5q | C5q Bb4q A4q G4q | F4q E4^-50q D4q C4q | E4^-50q F4q E4^-50q D4q | E4^-50h C4h |' },
      { name: '持续音', inst: 'organ', vol: 0.35, notes: R(8, 'C3+G3w |') }
    ]
  });

  /* ⑩ 7/8 加法拍：每小节 7 个八分音符，分成 2＋2＋3（保加利亚的 ръченица / rachenitsa 就是这种分法）。
     前两小节只有鼓，然后一条原创的旋律进来；旋律每小节也是"短、短、长"。 */
  var SEV = 'rq rq rq. |';
  MK.defineScore('seven-eight', {
    lesson: 11, title: '7/8：短、短、长', tag: 'orig', credit: '每小节 7 个八分音符 = 2＋2＋3',
    tempo: 132, meter: [7, 8], key: 'C', fx: { room: 'room', wet: 0.1 }, tail: 1.0,
    sections: [{ beat: 0, name: '只有鼓' }, { beat: 7, name: '旋律进来' }],
    note: '每小节 7 个八分音符，不是平分，而是 2＋2＋3：“一二、一二、一二三”。重音（低一点、响一点的鼓）落在每组的第一个八分音符上，所以最后一组总比前两组长一点，走起来像一瘸一拐。旋律是本课原创的示意。',
    voices: [
      { name: '旋律', inst: 'clarinet', vol: 1, notes: SEV + ' ' + SEV + ' D4q F4q A4q. | G4q F4q E4q. | D4q E4q F4q. | E4q D4q C#4q. | D4q F4q A4q. | Bb4q A4q G4q. | F4q E4q C#4q. | D4q D4q D4q. |' },
      { name: '鼓', grid: { tom: 'X.X.X..', hat: '.o.o.oo' }, perBeat: 2, bars: 10, vol: 0.6 }
    ]
  });
})((typeof window !== 'undefined' && window.MusicKit) || require('./musickit.js'));
