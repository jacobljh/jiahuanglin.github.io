# Architect brief: phase 5, 《品味的逻辑》 (2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. All paths below are relative to it.

You are the **architect** of one new Chinese 通识 track: 《品味的逻辑》 (The Logic of Taste). You design the track, gather
its facts and build its kit, then write two exemplar lessons. **You stop there.** The coordinator reviews your design and
then launches the lesson writers and reviewers. Do not launch writers yourself.

No Skill applies; ignore skill reminders. Your first action is a Read.

## 0. The rules are phase 3's, with phase 4's changes

Read `tools/nontech_audit/phase3/ARCHITECT_BRIEF.md` §0–§7 in full and follow them exactly: deliverables (§1), lesson
rules incl. the 自测 section (§2), house rules incl. the machine rule and "no http.server/browser" (§3), neutrality and
evidence (§4), engines and chains (§5), coordinator (§7). Then read `tools/nontech_audit/phase4/ARCHITECT_BRIEF.md` §0
for what changed since. In short:

- Best kits to copy now: `tools/war_qa/` and `tools/med_qa/` (phase 4, newest; both reviewed end to end),
  `tools/crim_qa/` (A–D evidence badges, one engine reused by every lesson). Read one of them end to end (lessons.json,
  BIBLE, WRITER, REVIEW, verify.js, `WRITER_FLAGS.md`, an exemplar) before designing.
- The user's standing request: **"apply linearized thinking, think from first principles, this is for educational
  purpose."** One forced chain; every lesson exists because the previous one leaves exactly the question it answers;
  every section inside a lesson is forced by the one before.
- Kit verifiers skip files containing `<!-- consolidated-stub -->` when reading sibling folders (the drinks folder has
  stubs that share numbers with live lessons). Copy that from `tools/war_qa/verify.js`; its `sibOf` already tries the
  longest sibling name first.
- Budget: at most 2 research subagents (disjoint ranges, the RESEARCH rules, "do not spawn agents", the machine rule).

**The site was redesigned today** (assets/lib.css, a shared layer every page loads through assets/theme.css). Lessons
keep the house markup exactly as before (copy war's skeleton); the shared layer styles it. Do not add page-level CSS
for layout or typography; the track `style.css` only sets the track's accent palette and the classes lessons use
(copy war's `style.css`, change the accent). Breadcrumb: `<a class="crumb-link" href="../../index.html">Fundamentals</a>
<span class="crumb">/</span><a class="crumb-link" href="index.html">品味的逻辑</a><span class="crumb">/</span><span
class="crumb">NN</span>` (war's lessons show the exact shape).

## 8.8 《品味的逻辑》 taste (new) · kit `tools/taste_qa/` · folder `all_lessons/taste/lessons/` · about 16 lessons

### Where it sits and why it is forced

It is the **last track of reading path G 手艺与生活** (cooking → beverages → drinks → composition → cinema → travel →
training → **taste**). Path G teaches how to *make* things well. Every one of those tracks ends with a judgement it
cannot ground: is this dish, this cup, this chord, this cut actually better, or do I just like it? Taste is the track
that asks how judging works at all. It is also the **spine for future tracks** on visual design, photography and space
(not built yet): write it so those can cite its engine.

### The question the track answers

When someone says one wine, song, chair or photo is better than another, is that a fact, a preference, or a status
claim, and how could anyone tell the three apart and get better at the first?

### Engine draft (from the user; improve the wording, keep the logic)

**品味 = 分辨得出的差别 × 知道它为什么重要。** Taste has two factors, and either at zero makes it zero:
(1) *discrimination*: perceiving a difference that is really there (measurable: can you tell A from B blind, reliably?);
(2) *relevance*: knowing which differences matter for what the thing is for (a purpose, a tradition, a use).
Around the engine, three layers the track keeps apart: **能分辨** (perception: testable), **喜欢** (preference:
personal, shaped by exposure and other people, not wrong), **好** (quality relative to a stated purpose: arguable with
reasons). Most arguments about taste mix the three; the track teaches the reader to separate them.

### Chain draft (from the user's outline; test every seam, reorder, merge, cut)

The user's outline, which the chain must cover: the smallest difference a person can notice; how expertise literally
changes what you perceive (wine, X-rays, chess); why we like what is familiar but not too familiar (the inverted U);
honest signals of quality versus price and brand as signals; why taste shifts over time; how to train it, mainly by
comparing things side by side. A draft:

00 导览: can taste be argued about? 「各花入各眼」 vs 「确实有高下」; the three layers and the engine ·
01 the smallest noticeable difference: Weber's law, why differences are felt as ratios ·
02 telling apart is a detection problem: blind tests, the triangle test of sensory science, guessing rates, how many
trials before "I can tell" means anything (binomial); signal detection (cite crim 01, don't re-teach) ·
03 expectation changes what you perceive: label, price, colour; perception as inference (prior × evidence); cite
psychology 03 and drinks 14, add what they lack ·
04 what experts see that novices don't: chunking (chess), radiologists' gist, categorical perception ·
05 how discrimination is trained: side-by-side comparison, feedback, reference standards, vocabulary (cite drinks 12–13
for the tasting protocol and aroma wheel; this lesson is about *why* comparison trains perception) ·
06 from telling apart to liking: mere exposure, the inverted U of familiarity/complexity, and why the peak moves right
with expertise ·
07 liking is social: cumulative advantage (MusicLab), why hits are unequal and unpredictable; cite psychology 20 ·
08 price and brand as signals: when price tracks quality and when it doesn't; costly signals, Veblen goods, blind
price tests; cite economics 04 and 10, religion's costly-signal lessons ·
09 what "good" means: quality relative to a purpose; criteria; expert agreement measured (inter-rater reliability, the
judge-consistency studies); cite psychology 08 noise ·
10 why taste changes: fashion cycles from imitation plus distinction; names and the trickle model; graded ·
11 taste and identity: taste as a social marker, snobbery, the omnivore thesis; graded, no contempt for anyone's taste ·
12 is there anything shared? symmetry, averageness, processing fluency; the golden-ratio myth checked ·
13 how to build your own taste: a practice protocol — blind comparison, notes, calibration against your past self,
seeking the case that proves you wrong ·
14/15 finale.

Questions to settle in REPORT.md: is 16 the right size or is it 14? Should 03 come before 02 (expectation before
measurement)? Does 11 (identity) merge into 10 (change)? Where does "taste vs skill" (can a critic who cannot cook
judge food?) belong?

### Upstream to read and cite, not re-teach (titles from disk)

drinks 12 《品酒协议：看·摇·闻·尝·余味，每一步在读什么》, 13 《鼻子与风味轮：一级·二级·三级香气，以及缺陷》,
14 《风土、年份与期待：贵，真的等于好喝吗》; beverages 07 (tea quality) and 21 (novelty); cooking's flavour lessons;
music 02 (consonance) and 11 (styles); film; psychology 03 《感觉与知觉：大脑如何「造」出一个世界》, 07 (regression),
08 《噪声：同一位专家，换一天就换一个判断》, 12 (learning), 20 《群体：什么时候一群人比一个人聪明，什么时候更笨》,
22 (culture); economics 04 《价格是信号：没有人知道全部，价格却知道》, 10 《信息不对称：柠檬市场里，好东西为什么先退出》;
religion's costly-signal lessons; criminal_psychology 01 (base rates, thresholds, signal detection); math 10/10b
(probability, binomial). Read each before deciding what taste adds. **Taste must not re-teach the tasting protocol,
the aroma wheel, perception basics, noise or price signals.** It uses them as tools.

### Red lines (strict)

- **No snobbery and no relativism.** Never sneer at anyone's preference, class, region or culture; never say "it's all
  subjective" either. The three layers exist to avoid both. Preference (喜欢) is never called wrong.
- **Evidence badges A–D** on every named study, as in `all_lessons/psychology/` and `tools/crim_qa/` (copy the ledger
  idea and the `.ev` classes). Taste research is full of famous studies that are weaker than their fame: Brochet's
  dyed-wine study (2001), the price-and-fMRI wine study (Plassmann et al. 2008), blind wine-price tests (Goldstein et
  al. 2008), wine-judge consistency (Hodgson 2008), Berlyne's inverted U, the golden ratio, "10,000 hours", Bourdieu's
  distinction, the omnivore thesis. Grade each from FACTS; say what the study did and did not show; never stronger than
  FACTS.
- No brand promotion and no shopping advice: real products only as categories ("a cheap and an expensive bottle"),
  named brands only when a study used them and FACTS has it.
- Alcohol: follow the drinks track's line (no encouragement to drink; wine examples are about perception; prefer
  non-alcoholic examples where they work as well: tea, coffee, music, pictures).
- No real private individuals; named critics, artists or researchers only with FACTS backing.
- Pronoun-neutral (verify errors on 他/她/他们/她们 for a person).
- 实然 vs 应然: the track describes how judgement works; it does not tell the reader what to like.

### Good widget candidates

Weber's law: a JND staircase where the step needed grows with the base; a triangle-test simulator (true discrimination
rate vs trials → probability a non-taster "passes"); prior × evidence: how a price label shifts a perceived score, and
how training (sharper evidence) shrinks the shift; signal detection with training raising d′; mere exposure / inverted U
with the peak moving as experience grows; MusicLab-style cumulative advantage (same songs, different worlds, different
hits); price as signal in a market with honest and dishonest sellers; judge reliability (the same judge, the same wine
three times; agreement statistics); a fashion-cycle model (imitation + distinction); averageness: blending prototypes.
Prototype every one in node first (`proto/spec_check*.js`) and record what the check showed.

### Integration (the coordinator's job, list what you want in REPORT.md)

Master index card in path G (last), path order, banners, EPUB volume (path G's volume), and inbound links from drinks
14, beverages 21, music 11, psychology 03/08/20, economics 10 and others you find.
