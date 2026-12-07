/* scores_09.js — 第 09 课（音色与编配）的试听样本：
   同一个 A4 换六件"乐器"；全部泛音 vs 只有奇数泛音 vs 单簧管配方；剪掉钢琴的起音；《欢乐颂》一句话从独奏堆到全奏。
   所有"乐器"都是 musickit.js 里按泛音配方 + 包络合成的近似音色，不是录音。 */
(function (MK) {
  'use strict';
  var h = MK.h, ODE = h.ODE;
  function times(s, n) { var o = []; for (var i = 0; i < n; i++) o.push(s); return o.join(' '); }
  /* 一串单音按顺序轮流响：第 i 个声部先休止 i 段，奏一个音，再休止到结尾（各声部等长）。 */
  function relay(list, note, step, gapEnd) {
    return list.map(function (it, i) {
      var pre = i * step, post = (list.length - 1 - i) * step + (gapEnd || 0);
      return { name: it.name, inst: it.inst, vol: it.vol, notes: [pre ? h.rst(pre) : '', note, post ? h.rst(post) : ''].join(' ').trim() };
    });
  }

  /* ① 同一个 A4（440 Hz），六件合成"乐器"轮流奏 2 秒。vol 按"最响的 50 毫秒"对齐（tools/music/physics.js 量过，差 < 1 dB），
     所以音高相同、最响处一样响，剩下的差别就是音色。总线上加了 9 kHz 低通：合成吉他的拨弦噪声太尖，不加会被出厂检验当成咔哒声（A4 的前 16 个泛音都在 7 kHz 以下，不受影响）。 */
  var SIX = [
    { name: '长笛', inst: 'flute', vol: 1.00 }, { name: '单簧管', inst: 'clarinet', vol: 1.06 }, { name: '铜管', inst: 'brass', vol: 1.23 },
    { name: '小提琴', inst: 'violin', vol: 1.40 }, { name: '钢琴', inst: 'piano', vol: 1.78 }, { name: '吉他', inst: 'guitar', vol: 1.94 }
  ];
  MK.defineScore('same-a4', {
    lesson: 9, title: '同一个 A4，六件"乐器"', tag: 'demo', credit: 'A4 = 440 Hz · 合成的近似音色',
    tempo: 60, meter: [3, 4], noBars: true, normalize: 'peak', fx: { room: 'room', wet: 0.1, lowpass: 9000 }, tail: 1.2,
    sections: SIX.map(function (it, i) { return { beat: 3 * i, name: it.name }; }),
    note: '六段都是 A4 = 440 Hz，每段 2 秒，最响处一样响（已经量过，差不到 1 dB）。卷帘图上六个音在同一条线上：乐谱看来，它们是同一个音。耳朵听来，差别全在音色。注意：这些都是按"泛音配方 + 包络"合成的近似音色，不是真乐器的录音。',
    voices: relay(SIX, 'A4h', 3, 1)
  });

  /* ② 泛音配方：A3（220 Hz）上的三种配方。锯齿波 = 全部整数倍泛音，第 n 个的幅度 1/n；方波 = 只有奇数泛音（1、3、5…），幅度 1/n；
     单簧管（本引擎的配方）= 奇数泛音强、偶数泛音很弱。vol 同样按最响处对齐。 */
  var THREE = [{ name: '锯齿波（全部泛音）', inst: 'sawtooth', vol: 1 }, { name: '方波（只有奇数泛音）', inst: 'square', vol: 0.77 }, { name: '单簧管配方', inst: 'clarinet', vol: 0.71 }];
  MK.defineScore('odd-even', {
    lesson: 9, title: '全部泛音、只有奇数泛音、单簧管', tag: 'demo', credit: 'A3 = 220 Hz · 泛音配方对照',
    tempo: 60, meter: [3, 4], noBars: true, normalize: 'peak', fx: { room: 'room', wet: 0.08 }, tail: 1.0,
    sections: THREE.map(function (it, i) { return { beat: 3 * i, name: ['全部', '只奇数', '单簧管'][i] }; }),
    note: '同一个 A3（220 Hz）。第一段把 2f、3f、4f、5f……全部打开（锯齿波）；第二段把偶数泛音 2f、4f、6f……全部拿掉（方波）；第三段是本引擎的单簧管配方：奇数泛音强，偶数泛音只留一点。第二、三段有没有一种共同的"空"？',
    voices: relay(THREE, 'A3h', 3, 1)
  });

  /* ③ 剪掉起音：同一句（欢乐颂开头两小节）先用钢琴原样弹；再用同一架钢琴，但每个音剪掉开头 80 毫秒、用 30 毫秒淡入；最后用风琴。 */
  var PHR = 'E4q E4q F4q G4q G4q F4q E4q D4q';
  MK.defineScore('attack-cut', {
    lesson: 9, title: '剪掉钢琴的起音', tag: 'demo', credit: '欢乐颂开头两小节 · 合成钢琴与风琴',
    tempo: 92, meter: [4, 4], noBars: true, fx: { room: 'room', wet: 0.1 }, tail: 1.0,
    sections: [{ beat: 0, name: '① 钢琴' }, { beat: 9, name: '② 剪掉起音的钢琴' }, { beat: 18, name: '③ 风琴' }],
    note: '①是合成钢琴原样弹。②是同一架钢琴、同样的音，只把每个音开头的 80 毫秒剪掉，再用 30 毫秒慢慢淡入：琴槌砸下的那一下没了，后面的振动一点没改。③是风琴，起音本来就比较平缓、音量能一直维持。② 更像 ① 还是 ③？',
    voices: [
      { name: '钢琴', inst: 'piano', vol: 1, notes: PHR + ' ' + h.rst(18) },
      { name: '剪掉起音的钢琴', inst: 'piano', vol: 1, trimAttack: 0.08, notes: h.rst(9) + ' ' + PHR + ' ' + h.rst(9) },
      { name: '风琴', inst: 'organ', vol: 0.8, notes: h.rst(18) + ' ' + PHR }
    ]
  });

  /* ④ 编配：《欢乐颂》的 a′ 句奏四遍，音符一个不改，只往上加乐器。
     ① 长笛独奏 → ② 加弦乐（内声部）→ ③ 加大提琴低音 + 单簧管低八度重复旋律 → ④ 加铜管重复旋律 + 定音鼓。
     和声取第 05 课的赞美诗配和声（Mutopia，四部，第 5–8 小节）：中音与次中音合成弦乐的双音，低音给大提琴。
     normalize 'peak'：越到后面越响，是乐器加多了，不是把音量推上去（每个音的力度都一样）。 */
  var A2 = ODE.A2;
  var ALTO = 'C4q C4q D4q C4q | C4q. D4e C4q B3q | G3q G3q B3q C4q | C4q B3q G3h |';
  var TEN = 'G3q G3q F3q E3q | A3q. G3e G3q G3q | E3q E3q G3q G3q | G3q G3q E3h |';
  var BAS = 'C3q C3q C3q C3q | A2q. B2e C3q G2q | E2q E2q D2q C2q | G2q G2q C2h |';
  function zip(a, b) {                                     // 把两条同节奏的声部并成双音：'C4q' + 'G3q' → 'G3+C4q'
    var ta = a.split(/\s+/), tb = b.split(/\s+/);
    if (ta.length !== tb.length) throw new Error('zip: different token counts');
    return ta.map(function (x, i) {
      if (x === '|') return x;
      var ma = /^([A-G][#b]?\d)(.+)$/.exec(x), mb = /^([A-G][#b]?\d)(.+)$/.exec(tb[i]);
      if (!ma || !mb || ma[2] !== mb[2]) throw new Error('zip: rhythm differs at ' + x + ' / ' + tb[i]);
      return mb[1] + '+' + ma[1] + ma[2];
    }).join(' ');
  }
  var STR = zip(ALTO, TEN), REST4 = 'rw | rw | rw | rw |';
  MK.defineScore('ode-orchestration', {
    lesson: 9, title: '同一句欢乐颂：从独奏堆到全奏', tag: 'pd', credit: '贝多芬 · 1824 · 赞美诗配和声 · 本课配器',
    tempo: 100, meter: [4, 4], key: 'C', toggles: true, normalize: 'peak', fx: { room: 'hall', wet: 0.16 }, tail: 2.0,
    sections: [{ beat: 0, name: '① 长笛独奏' }, { beat: 16, name: '② + 弦乐' }, { beat: 32, name: '③ + 大提琴、单簧管' }, { beat: 48, name: '④ + 铜管、定音鼓' }],
    note: '同一句旋律（欢乐颂的 a′ 句）奏四遍，音符一个不改，每个音的力度也一样。变的只有编配：① 一支长笛；② 加上弦乐奏中间两个声部；③ 加上大提琴的低音，单簧管在低八度跟着旋律；④ 再加铜管跟旋律、定音鼓敲根音。可以用声部开关一样一样拿掉。',
    voices: [
      { name: '长笛（旋律）', inst: 'flute', vol: 1, notes: times(A2, 4) },
      { name: '弦乐（中声部）', inst: 'strings', vol: 0.9, notes: REST4 + ' ' + times(STR, 3) },
      { name: '大提琴（低音）', inst: 'cello', vol: 0.9, notes: times(REST4, 2) + ' ' + times(BAS, 2) },
      { name: '单簧管（低八度）', inst: 'clarinet', vol: 0.6, notes: times(REST4, 2) + ' !tr=-12 ' + times(A2, 2) },
      { name: '铜管（旋律）', inst: 'brass', vol: 1.1, notes: times(REST4, 3) + ' ' + A2 },
      { name: '定音鼓', inst: 'timpani', vol: 1.1, notes: times(REST4, 3) + ' C3q rq rh | G2q rq rh | C3q rq rh | G2q rq C3h |' }
    ]
  });
})((typeof window !== 'undefined' && window.MusicKit) || require('./musickit.js'));
