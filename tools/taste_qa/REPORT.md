# 《品味的逻辑》 architect report (2026-12-07)

Saved by the coordinator from the architect's final reply (the harness blocked the subagent from writing it).

## Chain
00 三层话 → 01 韦伯门槛 → 02 盲测、三角与 d′ → 03 标签改写体验 → 04 专家多的是模式 → 05 比较练的是「看哪里」 →
06 曝光与腻 → 07 共享的流畅感 → 08 排行榜与奖项 → 09 价格何时说质量 → 10 身份标志 → 11 模仿与区隔 →
12 好 = 对一个用途 → 13 怎样练、要多少轮 → 14 四个问题. 15 lessons.

Engine (BIBLE §1): 品味 = 分辨得出的差别 × 知道哪些差别要紧; three layers 能分辨 / 喜欢 / 好; price, brand and circle are
冒充者. W00 computes it: accuracy = ½ + arcsin(r·D)/π, D = d′/√(1+d′²). Every lesson has one `callout lens` 「描述，不是规定」.

## Checks
verify: 2 files, 0 errors, 3 warnings (links to unwritten 01/03). kpi.js matches every quoted number in 00 and 02
(proto/w00.js, w02.js). layout.js 320/700: 0 out-of-bounds. Index: `python3 tools/econ_qa/build_index.py tools/taste_qa`
then `python3 tools/theme/inject.py --paths all_lessons/taste`.

## Decisions on the brief's questions
- Size 15 (16 would repeat 02's d′; 14 folds practice into the finale).
- 03 after 02 (03's model needs d′). 11 separate from 10 (random copying alone produces turnover). Taste vs skill: a
  reasoning section in 12 around Tsay 2013 (effect B, interpretation C).

## Where FACTS changed the draft
- "Training shrinks the label shift": no study. Parr 2003 (C) finds experts swayed by colour. W03 shows the shift by
  dimension (Plassmann 2008, B: pleasantness moved, intensity did not); the expert row is an untested model prediction.
  Baton 03-04 rewritten.
- "Peak moves right with expertise": contradicted (Orr & Ohlsson 2005; Montoya 2017 inverted U for visual stimuli only).
  W06 = fluency − boredom on pictures, calibrated to Cutting 2003 (57% → 48%). Batons 05-06, 06-07 rewritten.
- 08 retitled 「喜欢会传染：排行榜、奖项与被颠倒的排名」 (MusicLab belongs to psychology 20): Salganik & Watts 2008,
  Kovács & Sharkey 2014.
- Same judge three times = psychology 08's Hodgson 2008; 12 cites it and models within-judge consistency vs
  between-judge agreement (Ashton 2012, Hodgson 2009).

## Spec-check catches (BIBLE §4)
W00 v1 formula wrong (MC off by 3 pts); W05 v1 no blocked/interleaved gap → contrast learner (69.1 > 66.4 > 59.2 > 50%);
W12 v1 same panel for both competitions; W04 v1 master beat novice on random boards → recalibrated (real 16.5/7.8/4.1,
random 3.9/3.8/3.7, Chase & Simon); W01 single staircase can land 40% off → widget shows theory and run.

## FACTS
| File | [V] | [~] | COULD NOT VERIFY |
|---|---|---|---|
| FACTS_perception (01–05) | 37 | 20 | ~30 |
| FACTS_liking_signals (06–09) | 18 | 15 | 23 |
| FACTS_frame_identity_good (00, 10–13) | 25 | 7 | 11 |
Graded D: Brochet label-swap story, Wansink retractions, golden-ratio design myths. Banned list: BIBLE §0.B1 (Hodgson
"84%", Bornstein 208/r=0.26, 「近九成证实倒 U」, Lee et al. 388, Brochet 57, expert immunity to labels, 10,000 hours).

## Writer groups
G1 01/03/04 · G2 05/06/07 · G3 08/09/10 · G4 11/12/13 · (coordinator: 14 written last, after review of 01–13).

## Integration wanted (coordinator)
1. Master index card last in path G. 2. EPUB: taste into path G's volume; rebuild under the lock.
3. Inbound links: drinks 14 → 03, 09; 12 → 02 · beverages 03 → 06; 07 → 09; 14 → 01; 21 → 11, 08 · cooking 11 → 01;
   14 → 06; 15 → 03; 17 → 12 · music 02 → 07; 11 → 06, 12 · psychology 03 → 03; 05 → 04; 07 → 13; 08 → 12; 12 → 05, 13;
   17 → 08, 10; 20 → 08 · economics 04 → 09; 10 → 09 · religion 03 → 10; 04 → 10 · criminal_psychology 01 → 02 ·
   philosophy 12 → 00. Add taste to each kit's siblings.
4. Soften drinks 14: Brochet label swap (D) stated as fact; the 2001 dye study is Morrot, Brochet & Dubourdieu, 54
   tasters, effect in descriptions (B), student status unverified; Plassmann overstated (pleasantness, not intensity;
   demand effects acknowledged).
5. Future design / photography / space tracks cite taste 00, 02, 07, 12, 14.

## Optional research top-up (not blocking)
Blind discrimination on a non-alcoholic product; Pliner 1982, Birch & Marlin 1982; Halberstadt & Rhodes originals;
Fritz 2014/2017; King's rebuttal of Simmel.
