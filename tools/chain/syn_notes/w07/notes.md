# w07 — notes: Lesson 7, what the label means

Entry (S06-07): the rare slice's miss rate moves 63.4 / 58.4 / 44.2 with the rule (any pixel / the exam's / half of the silhouette); "what does a label mean, and where can the program's definition differ from the exam's?"
Exit (S07-08, mine): the definitions written down and measured; "how do we make a renderer we did not write obey the same contract?"

## The one idea
A label is a definition: a function of what the renderer returns, with one clause for every question a mask leaves open. It enters twice: as the TRAINING label (cells the detector is taught) and as the SCORING rule
(the pedestrians a miss rate is averaged over). The two are different objects: reported ≫ trained. Measured clause by clause on both.

## Argument chain (forcedness)
1. Feel it: the same detector, seven rules, seven numbers (whole exam and rare slice). Puzzle: Lesson 2 priced the label stage at −0.1 points and `aaab` = `aaaa` to the last digit.
2. Two places a definition enters. Count what each changes: training label -> positive cells (frame label gates cells whose pixel is >= half pedestrian; SIM0's scene never hides anyone: 0 frames of 40,000 depend on the rule; the
   street: a few % of pedestrian frames) ; scoring rule -> the population over which a miss rate is averaged (n 1,460 / 1,323 / 1,263 ...). Retrain under rel 0 / .15 / .5, score under three rules: 3 x 3 matrix.
3. What a mask leaves open: six clauses (which pixels, how much, how far, aligned how, counted how finely, which instant); settings of the lab vs the settings real benchmarks/renderers use (FACTS L07, L05, L08).
4. Measure each clause on both sides (widget): learn = retrained arms (amodal, shift .5 / 1, fine 8x8, rel .5); report = same detector under the other setting (area reader, depth/range bins, IoU).
5. The contract: a checkable spec; two conformance tests (sliver of known analytic area; depth map of a wall = z0 everywhere vs range).
6. Exit, demonstrated: production-style area readers (centre-ray index pass, thresholded alpha after the default 1.5 px filter) change the >= 6 px² decisions silently; a renderer we did not write chooses these.

## Alternatives rejected (road not taken)
* "A better label is a more complete label": amodal masks (Zhu 2017, KINS 2019). Lab decides the sign.
* "It is only half a pixel": measured.

## Numbers to measure (all through the oracle)
rule table (n, miss, whole exam and rare slice); share of rule-dependent frames SIM0 vs street; 3 x 3 matrix; amodal/shift/fine arms (exam, FA near van, localisation); depth/range bins and p(R) by range; IoU of shifted masks;
conformance test errors by rays per pixel; production-style readers: share of decisions that flip, miss rate shift; sigma of the default pixel filter from the 12% leak (FACTS L08d).

## Status log
* engine l07_labels.js: caster identical to SV.render coverage (modal, 8x8, amodal): max |diff| = 0.
* builder build_l07.js: all jobs run and merged into l07_data.js (never hand-edit; rerun the builder: `--job <arm>`, `--merge`, `--check`).
* DONE (2026-10-06): page 46,282 B; validator `--widgets --oracles` OK (268 numbers); qa_layout clean at 375 and 1100 px
  (tile captions were three-line fitted after the first QA run flagged overlapping captions); exit baton S07-08 set via sync_batons.py (text in exit_baton.txt).
* Findings that differ from the plan: no rank flip under any visibility rule (Spearman >= 0.998, 0 reversals); the population flips ranks (amodal-taught: exam +1.6, rare case -2.8);
  soft (default-filter) labels help by 1.8 points in all six seeds (knife-edge at coverage exactly 0.5); rule and resolution clauses are within seed wobble; instant (clause 6) not measured.
