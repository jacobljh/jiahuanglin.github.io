# BIBLE — 《品味的逻辑 · The Logic of Taste》

Series folder: `all_lessons/taste/lessons/` (15 lessons, 00–14, Chinese, `lang="zh-CN"`).
Master table (slugs, h1s, parts, **verbatim batons**, siblings, `evidence_lessons`): `tools/taste_qa/lessons.json`, the single source of truth for chrome and seams.
Facts (the **ONLY** permitted source, see §0.B1), each sectioned by lesson:
- `tools/taste_qa/facts/FACTS_perception.md` — 课 01–05 (能分辨)
- `tools/taste_qa/facts/FACTS_liking_signals.md` — 课 06–09 (喜欢, 价格)
- `tools/taste_qa/facts/FACTS_frame_identity_good.md` — 课 00, 10–13 (Hume, 身份, 时尚, 好, 练习)
The finale (14) may reuse any item already used in 00–13, re-checked against its FACTS wording.
Exemplars (read before writing): `00_orientation.html` (导览 mode) and `02_blind_test.html` (model-simulation mode). Copy their house style exactly.
**When this BIBLE and a FACTS file disagree, FACTS wins.** The BIBLE's paraphrase of a fact is a pointer to where to look, never a source. Read every 「更正」 line: the researchers corrected eleven of the architect's presets (e.g. Evans 2013 is *Psychon. Bull. Rev.*, not PNAS; Chase & Simon had **3** players; Orr & Ohlsson found **no** expert inverted U).
Verifier: `node tools/taste_qa/verify.js all_lessons/taste/lessons/NN_slug.html` (from the repo root). KPI probe: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V …`. Layout probe: `node tools/cooking_qa/layout.js FILE 320 [actions]` and `… 700`.
Numeric spec checks (already run; §5 quotes what they printed): `tools/taste_qa/proto/spec_check_a.js` (W00, W02; its W01/W03/W04 blocks are v1), `spec_check_b.js` (W07, W08, W09; its W05/W06 blocks are v1), `spec_check_c.js` (**v2 of W01, W03, W04, W05, W06** + W10–W14). Re-run the one for your lesson before you build (each runs in under a second).

Machine rule (16 GB Mac): heavy checks (a full test suite, full lint, typecheck, builds, the EPUB build, verify.js over the whole folder) go through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one per call, never in the background or in parallel. `node tools/taste_qa/verify.js <one file>`, kpi.js and layout.js on one file are light and need no lock. Do not start `python3 -m http.server`, a browser or headless Chrome.

---

## §0 Red lines (read twice)

### §0.A Taste red lines (strict; these come first and override anything below)

1. **No snobbery.** Never sneer at anyone's preference, class, region, generation or culture, in the narrator's voice or by implication (「连这都喝不出来」「普通人才会喜欢」). No word that ranks people by taste (verify errors on slurs such as 土包子/暴发户/没品味/低级趣味 and warns on 低俗/庸俗/俗气/高雅/真正懂的人/鄙视链…). Researchers' own value labels — Meskin et al. chose a painter 「评论界评价很低」, Cutting's canon of 「名作」 — are written as **the researchers' or critics' label**, attributed every time (「研究者选了评论界评价很低的画」, never 「坏画」 as a fact). Bourdieu, omnivores and identity lessons describe what studies found about groups; they never say which group's taste is better.
2. **No relativism.** Never end at 「全是主观的」「各花入各眼，没有高下」 in the narrator's voice. The track's whole move is to **separate layers**: at the 能分辨 layer there are facts (a blind test can show a difference is or is not there); at the 好 layer there are reasons (for a stated purpose, one is more fit); only the 喜欢 layer is the person's own. The in00 baton voices both popular views on purpose; 00 resolves them.
3. **A preference is never called wrong.** You can be wrong that you can tell two things apart (02), wrong about why you like something (03, 08, 09), wrong that a thing is better *for a purpose* (12). You are never wrong to like it. verify warns on 「喜欢错了」「品味不对」….
4. **实然 vs 应然.** The track describes how judgement works. It never tells the reader what to like, buy, drink, listen to or admire, and never says that liking complex / rare / old / expensive things is a sign of better taste. Every lesson has exactly one `<div class="callout lens"><div class="label">描述，不是规定</div>…</div>` (verify enforces it) saying, for this lesson, what the lesson describes and what it leaves to the reader. 13 (练习) teaches a **method for checking your own judgements**, not a list of things to come to like.
5. **No brand promotion, no shopping advice.** Real products by category only (「一瓶便宜的、一瓶贵的」「一把新琴、一把老琴」). A brand or maker's name appears only where a FACTS study used it and the study cannot be understood without it (e.g. the Fritz violin study's Stradivari, the MIT brew in Lee et al.). No prices as advice, no 「值得买」「性价比」. Widgets sell fictional goods (「甲」「乙」, 「好货」「差货」).
6. **Alcohol** (the 《酒的逻辑》 line): wine and beer appear only as **study material** (many taste studies used them). Never encourage drinking, never describe drunkenness or drinking for pleasure, no minors near alcohol. **Prefer non-alcoholic examples** in hooks, widgets, self-checks and analogies: sugar water, tea, coffee, juice, paintings, songs, chess. No widget models an alcoholic drink.
7. **People.** No living private individuals. Named researchers, critics, artists and historical figures only as FACTS names them. Living artists or critics are never judged (the Meskin painter is named only as FACTS names him, with the researchers' framing).
8. **Groups and faces.** When a study measured attractiveness, faces, culture or class: report what was measured, in whom, and how big the effect was. **Never rank groups of people** (verify errors on 人种/哪个民族最美…). Langlois 2000's agreement is **agreement of group averages**, not of individuals (FACTS 7.1): say so. No images (verify errors on `<img>`/`<svg>`); the canvas draws abstract marks only — no faces, products, logos or reproductions of artworks.
9. **Dedup.** Do not re-teach material another track owns (§6): the tasting protocol and aroma wheel (drinks 12–13); perception basics and reliability-weighted cue combination (psychology 03); noise and Hodgson 2008 (psychology 08); the MusicLab headline (psychology 20); price signals and lemons (economics 04/10); costly signals (religion 03/04); ten-thousand hours (D) and deliberate practice (C) (psychology 12). Cite in one sentence with an exact link and build on it.
10. **Design for later tracks.** Visual design, photography and space tracks are expected to cite this engine. Keep the three layers, d′, and the four questions in **domain-neutral wording** (a 「东西」 can be a cup, a picture, a room or a song) and keep at least one non-food example in every lesson.

### §0.B Shared rules (all phase-3/4/5 tracks)

1. **Facts come only from the FACTS files.** Every number, date, name, study, quotation and sample size in prose must be a `[V]` item, or a `[~]` item phrased no stronger than its 「建议教学措辞」. Anything under COULD NOT VERIFY is **banned**. If you need a fact that is not there, write around it qualitatively; do not look it up and do not use memory. **Research traps (banned unless FACTS has them, though writers reach for them from memory):** a 2% Weber fraction for weight; any smell Weber fraction; 「75% 正确」 as the JND definition (use the staircase's 70.7%); Helm & Trolle 1946 / Bengtsson; ASTM E1885; the Roessler tables; Byer's numbers or co-author; Morrot's tasters as 「酿酒学学生」; the Brochet label-swap headcount (57), year or procedure; Lee et al.'s 388 and per-group percentages; Hoegg & Alba's and Spence 2010's conclusions; **any claim that trained experts are less swayed by labels** (no study found); Gobet & Simon's 「small advantage on random boards」; Evans's sample size and the 2016 PNAS paper; Solomon 1990; Lawless 1984; Melcher & Schooler's group sizes; the Gibson scribble experiment; Rabin 1988's method; Kang & Pashler's details; Bornstein's 208 / r = 0.26 (write 「两百来个实验、效应不大」); Berlyne's 1971 book title and the Wundt curve; 「近九成研究证实倒 U」; Meskin's 57 students / 60 pictures and volume; Pliner 1982, Birch & Marlin 1982; Rhodes 2006; Langlois 2000's pairwise reliabilities; Fechner's golden-rectangle percentages, McManus 1980, Green 1995; McDermott's group sizes; Mehr 2019's 315 cultures and function identification; Salganik & Watts 2008's song-level details; Berns 2010's 22%/79%; Kovács & Sharkey's review counts and drop size; Rosen 1981; Darby & Karni 1973; Tellis & Wernerfelt's 0.27; Shiv 2005's prices and sizes; Waber 2008; Bourdieu's sample size and the page of 「taste classifies the classifier」; Peterson & Kern's 1.74 → 2.23 and 11,321; the wristband year and percentages; **Hodgson 2009's 「84%」**; Ashton's coefficients; King's rebuttal year; Blumer; Lieberson's examples and terms; ISO 8586; Bornmann 2010 kappas; ten-thousand hours. Where §5 and FACTS disagree, FACTS wins.
2. **Math is allowed without a FACTS entry** when you derive it on the page (Weber's ratio, the binomial, guessing odds, d′ and the Thurstonian conversions, Bayes / precision weighting, the delta rule, diagnosticity, power and sample size). Empirical magnitudes are FACTS.
3. **Widget numbers are model outputs, not facts.** Every widget is a deterministic toy with fictional items, tasters and judges. Prose quoting a widget number labels it 示意 and it must equal what the widget prints (check with kpi.js). Never put a toy number next to a real statistic as if both were data; when a widget is calibrated to a study (W04 to Chase & Simon, W06 to Cutting), say 「模型按某研究的数字校准」 and keep the two numbers visibly separate.
4. **Models are maps.** Every lesson has ONE `<div class="callout warn"><div class="label">模型的边界</div>…</div>`: what the model assumes away, where the evidence is weak (with grades), and what the model cannot say.
5. **实然 vs 应然.** In this series that line is the 描述，不是规定 callout (§0.A4).
6. **Pronoun-neutral:** never 他/她/他们/她们 for a person (verify errors; 「其他」「他人」 are fine). Use names, roles (品尝者、评委、研究者、听众、新手、专家、棋手、画家、买家、卖家), 「对方」, or restructure.
7. **No LaTeX.** Math in Unicode with `<span class="math">` / `<p class="ascii">`; sub/superscripts via `<sub>/<sup>`.
8. **Second person, plain Chinese, short sentences.** A term's first use gives Chinese plus English: 「刚好可觉察差（just-noticeable difference, JND）」「三角检验（triangle test）」「单纯曝光效应（mere exposure effect）」. Concrete case first, abstraction second.
9. **Linear thinking is the point:** every lesson is forced by the previous lesson's baton, every section by the one before. The lesson answers its incoming baton and ends by raising its outgoing baton (§2 seam rule). If a paragraph could move to another lesson without loss, it is in the wrong place.
10. **One counter-intuitive result per lesson** (the 「反直觉」): state it early (本课路线 or 一), let the widget reproduce it, confirm it in the 「你会看到」 paragraph. Planned set (numbers are 示意 model outputs from the spec checks):
    00 一个分辨力极强、却把注意放在与用途无关之处的评判者，挑对的机会只比抛硬币多一点（53.0%）；分辨力平平但看对了地方的人反而更准（59.3%） ·
    01 同样多加 5 克糖：在每升 15 克的淡糖水里多半尝得出（84.0%），在每升 80 克的浓糖水里接近瞎猜（57.5%） ·
    02 一个确实尝得出差别的人（d′ = 1.5）做 6 轮三角检验，约 88% 的机会「没通过」；同一个人、同一对样品，改问「哪杯更甜」，6 轮就有 57% 的机会通过 ·
    03 同一张价签，把「好不好喝」推动 3.2 分，却只把「有多浓」推动 1.2 分；模型还预测专家在「好不好喝」上仍被推动 2.6 分——而没有研究证明专家对标签免疫 ·
    04 大师看五秒摆回约 16 子、初学者约 4 子；把同样的子乱摆，大师也只摆回不到 4 子（模型按 Chase & Simon 的数字校准）——多出来的不是记性，是认得出的块 ·
    05 混着练、并排比，比一样一样集中练学得好（并排 69.1%、交错 66.4%、分块 59.2%），可大多数人觉得集中练更好；乱给反馈等于没练（50%） ·
    06 「名作」的优势有一部分只是见得多：课堂上把少见的画多放几次，选常见那张的比例从 57% 掉到 48%（Cutting 2003 的真实数字；模型复现 57.0% → 48.0%） ·
    07 把 32 个形状平均出来，比组成它的大多数单个形状更受欢迎（0.95）；但只对见过这个世界的人如此——来自另一个世界的人只给 0.60 ·
    08 把排行榜倒过来显示，大多数歌的排名就跟着倒过来（排名和歌本身的相关从 0.72 变成 −0.30），只有最好的几首会慢慢爬回来 ·
    09 价格能不能说出质量，不取决于卖家诚不诚实，而取决于有多少买家用了分得出：几乎没人分得出时，标高价的东西里只有 42% 是好货，比随手拿一件（40%）只好一点 ·
    10 一种品味被外人学去越多，就越说不出你是谁，东西本身一点没变：外人持有率从 2% 涨到 10%，「拿着它的是圈内人」的概率从 77% 掉到 40% ·
    11 不需要任何人想与众不同，光靠随机模仿，流行榜也会不停换第一名（约每 14 步）；加上「区隔」只是换得更快（约每 3.4 步）——看见时尚在转，还不能断定是谁在躲谁 ·
    12 两位评委各自前后都很稳（0.92），彼此却毫不相关（0.00）——不是谁错了，而是在给不同的用途打分；这时拿一场比赛的金奖去猜另一场，命中率还不如抽签（7.8% 对 10%） ·
    13 想看出自己从 60% 进步到 70%，前后各做 20 轮，只有 16% 的机会看得出来；要各做约 280 轮才有八成把握 ·
    14 一句「A 比 B 好 3.2 分」里，关于东西本身的可能只有 0.5（16%）；遮住标签、各自独立、说清用途之后，差剩下 0.5，但它全是东西本身，再请 9 位评委，方向判断对的机会从 69% 升到 93%.
11. **The engine wording is fixed (§1).** State it in 00 and 14; echo it in every 回到主线, naming which layer (能分辨 / 喜欢 / 好) or which impostor (价格、牌子、圈子) the lesson was about.
12. **自测** (self-check), right before 下一步 (before the footer in 14): `<section class="self-check"><h2>自测</h2><details><summary>问题</summary><p>答案</p></details>…</section>`, 2–3 questions that make the reader *use* the lesson: compute, predict what changes when one thing changes, apply it to a new (fictional) case, or explain why. At least one predict-or-apply question. **Never a recall question.** Answers: 1–3 sentences of reasoning, no new facts, every number computed by a script (put the arithmetic in your `proto/wNN.js`). Self-check cases use non-alcoholic material and never ask the reader to judge anyone's taste.
13. **Cross-references:** inside the track `第 NN 课《exact h1》` or bare `第 NN 课` with 0-based file numbers (the step pill shows N+1; prose never does). Other tracks: `<a href="../../<track>/lessons/<file>">《Track》第 NN 课《exact h1》</a>`, title from §7 only. verify treats a 第 NN 课《…》 without a series prefix as an in-series reference and checks it.
14. 22–45 KB per lesson. Every `<div class="callout…">` closes with `</div>`, never `</p>`.

---

## §1 Engine and throughlines

**Engine (state it in 00 and the finale; echo in every 回到主线). Use verbatim:**
> 品味 = 分辨得出的差别 × 知道哪些差别要紧。两个因子相乘：分辨不出，知道再多也是空话；分辨得出却不知道哪些差别要紧，分得再细也只是挑剔。一句「这个更好」里，常常混着三层话，要分开听：能分辨——两样东西之间有没有一个盲测里分得出的差别，这可以检验；喜欢——你更想要哪一样，它由你的接触和身边的人塑造，属于你，不会错；好——对一个说出来的用途，哪一样更合适，这可以拿理由争论。还有一样东西常常冒充「好」：价格、牌子和圈子，它们说的是人，不是东西。听到任何「更好」，先问：这是哪一层？

(The W00 widget is the engine in numbers: the chance of picking the item that is better *for the purpose* = ½ + arcsin(r·D)/π, with D = d′/√(1+d′²) the discrimination factor and r the 「看对地方」 factor. Either factor at zero gives 50%.)

**Throughline ① 能分辨（第一个因子）:** how big a difference must be, how to prove you can tell, what experts and practice add — 01 → 02 → 04 → 05 → 13.
**Throughline ② 看对地方（第二个因子）:** which differences matter — 00 (r) → 02 (the triangle-vs-「哪杯更甜」 paradox: naming the dimension raises accuracy at the same d′) → 04 (chunks: experts know what to look at) → 05 (practice tunes attention weights, not the senses) → 12 (good = for a purpose).
**Throughline ③ 喜欢从哪里来:** exposure → shared fluency → other people — 06 → 07 → 08, and the reminder in every lesson that a preference is the person's own.
**Throughline ④ 冒充者:** labels, prices, brands and circles that speak about people, not things — 03 (labels change the experience) → 09 (price as signal) → 10 (taste as identity marker) → 11 (the cycle) → 14.
**The description-not-prescription rule** (the series' 实然/应然): every lesson keeps it visible (the 描述，不是规定 callout, §0.A4).

**Hume's five qualities (00 introduces, 13 returns):** strong sense · delicate sentiment · improved by practice · perfected by comparison · cleared of all prejudice (FACTS_frame §00, [V] quotation). Map: delicacy → 01–02; practice → 04–05, 13; comparison → 05, 13; free of prejudice → 03, 08–11; strong sense / the joint verdict → 12. Hume is **theory, not graded**; his standard has a circularity problem (FACTS [~]): who counts as a true judge? 12 takes it up.

**The four questions (finale 14):**
① **这是哪一层？** 能分辨（可以测）、喜欢（属于说的人）、还是好（对哪个用途）？（00、06–08、12）
② **遮住了吗？** 价格、牌子、颜色、排行榜、圈子在不在场？比较是盲着、各自独立地做的吗？（03、08–11）
③ **测够了吗？** 几轮、几个人，纯靠猜能达到这个结果的机会有多大？（01、02、13）
④ **好在哪个用途上？** 用途说出来了吗？评判的人彼此一致吗、自己前后一致吗？（12）

---

## §2 The chain

| # | slug | h1 | job (one line) | widget |
|---|---|---|---|---|
| 00 | 00_orientation | 导览：「这个更好」，是在说东西，还是在说人 | 休谟的两位亲戚与钥匙；三层话；两种错（势利与相对主义）；冒充者；引擎；休谟的五个条件；地图 | 两个因子 (lead exemplar) |
| 01 | 01_weber | 最小的差别：多一勺糖，为什么有时尝得出、有时尝不出 | 刚好可觉察差；韦伯比例；糖在水里与在酸里；淡处失效；「分得出」是个概率；阶梯法 | 一勺糖的门槛 |
| 02 | 02_blind_test | 「我尝得出来」怎样才算数：盲测、三角检验与猜中的概率 | 品茶的女士；猜中的概率；三角检验；d′ 是不随问法变的尺；问法悖论；测不出≠没有差别 | 猜中与尝出 (lead exemplar) |
| 03 | 03_expectation | 期待进到嘴里：价签、酒标和颜色怎样改写你尝到的东西 | 颜色改写辨认；价签改写愉悦、不改强度；先说与后说；一个没发表的故事（D）；先验 × 证据；专家也会被带偏 | 标签推得动多少 |
| 04 | 04_expertise | 专家多看见了什么：不是更灵的鼻子，是认得出的模式 | 三位棋手；乱摆的棋盘；组块；酒评专家的鼻子不更灵；半秒的「整体印象」；学会的类别改变看得出什么；说出来会忘吗 | 五秒钟摆棋盘 |
| 05 | 05_comparison | 分辨力是练出来的：为什么并排比较最管用 | 十二位画家；觉得学会≠学会；元分析的边界（画 vs 味道）；对比假说；反馈；练的是「看哪里」 | 怎么排练习 |
| 06 | 06_familiarity | 从分得出到喜欢：熟悉，但不能太熟悉 | 单纯曝光；两百来个实验；看的东西有倒 U、听的不一定；伯莱因；平均曲线的陷阱；懂行≠爱复杂；名作与见得多 | 见得越多越喜欢吗 |
| 07 | 07_shared | 有没有人人都喜欢的东西：平均脸、流畅感与黄金分割的神话 | 平均脸；群体平均一致≠个人一致；原型与流畅；黄金分割的检验；协和音不是人人都爱；共享的是「见过的世界」 | 平均出来的形状 |
| 08 | 08_social | 喜欢会传染：排行榜、奖项与被颠倒的排名 | 一句话引《心理学》第 20 课；倒过来的排行榜；自我实现与爬回来；奖项为什么让评分下降；别人的喜欢改的是选择还是喜欢 | 被颠倒的排行榜 |
| 09 | 09_price_brand | 价格和牌子：什么时候在说质量，什么时候只在说自己 | 盲品里的价格；新琴老琴；搜寻品、经验品、信任品；价格何时带着信息；凡勃伦与莱本斯坦；营销安慰剂（C） | 高价里有几成好货 |
| 10 | 10_identity | 品味与身份：你喜欢什么，也在说你是谁 | 布尔迪厄（理论、年代与地点）；杂食者及其回落；身份领域；手环研究；诊断力的算术 | 一个标志说明了什么 |
| 11 | 11_fashion | 品味为什么会变：模仿、区隔与时尚的轮回 | 齐美尔；名字的时尚（无广告）；涨得快死得快；随机模仿也能解释；稀有变体偏离中性；圈子大小与周期 | 时尚的轮回 |
| 12 | 12_good | 「好」是什么意思：对一个用途而言，以及评委为什么会不一致 | 休谟的标准与循环；好 = 对一个用途；评委自己前后 vs 彼此之间；金奖的独立性；看比听：品味还是技能 | 评委为什么不一致 |
| 13 | 13_practice | 怎样练出自己的品味：盲比、记录，和过去的自己对表 | 回到休谟；盲比的做法；记录；和过去的自己比要多少轮；回归均值；被动经验也有用 | 看得出自己的进步吗 |
| 14 | 14_finale | 收官：听到任何一句「这个更好」，先问四个问题 | 引擎回望；四问；一句虚构评语的拆解；这把尺子做不到的事 | 拆开一句「更好」 |

Parts (kicker text, exact): 00 `第一部分 · 问题：一句「更好」里有几层话` · 01–05 `第二部分 · 能分辨：差别在不在那里` · 06–08 `第三部分 · 喜欢：偏好从哪里来` · 09–11 `第四部分 · 冒充者：价格、圈子与时尚` · 12–14 `第五部分 · 好，以及怎样变得更会判断`.

**Seam rule:** the `.chain` left cell of lesson N = `batons["(N-1)-N"]` verbatim (00 uses `in00`); the right cell = `batons["N-(N+1)"]` + ` → NN+1` verbatim (14 uses `out14`, no arrow); the 下一步 callout **starts** with that same baton verbatim and then names `第 NN 课《h1》`. The subtitle retells the incoming question in narrative form (「上一课我们发现……」). verify.js enforces all of this. Never paraphrase a baton.

**Why this order (the forcing logic, so writers can keep it):** 00 splits 「更好」 into three layers and says only the first can be tested directly, so the track starts there. 01 asks how big a difference must be (Weber) and ends on 「多半分得出」: discrimination is a probability, which forces 02 — how to tell a real taster from a lucky guesser (binomial, triangle test, d′). 02 hides every label; daily life never does, which forces 03 (labels change the reported experience — on vague dimensions most). 03's model says clearer evidence resists labels and experts seem to have clearer evidence, which forces 04 (what experts actually have: chunks and names, not sharper senses). 04's 「how do the chunks grow?」 forces 05 (comparison, interleaving, feedback: practice tunes which differences you weigh — the engine's second factor). With discrimination built, 05 notes that telling apart is not liking, which forces 06 (exposure: liking follows contact, then wears out; the canon partly is exposure). 06 makes liking personal, which forces 07 (is anything shared? averageness and fluency — shared only as far as the seen world is shared; the golden ratio fails). 07's 「what you have seen is chosen by others」 forces 08 (social influence: inverted charts, prizes). 08's 「others' choices are information」 forces 09 (price and brand compress that information — when does it carry quality?). 09's 「when buyers can't tell, price speaks about people」 forces 10 (taste as identity: diagnosticity). 10's 「markers work only while outsiders lack them」 forces 11 (imitation and distinction: the cycle; and the null model of random copying). 11's 「fashion turns while the thing stays the same」 forces 12 (what is left of 「good」: good for a purpose; judges' consistency and consensus). 12 ends on the reader: how to make one's own judgement more accurate, which forces 13 (blind comparison with records against one's past self; how many trials). 14 assembles the four questions.

**Answers to the brief's four questions** (also in REPORT.md): 15 lessons, not 16 or 14 · 03 after 02 (03's result needs 02's d′ and blind-test logic) · 11 stays separate from 10 (10 is the static arithmetic of a marker, 11 its dynamics; 11's null model needs 10's diagnosticity) · 「品味与技能」 is a section of 12, written as reasoning around Tsay 2013 (graded), not a lesson.

---

## §3 House skeleton

```html
<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>NN · {h1} | 品味的逻辑</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../../assets/theme.css" data-site-theme>
<script src="../../../assets/theme.js" data-site-theme></script>
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">Fundamentals</a><span class="crumb">/</span><a class="crumb-link" href="index.html">品味的逻辑</a><span class="crumb">/</span><span class="crumb">NN</span><span class="step-pill">第 {N+1} 课 / 共 15 课</span></div></header>

<main>

<p class="kicker">{part, exact}</p>
<h1>{h1, exact}</h1>
<p class="subtitle">{上一课我们发现…… retell the incoming question; state this lesson's job as a question}</p>

<div class="chain">
  <span><b>被什么逼出</b>{baton in, verbatim}</span>
  <span class="this"><b>本课</b>{2–3 sentences: the new idea this lesson adds}</span>
  <span><b>逼出下一课</b>{baton out, verbatim} → {NN+1}</span>
</div>

<div class="callout source-note"><div class="label">出处小注</div>{one or two anchors from FACTS (a study with year and journal); say the widget's items and tasters are fictional and its numbers 示意; one line: evidence badges A–D (see 第 00 课)}</div>

<div class="callout"><div class="label">本课路线</div>(1) … (2) … (n)　{the 反直觉 stated here or in 一}</div>

<h2>一、…</h2>  … 5–8 numbered sections, one 「X、动手：{widget name}」 with an intro paragraph before the widget and a 「你会看到」 paragraph after …

<div class="callout lens"><div class="label">描述，不是规定</div>{what this lesson describes about how judgement works; what it leaves to the reader; optional .lens-grid}</div>   ← exactly one, after 本课路线 and before 模型的边界

<div class="callout warn"><div class="label">模型的边界</div>…</div>
<div class="callout"><div class="label">回到主线</div>{engine sentence + which layer / factor / impostor this lesson was about}</div>

<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：… <em>（澄清：…）</em></li>   ← 4–6 items
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>…</div>

<section class="self-check"><h2>自测</h2>
<details><summary>{question}</summary><p>{answer}</p></details>   ← 2–3, at least one predict-or-apply
</section>

<div class="callout"><div class="label">下一步</div>{baton out verbatim} → 第 NN 课《{next h1}》会……</div>

<footer class="lesson-nav"><a href="{prev file}"><span class="dir">上一课</span><span class="ttl">{NN-1} · {prev h1}</span></a><a class="next" href="{next file}"><span class="dir">下一课</span><span class="ttl">{NN+1} · {next h1}</span></a></footer>
</main>
<script>
/* 部件逻辑：{what it models, the formula, which constants are 示意}。纯原生 JS + canvas 2D，所有 id 带 wNN- 前缀；不用随机数（需要时用种子固定的 LCG）。 */
(function(){ … })();
</script>
<!-- reviewed:v1 -->
</body>
</html>
```

- 00's prev link: `<a href="index.html"><span class="dir">上一课</span><span class="ttl">← 课程总览</span></a>`. 14's next link: `<a class="next" href="index.html"><span class="dir">下一课</span><span class="ttl">回到课程总览 →</span></a>`; 14 has no 下一步 callout and its 自测 sits right before the footer.
- 描述，不是规定 markup: `<div class="callout lens"><div class="label">描述，不是规定</div><p>…</p><div class="lens-grid"><div><b>这一课说明了</b>…</div><div><b>这一课不替你决定</b>…</div></div></div>` (the grid is optional; it stacks below 640 px).
- Evidence badge markup: `一项研究（Plassmann 等 2008）<span class="ev ev-b" data-k="plassmann2008">B</span>`. 00 carries the legend (`<div class="ev-legend">…</div>`) once; other lessons repeat a one-line legend in 出处小注.
- Other blocks: `.callout`, `.callout warn`, `.callout ok`, `.callout takeaway`, `.callout source-note`, `.callout lens`; `.mini-flow`, `.trade-table`, `.prompt-list`, `.position-grid`, `.lesson-flow`, `p.ascii`, `span.math`. `.trade-table` is welcome for 「研究 → 做了什么 → 没说明什么 → 等级」. Never a table that ranks people, groups, regions or brands.

## §4 Widget conventions

One `.widget` with `.title`, `.hint`, `.controls`, `.kpi-grid` of 3–5 `.kpi`, one `<canvas id="wNN-canvas" class="dist-canvas">`, optional `#wNN-note`; all ids `wNN-`; vanilla JS IIFE, `var`, no Math.random/Date (seeded LCG `s=(1664525*s+1013904223)>>>0` if needed; a 「再测一次」 button may advance the seed); DPR-aware `resize()` + `hFor(w)` with a stacked layout below 560 px; light canvas `#f8fafc`, slate text, 11 px labels (10 px when narrow); no rotated text (put a vertical axis label horizontally at the top-left of the plot); all canvas text inside the canvas at 320 px. The widget must **COMPUTE** (formula, optimisation, recursion, simulation), not animate a picture. Every control changes something visible. 2–4 preset buttons (`button` with `class="primary"` on the current preset; any slider move clears it). KPI text never NaN/undefined/Infinity; Chinese labels with units (%, 克/升, 轮, 次, 分, 示意单位). **Items are fictional (「甲」「乙」, 「样品 A/B」, 「画家甲/乙」, 「好货/差货」); no real brand, product, artwork, face or logo on the canvas.**

**Colour convention (use consistently):** the thing itself / a real difference = teal `#0f766e`; label / price / expectation = amber `#b45309`; other people / crowd / circle = violet `#7c3aed`; noise / chance / guessing = slate grey `#94a3b8`; liking = plum `#6b3a5e`; purpose / 「好」 = olive `#556b2f`; pass / correct = green `#16a34a`; fail / wrong = red `#dc2626`; neutral / axes = slate `#475569`.

Prototype in node first (`tools/taste_qa/proto/wNN.js`) and **re-derive the spec's formulas yourself.** If the spec's model is wrong or degenerate, fix it and say what you changed in your final reply: the model must be right, not literal. (The spec checks already caught: W00's first formula forgot that the item difference has variance 2 (D = 1/√(1+2/d′²) → d′/√(1+d′²); the seeded Monte Carlo disagreed by 3 points); W05 v1, a single-item delta rule, showed no blocked-vs-interleaved difference at all and was replaced by a contrast learner; W06 v1 assumed 「懂行的人偏好峰值右移」, which FACTS contradicts (Orr & Ohlsson 2005: expertise dissolves the relation); W12 v1 used one panel for both competitions, so 「标准不同」 still repeated golds 80% of the time; W04 v1 let the master beat the novice on random boards, unlike Chase & Simon; a single staircase seed can land 40% off the theoretical threshold.)

**Evidence legend (text for 00's `.ev-legend`, the psychology series' scale):** A 稳健：多个独立团队、足够样本，或大型重复/元分析一致 · B 成立但有限定：方向可靠，大小或边界有争议，或只在有限场合重复过 · C 有争议：重复结果不一、证据单薄、有强的替代解释 · D 站不住：大型或预先登记的重复失败，或已撤稿、大幅修正，或从未正式发表——只能当教训讲. Theories and formal models are not graded (「理论，不评级」): Weber's law as a law, Fechner, signal detection / Thurstone, Berlyne, Veblen, Leibenstein, Nelson, Simmel, Bourdieu's theory, Hume. Their empirical tests are graded.

## §5 Per-lesson specs

(Writers: the Content bullets are a forced sequence; keep the order. 【FACTS】 marks an item that must come from your lesson's FACTS section, used at the strength its 「建议教学措辞」 allows; if it is missing or under COULD NOT VERIFY, write qualitatively. The widget block gives the model and what the node check printed (「Checked」). Shared algebra is reused later: W02's d′ and binomial (04, 05, 13 reuse), W03's precision weighting (09, 14), W10's diagnosticity (11). Reuse the same formulas so numbers agree across lessons.)

### 00 导览：「这个更好」，是在说东西，还是在说人 — (lead-written exemplar) — FACTS_frame §00
Written by the architect; read it as the model of the 导览 mode. Hook: Hume's two kinsmen of Sancho (leather / iron; the key on a leathern thong). Three layers; the two errors (势利 calls a preference wrong; 相对主义 says nothing can be tested); the impostor; the engine; Hume's five qualities as the track map. Widget W00 「两个因子」. Checked (spec_check_a W00, closed form = seeded Monte Carlo): 分得细，看错地方 (d′ = 3, r = 0.1) 53.0% · 看对地方，分不清 (0.3, 1) 59.3% · 两样都有 (2, 0.9) 79.8% · d′ or r = 0 → 50.0%.

### 01 最小的差别：多一勺糖，为什么有时尝得出、有时尝不出 — FACTS_perception §01
**Content:**
1. Hook (non-alcoholic): two glasses of sugar water, one with an extra spoon. In a weak glass you notice; in a very sweet one you don't. Why?
2. 刚好可觉察差（JND）and 韦伯定律 (theory, not graded; 【FACTS】 Weber's 「proportional to the pre-existent stimulus」). Fechner's log law is a **derivation**, later questioned; Stevens' power law (one sentence each, theory).
3. Measured sugar fractions 【FACTS】: Mao 等 2026 sucrose 18.43%, EGCG 21.40% (B); Chacon-Blanco 等 2022 near threshold 0.42 / 0.35 (B) — and why near-threshold fractions are larger (Weber fails at low intensity, 【FACTS】 [V]). Never splice them into one number; say 「各研究差得很远」 rather than the [~] 0.06–0.50 range. Textbook magnitudes for vision/loudness (≈4%/8%/10%, [V] via Baird & Noma) as rough 「典型值」 only.
4. The fraction depends on what the thing is dissolved in: citric acid raises sucrose's fraction (20.5%–33.0%), sugar raises bitter compounds' fractions (Mao 2022 / 2026, B). One sentence + link to 《饮品的逻辑》第 14 课 (it owns sour–sweet balance); do not re-teach it.
5. 「分得出」 is a probability, not a switch: the psychometric curve; a threshold is a convention (the point you get right ~70.7% of the time).
6. 动手 W01. 7. How to measure without knowing the answer: the 2-down-1-up staircase (Levitt 1971, method; 70.7% = √0.5 is maths, derive it on the page). One staircase run wobbles; that is why 02 needs counting.
**反直觉:** 同样多加 5 克糖，在每升 15 克的淡糖水里多半尝得出（84.0%），在每升 80 克的浓糖水里接近瞎猜（57.5%）（示意）.
**Widget W01 「一勺糖的门槛」:** sugar water in g/L. Internal noise σ(I) = √(σ0² + (c·I)²), c = k/(z<sub>0.707</sub>·√2) (z<sub>0.707</sub> = Φ⁻¹(√0.5) ≈ 0.545) so the 70.7% threshold = k·I away from threshold; σ0 = 0.6 g/L. 2AFC P(correct | Δ) = Φ(Δ/(σ√2)). Controls: base concentration I (2–100 g/L), added amount Δ (0.5–20 g/L), solution (`白水里` k = 0.18 / `酸饮料里` k = 0.30), button 「再测一次」 (advances the staircase seed). Canvas: top = psychometric curve P vs Δ for the current I with the 70.7% line and the current Δ marked; bottom = the staircase trace (60 trials, steps ×1.25, mean of the last 6 reversals in log). KPIs: 理论门槛（克/升）, 门槛占原浓度（%）, 多加 Δ 时答对率, 这次阶梯测得的门槛. Presets: 淡糖水加 5 克 (I = 15, Δ = 5, 白水), 浓糖水加 5 克 (I = 80, Δ = 5), 酸饮料里 (I = 15, Δ = 5, k = 0.30), 极淡处 (I = 4, Δ = 1).
**Checked** (spec_check_c W01 v2): 白水 k = 0.18: JND 2.74 g/L at 15 (18.3%), 14.41 at 80 (18.0%), 1.34 at 7 (19.2%, the floor shows); P(+5 g/L) 84.0% at 15, 57.5% at 80, 97.9% at 7. 酸饮料 k = 0.30: JND 4.52 at 15; P(+5) 72.7% at 15. Staircase geometric mean over 200 seeds ≈ 8% below theory (2.54 vs 2.74 at 15); single seeds wander (seed 7 at 40 g/L gave 4.13 vs 7.21) — show both KPIs and say so.
**Cite:** psychology 03 (perception basics: one link, no re-teaching), beverages 14, math 10.

### 02 「我尝得出来」怎样才算数：盲测、三角检验与猜中的概率 — (lead-written exemplar) — FACTS_perception §02
Written by the architect; read it as the model of the simulation mode. Fisher's lady tasting tea (design; 1/70; the 「she got all right」 story is C, a later retelling); guessing odds; the triangle test (ISO 4120:2021 [~]; brewery origin [~], no names); critical counts (maths); d′ and the Thurstonian conversion as the protocol-free yardstick; the triangle-vs-「哪杯更甜」 paradox (Frijters 1979, phenomenon only, [~]); power; 「测不出 ≠ 没有差别」. Widget W02 「猜中与尝出」. Checked (spec_check_a W02): at d′ = 1.5 triangle 50.6%, 3-AFC 76.6%, 2-AFC 85.6%; triangle critical counts n = 6 → 5, 12 → 8, 24 → 13, 30 → 15; pass rates for d′ = 1.5: triangle 6 rounds 11.6%, 12 rounds 20.7%, 24 rounds 44.5%; 3-AFC 6 rounds 57.2%, 24 rounds 99.6%; guesser 3/3 = 3.7%.

### 03 期待进到嘴里：价签、酒标和颜色怎样改写你尝到的东西 — FACTS_perception §03
**Content:**
1. Hook (non-alcoholic): a cherry drink coloured orange is called orange (DuBose 等 1980, 【FACTS】 A for the direction; it measured naming, not discrimination).
2. Colour and words: Morrot 等 2001 (B) — 54 tasters described a white wine dyed red with red-wine words; the authors place the illusion in **verbalization**; the popular 「专家分不出红白」 is an overstatement (they were never asked red or white). Optional balance: Ballester 2009 (C, abstract only).
3. Price: Plassmann 等 2008 (B; 20 people, 11 men; pleasantness up with price, **intensity not**; mOFC; 8-week blind follow-up no differences; authors flag demand effects). Replication in the same lab: Schmidt 等 2017 (B; N = 30 analysed; not independent).
4. Timing: Lee, Frederick & Ariely 2006 (B; vinegar 「MIT brew」; only telling **before** tasting lowered preference → the label changed the experience, not only the report). Never 388 or per-group percentages.
5. A story with more fame than evidence: the label-swap story attributed to Brochet — thesis 2000 (Bordeaux 2) [V], **no peer-reviewed publication of the swap found → D**; tell it only as 「一个广为流传、没有正式发表的故事」, no headcount. Optional one sentence on the Wansink retractions (D) as method caution, no conclusions cited. Note: 《酒的逻辑》第 14 课 narrates Brochet and Plassmann strongly; link it and grade here, do not argue with it.
6. The model: prior × evidence, weighted by reliability (psychology 03 owns cue combination — one sentence and a link; apply it, don't re-derive the general case). A label moves the posterior most where your own evidence is vague: pleasantness and overall quality more than intensity — exactly Plassmann's pattern.
7. 动手 W03. 8. Experts: the model **predicts** less label pull where training sharpened the evidence; **no study found shows experts are less swayed** (FACTS COULD NOT VERIFY); Parr 等 2003 (C) found experts are also biased by colour and judged better with **opaque glasses**. Blind tasting = removing the prior, which is why 02 hid everything.
**反直觉:** 同一张价签，把「好不好喝」推动 3.2 分，却只把「有多浓」推动 1.2 分（示意）；模型还预测专家在「好不好喝」上仍被推动 2.6 分——而没有研究证明专家对标签免疫。
**Widget W03 「标签推得动多少」:** a fictional drink of true quality 5 (0–10) under a 「贵」 label (prior mean 7) or a 「便宜」 label (prior 3); label trust σL (slider 0.5–4, default 1.5). Judged dimension: `有多浓` (σs novice 1, expert 0.5) or `好不好喝` (σs novice 3, expert 2). Posterior = w·μ + (1−w)·5, w = (1/σL²)/(1/σL² + 1/σs²). Toggle 「不透明杯 / 盲品」 removes the label (w = 0). Canvas: the two label priors (amber), the sensory likelihood (teal) and the two posteriors on a 0–10 axis, with the gap bracketed. KPIs: 对标签的权重（%）, 贵标签下的评分, 便宜标签下的评分, 标签造成的差（分）. Presets: 新手·有多浓, 新手·好不好喝, 专家·好不好喝, 遮住标签.
**Checked** (spec_check_c W03 v2): weight / gap — 新手·有多浓 30.8% / 1.23 · 新手·好不好喝 80.0% / 3.20 · 专家·有多浓 10.0% / 0.40 · 专家·好不好喝 64.0% / 2.56 · 遮住 0.
**Cite:** psychology 03 (cue combination), cooking 15 (the home of the expectation mechanism in food: link, don't re-teach gastrophysics), drinks 14, drinks 12 (protocol — not re-taught).

### 04 专家多看见了什么：不是更灵的鼻子，是认得出的模式 — FACTS_perception §04
**Content:**
1. Hook: five seconds, a chessboard, three players (Chase & Simon 1973 — **only 3 players**: M / A / B; middle-game first try ≈ 16 / 8 / 4 pieces; on random boards all three did worse than B on real ones; new real positions 81% / 49% / 33%). Grade A for the pattern, numbers illustrative; say there were three players.
2. Chunks: Gobet & Simon 1996 (A; the usual estimate of ≈ 50,000 chunks; mirror-image boards recalled worse → a chunk is 「特定位置上的特定棋子图案」). Never 「随机局面上仍有小优势」. Short-term capacity ≈ 4 chunks is psychology 05's (link).
3. Wine experts' noses: Parr, Heatherbell & White 2002 (B; 11 vs 11; thresholds and response bias similar; recognition better; naming not better). The expert has memory and patterns, not a sharper sensor.
4. Gist in half a second: Evans 等 2013 (B; *Psychon. Bull. Rev.*; radiologists d′ ≈ 1, cytologists ≈ 1.2 at 250–2000 ms; non-experts at chance; could not localise). Reuse 02's d′: experts above chance, far from reliable.
5. Learned categories change what you can see: Goldstone 1994 (B; acquired distinctiveness; lab stimuli).
6. 动手 W04. 7. Does putting it into words hurt? Melcher & Schooler 1996 (C) vs Hughson & Boakes 2009 (B: describing helped; untutored drinking experience improves recognition — passive perceptual learning). The fair summary: unsettled; experience helps.
**反直觉:** 大师看五秒摆回约 16 子、初学者约 4 子；把同样的子乱摆，大师也只摆回不到 4 子（示意，模型按 Chase & Simon 的数字校准）。专家多出来的不是记性，也不是更灵的鼻子，而是认得出的块。
**Widget W04 「五秒钟摆棋盘」:** a 25-piece board drawn as abstract coloured dots on a 8×8 grid (no chess-piece glyphs needed). Game board = a sequence of familiar templates of 2–5 pieces; the viewer knows a template of size s with probability e<sup>(s−1)/2</sup> (e = 熟练度). Store holds C units (默认 4, 示意; psychology 05). A known template costs 1 unit and carries s pieces; a lone piece costs 1 unit and is placed right with probability 0.9. Random board: only chance pairs (probability 0.02·√e per pair slot). Greedy fill, averaged over 400 seeded boards for KPIs; one seeded board drawn with recalled chunks outlined. Controls: 熟练度 e (0–1), board (`真实局面` / `乱摆`), capacity C (3–7). KPIs: 平均摆对几子, 用掉几个记忆格, 平均一格装几子, 大师与初学者之比（当前设置下）. Presets: 初学者 (e = 0.02), A 级棋手 (0.33), 大师 (0.97), 大师看乱摆的盘.
**Checked** (spec_check_c W04 v2, 2,000 boards): real 4.05 / 7.83 / 16.49; random 3.66 / 3.77 / 3.89 — every random score below the novice's real score, as in the paper. Capacity 7 lifts the master to 23.3 (use it in the 模型的边界: the 「4」 is a model constant).
**Cite:** psychology 05 (memory capacity), psychology 12 (learning; ten-thousand hours is D and deliberate practice C there — **do not use either here**), drinks 13 (aroma vocabulary: link only).

### 05 分辨力是练出来的：为什么并排比较最管用 — FACTS_perception §05
**Content:**
1. Hook: twelve painters, ten landscapes each (Kornell & Bjork 2008): mixing the painters beat one-painter-at-a-time (0.61 vs 0.35 in 1a; 0.59 vs 0.36 in 1b), yet 78% said blocked study was 「as good as or better」. Grade A via the meta-analysis.
2. Where it holds: Brunmair & Richter 2019 (59 studies, g = 0.42 overall; paintings 0.67 → A; **tastes: unclear → C**; words: blocked better). The more alike the categories, the more interleaving helps. Do not promise it for tasting.
3. Why: discriminative contrast — Birnbaum 等 2013 (B; spacing that breaks up juxtaposition hurts; Kang & Pashler 2012 only as reported there). Side by side = contrast with no memory in between. Hume's 「perfected by comparison」 returns here.
4. Feedback: Herzog & Fahle 1997 (B; 49 observers; correct feedback helps most; feedback unrelated to the answer **prevents** learning; block feedback ≈ trial feedback; the paper does not say no-feedback learns nothing).
5. 动手 W05.
6. What practice changes: Goldstone 1998's four mechanisms (review, not graded: attention weighting, imprinting, differentiation, unitization); Gibson & Gibson 1955 only as 「他们的观点」 (differentiation, not enrichment) — no experiment details. Tie to the engine: practice mostly raises the **second factor** (which differences you weigh); the widget's ceiling shows it cannot raise the first.
**反直觉:** 并排比、混着练，比一样一样集中练学得好（24 件练习后：并排 69.1%、交错 66.4%、分块 59.2%，示意），可大多数人觉得集中练更好；乱给反馈等于没练（50%）。
**Widget W05 「怎么排练习」:** two fictional painters' works as 6-feature vectors; feature 0 carries the style (±0.5), five are noise (σ = 1). A learner keeps attention weights w and learns from the **difference** between the current item and its memory of the previous one (memory blur σm), target y<sub>t</sub> − y<sub>t−1</sub> (0 or ±2), delta rule η = 0.015. Schedules: `分块` (runs of 6), `交错` (alternate), `并排` (one of each shown together: no memory blur, every step a contrast), `乱给反馈` (targets unrelated to the answer). Test: a fresh pair, 「which is 画家甲?」, P = Φ(w₀·D/(√2·|w|)); ceiling Φ(1/√2) = 76.0%. Average 40–60 seeded learners per point (fast enough). Controls: schedule, 练习件数 T (12–96), 记忆模糊 σm (0–2). Canvas: learning curves (accuracy vs items) for the four schedules, current one bold, ceiling dashed; a small bar of |w| per feature (the 「看哪里」). KPIs: 新一对答对率, 天花板, 注意力落在「要紧的那一维」的比例 (w₀²/|w|²), 发生对比的次数. Presets: 分块练, 交错练, 并排比, 乱给反馈.
**Checked** (spec_check_c W05 v2, 300 learners): T = 24: 分块 59.2% · 交错 66.4% · 并排 69.1% · 乱给 50.2%; T = 96: 63.3 / 69.4 / 72.6 / 50.1; σm = 2 drops 交错 to 62.2% at T = 48; shorter blocks help (B = 2 → 67.6%).
**Cite:** psychology 12 (learning, prediction error: link), drinks 12 (protocol: link, do not re-teach), 第 13 课 (forward).

### 06 从分得出到喜欢：熟悉，但不能太熟悉 — FACTS_liking_signals §06
**Content:**
1. Hook: you can tell which of two paintings is more elaborate and still love the other. Liking is a different layer.
2. Mere exposure: Zajonc 1968 ([~]; nonsense words, Chinese-like characters, faces; no counts per group); Bornstein 1989 ([~], B; 「两百来个实验、效应不大」; peaks within roughly 10–20 exposures; weaker for paintings and children).
3. The full curve: Montoya 等 2017 (B; 81 papers, 268 curves; inverted U **for visual stimuli, not auditory**). So the lesson's examples are pictures and patterns; music only as the exception.
4. Berlyne's idea (theory, [~], no book title): too simple / familiar bores, too complex / novel unsettles. Chmiel & Schubert 2017 (B–C; 50 of 57 music studies 「compatible」 with a segmented inverted U — **never 「近九成证实」**; many saw only part of the curve).
5. The average-curve trap: Güçlütürk 等 2016 (C; 30 people; 20 liked simpler, 10 liked more complex; the average looks like an inverted U nobody has).
6. Do experts come to love complexity? Orr & Ohlsson 2005 (C): **expertise dissolved the complexity–liking relation**; their review: 3 of 5 older studies found training raises preferred complexity, 2 found none → 「训练让人偏爱复杂」 is C. Never say good taste = liking complex things (§0.A4).
7. 动手 W06. 8. The canon: Cutting 2003 (B偏C; 57% → 48% after classroom exposure; 41 of 50 pairs fell; non-random, between cohorts); Meskin 等 2013 (C; the researchers chose a painter critics rate very low; exposure lowered liking for those, not for the respected painter; the 「amplifier」 reading is the researchers' interpretation).
**反直觉:** 「名作」的优势有一部分只是见得多：课堂上把少见的画多放几次，选常见那张的比例从 57% 掉到 48%（Cutting 2003）；模型按这个设计校准，复现 57.0% → 48.0%（示意）。
**Widget W06 「见得越多越喜欢吗」:** liking of a picture after m exposures L(m) = q·(1 − e<sup>−m/τ</sup>) − β·m, τ = 5, β = 0.01 (示意), so the peak sits at m* = τ·ln(q/(βτ)) ≈ 15 for q = 1; q = 「东西本身的吸引」 (−0.5 to 1; q < 0 = exposure only lowers liking — the Meskin pattern, labelled C and 研究者的解释). Two-painting choice: common painting with 5 prior exposures, rare with 3 (示意); P(choose common) = 1/(1 + e<sup>−(L<sub>c</sub> − L<sub>r</sub>)/s</sup>), s = 0.571; slider 「课堂上给少见那张加放几次」 (0–8; the common one gets +1 whenever this is > 0). Controls: q, exposures m (0–80), 课堂加放 (0–8). Canvas: top = L(m) curve with the current m and the peak marked (plum); bottom = a split bar for the two paintings' choice share. KPIs: 现在的喜欢程度, 最喜欢时看了几次, 选常见那张的比例, 再看 10 次喜欢会变多少. Presets: 刚见几次 (q = 1, m = 3), 看到腻 (q = 1, m = 40), 课堂上的名画 (Cutting: 加放 4), 本来就不讨喜 (q = −0.3, m = 15).
**Checked** (spec_check_c W06 v2): q = 1: L(5) 0.58, L(15) 0.80 (peak, m = 15), L(40) 0.60, L(80) 0.20; q = −0.3: L(15) −0.44, peak at m = 0; canon 57.0% before, 48.0% after (+1 / +4), 43.9% with +8.
**Cite:** beverages 03 (learning to like bitterness — link, don't re-teach), cooking 14 (sensory-specific satiety: the short-term version of 「腻」 — link), psychology 12.

### 07 有没有人人都喜欢的东西：平均脸、流畅感与黄金分割的神话 — FACTS_liking_signals §07
**Content:**
1. Hook: average 2, 4, 8, 16, 32 photographs (Langlois & Roggman 1990, [~]; 「平均脸比多数单张脸更受欢迎」 A偏B; 「吸引力就是平均」 C — challenged, e.g. Perrett 1994 per FACTS).
2. Agreement of averages is not agreement of people: Langlois 等 2000 (A for group means; effective reliabilities .90 / .85, cross-ethnic .88, cross-cultural .94 — **group-mean** agreement; never 「人人看法一致」). Link to 12 (consensus vs within-judge).
3. Not only faces: prototypical dogs, watches, birds (Halberstadt & Rhodes via Reber 2004, B); fluency — prototypes are easy on the mind (Winkielman 等 2006, B; partly mediates). Reber, Schwarz & Winkielman 2004 (theory): beauty partly lives in the ease of processing. This unifies 06 (exposure → fluency) and 07.
4. 动手 W07.
5. The golden ratio: Fechner's early preference result; later careful tests 「at most inconclusive」; Reber 等 call the evidence mixed (C); 565 paintings average 1.34; Parthenon, Mona Lisa and Vitruvian Man claims are myths (D, FACTS 7.3). Write 「约 1.618」 only when stating the myth.
6. Consonance is not universal liking: McDermott 等 2016 (B; Tsimane could discriminate, did not prefer consonance) — link 《作曲的逻辑》第 02 课 (it owns intervals and integer ratios; do not re-teach). Mehr 等 2019 (B; music in every society observed) — universality of the activity, not of one taste.
7. What is shared is the seen world: shared fluency where experience is shared; that is a fact about exposure, not a ranking of anyone. §0.A8 applies to every sentence about faces.
**反直觉:** 把 32 个形状平均出来，比组成它的大多数单个形状都更受欢迎（0.95，示意）；但只对见过这个世界的人如此——来自另一个世界的人只给 0.60。
**Widget W07 「平均出来的形状」:** abstract closed outlines (radial profiles r(θ) = 1 + Σ<sub>k=2..6</sub>(a<sub>k</sub> cos kθ + b<sub>k</sub> sin kθ)); world A and world B have different mean profiles; members vary by 0.12 per coefficient. A composite of n members = coefficient-wise average. Viewer's prototype = the mean of the world(s) seen; rating = exp(−D²/(2·0.15²)), D = RMS coefficient distance (示意). Controls: n (1–32, powers of 2 on a slider), viewer (`见过世界甲` / `见过世界乙` / `两个都见过`), button 「换一批」 (seed). Canvas: a few members (thin grey) and the composite (thick plum), the viewer's prototype dashed; a small rating bar. KPIs: 合成了几个, 离看的人心中原型多远, 评分, 单个形状的平均评分. Presets: 单个形状 (n = 1), 32 个平均 (A viewer), 另一个世界的人看 (B viewer, n = 32), 两边都见过.
**Checked** (spec_check_b W07, 100 seeds): A-viewer n = 1 / 4 / 32: 0.221 / 0.664 / 0.951; B-viewer 0.156 / 0.417 / 0.598; both-worlds viewer at n = 32: 0.847. The rating of a single member (n = 1) is the 「单个形状」 baseline; show it.
**Cite:** music 02, psychology 22 (whose 「human nature」 — WEIRD samples: link), 第 12 课 (forward).

### 08 喜欢会传染：排行榜、奖项与被颠倒的排名 — FACTS_liking_signals §08
**Content:**
1. One paragraph: 《心理学》第 20 课 already told the MusicLab headline (Salganik, Dodds & Watts 2006: 14,341 participants, 8 influence worlds + 1 independent; more inequality and unpredictability with visible counts). Link it; **do not re-tell its design and numbers beyond one sentence**.
2. The next experiment: invert the chart (Salganik & Watts 2008, [~], B; 12,207 participants): inverted rankings became self-fulfilling for most songs; the best songs recovered over time. No song-level details.
3. 动手 W08 (the inversion is the point; the plain influence presets set it up).
4. Prizes: Kovács & Sharkey 2014 (B; 32 book pairs; after a prize, average Goodreads ratings fell because the audience changed — more readers whose tastes did not match). A rating mixes the thing with who came to it.
5. Choice vs liking: Berns 等 2010 (C; adolescents; popularity information shifted ratings; neural interpretation reverse-inferred; no 22% / 79%). The honest line: social information clearly moves **choices and visibility** (B); how much it moves **liking itself** is less settled.
6. Layer check: a chart says what was chosen in this world, not what is better for a purpose and not what you will like; 07's shared fluency + 08's cumulative advantage explain why hits can be both partly about quality and largely luck.
**反直觉:** 把排行榜倒过来显示，大多数歌的排名就跟着倒过来：排名和歌本身好坏的相关从 0.72（各听各的）变成 −0.30（示意）；只有最好的几首会慢慢爬回来。
**Widget W08 「被颠倒的排行榜」:** 48 fictional songs with appeal a<sub>i</sub> ∈ [0.1, 0.6] (seeded); 8 worlds × 2,000 listeners; each listener picks a song with probability ∝ (1 + d<sub>i</sub>)<sup>γ</sup> (d = downloads shown), downloads with probability a<sub>i</sub>. `颠倒` preset: start every world from an independent run's counts assigned upside down. Report new downloads only (exclude the seeded start in KPIs). Controls: γ (0–1.5), listeners per world (500–4,000), 颠倒 on/off. Canvas: songs on the x axis ordered by appeal, market share per world as dots (8 colours of one hue family) with the independent world as a line. KPIs: 下载集中度（基尼）, 各世界之间的差别, 8 个世界里出了几个不同的第一名, 排名与歌本身的相关. Presets: 各听各的 (γ = 0), 看得见下载数 (γ = 1), 影响更强 (γ = 1.5), 把排行榜倒过来 (γ = 1, 颠倒).
**Checked** (spec_check_b W08): Gini 0.210 / 0.584 / 0.903 for γ = 0 / 1 / 1.5; rank correlation 0.72 / 0.52 / 0.27; distinct #1 6 / 7 / 7 of 8; inverted γ = 1: rank corr −0.30, best song #1 in 2 of 8. Writer: fix the downloads KPI to exclude the seeded start (the check printed 1,362 because it included it).
**Cite:** psychology 20 (MusicLab), psychology 17 (social influence), beverages 21 (上新 and novelty: link).

### 09 价格和牌子：什么时候在说质量，什么时候只在说自己 — FACTS_liking_signals §09
**Content:**
1. Hook (non-alcoholic first): new vs old violins, double-blind (Fritz 等 2012, B; 21 violinists, 6 violins; 13 chose a new one; the least favoured was a Stradivari; players could not tell new from old). Follow-ups 2014 / 2017 same direction ([~], B).
2. Blind tastings at scale: Goldstein 等 2008 (B; 6,175 observations, 523 wines; non-experts slightly preferred cheaper bottles, experts maybe the reverse; price explained almost nothing of the ratings). Wine is study material only (§0.A6).
3. 03 showed labels change the experience; here: does price carry information at all? Nelson 1970 (theory): search vs experience goods; credence goods (concept, [~], no attribution to Darby & Karni).
4. 动手 W09: price is informative only when enough buyers can tell after use.
5. The evidence on price–quality: Tellis & Wernerfelt 1987 ([~], B): more information → higher price–quality correlation; with little information it can even be negative. No 0.27.
6. Price as the product: Veblen 1899 (theory; 「conspicuous consumption」 quotes from FACTS), Leibenstein 1950 (theory; bandwagon, snob, Veblen effects). Marketing placebo: Shiv 等 2005 (C; no independent replication found).
7. Layer check: a price speaks about the thing only through buyers who can tell; otherwise it speaks about the seller, the buyer, or itself. Economics 04 / 10 own price signals and lemons; religion 03 / 04 own costly signals — one sentence each with links.
**反直觉:** 价格能不能说出质量，不取决于卖家诚不诚实，而取决于有多少买家用了分得出：几乎没人分得出时（5%），标高价的东西里只有 42% 是好货，比随手拿一件（40%）只好一点；八成买家分得出时，高价几乎只剩好货（示意）。
**Widget W09 「高价里有几成好货」:** share q = 0.4 of sellers make good items (cost 0.6), the rest poor (0.2); prices high 1.0 / low 0.5; each buyer would buy R = 5 times. A share f of buyers can tell after use and stops buying an overpriced poor item. A poor seller's gain from charging high: G = (1.0 − 0.2)(1 + 4(1 − f′)) − (0.5 − 0.2)·5; sellers' distaste for cheating κ ~ U[0, 2.5] → mimic share m = clamp(G/2.5, 0, 1). Status value V (Veblen): buyers who keep buying for the price itself; effective f′ = f(1 − V). Outputs: P(good | high price) = q/(q + (1−q)m), price–quality correlation (phi). Controls: f (0–1), V (0–0.8), q (0.2–0.7). Canvas: a 100-dot market (good = teal, poor = grey; high-price ring = amber) laid out deterministically from the shares, plus a curve of P(good | high) vs f with the current point. KPIs: 卖差货却标高价的比例, 高价里好货的比例, 价格与质量的相关, 停止冒充的门槛 f. Presets: 用了才知道 (f = 0.5), 几乎没人分得出 (f = 0.05), 一眼看得出 (f = 0.9), 分得出但为了面子 (f = 0.9, V = 0.6).
**Checked** (spec_check_b W09, q = 0.4): f = 0.9 → mimic 0%, P(good | high) 100%, r 1.00 · f = 0.5 → 36.0%, 64.9%, 0.64 · f = 0.05 → 93.6%, 41.6%, 0.16 · f = 0.9, V = 0.6 → 53.9%, 55.3%, 0.50; mimicry stops at f = 0.781.
**Cite:** economics 04, economics 10, religion 03 / 04, beverages 07 (tea price vs quality: link), drinks 14.

### 10 品味与身份：你喜欢什么，也在说你是谁 — FACTS_frame §10
**Content:**
1. Hook: a song, a jacket, a tea — some choices get read as statements about the chooser, others do not.
2. Bourdieu's *Distinction* (theory; surveys 1963–68 in France; the claim that taste marks social position; 「taste classifies the classifier」 only as [~] with no page). Describe; never endorse a ranking of classes' tastes (§0.A1).
3. Omnivores: Peterson & Kern 1996 ([~]; high-status Americans' tastes broadened; no numbers); Rossman & Peterson 2015 (working paper; the trend fell back by 2002 / 2008 — perhaps a fad or a questionnaire artefact → C).
4. Identity domains: Berger & Heath 2007 (B; people diverge from others in domains read as identity signals — music, hairstyles — more than in backpacks or stereos).
5. The wristband study: Berger & Heath 2008 (B; abandoned when a different dorm adopted it; no year, no percentages).
6. 动手 W10: the arithmetic of a marker (Bayes; reuse 03's prior-and-evidence language).
7. What a marker does and does not say: it says something about belonging, nothing about the thing's quality for a purpose; costly signals are religion 03 / 04's (link).
**反直觉:** 一种品味被外人学去越多，就越说不出你是谁，东西本身一点没变：外人持有率从 2% 涨到 10%，「拿着它的是圈内人」的概率从 77% 掉到 40%（示意）。
**Widget W10 「一个标志说明了什么」:** P(圈内 | 有 X) = b·a<sub>in</sub>/(b·a<sub>in</sub> + (1−b)·a<sub>out</sub>); likelihood ratio a<sub>in</sub>/a<sub>out</sub>. Controls: 圈子占人口 b (0.02–0.5), 圈内持有率 a<sub>in</sub> (0–1), 圈外持有率 a<sub>out</sub> (0–1). Canvas: 400 people as a deterministic dot grid (circle = violet, others = slate), holders ringed; a bar splitting holders into insiders / outsiders. KPIs: 拿着它的人里圈内人占, 似然比, 持有者里外人占, 和不看标志时相比（基率）. Presets: 小圈子的标志 (0.1, 0.6, 0.02), 外人学去一些 (a<sub>out</sub> = 0.1), 外人学去很多 (0.3), 人人都有 (0.9, 0.9).
**Checked** (spec_check_c W10): 76.9% / LR 30 · 40.0% / 6 · 18.2% / 2 · 10.0% (= base rate) / 1.
**Cite:** religion 03 / 04, economics 10, psychology 17, psychology 22.

### 11 品味为什么会变：模仿、区隔与时尚的轮回 — FACTS_frame §11
**Content:**
1. Simmel 1904 (theory, [~]): fashion = imitation + distinction; the upper circle moves on when copied. (King's rebuttal: name and year are COULD NOT VERIFY — say 「后来有学者质疑这种自上而下的图景」 only if FACTS supports it.)
2. A domain with no advertising: first names (Lieberson 2000, [~]; no examples or terms). Berger & Le Mens 2009 (B; names that rise faster die faster and gain fewer adopters overall; a reply exists — content COULD NOT VERIFY).
3. 10 forces the mechanism: when outsiders copy a marker, its diagnosticity falls; insiders leave → closed-form cycle length.
4. The null model: random copying alone fits name and dog-breed distributions (Hahn & Bentley 2003; Herzog, Bentley & Hahn 2004; B); rare variants deviate from neutrality (O'Dwyer & Kandler 2017, B). So turnover by itself does not prove anyone is chasing distinction.
5. 动手 W11. 6. When does a marker never cycle? If the circle is large (b ≥ θ), the marker can never fall below the threshold. 7. Layer check: fashion moves 「喜欢」 and 「标志」 while the thing stays the same; link beverages 21 (novelty) for the business side.
**反直觉:** 不需要任何人想与众不同，光靠随机模仿，流行榜也会不停换第一名（约每 14 步）；加上「区隔」只是换得更快（约每 3.4 步，示意）——看见时尚在转，还不能断定是谁在躲谁。
**Widget W11 「时尚的轮回」:** N = 300 people, share b = 0.1 in the circle; each step everyone either invents a new style (probability μ = 0.01) or copies a random other's style; with 区隔 on, an insider whose style has P(insider | style) < θ switches to the most-held insider style that is still diagnostic (or invents one), and outsiders copy insiders with weight λ. 400 steps, seeded. Controls: 区隔 on/off, θ (0.1–0.6), λ (0–1), μ (0.002–0.05). Canvas: share of the five currently largest styles over time (stacked thin lines; the circle's current marker in violet). KPIs: 平均每几步换一次第一名, 闭式周期（外人每步学去 α = λ·μ 的近似, or show the closed form with α as its own slider — writer's choice, document it）, 圈内标志现在的诊断力, 第一名平均能撑多久. Presets: 只有随机模仿, 模仿 + 区隔, 外人学得更快 (λ = 0.8), 大圈子 (b = 0.3, θ = 0.2 → no cycle).
**Checked** (spec_check_c W11, 10 seeds × 400 steps): random copying only → #1 changes every 14.08 steps; distinction θ = 0.3, λ = 0.5 → every 3.40; θ = 0.5 → 3.58; λ = 0.8 → 2.38. Closed form T = ⌈ln(1 − m*)/ln(1 − α)⌉, m* = b(1−θ)/(θ(1−b)): b = 0.1, θ = 0.2 → m* = 0.444; α = 0.05 → 12 steps, α = 0.2 → 3; b = 0.2, θ = 0.2 → m* = 1 → never. **Writer:** the sim's 「large circle」 preset must be re-checked in your proto (the spec check ran b = 0.1 only).
**Cite:** beverages 21, psychology 17, psychology 20.

### 12 「好」是什么意思：对一个用途而言，以及评委为什么会不一致 — FACTS_frame §12
**Content:**
1. Hume's standard: the joint verdict of true judges (quotation from FACTS) — and the circle: who are the true judges? ([~]). 好 needs something outside the judges: a stated purpose.
2. 好 = for a purpose: a tea for a long afternoon vs a tea to go with a meal; a chair for reading vs for a waiting room. Reasons can be argued; the purpose must be said. (Reasoning, no facts needed; cooking 17 shows how the Michelin guide states its criteria — link.)
3. Two kinds of agreement: within-judge (same judge, same item, another day) vs between-judge. Psychology 08 owns Hodgson 2008 (noise): one sentence + link. Ashton 2012 (B): within-judge reliability exceeded between-judge consensus in every field reviewed; wine lower than six other fields; no coefficients.
4. Competitions: Hodgson 2009 (B; 13 competitions, > 4,000 wines; of 2,440 entered in > 3 competitions nearly half won gold somewhere, most won nothing elsewhere; golds look independent — 「chance alone」 is the author's reading). Never 84%.
5. 动手 W12: weights (criteria) vs noise; panel size.
6. Taste vs skill: Tsay 2013 (effect B, interpretation C): people predicted music-competition winners better from silent video than from sound; Mehr, Scannell & Winner 2018 (replicated but limited), Vogt 等 2026 (video-only 50.5%, d′ = 0.572; audio 35.1%; AV 38.0%; n = 104), Samma 等 2025 (n = 301; only in non-brass musicians). Write the section as **reasoning**: a performance can be judged for skill (a purpose with criteria) or for liking; visual cues may track confidence, which is neither — say what the studies show and do not show.
7. Layer check: two judges who disagree are often answering different purposes (the weights); a judge who disagrees with themself is noise; only the second is an error.
**反直觉:** 两位评委各自前后都很稳（0.92），彼此却毫不相关（0.00）——不是谁错了，而是在给不同的用途打分；这时拿一场比赛的金奖去猜另一场，命中率还不如抽签（7.8% 对 10%，示意）。
**Widget W12 「评委为什么不一致」:** items with two attributes x₁, x₂ ~ N(0, 1); judge score = cos φ·x₁ + sin φ·x₂ + ε, ε ~ N(0, σ²). Competition A's panel sits at φ = π/4 − Δφ/2, competition B's at π/4 + Δφ/2; each panel has J judges whose scores are averaged; gold = top 10%; 4,000 seeded items. Within-judge reliability = 1/(1 + σ²); between-judge consensus = cos Δφ/(1 + σ²). Controls: 标准差别 Δφ (0–90°), 噪声 σ (0–2), 评委人数 J (1–9). Canvas: scatter of panel-A score vs panel-B score (gold zones shaded), plus the two judges' weight arrows in a small inset. KPIs: 自己前后一致, 两人之间一致, 这里金奖、那里也金奖, 纯靠运气时 (10%). Presets: 标准一样、手很稳 (0°, 0.3, 3), 一位手不稳的评委 (0°, 1.5, 1), 标准不同 (90°, 0.3, 3), 九位评委 (0°, 1.5, 9).
**Checked** (spec_check_c W12): same standard, σ 0.3, J 3 → 0.92 / 0.92 / 84.0% · σ 1.5, J 1 → 0.31 / 0.31 / 20.8% · Δφ 90°, σ 0.3 → 0.92 / 0.00 / 7.8% · σ 1.5, J 9 → 55.5% · Δφ 90°, σ 1.5 → 10.3%.
**Cite:** psychology 08 (noise, Hodgson 2008), cooking 17, philosophy 12 (is–ought: link once when separating 实然 and 应然), crim 01 (base rates: optional).

### 13 怎样练出自己的品味：盲比、记录，和过去的自己对表 — FACTS_frame §13 (method), FACTS_perception §02 / §05, FACTS_liking_signals as re-used
**Content:**
1. Hume returns: 「improved by practice, perfected by comparison, cleared of all prejudice」 — each becomes a procedure (no new facts).
2. Blind comparison at home: someone else pours / arranges, codes, randomises (02's design; use tea, coffee, juice, prints of patterns — non-alcoholic).
3. Side by side and mixed (05; Kornell & Bjork A, Brunmair & Richter: tastes C — say so), with feedback (Herzog & Fahle B: delayed block feedback is fine).
4. Keep records: what you predicted, what the reveal showed. Passive experience helps too (Hughson & Boakes 2009, B).
5. 动手 W13: how many rounds before you can see your own improvement?
6. Regression to the mean: a bad day followed by a better one is not proof of progress — psychology 07 owns it (link, one sentence).
7. What not to do: chase rarity, price or a circle's marker (09–11), or decide what to like from a chart (08). Practice changes what you can tell; what you like stays yours (§0.A4).
**反直觉:** 想看出自己从 60% 进步到 70%，前后各做 20 轮，只有 16% 的机会看得出来；要各做约 280 轮才有八成把握（示意，二项分布）。
**Widget W13 「看得出自己的进步吗」:** before p₀, after p₁ (2AFC proportion correct), n trials each; one-sided two-proportion z test at α = 0.05; power by exact enumeration over both binomials (n ≤ 300 is fast: ≤ 90,601 cells). Normal-approximation n for 80% power shown alongside. Controls: p₀ (0.5–0.9), p₁ (0.5–0.95), n (10–300). Canvas: the two binomial distributions of proportion correct (before grey, after teal) with the decision line; shaded power. KPIs: 看得出进步的概率, 八成把握需要每次几轮, 没进步也「看见进步」的概率 (≈ α), 每次要花的时间（按每轮 1 分钟，示意）. Presets: 各 20 轮 (0.6 → 0.7), 各 100 轮, 各 300 轮, 进步更大 (0.6 → 0.8, 50 轮).
**Checked** (spec_check_c W13): 60 → 70%: n = 10 → 12.4%, 20 → 16.1%, 50 → 28.6%, 100 → 43.5%, 200 → 68.0%, 300 → 82.2%; normal-approx n = 281; 60 → 80%: n = 50 → 72.0%, 100 → 93.3%. A guesser gets ≥ 8 / 10 in 2AFC 5.5% of the time.
**Cite:** psychology 07, psychology 12 (do **not** use ten-thousand hours or deliberate practice), math 10b (variance, sample size), drinks 12 (protocol: link).

### 14 收官：听到任何一句「这个更好」，先问四个问题 — all FACTS files (recaps only)
**Content:** 1. The engine, verbatim, looked back on (each lesson in one line through its layer / factor / impostor). 2. The four questions (§1). 3. A fictional review sentence taken apart with the widget (「这杯乙比甲好多了」: which layer, what was hidden, how many tried, for what purpose). 4. What this ruler cannot do: it cannot tell you what to like, cannot settle a purpose nobody stated, and cannot turn a preference into an error. 5. Design for later tracks: one paragraph saying the same four questions apply to a picture, a room, a photograph (no claims about those fields' facts). No new studies; badges only when re-citing a study already graded in 01–13.
**反直觉:** 一句「A 比 B 好 3.2 分」里，关于东西本身的可能只有 0.5（16%）；遮住标签、各自独立、说清用途之后，差剩下 0.5，但它全是东西本身；再请 9 位评委，方向判断对的机会从 69% 升到 93%（示意）。
**Widget W14 「拆开一句『更好』」:** claimed Δ = 真差别 0.5 + 标签 1.2 + 人群 0.8 + 标准差别 0.7 (示意, defaults; sliders allowed) ± noise with sd 1/√n per judge. Toggles: 盲着比 (label → 0), 各自独立打分 (social → 0), 说清用途 (criterion → 0); slider n judges (1–15). Canvas: a stacked bar of the claimed difference by component (teal / amber / violet / olive), a noise band (grey), and a 0 line. KPIs: 说出来的差（分）, 其中关于东西本身的比例, 噪声大小, 方向判断对的概率 Φ(真差别/噪声). Presets: 日常一句话, 只做盲比, 盲比 + 独立 + 说清用途, 再加 9 位评委.
**Checked** (spec_check_c W14): 3.20 / 15.6% / sd 1.00 / 69.1% · blind only 2.00 / 25.0% · all three 0.50 / 100% / 69.1% · + n = 9 → sd 0.33, 93.3%.
**Cite:** psychology 02 (evidence), and one link per throughline back into the track.

## §6 Dedup red lines (cite, don't re-teach)

- Tasting protocol (看·摇·闻·尝·余味) → 《酒的逻辑》第 12 课; aroma wheel and faults → 第 13 课; terroir, vintage, price expectation in wine, the Paris 1976 tasting → 第 14 课 (this track grades Brochet and Plassmann; it does not re-tell Paris 1976, which is not in its FACTS).
- Learned liking of bitterness, Rescorla–Wagner liking → 《饮品的逻辑》第 03 课; tea quality vs price → 第 07 课; sweet–sour balance and the citric-acid Weber fraction → 第 14 课 (01 states one sentence); novelty in drink shops → 第 21 课.
- Taste-intensity balance → 《烹饪的逻辑》第 11 课; sensory-specific satiety → 第 14 课; plating, context, gastrophysics, the expectation mechanism in food → 第 15 课; Michelin criteria → 第 17 课.
- Consonance, integer ratios → 《作曲的逻辑》第 02 课; styles → 第 11 课.
- Perception as inference, prior × evidence, reliability-weighted cue combination → 《心理学》第 03 课 (03 applies it to labels in one paragraph); memory capacity ≈ 4 chunks → 第 05 课; regression to the mean → 第 07 课; noise, Hodgson 2008 → 第 08 课; learning, ten-thousand hours (D), deliberate practice (C) → 第 12 课; social influence, conformity → 第 17 课; MusicLab headline, wisdom of crowds, averaging → 第 20 课; WEIRD samples → 第 22 课; evidence, replication, selection → 第 02 课.
- Price as signal → 《经济的逻辑》第 04 课; asymmetric information, lemons, Spence → 第 10 课.
- Costly signals, credibility-enhancing displays, Zahavi → 《宗教的逻辑》第 03、04 课.
- Base rates and thresholds in testing → 《犯罪心理学的逻辑》第 01 课 (optional link in 02 or 10).
- Probability → 《数学的逻辑》第 10 课; variance and sample size → 第 10b 课.
- Fact vs value → 《哲学》第 12 课 (one link, in 00 or 12).
- **Inside this series:** JND and Weber 01 (13 reuses the staircase idea); binomial, triangle, d′ 02 (04, 05, 13, 14 reuse); labels and prior × evidence 03 (09, 14); chunks and experts 04; interleaving and feedback 05 (13); exposure 06; averageness and fluency 07; social influence 08; price 09; identity and diagnosticity 10 (11); fashion 11; good-for-a-purpose and judges 12 (14); practice 13; the four questions 14.

## §7 Sibling titles (exact, copied from the files on 2026-12-07)

《酒的逻辑》 `../../drinks/lessons/`: 12_tasting_protocol 品酒协议：看·摇·闻·尝·余味，每一步在读什么 · 13_aroma_wheel 鼻子与风味轮：一级·二级·三级香气，以及缺陷 · 14_expectation 风土、年份与期待：贵，真的等于好喝吗.
《饮品的逻辑》 `../../beverages/lessons/`: 03_bitter 苦为什么会被爱上：先天怕苦，后天学会 · 07_tea_quality 茶的鲜、涩、香：品质从哪来，价格又从哪来 · 14_sour_balance 酸与糖酸比：柠檬水、果茶与酸梅汤 · 21_novelty 上新：饮品店为什么总要出新品.
《烹饪的逻辑》 `../../cooking/lessons/`: 11_balance 平衡与对比：一口好菜的结构 · 14_palate_meal 味觉会疲劳：为什么一顿饭要分道上、有头有尾 · 15_plating_context 摆盘与环境：用眼睛和情境先尝一口 · 17_michelin_criteria 米其林评价：星星到底在评什么.
《作曲的逻辑》 `../../music/lessons/`: 02_consonance_intervals 协和与音程：为什么简单整数比好听 · 11_styles 风格画廊：不同的风格，同一套引擎.
《心理学》 `../../psychology/lessons/`: 02_evidence 证据怎么称重：运气、挑选与重复 · 03_perception 感觉与知觉：大脑如何「造」出一个世界 · 05_memory 记忆：不是录像，是每次重新建构的故事 · 07_regression_to_mean 回归均值：极端之后的「变好」，不一定是你做了什么 · 08_noise 噪声：同一位专家，换一天就换一个判断 · 12_learning 学习：联结、强化，与「预测错了就更新」 · 17_social 社会心理：别人如何改写你的判断 · 20_crowds 群体：什么时候一群人比一个人聪明，什么时候更笨 · 22_culture 文化与样本：我们学到的「人性」，是谁的人性.
《经济的逻辑》 `../../economics/lessons/`: 04_price_signal 价格是信号：没有人知道全部，价格却知道 · 10_asymmetric_info 信息不对称：柠檬市场里，好东西为什么先退出.
《宗教的逻辑》 `../../religion/lessons/`: 03_credible_displays 说到做到：人们为什么信那个肯付代价的人 · 04_costly_ritual 昂贵的仪式：越难装，越可信.
《犯罪心理学的逻辑》 `../../criminal_psychology/lessons/`: 01_base_rates_thresholds 罕见事件的检验：基率、区分度与那条线 (the folder also holds a redirect stub `01_what_is_crime.html`; never link it).
《数学的逻辑》 `../../math/lessons/`: 10_probability 与不确定性讲道理：概率 · 10b_variance_poisson 运气有多大：方差、样本量与泊松.
《哲学》 `../../philosophy/lessons/`: 12_is_ought 善从哪来？事实与价值的鸿沟.

Do not link tracks being built in parallel; list wanted links in your final reply instead.

## §8 QA

```
node tools/taste_qa/verify.js all_lessons/taste/lessons/NN_slug.html     # must end errors=0 apart from links to lessons not yet written
node tools/cooking_qa/kpi.js all_lessons/taste/lessons/NN_slug.html click:wNN-p0 set:wNN-x=V
node tools/cooking_qa/layout.js all_lessons/taste/lessons/NN_slug.html 320   # and 700; after every preset state
```
Warnings 「planned but not written yet」 are expected while other lessons are being written. Every snobbery / relativism / 应然 / shopping / alcohol / attribution / FACTS-trap warning must be read and either fixed or justified in your final reply. Self-check before replying: balance of `<p>/<strong>/<em>/<div>` tags; no stray `</p>` inside callouts; 常见误解 has 4–6 items; exactly one `.widget`, one `<canvas>`, one 描述，不是规定 callout, one `section.self-check` with 2–3 `<details>`; a `callout warn` titled 模型的边界; a `callout source-note` titled 出处小注; every prose number, date and study traceable to FACTS (or derived on the page); every widget number quoted in prose labelled 示意 and read back with kpi.js; every self-check number computed by script; evidence badges on named empirical studies (theories unbadged); no 他/她; no ranking of people or groups; no product advice; no image; fictional items in every model; at least one non-food example per lesson (§0.A10).
