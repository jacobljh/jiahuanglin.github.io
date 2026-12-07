# Audit report: mind and behaviour cluster (2026-12-06)

Tracks: `psychology` (28), `psychology_play` (8, not 9: files 00–07), `computational_mind` (13), `criminal_psychology` (16),
`reconnaissance` (18), `training` (16).

Method: extracted the visible text of every lesson; read in full the orientation of every track, `psychology/14`, `psychology/00`,
`computational_mind/08`, `criminal_psychology/05`, and most of `criminal_psychology/02`, `03`, `08`, `09`, `13` plus `reconnaissance/00`,
`11`, `13`, `14`, `16`; read the forced-by / forces strip (or the 上一课 / 下一步 lines) of every lesson; grep-checked named findings,
numbers and cross-references across all six tracks; ran `dom_probe.js` per track (results in each §5). Quotes are verbatim from the
lesson text. Items I could not source are marked **(verify)**.

Headline: `psychology` and `psychology_play` are the best-built tracks in the cluster (graded A–D evidence badges, a kit, two
review waves), and they handle every replication-crisis item correctly. The four older tracks have no evidence grading and almost
no citations (`training` has zero author names or years in 16 lessons). `criminal_psychology` presents three findings more
confidently than the evidence allows, and one of them contradicts `psychology/05`. `computational_mind` was written against the
old 20-lesson psychology and now points at lessons that no longer say what it claims.

---

## 1. psychology (28) · 心理学 · The Constructed Mind

**1. Engine.** 「心智是一台有边界的推断机器 … 只要问五个问题——它在猜什么（先验与证据）、拿什么打分（价值）、为省力做了什么取舍（成本）、
按什么误差更新（学习）、旁边还有谁在一起猜（他人）」 (00). It is stated, it is used (every lesson ends with 回到主线 and maps itself
onto the five questions, and 27 closes the five lines in a table), and it is a good engine. One point: the five questions answer
*how* the machine works, but no lesson asks *why its priors are what they are*. Evolution is the missing premise
(see Gaps).

**2. Chain.** It is clean and explicit (被什么逼出 / 逼出下一课 on every lesson). The breaks are seams left by the 2026-10-14
insertion of eight lessons:
- `08_noise → 09_emotion`: 08's forces-line reads 「「够用」「更好」总得有个打分的标准——算力有限的机器，是按什么给自己的猜测打分的？」.
  「够用」 is 06's question; 08 is about noise. The baton was carried over from the old 06→07 seam. Rewrite it to start from
  noise, for example: "noise and bias are both measured against a target, so what sets the target?"
- `15_experience_memory → 16_development`: 「这套学习系统不是出厂就调好的」 follows 12–14 (learning), not 15 (experienced vs remembered).
  It needs a one-line bridge from 15.
- `11_hardware` arrives after 03–10 have already used retina, interoception and pain signals. This is defensible, since the
  baton forces it ("value needs a physical implementation"), but readers meet brain parts before the hardware lesson.
  Optional: move 11 to sit after 02.
- `19_ideal_partner` only weakly earns its place. It is a third instance of "self-report ≠ behaviour" (after 18 and 23).
  Keep it, but say so in 19's opening.

**3. Correctness.** Spot checks matched the sources: ego depletion (14: Hagger 2016 d = 0.04, Vohs 2021 d = 0.06, D),
glucose (D), incidental anchoring (06: Many Labs 2 d = 0.04, D), Bargh elderly priming (06, D), Stanford prison (17, D),
Milgram (behaviour B, "blind obedience" C), stereotype threat (17: lab C, "explains gaps" D), marshmallow (14/16), power pose
hormones, pen-in-mouth, hungry judges, Genovese "38 witnesses" (corrected) and 5-HTTLPR (D). **No lesson presents a failed
finding as settled.** No errors found.

**4. Staleness.** It is light. 16 cites 「2026 年的 ManyBabies 2 预印本」 and 22 cites 「Chen 等 2025，预印本」, so re-check them
when published **(verify)**. 17 cites the stereotype-threat replication as 「目前仍是预印本」 **(verify)**: the lead's notes do not
name it.

**5. Widgets.** `dom_probe` results are in the Appendix. The kit already checks every widget number against the prose (kpi.js,
layout.js), and STATE.md shows lead QA on all 28.

**6. Teaching quality.**
- **Density.** Lessons are ~28–33k characters, and the body text carries study minutiae: for example 14 gives
  「205 名成年人（66% 是女性，18–55 岁，平均约 25 岁，73% 是大学生）」 and a note that 205 × 7 × 7 does not match 10,558.
  A first-principles learner loses the derivation under sample descriptions. Move demographics, CIs and erratum notes into the
  existing 研究小注 boxes and keep one number per claim in the body.
- Pronouns are neutral: only 6 singular 他, all false positives (排他性, 他评).
- Terms are glossed on first use (the kit did a gloss pass).

**7. Overlaps.**
- With `computational_mind` and `criminal_psychology`: see Cluster §B.
- With `philosophy` 09–11 (mind–body, other minds, free will): psychology 04/23 defer correctly.
- With `anthropology` (22 ↔ kinship lesson): defers correctly.
- With `regimes` 01 (obedience): linked from 17.
- Psychology should own memory, biases, noise, obedience and replication.

**8. Gaps.**
- **演化：这台机器为什么长成这样.** Forced by 02 ("we can weigh evidence; but where do the priors come from?"). It forces 03
  (perception as inference with evolved priors). It would also host the evolutionary-psychology replication caveats.
- **压力与身体** (stress, HPA axis, allostasis). Forced by 10 (pain is a danger estimate; what about chronic threat?). It forces
  11 (the body's energy budget). Today this sits partly in `psychology_play/04` and `07`.

**9. Verdict: keep.** Fix the 08→09 and 15→16 seams and move study minutiae out of the body text. Effort: ~3 lessons for the
seams, plus an optional density pass over the 28.

---

## 2. psychology_play (8) · 《从零学会用脑》

**Fit.** Good. Each lesson is one evidence-graded technique plus a 本周实验 (n-of-1 test), and the chain runs
method → memory → calibration → decisions → sleep → habits → motivation → emotion regulation. The badges and bets follow the
parent's rules, and the spine links into it (00→07 回归均值, 03→08 噪声, 05→14 自控).

**Correctness / staleness.**
- `01_retrieval_spacing`: the feedback-timing row cites 「ManyClasses 1（预印本摘要）」 and grades it **A** while saying
  「这个 A 只靠这一份预印本」. There are two problems.
  - The study is published: Fyfe et al. 2021, *Advances in Methods and Practices in Psychological Science* 4(3).
  - Grading a single study A breaks the series' own legend, which reserves A for 「多个独立团队 … 或大型重复/元分析一致」.
    Re-cite it and grade it B ("one large multi-site study").
- `04_sleep`: spot-checked Czeisler 1999 (24.18 h), Duffy 2011 (24.15 h) and Gardiner 2023 (caffeine ≥ 8.8 h). All are fine.

**Widgets.** See the Appendix.

**Verdict: keep.** One fix in lesson 01. Note for the master card: the brief lists 9 lessons; there are 8, and the index says
「8 课」 correctly.

---

## 3. computational_mind (13) · 计算心智

**1. Engine.** 「大脑持有一个内部「生成模型」，不断用它预测感官输入，并通过最小化「预测误差」来推断世界」, with three corollaries:
感知 = 推断, 学习 = 更新模型, 行动 = 让预测成真. It is stated and used: every lesson returns to prediction error and adds an
"ML mirror". It is the right engine for a bridge course. The weakness is that the engine is treated as true, where the
psychology track treats it as a graded hypothesis. 00 even says 「多巴胺正是这个误差信号」, while `psychology/12` grades
「多巴胺只是误差」 C.

**2. Chain.** The chain is coherent (each lesson opens with 上一课把我们逼到这里). Problems:
- `08_language_llm → 09_consciousness` is a rhetorical jump. "LLMs lack experience" is not a problem 08 leaves open; 08 argued
  capabilities.
- `09 → 10` is weak: 「就算意识的机制远未定论 … 已经能拿来读懂、甚至改写大脑了」.
- `10 → 11` is odd: 10 promises 「针对性的干预（下一课会谈「读/写」的可能）」 for depression and anxiety, but 11 is about
  decoding and motor BCI, not intervention.
- A better order puts the consciousness lesson last, before the 12 wrap-up:
  00 · 01 · 02 · 03 · 04 · 05 · 06 · 07 · 08 · 10 (psychiatry, forced by "the same parameters can go wrong") · 11 (decoding) ·
  09 (consciousness, "what decoding cannot read") · 12.

**3. Correctness: errors (stale cross-references into the rewritten psychology track).**
- `00_orientation`: 「实现层是神经元（入门课第 02 课已打开过）」. `psychology/02` is 「证据怎么称重」; neurons are `psychology/11`.
- `10_computational_psychiatry`: 「这与第 06 课心理学讲过的「习得性无助」是同一回事」. The psychology track never mentions
  learned helplessness, and `psychology/06` is thinking biases. The theory was also revised by its own authors: Maier &
  Seligman 2016, *Psychological Review* 123:349, argue that passivity is the default and that control is what gets learned.
  「同一回事」 overstates it.
- `05_model_based`: 「这正是心理学入门课第 06 课讲的「系统 1（快、自动、直觉）/ 系统 2（慢、费力、推理）」的计算版」.
  `psychology/06` now presents dual-process theory critically (De Neys 2023, 「没有找到排他性的坚实依据」). The model-free =
  System 1 / model-based = System 2 mapping is itself only a loose analogy (Kool, Cushman & Gershman 2018). Rewrite as "an
  analogy the psychology track questions".
- `08_language_llm`: 「它的训练目标，从头到尾只有一个：给定前面的一串文字，预测下一个 token」. This has been wrong since
  instruction tuning and RLHF (Ouyang et al. 2022), and more so since 2025 RL on verifiable rewards (DeepSeek-R1, Jan 2025).
  Pretraining is next-token prediction; deployed models are not trained on that objective alone. The site's own `rl_for_llms`
  track covers this.
- `08`: the four 「缺稳定的世界模型 / 缺因果理解 …」 bullets are presented as facts. Probing work (for example Li et al. 2023,
  Othello-GPT) makes "no world model" a live controversy, not a settled gap. Grade it contested.

**4. Staleness (Dec 2026).**
- `08` omits the main empirical bridge: LLM activations predict human language-cortex responses (Schrimpf et al. 2021 *PNAS*;
  Caucheteux & King 2022; Goldstein et al. 2022 *Nat Neurosci*). This is the strongest evidence for the lesson's own thesis.
- `09_consciousness`: 「2023 年一封由上百名研究者联署的公开信直接称 IIT 为「未经检验的 (unfalsifiable)、伪科学」」.
  - The letter (124 signatories, Sept 2023) has since become a Nature Neuroscience Comment, "What makes a theory of
    consciousness unscientific?" (Klincewicz et al., 28(4):689–693, April 2025).
  - 「未经检验的」 mistranslates *unfalsifiable* (不可证伪). The Comment's claim is "untestable in principle".
  - The lesson also lacks the biggest result in the area: the COGITATE adversarial collaboration (Cogitate Consortium, *Nature*,
    April 2025), which tested IIT against global workspace and challenged key predictions of both.
- `11_neural_decoding`: the BCI section stops at cursor and arm control (BrainGate). It omits speech neuroprostheses:
  Willett et al. 2023 *Nature* (~62 words/min); Metzger et al. 2023 *Nature*; Card et al. 2024 *NEJM* (~97.5% word accuracy).
  Its claim 「跨人几乎不通用」 is softening with shared-subject decoders (MindEye2 2024) **(verify)**.
- `07_brain_vs_nets`: 「大型视觉网络往往要上百万张标注图才学到可比的识别」 ignores self-supervised and few-shot foundation models.
  Reword it as "pretraining data".

**5. Widgets.** See the Appendix. Content check: the `08` bigram predictor teaches "generation = repeated next-token
sampling" well, but it also reinforces the outdated "LLM = bigram statistics" picture. Add a caption saying real models condition
on the whole context.

**6. Teaching quality.**
- No evidence badges. Claims are flagged with prose such as 「诚实 · IIT 争议极大」 instead, which is inconsistent with the parent
  track.
- 00 says 「默认你读过入门课、且对概率与机器学习不陌生」 but never names the prerequisite lessons (`math` probability,
  `reinforcement_learning` 05, `generative_continuous`).
- Pronoun use is fine.

**7. Overlaps.** See Cluster §B. On the tech side:
- `05_model_based` ↔ `world_models/08_imagination_dreamer`, `09_planning_mpc_muzero`.
- `02_predictive_coding` ↔ `world_models/02_partial_observability_beliefs`, `03_predictive_latent_state`.
- `04_rl_dopamine` ↔ `reinforcement_learning/05_value_based`.
- `07_brain_vs_nets` ↔ `interview_questions/deep_learning/01_backprop.html`.
- `08_language_llm` ↔ `llm_from_scratch`, `interview_questions/deep_learning/04_attention.html`.
- `03_free_energy` (ELBO) ↔ `generative_continuous`.
- The track links to `generative_continuous` (11×), `llm_from_scratch` (8×) and `reinforcement_learning` (6×), but **never to
  `world_models`**, even though 05 is titled 「无模型、有模型与世界模型」.

**8. Gaps.** Lessons to add:
- **Efficient coding / information** (Barlow): forced by 01 (what does a good representation compress?); forces 02.
- **Bayesian decision theory**: forced by 04 (value), forces 05 (when to plan).
- An "LLM–brain alignment" section inside 08.

**9. Verdict: re-chain as the bridge track; do not merge into psychology.** Psychology is already 28 evidence-graded lessons with
no equations. This track's unique value is the maths plus the ML mirror, so it should hand off to `world_models`,
`reinforcement_learning` and `deep_learning`. The re-chain should:
- add the A–D badges from `tools/psy_qa`;
- cut the lessons that duplicate psychology (09 consciousness can shrink to a section; 10 should lean on `psychology/25`);
- fix the three stale cross-references;
- update 08, 09 and 11.

Effort: 13 lessons touched; minimum viable is 5 (00, 05, 08, 09, 10, 11).

---

## 4. criminal_psychology (16) · 犯罪心理学的逻辑

**1. Engine.** 「把恶翻译成行为——但翻译不是宽恕」 plus 「人心是靠不住的仪器」 plus 「在神话前踩刹车」 (00). These are a stance and
three refrains, not an engine you can derive from. Profiling (05), lie detection (09), risk assessment (13) and eyewitness
identification (08) actually rest on one derivable engine that the track borrows from `reconnaissance/02–03` without teaching
it:

> **every step of a case is a noisy test of a rare event; what it says depends on the base rate, the test's discrimination
> (d′), and a threshold that the law chooses by pricing false positives against false negatives.**

State that as the engine in 00 and teach it in a lesson of its own (see Gaps). "Understanding ↔ blame" then becomes the
threshold question, not a separate theme.

**2. Chain.**
- The forced-chain prose exists, but 00 numbers its chain 1–16 against files 00–15 (「4精神变态」 is file 03,
  「6侧写」 is file 05). That is confusing; renumber the list to match the files.
- Misorder: 05 (profiling) and 13 (risk) rely on Bayes, base rates and SDT, which are taught only in `reconnaissance` 02–03.
  Inside this track the concept is used before it is taught.
- `06 → 07` internal contradiction: 06 says the confession probability 「与他是否真的有罪毫无关系」, while 07's widget says
  「真凶（本就更可能认 …）」. The accurate statement is that guilt raises confession probability, and pressure raises it for
  innocent people too.
- `11_insanity` and `12_jury` are US-only (M'Naghten, NGRI, GBMI, juries) for a Chinese-language readership. China's
  《刑法》第 18 条 (criminal responsibility of people with mental illness) and its mixed-tribunal system get no line.

**3. Correctness: errors.**
- **`03_psychopathy`**: 「循证研究显示精神障碍患者施暴比例并不显著高于常人（风险主要与物质滥用相关）」. This is wrong for severe
  mental illness. Fazel et al. 2009 (*PLoS Med* 6:e1000120, schizophrenia and violence, 20 studies) found an elevated risk even
  without substance abuse (OR ≈ 2) and much higher with it (OR ≈ 9). What is true is that absolute risk is low, the population
  attributable fraction is small, and patients are more often victims than perpetrators.
- **`08_eyewitness_memory`**: 「大量研究表明，在真实办案条件下，目击者的自信程度与其准确程度之间的相关性很弱——高度自信的证人，
  可能全错」, and the myth box says 「自信与准确的相关很弱」. This is the pre-2017 view. Wixted & Wells 2017 (*PSPI* 18:10–65)
  show that **initial** confidence under pristine conditions (fair lineup, double-blind, immediate confidence record) is highly
  diagnostic; only later, contaminated confidence is not. `psychology/05` already says this (「「信心与准确无关」说过头了」) and
  links to this lesson. The two tracks contradict each other.
- **`02_roots_of_crime`**: the MAOA × maltreatment interaction (Caspi 2002) is presented as settled: 「它是基因-环境交互的教科书
  案例——没有那把环境钥匙，锁不会转」. Its replication record is mixed:
  - Haberstick et al. 2014 (*Biol Psychiatry*, Add Health, 3,356 White and 960 Black males) found no moderation.
  - Meta-analyses find a small effect in males only.
  - Candidate-gene G×E findings as a class are viewed sceptically (Duncan & Keller 2011, *Am J Psychiatry*).
  - The sister track grades the parallel 5-HTTLPR × stress finding **D**.
  Grade it C ("contested; small, male-only in meta-analysis") and use it as a replication-crisis example.
- **`09_deception_detection`**: 「这台传感器的可分性 d′ 很小」 and the widget make polygraph discrimination look near chance. The
  National Research Council (2003, *The Polygraph and Lie Detection*) concluded that specific-incident polygraph tests
  discriminate 「well above chance, though well below perfection」 in lab studies; the median accuracy index was about 0.86. The
  real objections are no lie-specific response, countermeasures, and base rates in screening. The lesson also never mentions the
  Concealed Information Test, the scientifically stronger format. The 54% human-accuracy figure (Bond & DePaulo 2006) is correct.
- **`05_profiling`**: 「所谓「专家侧写」的准确度常常并不显著优于受过训练的普通人，甚至优于一位精明的侦探凭常识做的猜测」.
  The sentence is garbled: as written, 「甚至优于」 says profilers beat detectives, the opposite of the intended point. It also
  cites nothing. Cite Snook et al. 2007 (*Crim Justice Behav* 34:437) for the meta-analysis and Canter et al. 2004 for the
  failed test of organized/disorganized.

**Replication status (key question).**
- Profiling accuracy is framed correctly as unproven, apart from the garbled sentence.
- 「侧写＝受训的贝叶斯推断」 is a normative ideal; the lesson does not show any profiler actually performing it **(verify)**.
- Stanford prison, Milgram and the bystander effect do not appear here (they are in `psychology/17`, graded correctly).
- Repressed memory (08) and the CSI effect (12, 「证据尚不一致」) are handled honestly.
- The three over-confident items are MAOA (02), mental illness and violence (03), and confidence–accuracy (08).

**4. Staleness.** There are almost no dates, so little goes stale, but also nothing can be checked. Possible additions:
- Interrogation reform since 2021: several US states have barred police deception with juveniles; Wicklander-Zulawski stopped
  teaching Reid in 2017 **(verify)**.
- Innocence Project share figures (07: 「约四分之一到三成」; 08: 「头号成因」) need a source and year.

**5. Widgets.** See the Appendix. Content: the 09 polygraph widget hard-codes a tiny d′ and so teaches the overstated claim.
The 13 base-rate widget is excellent: 40 / (40 + 190) ≈ 17.4% re-derived, and 「为关住 4 个 … 连带关住了 19 个」 is correct.

**6. Teaching quality.**
- **Gendered pronouns: ~237 singular 「他」 for unspecified suspects, offenders and investigators**, for example 00
  「他要不要负责」 and 02 「他生来如此」. Use 「这个人」/「对方」/「嫌疑人」.
- Citations: 13 author-year mentions across 16 lessons; no evidence badges.
- The myth/truth grids are good; keep them.

**7. Overlaps** (file pairs; owner in bold):
- `08_eyewitness_memory` ↔ `psychology/05_memory`: **psychology** owns memory science; crim keeps lineup procedure.
- `10_investigator_bias` ↔ `psychology/06_thinking_biases`, `psychology/08_noise` (Ulery 2012 fingerprint examiners): **crim**
  owns forensic confirmation bias (Dror); psych owns the general bias.
- `13_risk_assessment` ↔ `psychology/08_noise` (clinical vs mechanical prediction): **crim** owns the application; psych owns Meehl.
- `14_rehabilitation` ↔ `psychology/26_therapy` (Scared Straight in both) and `law/08_punishment_purposes` (deterrence, 71 hits):
  **law** owns deterrence theory; **crim** owns RNR/CBT programmes.
- `11_insanity_responsibility` ↔ `law/07_why_state_punishes`, `philosophy/11_free_will`: **crim** owns the clinical side.
- `03_psychopathy` ↔ `psychology/24_persons`, `25_disorders`: **crim**.
- `06/07` interrogation ↔ `psychology/17_social` (compliance): **crim**.
- `12_jury_courtroom` ↔ `psychology/20_crowds`, `law/10_proof_standards`: **crim** owns juror cognition.
- `05/13` base-rate maths ↔ `reconnaissance/03_prior_baserate`: see Cluster §B.

**8. Gaps.** Lessons to add:
- **00½ 小概率事件的检验 (base rates, d′, thresholds).** Forced by 00 ("how do we judge a noisy instrument?"); forces every
  later lesson. This removes the dependency on `reconnaissance`.
- **Crime prevention and place** (situational prevention, hot spots, the age–crime curve). Forced by 02 (causes are
  multiplicative and include opportunity); forces 04.
- **Victims and reporting** (dark figure, victim surveys). Forced by 01 (crime is defined by labels); forces 02.
- **Online crime, fraud and radicalisation.** Forced by 14; forces 15.

**9. Verdict: re-chain with a kit** on the `tools/psy_qa` / `tools/econ_qa` model: badges, a FACTS file, a reviewer pass.
Fix 02, 03, 05, 06, 08 and 09 first. Effort: 16 lessons touched (pronouns alone touch most); content fixes in 6.

---

## 5. reconnaissance (18) · 侦查与反侦察的逻辑

**1. Engine.** 「侦查，是把对手对目标的不确定性降到可行动；反侦察，是把它维持在无法行动」, with three refrains: 信息即不确定性,
签名与噪声 (SDT), 红皇后. It is stated and used. Every later lesson is derived from signature → d′ → base rate → threshold,
and 09/10/12/16 explicitly reuse it. This is the best-derived engine in the cluster outside psychology. Keep it.

**2. Chain.** Sound:
- 00–03 atoms
- 04–08 the seeker's five methods
- 09–12 the hider's moves
- 13–16 digital
- 17 synthesis

Two points:
- `12_arms_race` restates refrain ③, so it earns its place mainly through OODA. Fine.
- `16_forensics` after `15_mass_surveillance` breaks the "digital" part. Forensics is the after-the-fact version of 01's
  signature. Moving it to sit after 12, closing part three, keeps part four purely digital. Optional.

**3. Correctness.**
- **`13_digital_shadow`**: 「一次普通的网页访问，你的浏览器交出的技术参数 … 叠在一起，携带的信息量经常远超 33 比特」. This is
  overstated. Eckersley 2010 (EFF Panopticlick, ~470k browsers) measured about 18.1 bits of entropy (83.6% unique in that
  sample). Gómez-Boix et al. 2018 (WWW, ~2M fingerprints) found only about 33.6% of fingerprints unique, and mobile browsers far
  fewer. The 「每一项对半砍、相乘」 model also assumes independent attributes, which they are not. Say instead: "often enough to
  single you out within a site's users".
- `14_cyber_killchain`: the five-ring chain is uncredited. Name Lockheed Martin (Hutchins et al. 2011, seven phases) and MITRE
  ATT&CK as the sources the lesson simplifies.
- `03` (99% sensor, base rate 1/10,000 → 1/(1+100) ≈ 0.99%) is correct.

**Framing (key question). Responsibly framed.**
- 00 states 「我们讲原理、思维与公开案例，不写针对具体个人的可执行攻击」.
- 11 has an explicit 伦理边界 box; 14 says 「本课全程防御视角」 and stops at 「门被推开」.
- 16 frames anti-forensics as 「只从原理与防御的视角讲」 and concludes that erasure leaves meta-traces.
- 15 gives both sides (「另一面是真实的诉求，不是幌子」).
- The most operational passage is 11's surveillance-detection route (observation points, illogical routes, "time, distance,
  demeanor"). That is standard personal-security material for journalists and stalking victims, given at principle level.
  Acceptable.

Two weaknesses for the stated educational aims:
- **Defensive awareness is abstract.** No lesson covers the most common real threats to an ordinary reader: stalkerware,
  AirTag-style trackers, intimate-partner surveillance, phishing.
- **"How investigations work" lacks institutions.** There is no warrant, chain of legal authorisation, oversight body, or
  data-protection law (China's PIPL, the EU's GDPR). The track explains the game but not the rules that bind the state player.

**4. Staleness.** It is deliberately timeless (three years mentioned in 18 lessons), so nothing dates, but nothing is checkable
either. 「80 亿人」 (13) is fine (~8.2 billion in 2025).

**5. Widgets.** See the Appendix.

**6. Teaching quality.**
- **~150 singular 「他」 for generic targets and spies** (00 「知道他在哪」, 01 「他同时在好几条频道上「广播」自己」).
- Zero author-year citations. Add a 来源 line per lesson: Green & Swets for SDT, Rossmo, Locard, Eckersley, and others.
- Emoji in widget buttons (🐆 ✈️ 🔎) are a style choice; leave them.

**7. Overlaps.**
- `03_prior_baserate` ↔ `criminal_psychology/05`, `13`; `computational_mind/01`; `psychology/06` (base-rate neglect). **recon**
  owns the SDT and base-rate maths; the others should point to it.
- `10_deception` ↔ `criminal_psychology/09`: different senses of "deception". Fine, but cross-link them.
- `16_forensics` ↔ `criminal_psychology/04_behavioral_evidence`, `10` (Dror): recon owns Locard and chain of custody; crim owns
  behavioural evidence.
- `13_digital_shadow`, `15_mass_surveillance` ↔ `law/16_privacy_consent`: **law** owns the legal regime; recon should link to it.

**8. Gaps.** Lessons to add:
- **个人威胁建模** (personal threat modelling: who, what, how likely, what it costs). Forced by 15 (OPSEC's honest limits);
  forces 16. It turns the track into usable defensive awareness: stalkerware, trackers, account takeover.
- **规则与授权** (warrants, oversight, PIPL/GDPR, admissibility). Forced by 15 (who watches the watchers?); forces 17. It
  completes "how investigations work".
- **开源情报与核实** (OSINT verification, geolocation, provenance). Forced by 08 (fusion); forces 09. A strong, ethical case
  study of investigation.

**9. Verdict: update.** Pronoun pass (18 lessons), the 13 fingerprint fix, citations, and two to three added lessons. Effort:
~18 lessons lightly, 2 substantively.

---

## 6. training (16) · 训练的逻辑

**1. Engine.** 「训练 = 给身体一个它当前应付不了的压力（刺激），身体在恢复期"超量补偿"、长得比原来强一点点」, the SRA loop plus
progressive overload. It is stated and used: every lesson is "a knob on SRA". But the engine is the textbook single-factor
supercompensation model, which the track itself abandons twice:
- 01 says 「更贴近"健身—疲劳模型"」.
- 11 builds its widget on 「净表现 = 体能 − 疲劳」.

**Better engine: the fitness–fatigue (Banister impulse–response) model.** Every session adds slow-decaying fitness and
fast-decaying fatigue; performance is the difference. Supercompensation, tapering, deloads, overtraining and periodization
all fall out of that one equation. It is what the track already uses from lesson 10 on, so make it the engine in 00/01.

The 「先受一点损伤 … 然后在事后拼命修复，而且会多修一点」 story in 00 also implies damage is the trigger. 05 correctly says
mechanical tension is the primary signal and muscle damage is not required (Damas et al. 2016), so 00 contradicts 05.

**2. Chain.** Clean (线性回顾 / 留下的问题 on each lesson). Problems:
- **Misorder:** `13_evidence_based` asks 「凭什么信这门课前面讲的那些数字（容量、蛋白质需要量、频率）？」 at lesson 13. The
  method lesson should come early (after 00), as `psychology/01–02` do.
- 01 (supercompensation) and 10 (fitness–fatigue) teach two versions of the same idea.

Suggested order: 00 · 13 (how we know) · 01+10 merged (fitness–fatigue) · 02 · 03 · 04 · 05 · 06 · 07 · 08 · 09 · 11 · 12 · 14 · 15.

**3. Correctness.**
- Spot checks that hold:
  - Epley table (04): 1/(1 + r/30) gives 96.8 / 85.7 / 75 / 66.7 / 60%, correct.
  - Protein 「约 1.6 g/kg·天 … 1.6–2.2 区间收益已很小」 (09) matches Morton et al. 2018, *BJSM*.
  - 10–20 sets per muscle per week (13/14) matches Schoenfeld et al. 2017.
  - The lactate myth (07) is correctly debunked.
  - The 「合成窗口」 is correctly downgraded.
  - 7700 kcal per kg of fat is labelled 示意.
- **`07_energy_systems`, interference effect:** the subtitle 「为什么"又想练成大力士又想跑马拉松"会两头落空」 and
  「别在同一周塞进大量长距离有氧——它会啃掉你的增肌信号」 overstate current evidence. Schumann et al. 2022 (*Sports Med*
  52:601–612, 43 studies) found concurrent aerobic plus strength training did **not** blunt hypertrophy or maximal strength,
  only explosive strength (more so in same-session training). The AMPK-blocks-mTOR mechanism the lesson gives has weak human
  support. Extreme endurance volumes are untested, so keep a caveat, but drop 「两头落空」.
- **`12_individual_genetics`:** 「把这些变量都控制住之后，差异依然存在」, and the widget shows permanent 「几乎无反应」 individuals.
  The lesson never separates true response variability from measurement error and day-to-day noise (Atkinson & Batterham 2015,
  *Exp Physiol*). Raising the dose eliminated "non-responders" in Montero & Lundby 2017 (*J Physiol*). Add this as the key
  caveat; it is also a regression-to-the-mean lesson that `psychology/07` teaches.
- `08_recovery`: 「睡眠是最大旋钮」 and the ranking 「睡眠 › 训练间的休息 › 压力管理 › 主动恢复」 have no source **(verify)**.
- `14`: 「每周约 2 次力量 + 一些有氧就能大幅改善老年功能与寿命」 is causal wording right after the lesson's own
  「相关性为主」 caveat. Cite the WHO 2020 guidelines (150–300 min moderate activity plus strength work at least 2 days a week)
  instead of 「一些有氧」 and 「Zone 2」.

**4. Staleness.** No dated facts; the WHO 2020 guideline is not cited. The volume evidence has moved toward "more is still
better with diminishing returns" (Pelland et al. 2024 meta-regression) **(verify)**.

**5. Widgets.** See the Appendix. Content: the 12 「反应者光谱」 widget bakes in fixed per-person response coefficients, so it
teaches the non-responder overclaim. Add a measurement-noise toggle.

**6. Teaching quality.**
- **Zero citations in 16 lessons** (no author names, no years). For a track that says 「诚实循证」 this is the single biggest
  gap.
- ~24 generic 「他」 (03 「不是他肌肉不够」, 12), plus the 小强/小明 persona pair. Consider a gender-neutral or mixed pair.
- 「SRA」 appears in 04 and 06 without being expanded at first use.
- 「Zone 2」 is used as a term without definition or evidence grade.

**7. Overlaps.**
- `08_recovery` (sleep) ↔ `psychology_play/04_sleep`: **psychology_play** owns sleep science; training should link to it.
- `15_synthesis` (consistency > optimization) ↔ `psychology_play/05_habits`: link to it.
- `13_evidence_based` ↔ `psychology/02_evidence`: link to it.
- DOMS and pain ↔ `psychology/10_pain`: link to it.
- `12_individual_genetics` ↔ `psychology/24_persons` (heritability): link to it.
- The sports `*_play` tracks are downstream ("交棒给竞技系列"); training owns adaptation physiology.

**8. Gaps.** Lessons to add:
- **Pain, injury and load management.** Forced by 10 (fatigue accumulates); forces 11. Link `psychology/10`: pain ≠ damage.
- **Motor learning and technique.** Forced by 03 (specificity: a squat is a skill); forces 04.
- **Different bodies** (women, older adults, adolescents). Forced by 12; forces 13.

**9. Verdict: update.**
- Make fitness–fatigue the engine (00, 01, 10).
- Move 13 forward.
- Add sources to all 16 lessons.
- Fix 07 and 12.
- Pronoun pass.

Effort: 16 lessons lightly (citations), 6 substantively.

---

## Cluster: consolidation, overlaps, reading order

### A. Shared engine
Four of these tracks run on the same mathematics: priors × likelihood, base rates, d′, thresholds.
- **psychology**: 03, 06, 07, 08
- **computational_mind**: 01–02
- **reconnaissance**: 02–03
- **criminal_psychology**: 05, 09, 13, which borrow it from recon without teaching it

Bayes and base-rate arithmetic are taught **four times** (recon 03, crim 13, comp_mind 01, psychology 06/07). Loftus & Palmer
is taught **three times** (psychology 00, psychology 05, crim 08).

Proposal: `reconnaissance/02–03` becomes the site's canonical SDT and base-rate pair, and the other three tracks link to it
with a one-paragraph recap. Crim then either adds its own short base-rate lesson or declares recon 02–03 a prerequisite in 00.

### B. Overlap file pairs (key question)

**computational_mind ↔ psychology**

| computational_mind | psychology | Owner |
|---|---|---|
| 01_bayesian_brain | 03_perception (which already links to cm 01) | psych owns the phenomenon; cm owns the equation |
| 02_predictive_coding | 03_perception, 10_pain | same split |
| 04_rl_dopamine | 12_learning, 13_wanting_habits | psych for evidence, cm for TD maths |
| 05_model_based | 06_thinking_biases (dual process), 13_wanting_habits (habit vs goal) | cm |
| 06_representation | 11_hardware (concept cells, taxi drivers) | cm |
| 08_language_llm | 21_language | split by topic: psych owns language development; cm owns LLM comparison |
| 09_consciousness | 04_attention (consciousness half), 23_self; also philosophy 09–10 | **philosophy** for the hard problem, psych for evidence; cm shrinks to a section |
| 10_computational_psychiatry | 25_disorders (already uses Corlett and the 「回路」 framing), 26_therapy | psych 25; cm keeps only the parameter-fitting method |
| 12_looking_back | 27_looking_back | each keeps its own |

**Should computational_mind join psychology or bridge to the tech tracks? Bridge.** Make it the explicit hand-off from
`psychology` to:
- `world_models`: 05 → 08/09; 02 → 02/03
- `reinforcement_learning`: 04 → 05; 05 → 07
- `interview_questions/deep_learning`: 07 → 01_backprop; 08 → 04_attention
- `llm_from_scratch`, `rl_for_llms`: 08

Drop or shrink what psychology already owns (most of 09 and 10). The result is ~10 lessons, each ending in a tech-track link.
Merging it into psychology would put equations into a track that is deliberately evidence-first and equation-light.

**criminal_psychology ↔ psychology**

| criminal_psychology | psychology | Note |
|---|---|---|
| 08_eyewitness_memory | 05_memory | **contradiction on confidence–accuracy; fix crim** |
| 10_investigator_bias | 06_thinking_biases, 08_noise | |
| 13_risk_assessment | 08_noise (Meehl, mechanical vs clinical) | |
| 14_rehabilitation | 26_therapy | Scared Straight in both |
| 03_psychopathy | 24_persons, 25_disorders | |
| 02_roots_of_crime | 16_development, 24_persons (heritability) | |
| 06_interrogation, 07_false_confessions | 17_social (compliance, obedience) | |
| 12_jury_courtroom | 20_crowds | |
| 09_deception_detection | 09_emotion (faces are not read-outs) | |

Criminal psychology is legitimately an applied sidecar of psychology. Each of its lessons should open with a 「先读」 link to the
psychology lesson it applies, and should not re-teach the basics (eyewitness memory especially).

### C. Reading order across the cluster
1. `psychology` 00–08 (method, perception, memory, biases, regression, noise), with `psychology_play` 00–03 alongside.
2. `reconnaissance` 00–03 (signature, SDT, base rates): the shared maths.
3. `criminal_psychology` 00–15 (needs psychology 05/06/08/17 and recon 02–03).
4. `reconnaissance` 04–17.
5. `psychology` 09–27 and `psychology_play` 04–07.
6. `computational_mind` (after psychology and the `math` probability lessons), then out to `reinforcement_learning`,
   `world_models`, `llm_from_scratch`.
7. `training` is independent and can start any time. Read `psychology/10_pain`, `psychology_play/04_sleep` and
   `05_habits` alongside training 08 and 15.

### D. Cross-track consistency rule
Psychology has an A–D ledger (`tools/psy_qa/ledger.py`). The sister tracks contradict it on:
- confidence–accuracy (crim 08 vs psych 05);
- G×E candidate genes (crim 02 MAOA vs psych's D for 5-HTTLPR);
- dual process (cm 05 vs psych 06);
- dopamine "is" prediction error (cm 00 vs psych 12 C).

A cheap guard: extend `errata_guard.py` to grep the sister tracks for psychology's D-graded and C-graded keys.

---

## Top 10 changes, ranked by educational value per unit of effort

1. **crim 08: confidence–accuracy.** Rewrite the section and the myth box per Wixted & Wells 2017 (initial pristine
   confidence is diagnostic) and link psych 05. One lesson; removes a cross-track contradiction on the track's core topic.
2. **crim 03: mental illness and violence.** Replace 「并不显著高于常人」 with the Fazel 2009 picture (modestly raised
   relative risk, low absolute risk, more often victims). One lesson; accuracy without losing the anti-stigma point.
3. **computational_mind 00/05/10: stale cross-references to the old psychology.** (02→11; remove the nonexistent
   「习得性无助」 reference and cite Maier & Seligman 2016; reframe System 1/2 as contested.) Three small edits.
4. **crim 02: MAOA.** Re-grade as contested (Haberstick 2014 null; candidate G×E scepticism) and turn it into a
   replication-crisis teaching moment. One lesson.
5. **computational_mind 08: LLMs in 2026.** Pretraining plus post-training RL; add LLM–brain alignment evidence; mark "no
   world model / no causality" as contested. One lesson; highest staleness.
6. **crim 09: polygraph.** "Above chance, below perfection" (NRC 2003); add CQT vs CIT; fix the widget's d′. One lesson.
7. **psychology 08→09 and 15→16 batons.** Re-write the forced-by/forces strips from the new neighbours. Two to four short
   edits in the best track.
8. **Pronoun-neutral pass:** crim (~237), recon (~150), training (~24) singular 「他」. Mechanical, so it can be scripted with
   review; about 50 files.
9. **training: fitness–fatigue as the engine and 13 moved forward; fix 07 interference** (Schumann 2022) **and the 12
   responders caveat.** About 5 lessons; makes the engine derivational and current.
10. **computational_mind 09 and 11 updates** (COGITATE 2025; the 2025 Nature Neuroscience IIT Comment; speech BCIs
    2023–24) **plus links to `world_models`.** Two lessons plus links.

Next tier: replace `Math.random()` with the seeded generator in cm 05, crim 05/10 and recon 10/11/14, and add a guard to
`k50` in psychology 26 (see Appendix); recon 13 fingerprint entropy (Eckersley 2010); psychology_play 01 ManyClasses (published 2021, grade B); citations
across training and recon; the base-rate lesson inside crim; recon threat-modelling and legal-oversight lessons; a kit-based
re-chain of criminal_psychology.

---

## Appendix: widget probe (`node tools/chain/dom_probe.js all_lessons/<track>/lessons/*.html`)

### How I ran it
The whole-track run on `psychology` did not finish (over 9 CPU minutes). I re-ran it one file at a time with a 40 s alarm, and
the other five tracks as one call each. The index pages are excluded (they have no widget by design).

### How to read the failures
**Stub false positives.** The stub only creates the tags listed in `parseElements` (input, button, div, span, …). Elements
written as `<b id=…>`, or built at run time through `innerHTML` / `querySelectorAll`, come back as `null`. I traced these by
hand:
- `psychology_play/02` (`#w02-a1` is a `<b>`);
- `criminal_psychology/05` (`pv.textContent`, a run-time element);
- `reconnaissance/14` and `17` (`classList` / `scene.name` on elements built at run time).

Treat these as **probe artefacts until a browser check (verify)**. They are not confirmed bugs.

### Results per track

| Track | Clean / lessons | Real findings |
|---|---|---|
| psychology | 27 / 28 | **26_therapy hangs the probe** (no result after 200 s). Likely cause: `function k50(s){ var n=0; while (Math.pow(1 - s, n) >= 0.5 - 1e-12) n++; …}` never ends if `s` is 0. The slider's min is 0.05, so the browser path should be safe **(verify)**. Add a guard (`if (s <= 0) return Infinity`). All others: "ran clean". |
| psychology_play | 7 / 8 | 02_calibration: stub artefact (`<b>` ids). The kit's own verify passes it. |
| computational_mind | 3 / 13 | **05: `Math.random()` in `#w05-move`** (breaks the determinism rule). 00, 03, 08, 09: never draw to their `<canvas>` (EPUB capture blank). 00, 02, 04, 05, 06, 07, 08, 09, 12: no id-bearing range slider (EPUB sweep). |
| criminal_psychology | 4 / 16 | **05 (Barnum mode) and 10 (`#w10-lock`): `Math.random()`.** 05 also has run-time-element throws (verify in browser). 00, 01, 03, 04, 05, 06, 08, 10, 11, 12, 14, 15: no canvas drawing (DOM-only widgets; EPUB blank). 00, 01, 03, 04, 10: no id'd range slider. |
| reconnaissance | 6 / 18 | **10 (`#w10-decoy`), 11 (`#w11-density`, `#w11-reset`) and 14 (`#w14-step`): `Math.random()`.** Under the stub, 11's first slider then "changes nothing the reader can see". 14 and 17 throw on run-time elements (verify). 00, 01, 07, 12, 13, 14, 16, 17: no canvas drawing. 00, 01, 06, 08, 10, 13, 14, 16, 17: no id'd slider. |
| training | 13 / 16 | 03, 13, 14: no id'd range slider (EPUB only). No runtime errors. |

### Widgets that teach the wrong point
- `criminal_psychology/09` polygraph: hard-codes a tiny d′, so it teaches the overstatement described in §4.3.
- `training/12` responder spectrum: fixed per-person response coefficients, no measurement noise, so it teaches the
  "permanent non-responder" overclaim.
- `computational_mind/08` bigram predictor: fine for "generation is repeated sampling", but reinforces "LLM ≈ n-gram
  statistics". Add a caption.

Every psychology and psychology_play widget I sampled teaches its lesson's point, and the kit verifies each number against the
prose.
