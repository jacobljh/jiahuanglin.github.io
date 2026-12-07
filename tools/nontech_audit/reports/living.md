# Audit: arts and living cluster (2026-12-06)

Tracks: `music` (13), `film` (19), `cooking` (40), `cooking_play` (26, not 27), `drinks` (23), `beverages` (23),
`travel` (22). That is 166 lessons and about 3.1 M characters of text.

## How this audit was done

- I extracted every lesson to plain text in my scratch folder.
- I read the opening (线性回顾 / 被什么逼出) and the closing (下一步) of all 166 lessons, plus every track's 00.
- I read these lessons in full or nearly in full: `beverages/00`, `beverages/02`, `drinks/00`, `cooking/07`,
  `cooking/02`, `music/07` and `drinks/14`.
- For all other lessons I spot-checked by grep: numbers, dates, health claims, pronouns, and cross-track references.
- I ran `dom_probe` on every track, the `cooking_qa` structure check on both cooking tracks, and
  `tools/music/verify_scores.js`.
- I ran 3 web searches.
- I edited nothing except this file.

**Read this first.**
- No track in this cluster uses the literal 「线性位置」 callout.
  - Six tracks use the older 线性回顾 / 留下的问题 / 本课新增 triple.
  - `beverages` uses 被什么逼出 / 本课 / 逼出下一课.
  - Every lesson except the six older orientations (00) carries one of the two forms. `beverages` has it on all 23,
    00 included. Both forms do the same job, so "lacks the callout" is not raised as a finding.
- **Many `dom_probe` failures are artifacts of the stub, not page bugs.** They fall into four groups:
  - `Audio is not defined`, raised in `music` 00, 03, 04, 05 and 06.
  - `sampleplayer.js:532 … '.sc-dev'`, in `music/00`. Its markup is built with `innerHTML`, which the stub cannot
    parse.
  - `clientX` undefined on mouse events, in `cooking/20`.
  - "no range slider with an id". This only matters for EPUB capture.

  Each is listed per track below, with these causes kept apart from real defects.

---

## 1. `music` — 作曲的逻辑 (13 lessons)

### Engine
- **Engine:** 「音乐靠设置与释放期待打动人：期待 → 张力 → 解决」 (`00_orientation`), resting on one physical
  premise: consonance comes from the overtone series and simple integer ratios.
- **Is it used?** Yes, strongly through 01–08. The physics premise comes back in 09 (timbre = overtone recipe).
- **Where it fades:**
  - 10 (recording/DAW) is technology history and barely uses the engine.
  - 11–12 return to it explicitly: style = settings of the knobs = a distribution of expectations, and a Markov chain
    is an "expectation machine".
- **Better engine:** keep it, but ground "expectation" in its science. The hook in 00 is goosebumps, yet the track
  never cites the research that explains them:
  - Blood & Zatorre 2001 (chills);
  - Salimpoor et al. 2011 (dopamine in anticipation versus at the peak);
  - Huron's *Sweet Anticipation* (2006), on statistical learning of expectation.

  With these the engine becomes 「物理决定什么能协和 × 统计学习决定你期待什么」. Lesson 12's Markov ending would then
  close a loop that 00 opened, instead of arriving as a surprise.

### Chain
Read as a chain, 00 → 09 is clean: each 下一步 names the next lesson and the next 线性回顾 picks it up.

- **Numbering mix-up, `11_styles` 下一步.** It says 「→ 第 13 课（收官）《算法与 AI 作曲》」. Every other cross-reference
  uses file numbers (第 08 课《曲式》 and so on), so this one should read 第 12 课. The 13 comes from the 1-based kicker
  「第 13 课 / 共 13 课」.
- **Weak link, 09 → 10.** 09 hands over "timbre is a set of draggable parameters", and 10 answers with "so the 20th
  century skipped the score". That is a historical turn, not a forced one.
  - A better forcing question: "if timbre and timing are parameters, who sets them when no performer reads the
    score?"
  - 10 would then be about the producer replacing the performer as the source of micro-expectation (groove,
    microtiming, mix).
- **Missing link before 12.** 12 asks whether a machine can learn the distribution of expectations, but no lesson
  says where a listener's expectations come from. They come from exposure, through statistical learning (Saffran et
  al. 1999; Huron 2006).
  - Add that as a short lesson between 07 and 08, or fold it into 08 (form = memory).
  - With it in place, 11 (style = learned distribution) and 12 (a machine learns it too) are derived, not asserted.
- **Order:** keep the current order.

### Correctness (spot-checked)
These are correct:
- the Pythagorean comma (≈23.46 cents);
- (3/2)^12 ≈ 129.75 versus 2^7 = 128;
- the 7th harmonic at 1540 Hz sitting ≈31 cents below G6 (1568 Hz);
- a semitone ratio of 2^(1/12) ≈ 1.0595;
- A4 = 440 Hz.

**(verify)** `07_rhythm_meter.html` line 50: 「想想《我们都是好孩子》和"咚咚 恰"」.
- The overhaul notes in project memory already mark this example as unverified and possibly copyrighted.
- If 咚咚恰 is the stomp-stomp-clap of "We Will Rock You", say so and cite it. Otherwise use the public-domain rhythm
  example already planned for `scores_07.js`.

### Staleness
- `12_algorithmic_ai` speaks only of 「今天神经网络生成模型」. It names no system and makes no dated claim, so nothing in
  it is wrong.
- It does omit the 2024–25 text-to-audio wave (Suno, Udio) and the record-label lawsuits and licensing settlements
  of 2025. **(verify)** the exact settlement terms before citing them.
- Add one dated paragraph. That is low effort.

### Widgets
- `node tools/music/verify_scores.js` passes: 30 pieces, 0 failures, 0 warnings.
- **Stub artifacts, not page bugs.** `dom_probe` "BAD" on 00, 03, 04, 05 and 06 comes from `Audio is not defined`
  and from the sound-check markup that `sampleplayer.js:532` builds with `innerHTML`.
- **Real issues:**
  - **No id'd range slider** in 04, 05, 06, 08 and 11, so the EPUB builder has nothing to sweep.
  - **Lessons 07–12 still create their own `AudioContext`** (07 line 166, 08:173, 09:144, 10:194, 11:229, 12:237).
    They bypass the unlocked shared `MusicPlayer.audioContext()`.
    - 00's sound check promises the reader that the live-widget channel has been tested, but 07–12 do not use that
      channel.
    - On iOS these six widgets can stay silent after 00 reported success.
  - **`12_algorithmic_ai` uses `w11-` ids.** They are stale from an older numbering.

### What is left in the audio overhaul (lessons 00–06 are done)
The repo state was checked against the memory note:

| Item | State |
|---|---|
| `scores_07.js` (8 pieces) | written and passing `verify_scores` |
| `07_rhythm_meter.html` wiring: script tags (`musickit.js`, `scores_common.js`, `scores_07.js`, `sampleplayer.js`), `.sample` divs, new prose, port of the sequencer to `MusicPlayer.audioContext()` | **not done**: 0 sample divs, still on its own AudioContext |
| 08–12: scores, sample divs, prose, widget ports | **not done**: no `scores_08…12.js`, 0 sample divs, own AudioContexts |
| 12: rename the `w11-` ids to `w12-` | not done |
| 11: fix 「第 13 课」 to 第 12 课 | not done |
| 07: replace the 《我们都是好孩子》/咚咚恰 example | not done |
| `music/lessons/index.html`: mention 🎧 samples and the sound check | not done (0 mentions) |
| master `all_lessons/index.html` music card: 试听 tags | not done |
| `tools/music/SAMPLES.md`: rows for 06 onward | rows exist only for 00–05 |
| persistent physics oracle `tools/music/physics.js` (onset, swing, late, beat frequency) | not present |
| EPUB rebuild (`tools/epub`, `--no-cache`) with the `.sample` / `.sound-check` fallback | not done |
| id'd first sliders for EPUB in 04, 05, 06, 08 and 11 | not done |
| real-device audio check (iPhone with the silent switch, Android, WeChat) | never done; disclose it |

Until 07–12 are done, the track is two-speed. A reader who has been taught "every claim has a sample you can hear"
gets none from 07 onward.

### Teaching quality
- Pronouns are neutral: 0 hits for 他 used of an unspecified role.
- There are no self-check quizzes: 0 lessons have one. Add a 2–3 item 小测 per lesson; ear-training questions are a
  natural fit, for example "which of these two plays is the deceptive cadence?"
- English terms are glossed on first use. The mixing is consistent.

### Overlaps
- `film/07_sound` covers film music and links here, which is fine.
- `cooking`, `drinks` and `film` all reuse "music's tension and resolution" as an analogy (11 links from `cooking`
  and 8 from `drinks`). The owner is `music/05`.

### Gaps
- **期待从哪来（统计学习）.** Forced by 07 ("why does the off-beat surprise you?"). Forces 08 (form exploits memory).
- **声部进行与对位.** Forced by 05 (chords in sequence). Forces 06 (a melody is the top voice). Voice leading is
  mentioned in 04–05 but never taught.
- **歌词与人声.** Forced by 09 (timbre). Forces 10 (production). Text-setting is the biggest omission for a reader
  who listens to songs.

### Verdict
**Update.** Finish the overhaul for 07–12 and the indexes, add the expectation-science paragraph to 00, and add one
lesson. Effort: about 8 lessons touched (07–12, 00 and the index) plus 1 new.

---

## 2. `film` — 电影的逻辑 (19 lessons)

### Engine
- **Engine:** 「电影是一台受控幻觉机器：导演控制你此刻看到、知道、感觉到什么」.
- **Is it used?** Yes, especially in 01 (phi motion), 02 (Kuleshov), 08 (suspense = information gap) and 15–18
  (the same engine at the scale of a series).
- **The middle is a toolbox catalogue.** 03–07 and 09 each take one tool (frame, camera movement, light, colour,
  sound, mise-en-scène) and stop.
- **Better engine:** sharpen it into three controlled variables, each with a derivable law:
  - attention: where you look;
  - information: what you know versus what the characters know;
  - time: when you learn it.

  Then each tool lesson can be forced by asking which variable it controls and what it cannot do.

### Chain
- **Misorder, `09_mise_en_scene`.**
  - Mise-en-scène is "everything in the frame", which includes lighting, set and blocking. Its natural place is right
    after 03 (framing): framing → mise-en-scène → camera movement → light → colour.
  - Placed after 08 (time), it is taught after light (05) and colour (06), which are themselves part of it.
  - 09's own 下一步 has to say 「画框内部到底摆了什么」, admitting it is going back.
- **Concept taught twice: editing.** It appears in 02 (montage, continuity) and again in 08 (ellipsis, cross-cutting,
  rhythm).
  - That is defensible, but 08 should say "editing, part 2: time".
  - Or move cross-cutting into 02 and leave 08 for suspense and the information gap.
- **Break, 12 → 13 → 14.** Production, VFX, then exhibition: an industrial chain, not a forced one.
  - 13's 下一步 is a bare 「下一步是什么？→」, the weakest seam in the track.
  - 14 merges "how you see it" with "AI generation" and with the handoff to series.
- **Proposed order:** 00 01 02 03 09 04 05 06 07 08 10 11 12 13 14 15 16 17 18. Only 09 moves; the next-step text
  needs re-seaming in 03, 04, 08, 09 and 10.

### Correctness
- These are correct:
  - persistence of vision is debunked in favour of phi and beta motion (Wertheimer 1912);
  - 24 fps arrived with sound;
  - *The Hobbit* ran at 48 fps and *Billy Lynn* at 120 fps;
  - the projector shutter flashes each frame 2–3 times.
- **(verify)** `15_tv_series_logic` on 《纸牌屋》 2013 as the binge turning point: correct as framed, and the lesson
  carefully separates HBO prestige TV from streaming binge-watching.
- **Imprecision, `02_montage_editing`.** It presents the Kuleshov experiment as settled fact and says the widget will
  「亲手复现这个实验」.
  - The original footage is lost and the evidence is mixed.
  - Prince & Hensley (1992) failed to replicate it.
  - Mobbs et al. (2006) and Barratt et al. (2016, *PLOS ONE*) found a real but modest effect.
  - Add one sentence, which makes it a better lesson about evidence. **(verify)** the citation details.

### Staleness
- `14_exhibition_future`: AI video is described generically (「Sora 一类系统」).
- It omits Veo 3 and Sora 2 (2025), which added synchronized sound, and the native vertical short-drama industry
  (竖屏短剧 / 微短剧). By 2024–25 China's micro-drama market rivalled its box office. **(verify)** the market figures.
  - That is the most important thing a Chinese reader would expect here, and it would be the perfect forced example
    of 「载体反塑语言」.
- There are no other dated claims.

### Widgets
These failures are about EPUB capture only:
- 02, 07, 08, 10, 12, 14 and 16 have no id'd range slider.
- In 04, slider `#w04-cam` only acts in the 「越轴」 scene. In the default scene it changes nothing, so a reader
  dragging it sees no effect. Disable it or hide it outside that scene.

### Teaching quality
- **Gendered pronoun for an unspecified person: 22 hits**, for example:
  - `00`: 「观众，怎么让他『再看一集』」;
  - `02`: 「观众的文化经验…限定他会补出什么」.
  - Use 观众 or 你 instead.
- No lesson has a self-check.
- There are many lists of film examples. The suspense lesson (08) would benefit from a worked "information-state
  table" (who knows what, and when).

### Overlaps
- `psychology/03_perception` and `04_attention` overlap with `film/01` and `film/03`. Psychology owns the mechanism;
  film should link to it.
- `music/07` and `film/07` overlap on rhythm and tempo. They are fine as they are.

### Gaps
- **短视频与竖屏剧.** Forced by 14 (the medium reshapes the language). Forces 15 (long-form as the opposite extreme).
- **纪录片与「真实」的操纵.** Forced by 11 ("真实" in front of the camera). Forces 12. It applies the engine to
  non-fiction.
- **动画.** Forced by 01 (if motion is made by the brain, why film anything?). Forces 02. It is optional.

### Verdict
**Update.** Move 09, re-seam 12 → 14, add the Kuleshov nuance, the short-video section and pronoun fixes. Effort: about
9 lessons touched plus 1 new.

---

## 3. `cooking` — 烹饪的逻辑 (40 lessons)

### Engine
- **Engine:** 「风味不在盘子里，是大脑用五味＋气味＋口腔触觉＋期待当场构建的多感官体验；烹饪就是操纵这场构建」.
- **Is it used?** Rigorously through 00–25. 03–07 derive "fire" as four faces: surface, interior, transfer and
  safety. 08–12 are the four knobs plus balance and pairing. 14–16 cover time and sequence. 19–25 are "the same
  engine, different answers".
- **The engine changes in two places.**
  - 26–31 (restaurant business) become "deliver the experience profitably".
  - 32–38 (supply chain) become "quality is capped before the back door".
  - Each part is internally well chained. Neither is derived from "flavour is constructed".
- **Better engine:** keep it for 00–25. State explicitly in 26 that a second engine starts there, the unit economics
  of perishable experience. Better still, move that part out (see the consolidation section).

### Chain
- **Strong, the best chain in the cluster.** The seams were checked for all 40: each 下一步 names `第 NN+1 课`, and
  the kit's `verify.js --structure-only` passes with 0 errors and 0 warnings.
- **Concepts taught twice, inside or across tracks:**
  - The expectation effect: Brochet and Plassmann appear in both `cooking/15` and `drinks/14`.
  - Menu engineering (the Kasavana–Smith matrix): in both `cooking/28` and `drinks/18`.
  - Queueing and utilisation (Kingman, ρ/(1−ρ)): in both `cooking/18` and `beverages/20`.
  - Consistency as a system: in both `cooking/17–18, 30` and `drinks/11, 21`.
- **Lessons that do not earn their place in a first-principles track.** 17 and 18 (Michelin criteria and
  operations) are institution-specific.
  - 18 earns its place because it teaches queueing and the brigade.
  - 17 could shrink to half a lesson folded into 16.
  - This is optional.

### Correctness: food safety (`07_food_safety`, read in full)
Every number checks against USDA-FSIS and FDA:

| Claim in the lesson | Check |
|---|---|
| poultry to 7 log: 60 °C ≈ 35 min, 63 °C ≈ 11 min, 66 °C ≈ 3 min, 70 °C ≈ 40 s, 74 °C seconds | matches the order of magnitude of the FSIS poultry table |
| beef to 6.5 log: 54–55 °C ≈ 2 h, 60 °C ≈ 12 min, 63 °C 3–4 min, 70 °C instant | matches FSIS Appendix A (130 °F 112 min, 140 °F 12 min, 145 °F 4 min, 158 °F 0 s) |
| ground meat to 71 °C (160 °F) | correct |
| danger zone 5–60 °C and the 2 h / 1 h rule | correct; the USDA zone is 4.4–60 °C |
| anisakis: −20 °C for 7 days, or −35 °C for 15 h | matches the FDA Fish and Fishery Products Hazards guidance |
| z ≈ 5–6 °C for Salmonella | correct |

`cooking_play` carries the right extra hazards:
- *B. cereus* in leftover rice (05);
- 米酵菌酸 in long-soaked wood-ear fungus, with a cap of 4 h cold soaking (11, 13);
- lectins in undercooked beans, including the warning that slow-cooker temperatures are worse (11, 13).

### Correctness: other claims
These are correct and honestly hedged:
- 「风味八成靠鼻子」 is debunked (`02`, citing Spence 2015);
- the restaurant-failure myth is corrected with Parsa et al. 2005 (`26`);
- the Wansink retractions are noted (`28`);
- the Oceana seafood-fraud rounds are dated (`37`).

### Staleness
- `17_michelin_criteria`: **(verify)** 「绿星（Green Star，2020–2026）…2026 年 5 月米其林宣布停发，改设…Mindful Voices」.
  I could not confirm this. If it was written from a real announcement, keep it.
- `17`: 「全球一星约三千家、二星约五百家，三星只有一百五十家上下（2025 年前后）」. These numbers are dated and fine.
- `18`, `30` and `38` say Noma 「2024 年底关门，此后转向实验室与限时驻店」. **(verify)** Noma's 2025–26 pop-ups.
- `27`: the China Cuisine Association figures for 2023 and 2024 are dated and fine. Refresh them when the 2026 report
  is out.

### Widgets
- 34 of 40 pages are clean.
- In `12_flavor_pairing`, the first slider `#w09-glu` changes nothing visible to the probe, and its ids still carry
  the old 09 prefix.
- `20_french` uses `#w17-canvas`. Its mouse failures are a stub artifact, but the stale prefix is real.
- 01, 16, 19 and 39 have no id'd slider, which affects EPUB only.

### Teaching quality
- **Gendered pronoun for an unspecified person: 19 hits**, for example:
  - `17`: 「评审员也是人，他的大脑」;
  - `18`: 「主厨就是作曲家——他设计一次」.
- Self-checks exist in only 3 of 40 lessons.
- 26–31 are already table-heavy, which is good.

### Overlaps

| `cooking` lesson | Overlaps with | Owner |
|---|---|---|
| `02` | `drinks/12`, `drinks/13` (retronasal smell) | cooking |
| `03` | `beverages/09` (roasting), `drinks/05` (malt) | cooking |
| `13` | `drinks/01`, `drinks/02` | cooking owns microbes in general; drinks owns ethanol fermentation |
| `15` | `drinks/14` (expectation) | cooking |
| `27–31` | `drinks/17–21`, `beverages/19–21` | one food-and-beverage business owner (see consolidation) |
| `26`, `27` | `economics/14_the_firm` | economics owns the theory |
| `31` (Yelp, Luca) | `economics/10_asymmetric_info` | economics owns the theory |

### Gaps
- **营养：吃进去之后.** The track never covers energy, protein, sugar or salt guidelines.
  - Forced by 39 ("why we cook" includes health).
  - It could also open a sibling track.
- **烘焙（面包/甜点）的化学.** Leavening, gluten development, sugar as a structure. Forced by 05 (gluten). Forces 06.
  - Baking is the classic first-principles kitchen subject, and it is missing in both cooking tracks except for
    `cooking_play/12` (flour).

### Verdict
**Keep (chain), update (scope).**
- Fix the pronouns, the stale widget ids and the Michelin and Noma checks.
- Decide whether 26–38 stay or move to a business track.
- Effort: about 6 lessons if they stay. Moving them is about 13 lessons of re-seaming.

---

## 4. `cooking_play` — 从零学会做饭 (practice track; 26 lessons, not 27)

### Fit with the parent
- **Engine:** 「菜谱是开环，做饭是闭环」 (goal = food state; sensor = senses plus a thermometer; small correction).
  It is a different engine from the parent's, but complementary: control theory over the parent's perception
  science. Every lesson derives its "right way" from what the loop needs. It is excellent.
- **Numbering after the parent's renumber.** The question was whether the practice track still matches the parent's
  numbering now that `cooking` has been renumbered to 40 lessons. **It does.**
  - All 226 links into `cooking/lessons/` resolve. The most-linked targets are 03, 06, 07, 08, 05, 09 and 04.
  - Every 「《烹饪的逻辑》第 NN 课《title》」 reference matches the parent's current h1. I checked them with a script:
    0 mismatches.
  - The kit's `verify.js --structure-only --dir all_lessons/cooking_play/lessons` reports 0 errors.
  - `cooking/lessons/index.html` and the master card both say 26 lessons.
- **Chain:** a clean chain from 00 to 07, then materials (08–14), flavourings (15–20) and hardware (21–25). Each
  part is forced by "the target depends on the material, the flavouring or the tool".
- **Duplication avoided well.** For example, 14 refers to the parent's smoke-point table instead of copying it.

### Correctness
Spot-checked: food safety (above), oil smoke points and FFA (14), and soaking times by thickness squared (13). No
errors found.

### Widgets
26/26 clean.

### Teaching quality
- Neutral pronouns.
- Self-checks in 6 of 26 lessons.
- The best practical writing in the cluster.

### Gaps
- **烘焙入门.** Forced by 12 (flour). Forces 19.
- **一周备餐与剩菜.** Forced by 20 (pantry) and 02 (the timeline). It closes the loop at the scale of a week.

### Verdict
**Keep.** It fits the parent. Effort: 0–2 lessons.

---

## 5. `drinks` — 酒的逻辑 (23 lessons)

### Engine
- **Engine:** 「一切含酒精的饮料都来自同一个反应（C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂）；家族差别＝糖从哪来 × 之后做了什么；品酒＝逆运算」.
- **Is it used?** Yes. It is used very well in 00–16: the production line and its inverse, tasting.
- **The engine changes in part 7 (17–22, running a bar),** and lesson 00 admits it: 「到了第七部分，引擎会再换」.
- **Better engine:** rebase it on beverages' engine (see the consolidation section): a drink is water plus 一小撮.
  The yeast *makes* the 小撮 (ethanol and aroma), distillation *takes water out*, oak *extracts*, blending *adds*.
  - Drinks' two variables are then special cases of beverages' 拿出来 / 加进去, plus a third method, 造出来.

### Chain
- **Misorder, `07_sparkling_fortified` before `08_distillation`.** Fortified wine is made by 「提前加入烈酒把酵母按死」,
  which uses a distilled spirit one lesson before distillation is taught.
  - Fix: swap the order to 07 distillation → 08 fortified and sparkling.
  - Or split 07: sparkling stays (it is pure fermentation), and fortified moves to 09 (spirits family) as "spirit
    added back to wine".
- **Double finale.**
  - `16_why_we_drink` is titled 「酒的逻辑（收官）」 and sits in 「第六部分 · 收官」. It says 「把全 16 课的推理链」 and
    「这十六课」, but there are 17 lessons in 00–16.
  - Then 17–22 continue, and 22 is 「全课收官」.
  - Retitle 16 as 「上半程收束」, or move its "why we drink" and health content to 22.
- **Concepts taught twice:**
  - Expectation (14) is also in `cooking/15`.
  - Menu engineering (18) is also in `cooking/28`.
  - Consistency and people (21) are also in `cooking/30`.
- **Proposed order:** 00 01 02 03 04 05 06 08(distillation) 07(sparkling, fortified) 09 … 15, 16 as a bridge,
  17–22.

### Correctness
- **Error, `drinks/08_distillation` (table and widget), `00_orientation` and `09`.** The phrases are
  「酒头 (heads) | 甲醇 (methanol)…| 弃掉——甲醇有毒」 and, in 00, 「掐头去尾（去掉有毒的甲醇酒头、留酒心）」.
  - The idea that methanol is concentrated in the heads and removed by cutting them is a known myth.
  - Methanol is miscible with water and comes over throughout the run. Its ratio to ethanol tends to *rise* in the
    tails.
  - The heads are cut mainly for acetaldehyde and ethyl acetate. Methanol risk is controlled by the raw material
    (pectin-rich fruit) and by specialised columns.
  - Sources:
    - Lachenmeier et al., *Molecules* 2021, on methanol mitigation in fruit spirits
      (https://pmc.ncbi.nlm.nih.gov/articles/PMC8125215);
    - homedistiller.org's summary of the fraction studies (https://homedistiller.org/wiki/index.php/Methanol);
    - Spirits & Distilling (https://www.spiritsanddistilling.com/why-methanol-is-such-a-potent-adversary-for-distillers).
  - The widget's "收酒头 → 安全度跌（甲醇）" model teaches the myth, so the widget needs fixing too.
- **Error (internal contradiction), `drinks/12_tasting_protocol` (twice) and `drinks/00_orientation`.** They say
  「风味八成靠鼻子」 and attribute it to 「烹饪课 02」.
  - `cooking/02` says the opposite: the figure 「查不到可靠的实验出处」 (Spence 2015).
  - `12` also says 「带宽差了几个数量级」, while `cooking/02` says 「约 80 倍（近两个数量级）」 in receptor types.
  - Align `drinks` with `cooking`.
- **(verify)** 「乙醇-水共沸 ~96 % vol」. The azeotrope is about 95.6 % by *mass*, which is about 97 % by volume.
  "About 96 %" is the usual figure for rectified spirit, so this is acceptable as an approximation. State which unit
  it is in.
- **Correct:**
  - about 51 % of the sugar's mass becomes ethanol;
  - ethanol boils at 78.37 °C;
  - sake reaches about 18–20 % vol;
  - the angels' share is about 2 % a year;
  - spirits do not mature in glass;
  - the Brochet 2001, Judgment of Paris 1976 and Plassmann 2008 (PNAS) studies are described correctly;
  - tears in the glass are a Marangoni effect.

### Health (`16`, `21`, `22`)
- The track says:
  - IARC Group 1 carcinogen;
  - 「没有已知的绝对安全饮用量」;
  - the "moderate red wine protects the heart" claim has been weakened by confounding (sick quitters).
- These are accurate and current: WHO/Europe 2023 and the US Surgeon General's 2025 advisory on alcohol and cancer.
- **Update:** the 2025–2030 Dietary Guidelines for Americans (published 2026-01-07) dropped the numeric limit of 1 or
  2 drinks a day. They still say to drink less. Sources:
  - https://www.brewersassociation.org/government-affairs-updates/2025-2030-dietary-guidelines-for-americans-published/
  - https://www.aasld.org/aasld-raises-concern-over-removal-evidence-based-alcohol-guidance-2025-2030-dietary-guidelines

  Add one sentence so the reader is not surprised that "the US guidelines don't give a number" while the evidence
  points to "no safe level".
- **Biggest health gap for a Chinese reader:** the track never explains ethanol metabolism. Missing are:
  - ADH and ALDH;
  - acetaldehyde, which IARC also classes as Group 1 when drunk with alcohol;
  - the ALDH2*2 variant behind 「喝酒脸红」, carried by roughly 30–40 % of East Asians and linked to a much higher
    oesophageal-cancer risk for those who drink. **(verify)** the exact prevalence.
  - This is a first-principles lesson the engine almost forces. It is 「那一个反应」 run backwards in the body.

### Widgets
- 18/23 clean.
- 00, 09, 12, 15 and 16 have no id'd slider, which affects EPUB only.
- `08`'s widget models the methanol myth (see above).

### Teaching quality
- **Gendered pronoun: 7 hits**, for example:
  - `21`: 「调酒师不是『倒酒的』——他同时是产品」;
  - `19`: 「客人一进门，你给他三种坐法」.
- No self-checks.

### Overlaps
Listed in the consolidation section.

### Gaps
- **身体里的那一个反应（代谢、脸红、宿醉、BAC）.** Forced by 16 (the health note). Forces 17 (responsible service needs
  it). It is the highest-value addition in the cluster.
- **中国白酒与黄酒.** White spirit is one row in 09. Forced by 06 (koji). Forces 08. 固态发酵 and 曲 are a distinct
  first-principles fork that a Chinese reader needs.

### Verdict
**Update.**
- Fix the methanol error (00, 08, 09 and the widget) and the 八成 contradiction (00, 12).
- Swap 07 and 08 and fix the double finale.
- Add the metabolism lesson and the 白酒 lesson.
- Fix the pronouns.
- Effort: about 8 lessons touched plus 2 new.
- See the consolidation section for the bar-business part.

---

## 6. `beverages` — 饮品的逻辑 (23 lessons, built 2026-10 with kit `tools/beverages_qa/`)

### Engine
- **Engine:** 「一杯饮品，主角是水；人回来要的是溶进去的那一小撮（一个让身体回来的分子、一份天生的甜、一团被记住的香与口感）；
  造出它只有两种手法——拿出来（萃取）与加进去（组装）；苦要学，甜天生」.
- **Is it used?** It is used and visible on every lesson:
  - the three-cell 被什么逼出 / 本课 / 逼出下一课 chain callout;
  - the orientation's part table states the forcing question for each part.
- This is the model track of the cluster.

### Chain
- 00 → 22 is clean, and every seam names the next lesson.
- **One weak link: 07 → 08 (tea to coffee).** It is forced by contrast ("the other caffeine plant is the opposite:
  flavour is made by fire, not by the leaf"). That is acceptable.
- No misorders found.

### Correctness
Caffeine (`02`, read in full) is careful and well sourced:
- EFSA 2015: 400 mg a day and 200 mg a dose for adults; 200 mg in pregnancy; 3 mg/kg for children;
- half-life 4–5 h, about 15 h late in pregnancy, and longer on oral contraceptives;
- CYP1A2 does about 95 % of the clearance;
- about 1.2 g can be toxic (FDA);
- Drake 2013 on sleep.

Water: EFSA 2.0 / 2.5 L total water a day; the Chinese 2022 guideline of 1500 / 1700 mL; GB 5749 TDS ≤ 1000 mg/L;
Killer 2014 showing coffee hydrates. Added sugar: the Chinese 2022 guideline of ≤ 50 g, better ≤ 25 g. All correct.

**(verify)** `02` table: 「FDA 说 400 mg 约是两到三杯 12 盎司的咖啡」. The FDA consumer page I remember says "about four or
five cups of coffee" (8-oz cups). That is consistent in milligrams but phrased differently, so check the current FDA
wording.

### Staleness
Prices and company facts are explicitly dated (界面 2022, 36氪 2025, 澎湃 2025-02, 瑞幸 2024 annual report). That is
good practice. Things to refresh:
- **Starbucks China.** **(verify)** the Boyu deal: a majority stake was sold to Boyu Capital (announced November
  2025), and some drink prices were cut in 2025. The 「30 元的星巴克拿铁」 anchor (2022-02) should get a 2025–26 check.
- **Mixue.** It listed in Hong Kong in March 2025. **(verify)** whether `19` cites pre-IPO figures.

### Widgets
- 23/23 clean.
- The kit oracles exist in `tools/beverages_qa/verify.js`.

### Teaching quality
- Neutral pronouns.
- There are no 小测 per se, but every widget has a "先试…你会看到…" prompt.
- Dense lessons are tabled.

### Gaps
- **乳与植物奶的营养与过敏（乳糖不耐）.** Forced by 11 (milk into the cup). Forces 12. It is very relevant in China, where
  most adults are lactase non-persistent.
- **酒精作为「第三种手法」的桥.** Forced by 22. It forces `drinks/00`. See the consolidation section.

### Verdict
**Keep.** It needs only the small refresh above. Effort: about 2 lessons.

---

## 7. `travel` — 旅行的逻辑 (22 lessons)

### Engine
- **Engine:** 「旅行业就是把跨越距离的代价（时间、金钱、风险、不确定性、不舒服）一层层攻克；硬核线＋体验线；越往高端，卖的越不是位移」.
- **Is it used?** Well in 00–08.
- **09–19 become a hotel-industry course.** Lessons 14–16 are company profiles of Marriott and Hilton, Hyatt, and
  IHG, Accor and the Chinese chains. They are catalogue rather than derivation.
- **Better engine:** keep "cost of distance", but name the two economic primitives that do most of the work across
  airlines and hotels:
  - **perishable inventory with high fixed cost**, which gives yield management;
  - **trust in something not seen**, which gives brands, reviews and loyalty.

  These are already in 03, 07, 09 and 10. Making them the engine lets 14–16 shrink into one comparative lesson.

### Chain
- **Misorder, `20_running_an_airline`.** It sits after the 10 hotel lessons, although all its prerequisites are 03–06
  (yield, network, airport, safety).
  - It is a natural capstone of the airline half. Move it to follow 06, as 07.
  - The present 19 → 20 seam (「酒店…有一个量级更残酷的孪生兄弟」) is a parallel, not a forcing.
- **Lessons that do not earn their place.** 14, 15 and 16 are three "brand comparison" lessons.
  - Merge them into one: 「同一台机器的四种拧法：规模、精品、经济特许、中国」.
  - That keeps the derivation and cuts the most stale-prone material.
- **Concept taught twice.** Yield management is the core of 03 and again of 09.
  - 09 says so itself (「和航空一模一样」), which is fine as a deliberate reuse.
  - Shorten 09 to "the differences: overbooking, length-of-stay, rate fences".
- **Proposed order:** 00 01 02 03 04 05 06 20 07 08 09 10 11 12 13 (14+15+16) 17 18 19 21, which is 20 lessons.

### Correctness
- 01 on lift is correct: the equal-transit fallacy is debunked, and Newton and Bernoulli are presented as one
  phenomenon.
- 10 and 13 are correct: OTA commission of 15–25 %, and loyalty points carried as a liability.
- 16 is correct: Choice's hostile bid for Wyndham was abandoned in 2024.
- **(verify)** 「一张跨国机票常常只要几百块，比同距离的火车票还便宜」 (`02` and `03`).
  - It is true for some low-cost-carrier routes, but it is presented as the norm.
  - For Chinese domestic routes under about 800 km, high-speed rail is usually comparable or cheaper.
  - Soften it to 「有时」 and add an HSR comparison. China's HSR is entirely absent from the track (0 mentions of 高铁).

### Staleness
- **`14_groups_marriott_hilton`, `15`, `00` and the index:** 「Bonvoy / Hilton Honors，各近 2 亿会员」 and 「Bonvoy，约 2
  亿会员（最大）」.
  - In February 2025 Marriott reported 228 M members and Hilton 210 M. Both are above 2 亿, and Skift projected that
    Hilton could pass Marriott in 2026.
  - Source: https://skift.com/2025/02/26/hotel-loyalty-race-marriott-leads-hilton-is-gaining-fast-see-the-top-13-programs/
  - Change the text to 「各 2 亿以上」.
- **`15_group_hyatt`.** The acquisition timeline ends with The Standard (2024).
  - It is missing **Playa Hotels & Resorts**, about $2.6 B, closed 2025-06-17. Hyatt agreed to sell the real estate
    to Tortuga for $2.0 B, which reinforces the lesson's "asset-light, top-heavy" thesis.
  - Sources: https://newsroom.hyatt.com/2025-june-17-playahotelsandresortsacquisition;
    https://www.sec.gov/Archives/edgar/data/0001468174/000110465925063796/tm2519402d1_ex99-2.htm
  - Also check the Hyatt Select brand. **(verify)**
- **`14`.** 「万豪约 30 多个品牌、量级在九千家门店」. **(verify)** this against the latest 10-K, since property counts
  passed 9,000 years ago.
- **`21`.** The future section is fine as hedged. It could note that Boom's XB-1 went supersonic in January 2025 and
  that eVTOL type certification arrived in China (EHang, 2023–25). **(verify)**
- **Visas, prices and airline rules.**
  - There are no visa claims at all (0 mentions of 签证 or 免签), so nothing is stale there.
  - Prices are illustrative (¥).
  - The bigger issue is the gap: China's unilateral and transit visa-free expansion in 2024–25 is a major travel
    fact the track never covers.

### Widgets
- 17/22 clean.
- 07, 15, 16, 18 and 21 have no id'd slider, which affects EPUB only.

### Teaching quality
- **Gendered pronoun: 7 hits**, for example:
  - `11`: 「客人这趟想省，给他中端线」;
  - `13`: 「再把他锁住」.
- No self-checks.
- 14–16 are walls of company facts.

### Overlaps

| `travel` lesson | Overlaps with | Owner |
|---|---|---|
| `08` (peak-end rule, experience versus having) | `psychology/15_experience_memory` | psychology owns the mechanism; travel applies it |
| `07`, `10` (information asymmetry, trust) | `economics/10_asymmetric_info` | economics owns it |
| `03`, `09` (price discrimination, yield) | `economics/02_margin`, `economics/11_market_power` | economics owns the theory |
| `17–19` (hotel operations) | `cooking/18`, `cooking/30` (operations, people systems) | — |

### Gaps
- **地面：铁路与高铁.** Forced by 02 (the economics of speed versus altitude). Forces 03. Under about 800 km, rail beats
  air on door-to-door time, and in China this is the everyday choice.
- **边境：签证、护照与免签.** Forced by 07 (trust at a distance, at the scale of a state). Forces 08. Each state solves
  "can I trust this stranger?" with documents.
- **旅行者这一侧：规划与预算.** Forced by 08. Forces 09. Today the track is entirely seller-side.

### Verdict
**Update.**
- Move 20 and merge 14–16.
- Refresh the loyalty and Hyatt facts, soften the airfare-versus-train claim and fix the pronouns.
- Add the rail and visa lessons.
- Effort: about 8 lessons touched (00, 03, 09, 14, 15, 16, 19, 20) plus 2 new. The net change in length is about 0.

---

## Cluster: consolidation, overlaps and reading order

### A. `drinks` versus `beverages`: one subject or two?

**Verdict: keep the split (alcohol versus everything else), but share one engine and one business owner.**

**Reasons to keep two tracks:**
- Alcohol has its own production chain: fermentation → distillation → oak → blending.
- It has its own inverse, tasting.
- It carries the health and legal weight of a carcinogen and an intoxicant.

Merging would give a 40-lesson track with two audiences. Beverages' own orientation already defines the boundary:
「这门课讲的是街上不含酒精的那些杯子…《酒的逻辑》讲发酵出来的那些杯子和酒吧的账」.

**Is the engine shared?** Not yet. The two are stated independently:
- **drinks:** 「同一个反应 × 糖从哪来 × 之后做了什么；品酒＝逆运算」;
- **beverages:** 「水＋那一小撮；拿出来 / 加进去；苦要学，甜天生」.

They are compatible. Proposed shared engine for both: **「一杯＝水＋一小撮；一小撮有三种来法——从植物里拿出来（萃取）、往水里加进去（组装）、
让微生物造出来（发酵）」.** Then:
- distillation is 「把水拿走」;
- oak is 「从木头里拿出来」;
- blending is 「加进去」;
- ethanol is simply the one 小撮 that is also a drug and a carcinogen. Here it parallels caffeine in `beverages/02`.

**File-pair overlap list:**

| `drinks` | `beverages` | Overlap | Owner / action |
|---|---|---|---|
| 00_orientation | 00_orientation | both open with "what is actually in the glass" (vodka = ethanol + water; a drink = water + 一小撮) | restate drinks/00 in beverages' terms and link |
| 01_one_reaction, 02_fermentation_flavor | 05_six_teas (tea "fermentation" is enzymatic, not microbial), 16_milk_tea | already cross-linked from beverages to drinks/01 | drinks owns microbial fermentation |
| 07_sparkling_fortified (CO₂) | 15_bubbles (Henry's law, carbonic acid, the prickle) | beverages teaches the physics; drinks 07 does not link to it | beverages owns the CO₂ physics; drinks/07 should link |
| 10_oak_aging (extraction from wood) | 04_extraction (extraction order) | the same diffusion and extraction physics | beverages/04 owns it; drinks/10 should cite it |
| 12_tasting_protocol, 13_aroma_wheel | 07_tea_quality, 10_brewing_coffee (sensory reading) | sensory method | cooking/02 owns the mechanism; drinks owns the formal protocol |
| 15_pairing | 14_sour_balance (sugar–acid ratio) | balance | cooking/11 owns it |
| 16_why_we_drink | 22_why_we_drink | **same file name, same role**: a finale with "why we drink" and the health account | keep both; cross-link the health accounting (caffeine and ethanol as the two drugs of the street) |
| 17_bar_economics | 19_cup_economics | already contrasted: seat × time versus throughput | see B |
| 18_drink_menu | — (cooking/28) | menu engineering, taught twice | cooking/28 owns it |
| 21_people_consistency | 20_throughput (standardisation) | standardisation and consistency | see B |

**Proposed structure:**
- Read `beverages` first, as the general theory of the cup.
- Rebase `drinks` on the shared engine: change 00, then 01–02 as "the third method".
- Drinks' bar-business part shrinks (see B).
- Add the metabolism lesson to `drinks`, the counterpart of `beverages/02`'s caffeine pharmacology.

### B. Food-and-beverage business, taught three times
These lessons share their machinery: unit economics, menu engineering, queueing, consistency and people, location and
format, demand.
- `cooking` 26–31 (6 lessons);
- `drinks` 17–22 (6 lessons);
- `beverages` 19–21 (3 lessons).

There are two options.
1. **Lighter, recommended.** `cooking` 26–31 becomes the owner.
   - `drinks` 17–22 shrinks to about 3 bar-specific lessons, each linking to cooking for the shared tool: the room
     as a machine, seat × time, and responsible service.
   - `beverages` 19–21 stays, because the throughput economics of takeaway is genuinely different and it is
     well-built.
   - Saves about 3 lessons and removes the duplicate menu-engineering and consistency teaching.
2. **Heavier.** Spin out a new chain, 「餐饮生意的逻辑」, from `cooking` 26–38, `drinks` 17–22 and `beverages` 19–21. That
   is about 20 lessons on the `econ_qa` kit pattern.
   - Its engine: 「易逝的体验＋高固定成本＋可复制性」.
   - This ends the engine change mid-track in both cooking and drinks.
   - It is the cleanest result, but costs about 25 lessons of work.

### C. `cooking` versus `cooking_play`
They fit. The numbering matches after the renumber: 0 broken links and 0 title mismatches. Keep both. Practice comes
first.

### D. Cross-track errors caused by drift
- 「风味八成靠鼻子」 is debunked in `cooking/00` and `cooking/02`, but asserted in `drinks/00` and `drinks/12`, which
  cite cooking as their source.
- The expectation studies (Brochet, Plassmann) are taught in full twice, in `cooking/15` and `drinks/14`. Keep
  `cooking/15` as the owner. Drinks keeps only the wine-specific evidence (Judgment of Paris, blind tasting).
- Queueing is taught twice: Kingman in `cooking/18` and in `beverages/20`. Keep both, but link the second to the first.

### E. Reading order across the cluster
1. `cooking_play` 00–07: you can cook, and you have the closed-loop engine.
2. `cooking` 00–13: flavour is constructed; fire, the four knobs, balance, fermentation.
3. `beverages` 00–18: the general theory of the cup. It uses cooking/02 and cooking/03.
4. `drinks` 00–16: the third method, fermentation, and the drug ethanol. It uses cooking/02, 11 and 13.
5. `cooking` 14–25: the meal, fine dining and world cuisines. It pairs with `drinks/15` (pairing).
6. Business: `cooking` 26–31, then `beverages` 19–21, then `drinks` 17–22. Then supply, `cooking` 32–39.
7. `cooking_play` 08–25 can be read in parallel with steps 2–5, as reference.

The other three tracks are independent:
- `music` before `film`: film/07 sound reuses music's tension.
- `travel` after `psychology/15` and `economics/10`, which own peak-end and asymmetric information.

---

## Top 10 changes, ranked by educational value per unit of effort

| # | Change | Value | Effort |
|---|---|---|---|
| 1 | Fix the methanol-in-the-heads myth: `drinks/08` table and widget, `drinks/00`, `drinks/09` | removes a safety-relevant falsehood | 3 lessons |
| 2 | Remove 「风味八成靠鼻子」 from `drinks/00` and `drinks/12`; align with `cooking/02` | fixes a cross-track contradiction | 2 lessons, a few lines |
| 3 | Add a `drinks` lesson on ethanol metabolism (ADH/ALDH, acetaldehyde, ALDH2 flush, BAC, hangover) and a line on the 2026 US guidelines | the biggest health gap; directly relevant to Chinese readers | 1 new + 1 line in 16 |
| 4 | Finish the `music` audio overhaul for 07 (scores already pass) and port the 07–12 widgets to `MusicPlayer.audioContext()` | ends the two-speed track; fixes silent widgets on iOS | 6 lessons |
| 5 | Swap `drinks` 07 and 08; demote `drinks/16` to a bridge; fix 「全 16 课」 | fixes a misorder and a double finale | 3 lessons, re-seaming |
| 6 | `travel`: move 20 after 06; merge 14–16 into one lesson; refresh the loyalty figures (above 2 亿) and add Playa | fixes a misorder, cuts the most stale-prone catalogue | 5 lessons |
| 7 | Gendered-pronoun sweep: film 22, cooking 19, drinks 7, travel 7 | house rule | about 55 sentences across 4 tracks |
| 8 | `film`: move 09 (mise-en-scène) after 03; add the Kuleshov evidence caveat; add 竖屏短剧 to 14 | fixes a misorder and an evidence nuance; adds the most relevant current example | 5 lessons |
| 9 | Make `cooking/28` the owner of menu engineering and `cooking/15` the owner of expectation; cut `drinks/18` and `drinks/14` down to wine-specific deltas plus links (consolidation option B1) | removes teaching things twice | 2–4 lessons |
| 10 | `music`: fix 「第 13 课」 in 11 and the `w11-` ids in 12; add the expectation-science paragraph (Blood & Zatorre, Salimpoor, Huron) to 00 | grounds the engine in evidence | 3 lessons |

Next in line:
- add `travel` lessons on rail and on visas;
- add a `film` lesson on short video;
- add 白酒 and 黄酒 to `drinks`;
- add baking to `cooking`;
- add id'd first sliders for the EPUB builder (about 30 pages).

## Verdicts

| Track | Verdict | Effort (lessons) |
|---|---|---|
| music | update: finish the overhaul for 07–12, the index and the expectation science | about 8 + 1 new |
| film | update: reorder 09, re-seam 12–14, pronouns, short video | about 9 + 1 new |
| cooking | keep (chain); decide on the scope of 26–38 | about 6, or about 13 if 26–38 move |
| cooking_play | keep: fits the parent, numbering verified | 0–2 |
| drinks | update: methanol, 八成, 07/08, double finale, metabolism, 白酒, slim the bar part | about 8 + 2 new |
| beverages | keep: the model track; small refresh | about 2 |
| travel | update: move 20, merge 14–16, refresh, rail and visas | about 8 + 2 new |
