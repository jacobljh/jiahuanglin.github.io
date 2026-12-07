# 《作曲的逻辑》试听样本：清单与出厂检验

引擎与播放器在 `all_lessons/music/lessons/`：

| 文件 | 作用 |
|---|---|
| `musickit.js` | 纯 JS 合成引擎（文本乐谱 DSL → 事件 → DSP → 16-bit WAV）。Node 与浏览器是同一份代码。 |
| `sampleplayer.js` | 页面里的试听器：共享一个 `<audio>`（在点击里同步 `play()`，iPhone 静音拨片不影响），钢琴卷帘 + 简谱 + 声部开关 + 速度 + "听不到声音？"；`MusicPlayer.clip()` 给小部件用；`MusicPlayer.audioContext()` 给必须实时的小部件用（已做移动端解锁）；`.sound-check` 声音自检。 |
| `scores_common.js` | 公共小工具（`MK.h`）+ 主线曲目《欢乐颂》`MK.h.ODE`。 |
| `scores_NN.js` | 第 NN 课的样本。每首 `MK.defineScore(id, {...})`。 |

## 怎么检验

```bash
node tools/music/verify_scores.js            # 全部；--id 某首；--quick 跳过盲测；--wav DIR / --spec DIR 导出
```

每首都要过四关：①结构（每小节拍数 = 拍号、各声部等长）②渲染（无 NaN/削波/咔哒声、结尾淡出）
③**独立的"耳朵"**：不看乐谱，只看采样，用 YIN（单音）/谱峰在场（和弦）盲测音高，与乐谱比对
④**第二证人**：`witnesses.js` 里登记的曲子，与别人敲的 LilyPond（Mutopia 公有领域 / Wikipedia）逐音逐拍比对
（`lilypond_subset.js` 是个只认"单声部音符流"的小解析器）。没有证人的（原创演示、物理演示）靠盲测 + 专门的物理预言检验
（拍频、缺失基频、泛音间隔等，见各课的验证记录）。

## 版权与来源的约定

只用 **公有领域** 的作品（作曲家逝世已久；Mutopia 的排版者放弃版权）、**传统民歌**、**原创示意**、**纯声学演示**。
每个样本的标题下面有来源标签；全部是合成的，不是任何演奏录音。

## 样本清单

（见下方；随各课推进更新）

| 课 | id | 内容 | 来源 | 核对 |
|---|---|---|---|---|
| 00 | `unfinished-scale` | 没唱完的音阶 | 原创 | 盲测 |
| 00 | `haydn-surprise` | 海顿《惊愕》主题 | 公有领域 | Wikipedia LilyPond（53 事件）+ 盲测 |
| 01 | `harmonic-buildup` | 一个音一层层摞出来 | 声学演示 | 盲测；缺失基频（YIN 仍得 220 Hz） |
| 01 | `harmonic-stairs` | 泛音列的楼梯 1–12 | 声学演示 | 盲测 |
| 01 | `bugle-call` | 只用 3·4·5·6·8 号泛音的号角 | 原创 | 盲测（纯律音高） |
| 02 | `interval-ladder` | 12 个比值的协和阶梯 | 声学演示 | 盲测 |
| 02 | `ode-doubling` | 欢乐颂开头 + 不同比例的影子 | 公有领域 | 盲测 |
| 02 | `beating-ladder` | 拍音阶梯 Δ=1…140 Hz | 声学演示 | 包络调制谱：Δ=1/3/7/15/35/70/140 全部吻合 |
| 02 | `pythagorean-comma` | 12 个纯五度回不到起点 | 声学演示 | 23.46¢；同响拍频 3.57 Hz（包络 3.4 Hz，分辨率内） |
| 03 | `just-keyboard` | C 调纯律键盘上的 Dm 发"毛" | 声学演示 | 盲测；880 Hz 附近包络调制 10.7 Hz（预言 10.9） |
| 03 | `scales-major-minor` | 大调 / 自然小调音阶 | 原创 | 盲测 |
| 03 | `ode-major-minor` | 欢乐颂大调 vs 只降 E | 公有领域 | 盲测 |
| 04 | `diatonic-triads` | 七个三和弦（C 持续音上） | 原创 | 盲测 |
| 04 | `tritone-resolves` | 三全音各滑半音 | 原创 | 盲测 |
| 05 | `sentence-i-iv-v-i` | I–IV–V7–I 四声部 | 原创 | 盲测 |
| 05 | `ode-hymn` | 欢乐颂赞美诗四部和声（前两句） | 公有领域 | Mutopia SATB 逐音（4×30 事件；低音仅比音名） |
| 05 | `bach-prelude-c` | 巴赫 BWV 846 前 8 小节 | 公有领域 | Mutopia 逐音（96+16+16 事件） |
| 07 | `pulse-to-pitch` | 脉搏从 60 BPM 拧到 6600 BPM（每秒 110 下 = A2） | 声学演示 | physics：起音间隔 1.000 / 0.500 s；末段 YIN 109.99 Hz |
| 07 | `meter-accents` | 12 下同样的木块，然后每 2 / 3 / 4 下一个重音 | 声学演示 | physics：第一段峰值差 0.000 dB；重音对比 11.8 dB |
| 07 | `ode-3-4` | 欢乐颂前 12 个音，4/4 vs 3/4（本课改拍号） | 公有领域 | 盲测；两遍音高相同；小节 4,4,4,4 / 3,3,3,3 |
| 07 | `rhythm-cells` | 哆来咪 1·1·2 vs ½·½·3，木块一直走 | 原创 | 盲测；音高轨迹换音间隔 1.02 1.00 2.01 … 0.49 0.50 3.01 拍 |
| 07 | `rhythm-alone` | 只剩节奏：贝五开头 + 欢乐颂第一句（答案在页面 `<details>`） | 公有领域 | physics：23 下、峰值差 0.000 dB；B 段间隔 = 欢乐颂时值 |
| 07 | `ode-syncopated` | 欢乐颂第一句，每小节末音提前半拍 | 公有领域（本课改节奏） | 盲测；第二遍起音 0,1,2,2.5；底鼓 32 下全在拍上 |
| 07 | `entertainer` | 乔普林 The Entertainer 第一段 16 小节 + 起拍 | 公有领域（Mutopia-2016/11/25-263，许可头 2026-12 读过） | 盲测 87/87；上谱表 61/78 = 78 % 不在拍上；下谱表 62/62 在八分格点；无第二证人 |
| 07 | `groove-ladder` | 鼓机 → 力度 → 摇摆 → 军鼓晚 18 ms | 原创 | physics：峰值差 0.000 dB；力度 10.4 dB；拍间位置 0.500 → 0.667；军鼓 18.00 ms |
| 08 | `pachelbel-ground` | 帕赫贝尔卡农的固定低音 ×4，上声部第 2 圈为原作第一小提琴第一句、第 3–4 圈为本课改写 | 公有领域（1653–1706；和弦序列对照 Wikipedia） | 盲测 90/90；四圈低音逐拍 YIN 相同；上声部 56/56 个音在当拍和弦里 |
| 08 | `ode-form` | 欢乐颂 A A′ B A′ + 低音（A 句取赞美诗低音，B 句本课配） | 公有领域 | 盲测；第四句与第二句逐音（YIN）相同 |
| 08 | `fur-elise-refrain` | 致爱丽丝叠句（起拍 + 8 小节）×2 | 公有领域（Mutopia WoO59） | 盲测 106/106；Mutopia 左右手证人（35 + 18 事件） |
| 08 | `k545-home` | K.545 第 1–2、14–15、59–60 小节（省略装饰音） | 公有领域（作品 1788；Mutopia 排版 CC BY-SA 只作证人） | 盲测；三段右手证人（7 + 10 + 10 事件）；再现 = 呈示 −7 半音；YIN 789.6 / 525.5 Hz |
| 09 | `same-a4` | A4 交给六件合成"乐器"，最响 50 ms 对齐 | 声学演示 | 盲测 6/6；physics：440 ± 2 Hz；响度差 0.04 dB；≥3 次泛音能量 长笛 0.7 % … 铜管 38.2 % |
| 09 | `odd-even` | A3 锯齿波 / 方波 / 单簧管配方 | 声学演示 | physics：锯齿 2f −6.2 dB；方波偶次 < −110 dB；单簧管 2f 比 3f 弱 23.5 dB |
| 09 | `attack-cut` | 欢乐颂开头：钢琴 / 剪掉 80 ms 起音的钢琴 / 风琴 | 声学演示 | physics：起音 3 / 25 / 12 ms；剪后振动前 4 泛音差 0.00 dB |
| 09 | `ode-orchestration` | 欢乐颂 a′ ×4，长笛 → +弦乐 → +大提琴、单簧管 → +铜管、定音鼓 | 公有领域（赞美诗配和声）+ 本课配器 | 盲测 185/185；声部 1→2→4→6；响度 −20.4 → −14.2 dBFS |

第 07–09 课的 physics 数字由 `node tools/music/physics.js --lesson 7|8|9` 复算。第 08 课的 Mutopia 证人是经网页读取工具逐小节转写后登记的（读过源码，没有把 .ly 文件下载下来机械解析）。没有一条经过人耳或真机试听。

## 第 10–12 课（music-B，2026-12）

| 课 | id | 内容 | 来源 | 核对 |
|---|---|---|---|---|
| 10 | `midi-three-sources` | 同一串 MIDI（欢乐颂 a′，15 个音）交给钢琴 / 弦乐群 / 方波 | 公有领域 | 盲测；三遍事件逐个相同；频谱质心 1050 < 1498 < 2215 Hz |
| 10 | `overdub-band` | 一个人录四遍：旋律 → + 高三度和声 → + 低音 → + 鼓（可开关各轨） | 公有领域（欢乐颂 a′）+ 本课编配 | 盲测；和声恒为旋律上移两级；四遍发声轨数 1 2 3 4 |
| 10 | `sampler-speed` | 采样器：一段 0.75 s 的"啊"按 C4 / C5 / C3，再当乐器弹 | 声学演示（"录音"本身是合成的，`MK.INST.sampler10`） | 盲测；时长 0.745 / 0.373 / 1.490 s；质心 1335 → 2648 Hz（×1.98） |
| 10 | `rooms-phrase` | 四个断奏音，给 `w10-rooms` 小部件放进 5 个房间（`MusicPlayer.clip(piece, {room})`） | 原创 | 盲测；余音（−40 dB）干 0.41 / 小房间 0.55 / 浴室 0.53 / 音乐厅 1.01 / 教堂 2.09 s |
| 10 | `filter-sweep` | C–G–Am–F 八分和弦 × 2，低通 200 → 8000 Hz | 原创 | 盲测；逐小节质心 463 → 2319 Hz 单调上升 |
| 10 | `build-drop` | 8 小节蓄力（滤波打开、军鼓加密、底鼓抽走、两拍空白）+ 4 小节 drop | 原创 | 盲测；军鼓 4 4 8 8 16 16 16 8；<120 Hz −26.1 → −39.1 → −22.1 dB；空白 −51.9 dB；drop +3.1 dB |
| 11 | `skeleton-bare` | 骨架 C–G–Am–F–C，块状和弦 + 根音 | 原创 | 盲测 |
| 11 | `style-classical` … `style-edm` | 同一骨架 × 2 + 落回 C：古典 88 / 流行 100 / 摇滚 132 / 布鲁斯 84 / 爵士 120 / 电子 126 BPM（`w11` 画廊用 `MusicPlayer.clip()` 播放） | 原创 | 盲测；六首低音每小节首音 = C G A F C G A F C；镲片反拍 0.667（布鲁斯、爵士）/ 0.500（其余）；电子 33 下底鼓全在整拍；摇滚和弦只有根与五度；布鲁斯旋律有 ♭3、♭5 |
| 11 | `jasmine` | 《茉莉花》（江南民歌） | 传统民歌 | 盲测；与 Wikipedia "Mo Li Hua" 的 LilyPond 谱例逐音逐拍一致（67 事件，反复已展开）；只用 A C D E G |
| 11 | `new-britain` | New Britain（《奇异恩典》曲调，1829 首次出版），只奏旋律 | 公有领域 | 盲测；与 Wikipedia "Amazing Grace" 的 LilyPond 谱例逐音逐拍一致（35 事件）；只用 A B D E G |
| 11 | `maqam-rast` | C 大调对照 Rast（上行 E、B 半降 −50 音分，下行用降 B），C–G 持续音 | 声学演示 | 盲测；YIN：E 320.3 Hz = 350.1 音分，B 479.9 Hz = 1050.1 音分 |
| 11 | `seven-eight` | 7/8（2＋2＋3）鼓 + 原创单簧管旋律 | 原创 | 盲测；鼓点间隔 2 2 3 八分音符 × 10 小节（30 下） |
| 12 | `dice-waltz` | 本课原创的骰子小节表（8 小节，前 7 小节各 6 候选），两次掷 3 5 1 6 2 4 2 / 6 2 4 1 5 3 6 | 原创（不是署名莫扎特的那张表） | 盲测；43 个候选全为 3 拍；拍点上的音 110/110 是和弦音 |
| 12 | `markov-three` | 同一张转移表、出人意料程度 0 / 0.35 / 1 各 16 个音 | 原创（转移表数自 ode、haydn-surprise、leap-and-fill、jasmine、new-britain） | 盲测；语料 231 音 / 226 次移动；① 16 个 do ② 守规矩 81.5 %、5 种音、0 步没见过 ③ 55.1 %、6 种音、3 步没见过 |

## 来源核对（2026-12-06，网上查证）

- 《茉莉花》：Wikipedia "Mo Li Hua"（`action=raw` 取 LilyPond 谱例）。条目称：江南小调，常说起于乾隆年间，Frederick Lau 指出最早的歌词见于明万历；1793 年 John Barrow 记成西洋乐谱，1804 年在欧洲出版；五声音阶。
- New Britain：Wikipedia "Amazing Grace"（LilyPond 谱例只取旋律，没有取歌词）。条目称：曲调 1829 年首次见于 Spilman 与 Shaw 的 *Columbian Harmony*，1835 年 William Walker 把 Newton 的词配上 New Britain。
- Rast：Wikipedia "Rast (Arabic maqam)" 与 "Arabic maqam"：上行第 3、7 级半降，下行常用降 B；24 平分只是记谱约定，实际音高随地区、年代、乐手而变。
- 7/8 rachenitsa = 2＋2＋3：Wikipedia "Bulgarian dances"、"Aksak"，eliznik.org.uk 的 Bulgarian dance rhythms。
- 骰子游戏：Wikipedia "Musikalisches Würfelspiel"：最早是 Kirnberger 1757；署名莫扎特的一种 1792 年由 Simrock 出版，署名未经证实；两颗骰子，除第 8、16 小节外每小节 11 个候选，圆舞曲（Walzer）。课文原来说"小步舞曲"，已改为圆舞曲。

## 引擎相关（NEEDS，给 music-A）

见 music-B 的报告。
