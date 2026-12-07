# w06 — Lesson 6, "The rare case": argument chain (written before the page; numbers are the lab's, see l06_data.js / the oracle)

Files: page `06_the_rare_case.html`, engine `l06_rare.js` (SV.l06), data `l06_data.js` (SV.L06), builder `verify/engine/build_l06.js`, oracle `verify/syn_06_the_rare_case.js`.
Prototype scripts here: p01-p06 (frequency, pilots).  Job outputs: `jobs/*.json`.

## Entry (S05-06) and what the lab says about its numbers
* Baton: "step-outs closest to the shuttle ... one frame in 140 ... eleven in 1,600".  MEASURED (10^6 scene draws, exact integral agrees): case R = a pedestrian steps out from behind the van at z < 12 m occurs in
  0.815% of frames = 1 in 123 (13 per 1,600); of those, 80% show enough of him to count in the exam (street label AND >= 6 px^2): 1 in 153 (10.4 per 1,600).  The baton's "1 in 140 / eleven" sits between the two (the lead's number is
  21 of 3,000 test frames = 1 in 143).  I use the scene-level p = 0.815% for the weights (the generator controls scenes) and say both.
* The exact-stage program bbba misses 59% of the R pedestrians that count (3,000-frame stratified slice, lab privilege) and 10% of the open pedestrians at the same distances (z < 12 m).  R = 1.5% of the exam's pedestrians, so even a
  perfect R detector moves the exam by < 1 point: the exam cannot see this case.
* The learning curve of the slice is FLAT: natural N = 400 / 800 / 1,600 / 3,200 / 6,400 / 11,200 (R examples 2 / 7 / 11 / 18 / 39 / 73): R-slice miss 64.7 / 61.4 / 59.3 / 59.7 / 59.7 / 58.6 (seed 1).  The rare case is not data-starved; waiting 7x longer buys ~1 point.

## What the pilot showed (seeds 1-2; the builder has 3 seeds) — THE LAB DECIDES
* Unweighted oversampling (q = share of renders in R) lowers the R-slice miss ~10 points (59 -> 50 at q = 10%, -> 48 at 25-50%: it saturates at the detector's limit) and raises the exam (+1 at 10%, +4 at 25%, +10 at 50%),
  the miss of open pedestrians at the same range (10 -> 12 -> 13.5 -> 20%), the score threshold at 10% FA (0.03 -> 0.15 -> 0.3 -> 0.6) and the alarm rate at a fixed score 0 (10.7% -> 11.7 -> 15 -> 21%).
* Weighted (p/q, (1-p)/(1-q)): the R slice stays at the natural 60-62% (0-3 points WORSE: variance), the exam is the natural's at N = ESS (q = 50%: ESS 813, exam 49-50 = natural at N = 800: 49.8).  The weights buy the street's exam
  and an honest score scale; they do not buy the slice.  => unbiasedness is exactly what they deliver, and the detector is capacity-limited on R (111 parameters), not example-limited.
* Weights to ANOTHER target: proposal q = 50% or 10%, weights to a world where R is 25% (w = 0.5 / 1.5 resp. 2.5 / 0.833) give the same detector as q = 25% unweighted (R 47-50, exam 50-53) at ESS 1,280 of 1,600 (vs 1,600).
  => the weights choose the detector (the target = the loss); the share q only chooses the variance.  An unweighted mixture IS a target: R's cost c(q) = q(1-p)/(p(1-q)) = 6.4 / 13.6 / 40.6 / 121 at q = 5 / 10 / 25 / 50%.
* Pure label shift (pedestrian share of the frames 50% -> 90% / 10%, unweighted): threshold at 10% FA moves +0.7 / -1.3 logits, exam +2 / -1 points: the exam's threshold absorbs most of it; the within-class shift (R) moves the exam 4-10.
* The label rule does NOT amplify: q = 25% with the street's label ('b') instead of the program's ('a'): exam 52.5 vs 53.1, R 49.3 vs 49.6 (seed 1).  So no claim that oversampling makes labels matter; the exit is about the SLICE's number.

## The argument (sections)
1 · The case the exam barely sees (p; R vs open; share of exam pedestrians; flat slice learning curve).
2 · Where the renders can go (wait / discard / draw R on purpose: the conditional sampler by rejection; acceptance 5.8%; cost).
3 · What a mixture does to the statistics (importance identity; weights target/proposal; the learner's posterior odds x c(q) for R-like inputs; label shift vs within-class shift).
4 · What the weights cost: ESS (Kish) and its closed form for two strata (~ 1 - q); over- and under-sampling are one design.
[widget]
5 · What the lab shows (the table; weights = street's detector at N = ESS; weights to another target; brute force N = 11,200; fixed-cut alarm rate).
6 · Choosing the share: Neyman n_s ~ p_s c_s sigma_s (verified by minimiser); what c would pick; q ~ the target's own R share.
7 · What counts as the rare case (exit): miss by visible fraction; three rules are three cuts; slivers.

## Exit (S06-07)
Result: examples k = q/p times as many for the same renders, but the detector depends on the weights not the count; weights restore the street (ESS price).  Cannot: the exam's R number depends on the rule that decides who counts.
Question: What does a label mean, and where can the program's definition differ from the exam's?  (Lesson 7.)

## Evidence rule bookkeeping
Lab privileges: (1) p by simulation (a project reads it from logs: Lesson 5's counts, with an error bar), (2) the stratified real slices (a project cannot buy 3,000 close step-outs).  The program is the exact-stage bbba (seam rule).

## Final state (lesson 6 closed)
- Page 06_the_rare_case.html 43.4 KB; widget code lives in l06_view.js (SV.l06.wire(), same convention as l03/l05 views), the page keeps a one-line inline script. Canvas height follows content (heightFor mirrors draw()).
- Validator OK (244 quoted numbers), qa_layout clean at 375 and 1100, build_l06.js --check agrees, oracle ~50 s.
- Exit baton S06-07 set through sync_batons.py. Numbers that differ from the old batons: R is 1 in 122 of frames (1 in 152 counted by the exam rule), 13.2 vs 10.5 per 1,600.
- Surprises reported: weights return the natural detector at N = ESS (exam 47.9/48.4/48.5 at 1,463/1,220/813 natural frames), slice flat in N (58.4 -> 57.1 from 1,600 to 11,200), slice floor near 47% as drawn, rule moves the slice 5/14/19 points, label rule did not amplify at oversampled shares (no claim made).
- To change any number in the page: edit the oracle, rerun with L06_FACTS=1, refresh facts.json from its last line, then python3 fill.py facts.json page.
