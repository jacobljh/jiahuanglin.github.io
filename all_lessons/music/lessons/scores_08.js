/* scores_08.js — 第 08 课（曲式）的试听样本：
   帕赫贝尔的固定低音（底下只重复，上面一直变）；《欢乐颂》的 A A′ B A′（记忆让回来的 A 变重）；
   《致爱丽丝》回旋曲的叠句（会回来三次的那段）；莫扎特 K.545 的第二主题：呈示部在 G 大调，再现部回到 C 大调。 */
(function (MK) {
  'use strict';
  var h = MK.h, ODE = h.ODE;
  function times(s, n) { var o = []; for (var i = 0; i < n; i++) o.push(s); return o.join(' '); }

  /* ① 帕赫贝尔《D 大调卡农》的固定低音：D A B F♯ G D G A，两小节一圈，这里奏四圈 + 一个收尾的 D。
     和弦序列 I–V–vi–iii–IV–I–IV–V（Wikipedia "Pachelbel's Canon" 给出的序列；低音就是各和弦的根音）。
     上声部：第 1 圈空着，只听低音；第 2 圈是原作第一小提琴进来时的第一句（F♯ E D C♯ B A B C♯，每个音正好落在一个和弦里）；
     第 3、4 圈是本课按同一串和弦改写的八分、十六分音符（不是原作的音）。帕赫贝尔 1653–1706，作品早已是公有领域。 */
  var GROUND = 'D3q A2q B2q F#2q | G2q D2q G2q A2q |';
  MK.defineScore('pachelbel-ground', {
    lesson: 8, title: '帕赫贝尔的固定低音：底下只重复，上面一直变', tag: 'pd', credit: '帕赫贝尔《D 大调卡农》的低音 · 第 3、4 圈上声部为本课改写',
    tempo: 60, meter: [4, 4], key: 'D', toggles: true, fx: { room: 'hall', wet: 0.16 }, tail: 1.8,
    sections: [{ beat: 0, name: '第 1 圈：只有低音' }, { beat: 8, name: '第 2 圈：原作第一句' }, { beat: 16, name: '第 3 圈：八分音符' }, { beat: 24, name: '第 4 圈：十六分音符' }],
    note: '低音八个音一圈：D A B F♯ G D G A，四圈一个音都没变。上面的声部每一圈都不一样：先是空的，然后是原作第一小提琴进来时的那一句，再往后越来越密。第 3、4 圈上面的音是本课按同一串和弦写的，不是原作。试着关掉上声部，只听低音转圈。',
    voices: [
      { name: '上声部（小提琴）', inst: 'violin', vol: 0.9, notes: 'rw | rw | F#5q E5q D5q C#5q | B4q A4q B4q C#5q | D5e F#5e C#5e E5e B4e D5e A4e C#5e | G4e B4e F#4e A4e G4e B4e A4e C#5e | D5s F#5s A5s F#5s C#5s E5s A5s E5s B4s D5s F#5s D5s A4s C#5s F#5s C#5s | G4s B4s D5s B4s F#4s A4s D5s A4s G4s B4s D5s B4s A4s C#5s E5s A5s | D5w |' },
      { name: '固定低音（大提琴）', inst: 'cello', vol: 1, notes: times(GROUND, 4) + ' D2w |' }
    ]
  });

  /* ② 《欢乐颂》整条：A A′ B A′（四句各 4 小节）。旋律是全课的主线 h.ODE；低音在 A、A′ 处取第 05 课赞美诗配和声的低音（Mutopia），
     B 句（桥句）的低音是本课配的：G–C | G–C | G–C–G | A–D–G（vi–ii–V，落在属音上，等着 A′ 回来）。 */
  var HYMN_B = 'C3q C3q C3q C3q | A2q. B2e C3q G2q | E2q E2q D2q C2q | G2q. G2e G2h |';
  var HYMN_B2 = 'C3q C3q C3q C3q | A2q. B2e C3q G2q | E2q E2q D2q C2q | G2q G2q C2h |';
  var BRIDGE_B = 'G2h C3h | G2h C3h | G2h C3q G2q | A2q D3q G2h |';
  MK.defineScore('ode-form', {
    lesson: 8, title: '欢乐颂的大形状：A A′ B A′', tag: 'pd', credit: '贝多芬 · 1824 · 低音：A 句取赞美诗配和声，B 句为本课所配',
    tempo: 108, meter: [4, 4], key: 'C', toggles: true, fx: { room: 'hall', wet: 0.14 }, tail: 1.4,
    jianpu: { voice: 0, key: 'C' },
    sections: [{ beat: 0, name: 'A' }, { beat: 16, name: 'A′' }, { beat: 32, name: 'B' }, { beat: 48, name: 'A′（回来）' }],
    note: '四句，每句 4 小节。A 和 A′ 只差最后一小节（停在 D 还是落回 C）；B 换了素材，在 D、F 一带打转，最后停在低音 G 上；然后 A′ 一个音不改地回来。最后这一句和第二句的音完全相同——听起来一样吗？',
    voices: [
      { name: '旋律', inst: 'flute', vol: 1, notes: ODE.melody },
      { name: '低音', inst: 'cello', vol: 0.75, notes: [HYMN_B, HYMN_B2, BRIDGE_B, HYMN_B2].join(' ') }
    ]
  });

  /* ③ 贝多芬《致爱丽丝》（WoO 59，1810）开头的叠句：起拍 E–D♯，8 小节，反复一遍。3/8。
     来源与核对：Mutopia（公有领域）fur_Elise_WoO59.ly，见 witnesses.js。原谱第二遍走第二结尾、接进下一段；这里第二遍也用第一结尾的 A 收住（本课剪辑）。
     全曲是回旋曲 A B A C A：这段叠句在全曲出现三次。 */
  var FE_A = 'E5s D#5s E5s B4s D5s C5s | A4e rs C4s E4s A4s | B4e rs E4s G#4s B4s | C5e rs E4s E5s D#5s | E5s D#5s E5s B4s D5s C5s | A4e rs C4s E4s A4s | B4e rs E4s C5s B4s |';
  var FE_L = 'rq. | A2s E3s A3s rs re | E2s E3s G#3s rs re | A2s E3s A3s rs re | rq. | A2s E3s A3s rs re | E2s E3s G#3s rs re |';
  MK.defineScore('fur-elise-refrain', {
    lesson: 8, title: '《致爱丽丝》的叠句：会回来三次的那一段', tag: 'pd', credit: '贝多芬 · WoO 59 · 1810 · 开头 8 小节 ×2',
    tempo: 72, meter: [3, 8], key: 'C', skip: 1, toggles: true, speeds: [0.75, 1], fx: { room: 'room', wet: 0.14 }, tail: 1.6,
    sections: [{ beat: 1, name: '叠句 A' }, { beat: 13, name: 'A 再来一遍' }],
    note: '起拍 E–D♯，然后在 E 和 D♯ 之间来回摇摆，落到 A 小调的 A。这 8 小节在开头就反复一遍；全曲是回旋曲 A B A C A，这段叠句一共出现三次，每次中间隔着一段不一样的音乐。原谱第二遍接第二结尾、进入下一段，这里也停在 A 上（本课剪辑）。',
    voices: [
      { name: '右手', inst: 'piano', vol: 1, notes: 'rq E5s D#5s | ' + FE_A + ' A4q E5s D#5s | ' + FE_A + ' A4q re |' },
      { name: '左手', inst: 'piano', vol: 0.8, notes: 'rq. | ' + FE_L + ' A2s E3s A3s rs re | ' + FE_L + ' A2s E3s A3s rs re |' }
    ]
  });

  /* ④ 莫扎特 C 大调钢琴奏鸣曲 K.545（1788）第一乐章：三个片段，中间隔一小节空白。
     ① 第一主题第 1–2 小节（C 大调，"家"）；② 呈示部的第二主题第 14–15 小节（G 大调：离开了家）；③ 再现部的同一个第二主题第 59–60 小节（移回 C 大调：回家）。
     来源与核对：Mutopia K545-1.ly（排版 CC BY-SA 3.0；音符本身是 1788 年的公有领域作品），strha 在再现部用 \transpose d g, 移下纯五度。
     省略了装饰音（第 15/60 小节的倚音与颤音）。 */
  var K_LH2 = function (lo, hi, mid, low) {          // 第二主题的左手：上面一个持续音，下面换音
    return times(lo + 's ' + hi + 's', 8) + ' | ' + [mid, lo, low, lo, mid, lo, mid, low].map(function (n) { return n + 's ' + hi + 's'; }).join(' ') + ' |';
  };
  MK.defineScore('k545-home', {
    lesson: 8, title: '莫扎特 K.545：第二主题先在 G 大调，再现时回到 C 大调', tag: 'pd', credit: '莫扎特 · 1788 · 第 1–2、14–15、59–60 小节',
    tempo: 120, meter: [4, 4], key: 'C', toggles: true, speeds: [0.75, 1], fx: { room: 'room', wet: 0.14 }, tail: 1.4,
    sections: [{ beat: 0, name: '① 第一主题（C）' }, { beat: 12, name: '② 第二主题·呈示部（G）' }, { beat: 24, name: '③ 第二主题·再现部（C）' }],
    note: '① 是开头的第一主题，C 大调，这是"家"。② 是呈示部里的第二主题，在 G 大调，带着 F♯。③ 是乐章后段（再现部）里同一个第二主题：旋律形状一模一样，整体移下一个纯五度，回到 C 大调，F♯ 变回了 F。省略了原谱的装饰音。',
    voices: [
      { name: '右手', inst: 'piano', vol: 1, notes: 'C5h E5q G5q | B4q. C5s D5s C5q rq | rw | D6e B5e G5q. A5s B5s A5e G5e | G5e. F#5s F#5q rh | rw | G5e E5e C5q. D5s E5s D5e C5e | C5e. B4s B4q rh |' },
      { name: '左手', inst: 'piano', vol: 0.7, notes: 'C4e G4e E4e G4e C4e G4e E4e G4e | D4e G4e F4e G4e C4e G4e E4e G4e | rw | ' + K_LH2('B3', 'D4', 'C4', 'A3') + ' rw | ' + K_LH2('E4', 'G4', 'F4', 'D4') }
    ]
  });

  /* 给曲式搭建器（第 08 课的小部件）用的三段短素材：A 是家，B、C 越来越远。DSL 音符流，时值以拍计。 */
  MK.h.FORM_BLOCKS = {
    A: { name: 'A 主题', notes: 'C4e E4e G4e E4e C4q', beats: 3 },
    B: { name: 'B 对比', notes: 'F4e A4e F5e E5e D4q', beats: 3 },
    C: { name: 'C 更远', notes: 'B4e A5e G5e B4e F5e E5q', beats: 3.5 }
  };
})((typeof window !== 'undefined' && window.MusicKit) || require('./musickit.js'));
