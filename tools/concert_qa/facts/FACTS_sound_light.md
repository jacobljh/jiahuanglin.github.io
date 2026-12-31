# FACTS_sound_light — 《演唱会的逻辑》课 06–09

日期：2026-12-30　**写课人只可使用本文件内容。**
标记：[V] = 打开了来源页面并看到该数字或说法；[~] = 只见摘要、二手来源，或来源不一致。「推算」= 研究员由已核数字算出。★ = 任务指定的重点。

## 课 06　声音怎么走到最后一排：扩声、延时与 343 米每秒

### 主案例：Summer Jam at Watkins Glen，1973-07-28（Allman Brothers Band、Grateful Dead、The Band）：把音箱搬进人群，再故意让它晚响
- [V] 时间地点：1973 年 7 月 28 日，美国纽约州 Watkins Glen 赛车场；制作人 Shelly Finkel 与 Jim Koplik；演出者为 Allman Brothers Band、Grateful Dead、The Band。 — Wikipedia, https://en.wikipedia.org/wiki/Summer_Jam_at_Watkins_Glen ；FOH Online, https://fohonline.com/?p=380697
- [V] 人数：预售约 15 万张票，到场估计约 60 万人；最远的观众因地形看不见舞台，但能听见。 — 同上（Wikipedia）
  - 它没有说明什么：60 万是估计数，不是清点数。
- [V] 决定一（谁来做）：两位主办人请 Bill Graham 的 FM Productions 提供灯光、舞台和一套 50,000 瓦的扩声。 — 同上两处
- [V] 决定二（怎么补距离）：不是把台口音箱开得更响，而是在人群里立音箱塔。Eventide 的说法：只靠台边音箱，再响也不够。 — Eventide Audio, https://www.eventideaudio.com/blog/jgoldbach/remembering-watkins-glenn-festival
- [V] 新问题：电信号几乎瞬时到塔，空气里的声音要走约四分之一秒，塔先响、台后到，就成了讨厌的回声。 — 同上（Eventide）
- [V] 解法：用 Eventide DDL 1745 数字延时器，把送往塔的信号推迟「声音从台走到塔」的时间；每台最多 200 毫秒，三台可串起来用。当时标价 5,000 多美元一台，厂家说约合一辆新车。 — Eventide（价格、200 ms）；Wikipedia / FOH Online（三台）
- [V] 三圈塔的数字（可直接进正文的真实数据）：

  | 离台 | 塔数 | 延时 |
  |---|---|---|
  | 200 英尺（约 61 米） | 4 | 175 ms |
  | 400 英尺（约 122 米） | 6 | 350 ms |
  | 600 英尺（约 183 米） | 6 | 525 ms（三台延时器全用上） |

  — Wikipedia 与 FOH Online 两处一致（两处可能同源）
  - 复核（推算）：按 343 m/s，61 m 需 178 ms，122 m 需 355 ms，183 m 需 533 ms。175 的倍数是当时取整的结果。
  - [~] 来源不一致：Eventide 自己的回忆只提到「四座塔」，没有写外两圈。
- [V] 当天的意外：人比预计多，外圈的塔需要更多功率；Alembic 的音响师 Furman（今名 Janet Furman）带 6,000 美元现金坐直升机去 Binghamton，买回 5 台 McIntosh MC 2300 功放。 — Wikipedia；FOH Online 印证「直升机买 5 台功放」
- [V] 历史地位：Eventide 称这是第一场用延时线解决这个问题的演唱会。
  - 建议教学措辞：「据延时器厂家 Eventide 说，这是第一次」。厂家自述，不写成定论。

### 对照案例 A：Grateful Dead 的 Wall of Sound，1974：同一支乐队，相反的选择，全部声音只从一个地方出来
- [V] 1974-03-23，旧金山外的 Cow Palace，演出名叫 “The Sound Test”，新系统首次亮相。全盛时高三层楼以上、重 75 吨、约 600 只音箱、约 28,000 瓦。 — Relix, https://relix.com/articles/detail/loud-and-clear-a-new-look-at-the-grateful-deads-epic-wall-of-sound
  - 数字有几种版本：乐队通讯写 26,400 瓦；Wikipedia 另列 586 只 JBL 加 54 只高音、48 台功放、28,800 瓦。写「约 600 只、两万六到两万九千瓦」。**更正：流传的「641 只」未核到。**
- [V] 音箱全部放在乐手**背后**：乐手和观众听见同一个声音，不再需要返听音箱，也不需要观众席里的调音台。每件乐器走自己的一组音箱。 — 乐队 1974 年技术说明（转录），https://deadsources.blogspot.com/2012/12/1974-wall-of-sound-technical-specs.html?m=0 ；Relix
- [V] 代价一：话筒正对着音墙。办法是每位歌手用两只反相的话筒，只对一只唱，两只都收到的音墙声互相抵消。 — 同上（技术说明）；Wikipedia, https://en.wikipedia.org/wiki/Wall_of_Sound_(Grateful_Dead)
- [V] 覆盖：露天五六百英尺（约 150–180 米）内很好，四分之一英里（约 400 米）尚可，再远被风吹乱。 — 同上（技术说明）
- [~] 设计者 Owsley “Bear” Stanley 后来说它不用延时塔也能传到半英里。 — Wikipedia 转引；与上一条的「四分之一英里」不一致
- [V] 代价二：1974 年 10 月 16–20 日的演出之后乐队暂停巡演，燃料和人员成本上涨是原因之一，音墙随之停用。 — Wikipedia
  - 建议教学措辞：「不延时，也能把声音送远，条件是在台上堆一面三层楼高的墙」。

### 对照案例 B（华语）：陈楚生「荒芜之境」体育场巡演·广州大学城体育场站，2026：五十年后仍然用延时塔
- [V] 来源是对音响团队的专访（2026-06-10）：FOH 音响师林哲民、监听音响师陆建明、系统工程师林立弘、音响工程总负责赵勇。 — WORLDSHOW 新视听（网易号）, https://c.m.163.com/news/a/KV30PA6T05179DR4.html
- [V] 顺序：先收集场地声学资料、座位图、看台高度、电源分布 → 用声学软件 1:1 建模、定吊挂方案 → 派人实地测量 → 现场反复调试。原因：第一次进这座场，看台低矮、角度特殊。
- [V] 布局：台口两侧各吊 14 只 GSL；前区地面两侧各补 6 只；后区延时塔每串 12–16 只 KSL，用来「解决声场时间差问题」；近台再用小音箱补前排。
- [V] 主扩左右拉开到 48 米（受访者称常规演唱会 24–26 米），为的是艺人走上延伸台时少被主扩声干扰。（可接第 07 课）
- [V] 林哲民：安静的歌约 90 dB，情绪强的约 109 dB，差近 20 dB，所以系统要留余量。演出前至少绕场两三次，当天上午再巡一次。
  - 它没有说明什么：没有写计权方式、测量位置和延时塔的毫秒数，不能拿 109 dB 与 WHO 的 100 dB LAeq,15min 相比。

### 做法与常数
- [V] ★ 近年同法：Adele 慕尼黑 2024 年 8 月（10 场，每场 8 万人）的系统有 36 组吊挂、14 座延时塔；调音师 Dave Bracey 说，气压、温度、湿度一变，延时就要跟着改。 — Lighting&Sound America 2024-10, https://www.lightingandsoundamerica.com/reprint/Adele2024.pdf
- [V] 张杰在北京国家体育场连开 12 场：512 只音箱挂在横跨 126 米的钢索上，约 7 万观众，另有 12 组战略布置的 KSL 延时系统与主舞台同步。厂家称首排到末排声压差仅 3 dB。 — d&b audiotechnik, https://www.dbaudio.com/cn/zh/applications/all/touring-and-festivals/perched-atop-the-birds-nest-with-jason-zhang-at-beijing-national-stadium/
  - 3 dB 是厂家宣传，引用时写「厂家称」。页面没有写年份。
- [V] ★ 先到先得（precedence effect / Haas effect）：两个相同的声音先后到达、间隔很短时，人只听见一个，方向归先到的那个。 — QSC, https://blogs.qsc.com/live-sound/?p=2842 ；Wikipedia, https://en.wikipedia.org/wiki/Precedence_effect
- [V] ★ 回声阈值：语言约 50 ms，音乐可接近 100 ms（QSC、Wikipedia 一致）。综述提醒：换了声音、任务和判据，测得的阈值从 2 ms 到 100 ms 以上都有。 — Brown 等综述, https://pmc.ncbi.nlm.nih.gov/articles/PMC4310855
  - 建议教学措辞：「大约 50 毫秒，音乐能更长」，不写成一条硬线。
- [V] ★ 后到的声音可以更响：晚 5–30 ms（QSC 写 5–35）时，响到约 10 dB 仍不会被听成第二个声音。 — 同上两处
  - 间隔小于约 1 ms 时，声像落在两个声源之间（summing localization）。 — Wikipedia
- [V] ★ 「算好的延时再加 10–20 ms，电平最多比台上来的声音高 10 dB」。 — QSC（厂家）明确写出；Wikipedia 同。
- [V] 独立来源的说法更宽：ProSoundWeb 作者 Bruce Main 建议「比声学正确值再多一点点」，并把高频略收，融合窗约 20 ms；做对了的标志是有人说延时音箱没开。 — https://www.prosoundweb.com/whats-the-delay-the-effects-of-weather-conditions-on-sound/3/
  - 建议教学措辞：「常见做法是再多加一点，常引的数字是 10–20 毫秒」。
- **给 06 组件的提醒（推算）**：
  - 沿轴线、站在延时音箱后面的听众，时间差处处相同，等于「设定延时 − 塔距/343」。塔在 50 m 时，对齐值 146 ms，加 15 ms 为 161 ms。偏离轴线才会变。
  - 若两组音箱同样响，塔后 10 m 处塔声比台声高 20·log10(60/10) ≈ 15.6 dB，**超过 10 dB**，光靠延时拉不回方向。组件要有「延时音箱电平」一项，或把它预先调低。
  - 建议分档：塔先到 → 方向跑到近处；晚 0–1 ms → 声像在中间；晚 1–30 ms 且不高过 10 dB → 融合、方向在台；30–50 ms → 边缘；>50 ms → 语言听成回声（音乐可到约 100 ms）。分档为教学简化。
- [V] 声速：0 °C 331.4、10 °C 337.4、20 °C 343.3、30 °C 349.1 m/s。 — Engineering ToolBox, https://www.engineeringtoolbox.com/air-speed-sound-d_603.html
  - 推算：80 m 在 20 °C 要 233 ms，10 °C 237 ms，30 °C 229 ms。室内馆差别小，露天远距离才要紧。
- [V] 空气吸收（20 °C、相对湿度 50%、1 个大气压）：1 kHz 4.66、2 kHz 9.86、4 kHz 29.4、8 kHz 104 dB/km；湿度降到 20% 时 8 kHz 为 215 dB/km。 — Wikibooks Table 1, https://en.wikibooks.org/wiki/Engineering_Acoustics/Outdoor_Sound_Propagation
  - 推算：80 m 上 1 kHz 只多掉 0.4 dB，8 kHz 多掉约 8 dB（干燥时约 17 dB）。这是在距离衰减**之外**。
- [V] 线阵列（line array）：近场里距离加倍只降 3 dB，远场回到 6 dB；分界随阵列高度和频率变。5.4 m 高的直阵列在 2 kHz 近场可到 88 m；4 m 高的阵列在 80 Hz 以下没有近场。 — Heil、Urban、Bauman, AES 111, 2001, https://www.l-acoustics.com/wp-content/uploads/2026/06/Wavefront_Sculpture_Technology_convention.pdf
  - 它没有说明什么：这是平直阵列、单一频率的理论值，作者是厂家（L-Acoustics）。真实阵列有弧度，低音很快回到 6 dB。不能写「线阵列每加倍只掉 3 dB」。
- [V] 响度上限：WHO 2022 年场所与活动安全聆听标准的第一条是平均声级不超过 100 dB LAeq,15min（在参考测点量，任何 15 分钟滑动平均都不能超）。它是上限，不是目标。 — WHO, https://www.who.int/news-room/feature-stories/detail/who-hearing-guidelines-implemented-at-major-arts-festival ；ITU-T HSTP-SLD-Venue (2024), https://www.itu.int/dms_pub/itu-t/opb/tut/T-TUT-EHT-2024-3-PDF-E.pdf
- [V] 实际多响：挪威 50 个场所、600 多场的长期监测里，约三分之一的演出在调音台处超过 100 dB LAeq,15min，小场更常见。 — 同上（ITU-T）
- [V] 调音台为什么在观众里：要听见观众听见的扩声，不受台上声音干扰。调音师 Andy Coules 说没有唯一答案，常以两侧主扩为底边画等边三角形，站在顶点稍后。 — https://www.prosoundweb.com/19-finding-the-sweet-spot-making-the-best-of-mixing-console-placement-issues/

## 课 07　艺人自己听见什么：耳返里的另一场演出

### 主案例：Kylie Minogue「Tension Tour」，2025；监听工程师 Gavin Tempany
来源（本节各条，除另注外）：TPi 2026-04-09, https://www.tpimagazine.com/?p=85661 （文末注明调音台厂家 Solid State Logic，带厂家宣传性质；事实取自工程师本人的话）
- [V] 时间：2025-02-15 珀斯开始，2025-08-26 在墨西哥结束，近 70 场，澳洲、亚洲、北美、欧洲、南美。这是 Minogue 2011 年以来最大的巡演。
- [V] 谁：Tempany 与 Minogue 长期合作，平时多做场内扩声（FOH），这次推掉别的工作回来做监听。主要任务是给艺人、乐队和其他演员各自的耳返混音。
- [V] 问题一（站到音箱前面去）：T 形延伸台，Minogue 常站在主扩**前方 20 多米**；调音台处 103–104 dB，这股声音直灌进开着的人声话筒。
- [V] 问题二（声音迟到）：场馆另一头还有一个 C 台，声音延迟最多到 **170 毫秒**。
  - 复核（推算）：170 ms × 343 m/s ≈ 58 m；120 BPM 时一拍 500 ms，170 ms 约是三分之一拍。
- [V] 做法：在没有唱的段落自动把这条人声压低约 5 dB，减少漏进来的扩声。Tempany 说，这样隔着这么远也更容易跟上拍子。
- [V] 耳返里不只有音乐：调音台有 260 多条内部信号，其中 26 条是喊话线，通到乐手、伴唱、技术人员和各部门；喊 cue 的人（show caller）可以直接对 Minogue、音乐总监和工作人员说话。
- [V] 艺人怎样和监听工程师说话：Minogue 演出中很少直接对 Tempany 讲，而是**向一位伴唱示意，伴唱有直通监听台的热线**。
- [V] 工程师看不见台：为了台面干净，Tempany 离台最远 60 米，在走廊、装卸口、化妆间都调过，只靠视频部门的多画面；自称从没真正看过一场 Kylie 的演出。
- [V] 时钟与人：全场走时间码，歌曲和段落切换时调音台自动换场景；但每场在 C 台有一段**点歌环节**，不插电、即兴，由 Tempany 手动调。（第 08 课可回用）
- [V] 备份：主备两张调音台同时在线，都跟时间码、互相独立；Tempany 说从没用上备份。

### 对照案例：Garth Brooks：不戴耳返，63 只地面音箱
- [V] 监听工程师 Dannen 对 Mix 杂志（2002-01-01）说：Brooks 不用耳返，「63 只地返」就很满意；台大、观众极响，Brooks 不愿冒险把自己和观众隔开。Dannen 的结论：耳返适合某些工作，不适合每个人。 — Mix, https://www.mixonline.com/?p=99667
  - 建议教学措辞：「同一个事实（耳返会隔开观众），两种选择」。
  - 它没有说明什么：这是 2002 年的报道，不能说成现在。

### 其他可用的真实例子
- [V] 华语：陈楚生「荒芜之境」2026 广州站，监听音响师陆建明说，陈楚生的耳返里人声与伴奏约 **5.5 : 4.5**；乐手则通常要自己的乐器稍大。艺人要上花车和延伸台，所以核心表演者用同一套无线耳返，事先扫描频谱避开干扰。 — WORLDSHOW 新视听（网易号）2026-06-10, https://c.m.163.com/news/a/KV30PA6T05179DR4.html
- [V] Billie Eilish 2022 巡演：监听工程师 Salim Akram 为台上三位乐手混音，另有 8 份混音给技术人员等；调音师 Drew Thornton 说前一晚观众在调音台处量到 **114.6 dBA**。 — Mix, https://www.mixonline.com/live-sound/tours/back-on-the-road-with-billie-eilish-part-2
- [V] Adele 慕尼黑 2024：B 台离主台约 80 米；调音师 Dave Bracey 说，扩声传到那里要 **300 多毫秒**，漏进话筒的声音仍很多。 — Lighting&Sound America 2024-10, https://www.lightingandsoundamerica.com/reprint/Adele2024.pdf
  - 80 米按声速只需 233 ms（推算）；300 多是受访者的说法，报道没有解释差额，不要用它反推声速。
- [V] Charlie Puth：监听工程师 Josh Cruz 说耳返让台上更安静、混音更干净，但会让艺人觉得被隔开；办法是耳机外壳里嵌小话筒，把现场声收回耳朵。 — ProSoundWeb 2023-05-16, https://www.prosoundweb.com/monitor-engineer-josh-cruz-creates-immersive-monitor-mixes-for-charlie-puth-with-lectrosonics/
- [V] P!nk 2013：监听工程师说当时只用一只耳返，所以还要地返和侧返，混音总数超过 40 个，后来监听由一个人变成两个人；另一位工程师正让 P!nk 有些歌改用两只。 — Mix, https://www.mixonline.com/?p=34679
  - 只作「单耳让系统变复杂」的例子，不评论其听力。
- [V] Residente 的一首作品：耳返里放语音提示，照提示开口说话，身后屏幕上预制的打字机画面才能逐字对上。 — Ableton, https://www.ableton.com/en/blog/playback-specialists-behind-your-favorite-live-shows/

### 做法与常数
- [V] 入耳式的来历：**更正：不是从 Garcia 才开始。** Stephen Ambrose 1970 年代末已为 Stevie Wonder 做定制耳模；1982 年 Marty Garcia 为 Todd Rundgren 做定制耳机；1985 年 Rundgren 的 Utopia 巡演是第一次全体乐手都戴耳返、台上没有地返；Garcia 1991 年成立 Future Sonics。 — ProSoundWeb, https://www.prosoundweb.com/hear-at-last-a-history-of-stage-monitoring/2/ ；Mix, https://www.mixonline.com/technology/1985-future-sonics-ear-monitors-first-ear-monitoring-system-383726
- [V] 1995 年 Van Halen 巡演，鼓手 Alex Van Halen 说台上太响、伤耳朵、听不见队友；监听工程师 Jerry Harvey 做出两分频定制耳机，其中一只单元原本用于心脏起搏器；由此有了 Ultimate Ears。 — 同上（ProSoundWeb）；Wikipedia, https://en.wikipedia.org/wiki/Jerry_Harvey_(inventor)
- [V] 隔音量：一般 18–24 dB，有的定制款到 37 dB。 — ProSoundWeb, https://www.prosoundweb.com/achieving-ambience-with-personal-monitors-can-you-hear-me-now/
- [V] 常见做法：对着观众架话筒，混进耳返。代价：监听工程师要整场推这几路，而且歌手一转身，左右方向就不对。 — 同上；Charlie Puth 一条印证
- [V] ★ 为什么不要摘掉一只（听力学家 Michael Santucci，Sensaphonics）：两耳都听 90 dB，大脑觉得是 96；摘掉一只，剩下那只要开到 96 才一样响，而空着的耳朵直接受乐队、扩声和观众的声音。Santucci 称这可能比完全不用耳返还糟。 — Mix, https://www.mixonline.com/live-sound/quiet-stage-368523
- [V] ★ Shure 与 Sensaphonics 的联合建议同此：摘一只，另一只听起来轻 6 dB，人就会开大；空着的耳朵毫无保护。64 Audio 说法一致。 — https://www.shure.com/en-US/newsroom/as-live-music-returns-shure-and-sensaphonics-offer-tips-for-musicians-to-retrain-the-brain-after-time-away ；https://blog.64audio.com/the-danger-of-wearing-only-one-iem/
  - 三家都卖耳机，6 dB 是通用近似值。写「听力学家的解释」，不写成精确定律。
- [V] 耳返也不自动等于安全：同一位听力学家说有的耳机能到 140 dB。 — 同上（Mix）
- [V] ★ 迟到让人慢下来（组件依据）：两人隔室对拍手，起始 86–94 BPM；单向延迟小于 11.5 ms 时 74% 的场次越拍越**快**；14 ms 及以上时 85% 越拍越慢，延迟越长慢得越厉害。模型：速度变化 ≈ 0.58 − 0.05 × 延迟（ms）。 — Chafe 与 Gurevich, AES 117, 2004, https://ccrma.stanford.edu/~cc/vox/aesFinal.pdf
  - 它没有说明什么：实验最长只到 77 ms（约 26 m），是两个人互相跟，不是一位歌手跟全场。用到 466 ms 是外推，必须标「示意」；直线公式不能外推。
- [~] Chafe 等 2010（Perception 39）同一数据再分析：最稳的是「自然」距离的延迟，过长则减速直至散掉。期刊页打不开，只见作者稿的乱码文本。
- [V] 房间常识：声音单程 77 ms 约 26 m；80 m 往返约 466 ms（推算，343 m/s），等于约 129 BPM 的一拍。
- [~] 耳返延迟容忍度：Lester 与 Boley 2007（AES 7198）可接受值从 42 ms 到可能不足 1.4 ms，随乐器和监听方式而变；地返比耳返宽松。只见摘要片段。 — https://www.aes.org/e-lib/browse.cfm?elib=14256
- [V] Shure 建议：耳返总延迟 5 ms 以内（歌手尤其），台上监听 5–10 ms 一般可接受，超过 10 ms 开始察觉。原因：歌手同时从骨头里听见自己。 — https://www.shure.com/en-GB/insights/shure-whiteboard-digital-wireless-latency-explained
- [V] 听不清自己就会唱得更响（Lombard effect）：20 位古典歌手，伴奏从 70 升到 90 dBA，非职业歌手平均唱响 4.29 dB，职业歌手 2.55 dB；听见自己的声音越多，唱得越轻。 — https://pmc.ncbi.nlm.nih.gov/articles/PMC4713388
  - 样本是古典歌手，用伴奏音轨，不是流行歌手在舞台上。
- [V] 手势：看着工程师，指想听的东西，再指上或指下；指话筒再指上方，就是「我的声音大一点」。彩排时先对一遍。 — https://www.makingascene.org/?p=21493
  - [~] 没有统一标准，另有工程师反对用拇指上下（易误会），只见论坛片段。
- [V] 节拍声（click）与口头提示：playback 工程师负责放伴奏、提示、click 和时间码，并让每位演员只听见自己要的。 — Ableton（同上）

## 课 08　谁在喊「走」：交给时钟的事，和必须等人喊的事

### 主案例：Twenty One Pilots「The Clancy World Tour」，2024：近 9,000 个动作交给时钟，照人的光留给人喊
来源（除另注外）：Lighting&Sound America 2024-09, http://www.lightingandsoundamerica.com/reprint/21Pilots.pdf
- [V] 谁：双人组合 Tyler Joseph 与 Josh Dun；Tyler “Shap” Shapard 一人兼制作/灯光设计、编程和灯光总监，Dayne deHaven 为联合设计与编程。
- [V] 顺序：Shapard 在前一年 11 月开始设计 → 设计定稿后约 **4 周**电脑预演（previsualization）→ **2 周**制作彩排 → 上路。采访刊于 2024 年 9 月，当时巡演计划持续到 11 月 26 日，之后还有南美和欧洲。
- [V] 数量：当时歌单 32 首全部编好，另有 10–12 首已做好时间码备用；全场近 **9,000 个时间码事件**。
- [V] ★ 分界线：大部分内容走时间码，**例外是面光（front light）、观众光（crowd light）和追光（followspots），由 Shapard 现场口头喊**。
  - 建议教学措辞：「照着人的光，留给看得见人的人」。这是本课的概括，不是 Shapard 的原话；报道没有解释原因。
- [V] 为什么人不可少（同篇的事实）：两人有时在观众中间演，台下有三套鼓；Joseph 演出中半场站在扩声前面。
- [V] 影像也是两条腿：媒体服务器的内容可以跟时间码，也可以当场触发。影像导演 Adam Peck 坐在后台安静处，戴降噪耳机，听现场和许多口头提示来切。
- [V] 特效中的激光有一部分由另一套软件控制；报道没有说火焰和升降由谁放行。

### 对照案例：Phish 与灯光师 Chris Kuroda：没有歌单，也就没有时钟
来源：The New York Times 报道，ArtDaily 转载, https://artdaily.com/news/159990/How-Phish-s-lighting-designer-jams-with-the-band
- [V] Kuroda 自 1989 年起为这支乐队打了 1,750 多场灯。乐队事先不给歌单，一年演过 237 首不同的歌。
- [V] 报道说，多数演唱会灯光是一串由预录节拍声触发的动作；Kuroda 只能当场反应，约有 100 个基本画面可随时改。
- [V] 连这里也有编好的部分：约 30 首结构复杂的歌预先编好动作，但仍由 Kuroda 在乐队到点时亲手按下 “GoTo”。
- [V] Kuroda：不能等听见了再动手，要**预料**接下来会发生什么。（正好接反应时间）
- [V] 同一个人也做相反的活：为 Justin Bieber 的巡演编过 2,900 个灯光动作，没有即兴。
- [V] 另一个无时间码的例子：Greta Van Fleet 2023，乐队没有预录轨也没有 click，灯光「每个动作都是手动」。 — http://www.lightingandsoundamerica.com/reprint/GretaVanFleet.pdf

### 其他可用的真实例子
- [V] Kylie Minogue「Tension Tour」2025：全场走时间码，C 台点歌环节除外，由人手动。 — https://www.tpimagazine.com/?p=85661 （即「把一场拆成两种段落」的实例）
- [V] Cardi B「Little Miss Drama Tour」：几乎全场走时间码，例外是幕间 DJ 和观众互动的短段；影像用时间码与播放台同步，并用 genlock 让摄像机与 LED 同步。 — http://www.lightingandsoundamerica.com/reprint/CardiB.pdf
- [V] Coldplay：喊 cue 的人是 Julia Whittle，主喊话频道单向送到对讲机，远处的烟火点也听得到。 — https://www.mixonline.com/live-sound/tours/coldplay-calls-clair-for-comms
- [V] 时钟由谁起头：灯光编程师 Brad Schiller 记一场大型摇滚演出，**鼓手踩一下脚踏开关，下一首的预录轨才开始**，时间码随之送往灯光、音响等部门；彩排中时间码断过，只好手动跑。 — PLSN 2008-08-05, https://plsn.com/?p=230616 （未具名）

### 做法与常数
- [V] ★ 时间码（timecode）是什么：给每一帧一个地址，时:分:秒:帧；常用 24、25、30 帧和 30 drop-frame（29.97）。 — ETC, https://support.etcconnect.com/ETC/FAQ/SMPTE_QuickGuide/
- [V] LTC 把这些数字编成一段声音，可以当音轨录、走音频线；MTC 是同样的信息走 MIDI。 — https://en.wikipedia.org/wiki/Linear_timecode ；https://en.wikipedia.org/wiki/MIDI_timecode
- [V] ★ 谁听它：巡演中同一路时间码可送往所有灯光台、烟火、自动化和激光控制器。 — Lighting&Sound America 2025-07（厂家作者）, http://www.lightingandsoundamerica.com/reprint/ProPlexTimecode.pdf ；烟火与影像同走 LTC：Dataton, https://docs.dataton.com/guide/watchout/external-control/ltc-bridge.html
- [V] 不是每场都用：playback 工程师 Laura Escudé 说，每晚都在变的演出不适合同步，等大家定下来再上时间码；做法是左声道录时间码、右声道录音乐，发给灯光和影像去编。正副两台电脑同时跑，主机出事自动切换。 — Sound on Sound, https://www.soundonsound.com/people/laura-escude-show-designer-playback-engineer
- [V] 一帧多长（推算）：25 帧为 40 ms，30 帧为 33 ms。
- [V] ★ 自由走的钟会走散：普通晶体振荡器稳定度约 ±10 到 ±100 ppm，温补型（TCXO）±0.05 到 ±5 ppm。 — SiTime 术语表, https://www.sitime.com/support/resource-library/glossary-oscillator-terminology
  - 推算：两钟相差 50 ppm，两小时差 0.36 秒，合 25 帧制 9 帧、30 帧制约 11 帧；相差 10 ppm 是 0.07 秒，不到 2 帧。写「可能差到」，不写「一定」。
- [V] ★ 喊话次序：先「Standby ＋ 部门 ＋ 编号」，操作员答 “Standing by”，到点「部门 ＋ 编号 ＋ GO」。GO 放最后，因为一听见就执行；平时说话避开这个词。 — Theatrecrafts, https://theatrecrafts.com/pages/home/topics/stage-management/calls-and-cans/ ；Wikipedia, https://en.wikipedia.org/wiki/Cue_(theatrical) ；Oberlin 学院舞台监督教材（standby 提前约 10 秒）, https://sites.google.com/oberlin.edu/oberlin-sm-project/procedures/how-to-run-tech
- [V] 大型演出为什么让时钟接手：动作太多，喊不过来；从喊到按下去的延迟每次也不一样。 — Theatrecrafts, https://theatrecrafts.com/pages/home/topics/concerts/controlling-lighting-and-sound-with-timecode
- [V] 反应时间：1,469 人（18–65 岁）看见信号按键，平均 231 ms，扣除设备延迟 213 ms，个体间标准差 27 ms，每大一岁慢约 0.55 ms。 — https://pmc.ncbi.nlm.nih.gov/articles/PMC4374455
  - 这是**视觉**反应，不是听见 GO。推算：213 ms 约合 25 帧制 5 帧。
- [V] ★ 国内威亚标准写明「保持按住才动」：WH/T 78.7—2021《演出安全 第7部分：舞台威亚安全》7.8.2.2.3 应使用带安全开关/按钮（Dead-man Switch/Button）的操纵装置，**不应用鼠标或触摸屏点击来运行和停止**。
  - 7.8.2.2.5 操作者应能从操作位置安全地监视操作区域，否则要有视频等监控手段，并有辅助停止手段。
  - 7.8.2.3 每个控制站都应有急停。
  - **12.2.5 不应在没有得到舞台监督清晰指令下使用设备**；12.2.4 不应在没有人员看护下使用。
  - 2021-08-19 实施，适用于剧场、体育场馆等场所的电动威亚。 — 文化和旅游部, https://zwgk.mct.gov.cn/zfxxgkml/hybz/202108/W020210806621503785491.pdf
  - 它没有说明什么：只管威亚，不管升降台；不能把条文说成对升降台的规定。
- [V] 舞台监督的职责：根据剧目要求对各专业发出动作指令。 — WH/T 78.8—2019, 7.4.2 b), https://www.mct.gov.cn/whzx/zxgz/wlbzhgz/201902/W020190201359089271692.pdf
- [V] ★ 火焰（美国）：NFPA 160（2016 版）要求控制系统具备急停、受控使能、受控待发等功能（9.1.4.1）；9.3.5.4.1 可进入的危险区在使能和点火的**全过程**须由操作员或助手直接看着；看不见时，经主管部门批准可用替代监视（9.3.5.4.2）。使能按钮是操作员在待发和点火之前及期间手动按的（3.3.9）。 — https://openlab.citytech.cuny.edu/event-safety/files/2026/04/160-16-PDF.pdf
  - 看到的是 2016 版，现行为 2026 版。引用时写版次。
- [V] 飞人（美国演员工会指引）：操作员有权不接一个 cue 或中止；先由现场人员确认安全、报 clear，舞台监督才能喊。飞行 cue 期间操作员不得兼做别的事。 — https://actorsequity.org/resources/producers/safe-and-sanitary/performer-flying-systems/more-info
- **与 BIBLE 的论点有出入，请注意**：烟火和自动化在实际中**可以**接时间码（上面 LSA、Dataton 两条）。准确的说法是：时钟可以给出时刻，但放行（enable）要由看得见现场的人按住。不要写「火焰、升降绝不上时钟」。
- [V] ★ 预录伴奏用来做什么：补上和声、合成器等台上人手做不到的层次；还带 click、提示和时间码。 — Ableton, https://www.ableton.com/en/blog/playback-specialists-behind-your-favorite-live-shows/
- [V] ★ 《营业性演出管理条例》（国务院令第 439 号，2020-11-29 第四次修订）**第二十八条**原文：「演员不得以假唱欺骗观众，演出举办单位不得组织演员假唱。任何单位或者个人不得为假唱提供条件。演出举办单位应当派专人对演出进行监督，防止假唱行为的发生。」 — 文化和旅游部, https://zwgk.mct.gov.cn/zfxxgkml/zcfg/xzfg/202012/P020220218502888211884.pdf
  - 第四十七条：以假唱欺骗观众的向社会公布，并处 5 万元以上 10 万元以下罚款；观众有权在退场后依法要求赔偿。（罚款数额见 https://www.fadada.com/article/detail-4700 全文）
- [V] ★ 《营业性演出管理条例实施细则》（2022 年文化和旅游部令第 9 号修订）**第二十六条**原文：「营业性演出不得以假唱、假演奏等手段欺骗观众。前款所称假唱、假演奏是指演员在演出过程中，使用事先录制好的歌曲、乐曲代替现场演唱、演奏的行为。」举办单位应派专人监督并作记录备查；第五十一条：没有记录的处 3,000 元以下罚款。 — 国务院公报, https://www.gov.cn/gongbao/content/2022/content_5697983.htm
  - 建议教学措辞：「条文的关键词是『代替』」。是否允许垫唱、和声轨，条文没有写，不要替它回答。

## 课 09　屏幕越亮，艺人越暗：灯光要同时喂饱眼睛和镜头

### 主案例：Adele 慕尼黑，2024 年 8 月；灯光设计 Cory FitzGerald
来源（除另注外）：Lighting&Sound America 2024-10, https://www.lightingandsoundamerica.com/reprint/Adele2024.pdf
- [V] 规模：专为这 10 场搭的露天场地，每场 8 万人；LED 屏 220 m × 19 m，像一幅展开的卷轴，吉尼斯认证为最大的连续户外临时 LED 屏。创意总监 Matt Askem，舞台设计 Stufish。
- [V] 时间：圣诞节后才定下来，制作人 1 月正式开工，6 月进场，7 月 21 日前具备演出条件。
- [V] 屏有多亮：用 ROE Carbon 5 MarkII 面板，最大亮度 **6,000 nit**；影像团队用到处理器的亮度远程控制功能。
  - 它没有说明什么：6,000 是最大值，报道**没有写演出时实际开多亮**。
- [V] ★ 要解决的事（FitzGerald 自述）：原有一套专门的追光系统，最后用到**多达 29 台**照人的灯，用来管三件事：Adele 走到哪里、白天和晚上各要多亮、**怎样让镜头保持平衡**。
- [V] 距离：彩排之前不知道 Adele 会站在哪，有时灯到人有 400–600 英尺（约 120–180 米）；单台不够亮，只好几台合用，同时要色温一致。
- [V] 顺序：先全用同一型号求一致 → 发现距离比多数体育场还远、不够亮 → 几台叠加 → 台上与观众区分成两种灯 → 最后加入刚上市的更强灯。
- [V] 追光怎么跟人：22 台灯由自动跟踪系统带着走；灯塔离台 128 米，表演区 120 × 120 米；25 个定位基站、12 个跟踪器。
- [V] 难点的另一面：场面这么大，还要在只有一人一琴时「隔」出一个安静的画面。
- [V] 同一位灯光设计也做了 **Beyoncé 在 Coachella 2018**（Stufish 的制作名单）；那场以台上一个 150 盏灯的倒三角开头，先正对观众，再升起露出舞台和一百多位演员。 — Stufish, https://stufish.com/project/coachella/
  - 那场的面光、屏幕亮度、时间码都没有查到公开记录，不要写。

### 对照案例 A：Hayley Williams 巡演；灯光设计 Tobias Rylander、灯光设计与总监 Michael Straun：先不照脸
来源：Wallpaper*, https://www.wallpaper.com/art/music/lighting-designers-tobias-rylander-and-michael-straun-interview
- [V] 用投影代替 LED 大屏，把画面投到一块白布般的舞台上；投影有时是 Williams **唯一的面光或侧光**。
- [V] 开场几乎没有面光；前半段不把摄像画面放上侧幕，让观众的眼睛先适应去看舞台，再逐渐把镜头加进来。
- [V] 目标是在大场馆里做出近距离的感觉。
  - 建议教学措辞：「一个把人照亮去追屏幕，一个干脆不要那面亮屏」。

### 对照案例 B（华语）：灯光师伍翔麟（台湾，禾火设计）与平山和裕（日本）谈减法
来源：《美丽佳人》台湾版 2026-08-19, https://www.marieclaire.com.tw/lifestyle/issue/95339
- [V] 平山：只用一道细光打在演出者身上，反而能把黑暗表现出来；曾让某一首歌全程黑场。
- [V] 平山：现场摄像画面同时上 LED 屏时，会花很多时间调颜色，希望**屏幕上的演出者和台上真人色调相同**。
- [V] 伍翔麟：能做的事越多，越要知道什么不需要做；什么是焦点、什么退到黑暗里，也是灯光设计的决定。
- [V] 报道提到现在的演唱会灯光已用到视觉预演、时间码和自动化。

### 屏幕调暗的真实数字
- [V] ★ Just for One Day – The Live Aid Musical（伦敦 Shaftesbury 剧院，演到 2026 年 2 月）：影像工程师 Trenchard 说 LED 墙多数时候只开 **20%**；又说默认上限约 **1,000 nit**，某些时刻会全暗或全亮，亮度由媒体服务器按 cue 控制。 — 4rfv, https://www.4rfv.co.uk/industrynews/327656/brompton_technology_powers_immersive_visuals_for_live_aid_musical （厂家稿）
  - 这是剧场音乐剧，不是演唱会；20% 与 1,000 nit 的换算关系报道没有交代。
- [V] ★ 灯光设计 Alex Fuller（教会直播）：视频墙等于一个直射镜头的大光源；想用更强的面光去压它，画面就没了反差。建议**先把墙降到约 20% 再开始**。 — Church Production 2023-07-17, https://churchproduction.com/magazine/don’t-like-how-your-livestream-looks-it’s-probably-your-ligh
  - 这句最直接支持本课的反直觉。

### 做法与常数
- [V] ★ LED 面板最大亮度：ROE Black Pearl BP2V2（影棚用）1,500 nit；ROE Carbon 系列（室内外巡演用）CB3 1,500、CB5 6,000 或 4,500、CB8 5,000 nit。 — https://www.roevisual.com/uploads/files/Product%20File/Black%20Pearl/bp2v2-brochure-en-feb.-3-2024.pdf ；https://www.roevisual.com/uploads/files/Product%20File/Carbon/carbon-brochure-en-july.-22-2024.pdf
- [V] ★ 照人要多亮：给大屏直播画面（IMAG）的灯光，建议全台 **70–90 英尺烛光（约 750–970 lux）**，更重要的是均匀；再亮演讲者会睁不开眼。 — On Stage Lighting, https://www.onstagelighting.co.uk/learn-stage-lighting/how-to-light-for-imag-5-ways-to-improve-your-lighting-rig-for-the-camera
- [V] 电视转播的对照值：澳洲 Free TV OP-31（2019）体育场馆专业级对主摄像机 ≥1,000 lux，色温 4,000–6,500 K，同一场馆内偏差不超过 500 K。 — https://www.freetv.com.au/wp-content/uploads/2019/08/OP-31-Lighting-requirements-for-television-Issue-4-May-2019.pdf
  - 是体育标准，不是演唱会标准。组件默认 1,000 lux 有依据，但要写「约」。
- [V] 追光可以强得多：剧场音乐剧的主角在追光里约 500 英尺烛光（约 5,400 lux），布景几乎没光；镜头按追光曝光，布景就看不见。 — TV Tech, https://tvtechnology.com/opinions/theater-to-video-translation-mr-first-nighter （同一道理的反面例子）
- [V] ★ 皮肤反射率**更正：0.35 只代表浅肤色。** 标准色卡：浅肤色 35.8%，深肤色 10.1%。 — https://en.wikipedia.org/wiki/ColorChecker
  - [V] 国际电联 HDR 制作指引（ITU-R BT.2408-7）以 100% 反射白 = 203 cd/m² 为准，肤色约：浅 65–110、中 40–85、深 10–40 cd/m²。推算反射率约 32–54%、20–42%、5–20%。 — https://www.itu.int/dms_pub/itu-r/opb/rep/R-REP-BT.2408-7-2023-PDF-E.pdf
  - 推算（1,000 lux，L = E·ρ/π）：ρ 0.358 → 114 nit；ρ 0.101 → 32 nit。1,500 nit 的墙分别亮 3.7 档和 5.5 档。组件应给反射率滑杆，正文写明同一束光照不同的人，要的亮度不同。
- [V] 摄像机宽容度：ARRI ALEXA 35 Live 厂家标 17 档，明确面向演唱会等直播；所列用户包括 Ed Sheeran、Adele、Coldplay 的巡演。 — https://arri.com/en/company/press/press-releases-2024/alexa-35-live-multicam-system-live-entertainment-productions
  - **影响论点**：3.75 档并不超出现代摄像机能记录的范围。问题在于画面要同时放得下脸和墙、还要好看，不是「相机拍不到」。
  - [V] 旁证：Fuse 公司为 Chris Brown 巡演用 RED 摄像机，影像方说灯光师因此不必再像从前那样为镜头打光。 — https://www.red.com/stories/fuse （厂家稿）
- [V] ★ 色温要配：LED 影棚测试里，拍屏幕的最佳白平衡是 6,100 K 并减一点绿；做法是先用色温表量墙，再把灯调到与墙一致。LED 墙的光谱只有红绿蓝三个尖峰，照肤色不好，所以仍要全光谱的灯照脸。 — American Cinematographer, https://theasc.com/article/color-fidelity-in-led-volumes/
- [~] 摩尔纹（moiré）：LED 的点阵与摄像机感光点阵互相干涉；常见办法是焦点放在人身上、让墙虚一点，用更细的点距，用手动对焦。 — Panasonic、NewscastStudio（只见片段，页面打不开）；原理 [V] https://en.wikipedia.org/wiki/Moir%C3%A9_pattern
- [V] 遥控追光：操作员在地面看灯头上的摄像机画面操作，厂家称可远至 2,000 英尺，几乎全黑时也能用夜视找到人；不必让人坐在桁架上。 — PRG GroundControl, https://prg.com/en-gb/innovation/prg-ground-control
- [V] Cardi B 巡演：24 台灯专做正面主光，另有 119 台做舞者的高位侧光。 — http://www.lightingandsoundamerica.com/reprint/CardiB.pdf
- [V] ★ 预演软件编程的真实时长：
  - Hans Zimmer Live – The Next Level：用 Depence 预编程 **3 周**，之后才进场馆。 — https://www.syncronorm.com/newsitem/behind-the-scenes-hans-zimmer-live-the-next-level
  - Eurovision 2026 维也纳：第一根桁架到场之前，灯光设计 Tim Routledge 的团队在 Depence 里做了 **4 周以上**。 — https://www.syncronorm.com/newsitem/eurovision-song-contest-2026-in-austria-visualized-with-depence
  - Twenty One Pilots 2024：预演约 4 周，制作彩排 2 周（见第 08 课）。
  - Ed Sheeran 世界巡演：用 WYSIWYG 预演，但在 Milton Keynes 首次搭台的**现场**边搭边改。 — https://cast-soft.com/inside-ed-sheerans-world-tour/
- [V] 灯光师 Andre Beekmans：时间码编程不能在彩排里顺便做，要另在编程间单独准备。 — https://magneticmag.com/2026/12/andre-beekmans-interview/
- [V] 黑暗是工具：灯光设计 Ryan Healey 说光之所以有意义，是因为周围有黑暗；留黑能让观众看准此刻要紧的东西。 — https://chauvetprofessional.com/news/ryan-healey-connective-light/
- [V] 为现场还是为镜头：灯光设计 Andi Watson 谈 Mitski: The Land（Atlanta Fox Theatre 拍了三晚），不为拍摄加很多光，要拍的就是那场演出。 — Wallpaper* 2025-10-27, https://www.wallpaper.com/art/music/mitski-the-land-lighting-andi-watson

## COULD NOT VERIFY（不得写进课文）
- 06：Haas 1951 原文与 Litovsky 1999 综述未打开，只核到引用它们的来源。
- 06：没有核到 d&b、L-Acoustics、Meyer Sound 自己写的「加 10–20 毫秒」；只有 QSC 写明。
- 06：Wall of Sound「641 只音箱」；Watkins Glen 外圈塔当天的实际测量记录。
- 07：Lester 与 Boley 2007 里歌手、耳返的逐项毫秒数。
- 07：某位流行歌手因「跟着观众唱而变慢」的公开记录。讲原理可以，不要安到真人身上。
- 07：Garcia、Harvey 以外「谁发明耳返」的定论。
- 08：中文「预备／走」作为行业标准口令的出处。WH/T 78.8—2019 只写「发出动作指令」。可写「中文剧组常喊『预备』『走』」之类的话之前，需另找来源。
- 08：ANSI E1.6-1、E1.43 与 EN 17206 条文里的 dead-man 规定（只见目录或简介）；NFPA 1126 条文；国内升降台、焰火的对应条文。
- 08：反应时间的听觉数值，以及「听比看快」的数字。
- 08：Twenty One Pilots 巡演中火焰、升降由谁放行；Beyoncé Coachella 2018 是否走时间码。
- 09：任何具名演唱会实际开的 nit 数或百分比（只有剧场音乐剧和教会直播两条）。
- 09：Adele 慕尼黑脸上的 lux；「墙与脸差不超过 2 档」的行业出处（作组件设定可以，须标「示意」）。
- 09：Beyoncé Coachella 2018 的灯具型号：检索摘要把 TPi 2018-08 的数字有时归于 Coachella、有时归于 OTR II，原页打不开，一律不用。
- 09：MA 3D、Capture 用于某场具名演出的记录。

## 时效性
- 法规：《条例》按 2020-11-29 版，《实施细则》按 2022-05-13 令第 9 号版。已查国务院令第 777 号（2024-03）、第 797 号（2024-12）、第 829 号（2026-01）与 2026-11-05 的修改决定，正文中没有出现《营业性演出管理条例》。[~] 福建省文旅厅 2026 年 4 月发布的条例文本仍标「第四次修订」为最新（只见检索摘要）；未逐一查 2021–2023 年和 2025 年的修改决定。2027 年后引用须重查。
- NFPA 160 看到的是 2016 版，现行为 2026 版；ITU-R BT.2408 为 2023 年第 7 版；WH/T 78.7—2021、78.8—2019 引用前看有无新版。
- LED 面板、摄像机、耳返型号更新很快，写年份或「某款」。
- WHO 标准 2022 年发布；澳洲 OP-31 为 2019 年版。
