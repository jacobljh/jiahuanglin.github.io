/* tools/music/witnesses.js — "第二证人"登记表。
 *
 * 每条：{ piece, voice, name, ly, relative?, transpose?, lang?, compare?, source }
 *   piece/voice : scores_*.js 里的曲子 id 与声部序号
 *   ly          : 别人敲的 LilyPond 音符流（已拆成单声部、去掉了与音符无关的命令）
 *   relative    : \relative 的起点（如 "c'"）；缺省为绝对音高
 *   transpose   : 把证人移调多少半音后再比（例如 G 大调 → C 大调 = −7；Mutopia 里 \transpose c c' = +12）
 *   compare     : compareEvents 的选项（from/to 以"拍"为单位，pitchClass 忽略八度，ignoreDur 忽略时值）
 *   source      : 出处（URL，许可）
 * 只登记我真正拿到手、读过的证人；没有证人的曲子（原创演示、物理演示）靠 verify_scores.js 里的"盲测音高"把关。
 */
'use strict';

const MUTOPIA = 'https://www.mutopiaproject.org/ftp/';
const WIKI = 'https://en.wikipedia.org/wiki/';

module.exports = [
  /* ───── 第 00 课 ───── */
  {
    piece: 'haydn-surprise', voice: 0, name: '主题（第 1–15 小节；第 16 小节的全奏和弦另验）',
    relative: "c'", compare: { to: 31 },
    ly: `c8 c e e g g e4 f8 f d d b b g4 c8 c e e g g e4 c'8 c fis, fis g4 g,8 r
         c8 c e e g g e4 f8 f d d b b g4 c8 c e e g g e4 c'8 c fis, fis g8 r`,
    source: WIKI + 'Symphony_No._94_(Haydn)  (CC BY-SA, <score> 块)'
  },

  /* ───── 第 05 课 ───── */
  /* 《欢乐颂》赞美诗 SATB（Mutopia，公有领域，G 大调）；soprano/alto 在源码里带 \transpose c c'（+12），移到 C 大调再 −7。 */
  { piece: 'ode-hymn', voice: 0, name: '高音（G→C 大调）', transpose: 12 - 7,
    ly: `b4 b c' d' | d' c' b a | g g a b | b4. a8 a2 | b4 b c' d' | d' c' b a | g g a b | a4. g8 g2`,
    source: MUTOPIA + 'BeethovenLv/ode/ode.ly  (Public Domain)' },
  { piece: 'ode-hymn', voice: 1, name: '中音（G→C 大调）', transpose: 12 - 7,
    ly: `g4 g a g | g4. a8 g4 fis | d d fis g | g4. fis8 fis2 | g4 g a g | g4. a8 g4 fis | d d fis g | g4 fis d2`,
    source: MUTOPIA + 'BeethovenLv/ode/ode.ly  (Public Domain)' },
  { piece: 'ode-hymn', voice: 2, name: '次中音（G→C 大调）', transpose: -7,
    ly: `d'4 d' c' b | e'4. d'8 d'4 d' | b b d' d' | d'4. d'8 d'2 | d'4 d' c' b | e'4. d'8 d'4 d' | b b d' d' | d'4 d' b2`,
    source: MUTOPIA + 'BeethovenLv/ode/ode.ly  (Public Domain)' },
  { piece: 'ode-hymn', voice: 3, name: '低音（只比音级；第 3、7 小节我们放低了一个八度）', transpose: -7, compare: { pitchClass: true },
    ly: `g4 g g g | e4. fis8 g4 d | b b a g | d4. d8 d2 | g4 g g g | e4. fis8 g4 d | b b a g | d d g,2`,
    source: MUTOPIA + 'BeethovenLv/ode/ode.ly  (Public Domain)' },

  /* ───── 第 06 课 ───── */
  { piece: 'leap-and-fill', voice: 0, name: '小星星前两行', relative: "c'",
    ly: `c4 c4 g'4 g4 a4 a4 g2 | f4 f4 e4 e4 d4 d4 c2`,
    source: WIKI + 'Twinkle,_Twinkle,_Little_Star  (CC BY-SA, <score> 块)' },
  { piece: 'ode-tension', voice: 0, name: '欢乐颂全部 16 小节（Mutopia 高音，G→C）', transpose: 12 - 7,
    ly: `b4 b c' d' | d' c' b a | g g a b | b4. a8 a2 | b4 b c' d' | d' c' b a | g g a b | a4. g8 g2 |
         a4 a b g | a  b8[( c']) b4 g | a  b8[( c']) b4 a | g a d2 | b4 b c' d' | d' c' b a | g g a b | a4. g8 g2`,
    source: MUTOPIA + 'BeethovenLv/ode/ode.ly  (Public Domain)' },
  { piece: 'beethoven5-opening', voice: 0, name: '第五交响曲开头五小节（绝对音高）',
    ly: `r8 g' g' g' | ees'2 | r8 f' f' f' | d'2~ | d'2`,
    source: WIKI + 'Symphony_No._5_(Beethoven)  (CC BY-SA, <score> 块 0)' },

  /* ───── 第 08 课 ───── */
  /* 《致爱丽丝》开头叠句（起拍 + 第 1–8 小节第一结尾）。Mutopia 源码是绝对音高、3/8；起拍 \partial 8。 */
  { piece: 'fur-elise-refrain', voice: 0, name: '右手：起拍 + 第 1–8 小节（第一结尾）', compare: { to: 13 },
    ly: `e''16 dis'' | e'' dis'' e'' b' d'' c'' | a'8 r16 c' e' a' | b'8 r16 e' gis' b' | c''8 r16 e' e'' dis'' |
         e'' dis'' e'' b' d'' c'' | a'8 r16 c' e' a' | b'8 r16 e' c'' b' | a'4`,
    source: MUTOPIA + 'BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59.ly  (Public Domain)' },
  { piece: 'fur-elise-refrain', voice: 1, name: '左手：第 1–8 小节（第一结尾）', compare: { to: 13 },
    ly: `r8 | R4. | a,16 e a r16 r8 | e,16 e gis r r8 | a,16 e a r r8 | R4. | a,16 e a r r8 | e,16 e gis r r8 | a,16 e a r`,
    source: MUTOPIA + 'BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59.ly  (Public Domain)' },
  /* 莫扎特 K.545 第一乐章：第 1–2 小节，第二主题第 14–15 小节（呈示部）与第 59–60 小节（再现部，\transpose d g, ）。
     右手由源码的 \relative 换算成绝对音高（strha = \relative c' { r1 d''8 … } → D6）。省略装饰音。
     注意：第 08 课这几条证人是 2026-12 经网页读取工具逐小节转写的（读了源码，但不是把 .ly 文件下载下来机械解析），strha 的起始行另外逐字核对过。 */
  { piece: 'k545-home', voice: 0, name: '右手：第 1–2 小节', compare: { to: 8 },
    ly: `c''2 e''4 g'' | b'4. c''16 d'' c''4 r4`,
    source: MUTOPIA + 'MozartWA/KV545/K545-1/K545-1.ly  (CC BY-SA 3.0 排版；作品 1788，公有领域)' },
  { piece: 'k545-home', voice: 0, name: '右手：第二主题，呈示部第 14–15 小节（G 大调）', compare: { from: 12, to: 20, fromB: null, toB: null },
    ly: `d'''8 b'' g''4. a''16 b'' a''8 g'' | g''8. fis''16 fis''4 r2`,
    source: MUTOPIA + 'MozartWA/KV545/K545-1/K545-1.ly  (CC BY-SA 3.0 排版；作品 1788，公有领域)' },
  { piece: 'k545-home', voice: 0, name: '右手：第二主题，再现部第 59–60 小节（C 大调）', compare: { from: 24, fromB: null },
    ly: `g''8 e'' c''4. d''16 e'' d''8 c'' | c''8. b'16 b'4 r2`,
    source: MUTOPIA + 'MozartWA/KV545/K545-1/K545-1.ly  (CC BY-SA 3.0 排版；作品 1788，公有领域)' },

  /* 巴赫 BWV 846 前奏曲前 8 小节（Mutopia；右手带 \transpose c c'，+12）。 */
  { piece: 'bach-prelude-c', voice: 0, name: '右手琶音（前 8 小节）', transpose: 12,
    ly: `r8 g16 c' e' g c' e' r8 g16 c' e' g c' e' | r8 a16 d' f' a d' f' r8 a16 d' f' a d' f' |
         r8 g16 d' f' g d' f' r8 g16 d' f' g d' f' | r8 g16 c' e' g c' e' r8 g16 c' e' g c' e' |
         r8 a16 e' a' a e' a' r8 a16 e' a' a e' a' | r8 fis16 a d' fis a d' r8 fis16 a d' fis a d' |
         r8 g16 d' g' g d' g' r8 g16 d' g' g d' g' | r8 e16 g c' e g c' r8 e16 g c' e g c'`,
    source: MUTOPIA + 'BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.ly  (Public Domain)' },
  { piece: 'bach-prelude-c', voice: 1, name: '左手内声部（前 8 小节）',
    ly: `r16 e'8. ~ e'4 r16 e'8. ~ e'4 | r16 d'8. ~ d'4 r16 d'8. ~ d'4 | r16 d'8. ~ d'4 r16 d'8. ~ d'4 | r16 e'8. ~ e'4 r16 e'8. ~ e'4 |
         r16 e'8. ~ e'4 r16 e'8. ~ e'4 | r16 d'8. ~ d'4 r16 d'8. ~ d'4 | r16 d'8. ~ d'4 r16 d'8. ~ d'4 | r16 c'8. ~ c'4 r16 c'8. ~ c'4`,
    source: MUTOPIA + 'BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.ly  (Public Domain)' },
  { piece: 'bach-prelude-c', voice: 2, name: '低音（前 8 小节）',
    ly: `c'2 c' | c' c' | b b | c' c' | c' c' | c' c' | b b | b b`,
    source: MUTOPIA + 'BachJS/BWV846/wtk1-prelude1/wtk1-prelude1.ly  (Public Domain)' }
];
