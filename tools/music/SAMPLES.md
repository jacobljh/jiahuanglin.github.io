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
