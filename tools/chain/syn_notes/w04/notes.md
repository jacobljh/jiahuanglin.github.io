# w04 — Lesson 4 "Same scene, other pixels": the argument chain and what the lab measured

## Entry (felt)
The program has the calibrated camera (exact-stage `aaba`: 65.8 %) and ONE look. The street shows the same scenes under any light (logs: gains 1.9–8, grey/warm/blue skies...).
Question (baton S03-04): what may vary between two pictures of the same scene, and what must not?

## What the pilots showed (seed 1 unless said; noise of one cell ~ ±1.5 points) — this CHANGED the plan
* look has 10 parameters; the label depends on none (it is geometry: scene + pinhole). Re-lighting a scene leaves `cov`, `y`, `area` bit-identical.
* Add ONE look parameter from the street to `aaba` (66.7): lum 62.2 (-4.5), vanPalette 63.8, sky 67.5, stripe 66.6, windows 67.3, sunAz 67.5, ground 68.2, amb 69.5, sunEl 69.7, pedPalette 73.4 (!, worse).
* Four look groups (sun / bright(lum,amb) / colour / texture): bright alone 60.7, colour 62.8, sun 66.6, texture 67.1, all four (abba) 62.1; "all but bright" 61.1. They are SUBSTITUTES: anything that lowers the
  contrast-to-noise ratio (CNR) of the program's pedestrians helps; the exam is not additive.
* Cross-look matrix (N=800, own frames): three bright looks (noon / low sun from the side / against the sun) are ONE look for this detector (<= 0.8 % off the diagonal); the dim look is another world
  (25.4 / 22.1 / 14.7 % when trained on the others, 3.9 % on itself); mixed detector 5.9 % on dim. => the light matters through the camera's noise: brightness; the sun's direction and ambient fraction move
  WHERE the lit faces are, which bar/step filters read in both polarities. (A property of this learner: the lesson says "run the test for yours".)
* Width sweep, all six numeric ranges scaled (lead's probe, 1 seed): 65.1 / 60.8 / 62.1 / 63.9 / 64.3 / 63.3 at s = 0 / .5 / 1 / 1.5 / 2 / 3; own miss 5.5 / 5.7 / 6.3 / 18.2 / 18.1 / 13.5 (jumps when lum floor 0.01 is reached).
  I run the LUM-ONLY sweep instead (the nuisance that matters); pilots kept in results_pilot/.
* The own-miss jump is NOT only unrecoverable positives. At s = 1.5: 17 % of frames are dim (lum < 0.2); empty dim frames alarm 25 % at the pooled threshold, the pooled threshold is 0.73 vs 0.11
  on bright frames only, bright-frame miss 13.6 % pooled vs 7.7 % with its own threshold; dim-frame miss 42 %. So wide brightness costs twice: positives not in the pixels + a heavier false-alarm tail.
* CNR = ||pedestrian signal|| / camera noise sd (the ideal observer's d'); ideal observer finds him with probability Phi(CNR - z), z = 3.56 for a 576-cell frame at 10 % false alarms.
  The detector needs far more: its hit rate on own frames (street-range brightness) is 73 % in the lowest octile (CNR 5-19); c0 ~ 12 (hit rate 50 %). Share of pedestrians with CNR < 12:
  s = 0 / .5 / 1 / 1.5 / 2 / 3: 0 / 0 / 3.5 / 10.7 / 9.0 / 5.3 % (all-numeric sweep; lum-only recomputed by the builder) — tracks the own-miss pattern.
* Probes: sky row 0 median (linearised) = lum x sky colour x 0.95 (+-0.04, blur leaks the wall into row 0); chroma separates the 3 skies (table from the program: the program is the calibration standard of its probes);
  uniform range from the 5 % / 95 % quantiles: n = 1000 -> lum [0.121, 0.944] vs truth [0.12, 1.0]; road level / lum = G = ground x (amb + (1-amb) sin el): confounded.
* Estimated programs (seed 1): lum only 61.8 (abba 62.1); lum + sky 63.6; lum + sky + ground (road carried by ground alone) 70.8 (!): matching a probe distribution through the wrong cause is not harmless.
* CNR of exam pedestrians: street median 21.6 (q05 6.9); aaba 53.6; lum only 39; abba 36.7. The light repair moves the program a third of the way; the rest is the scene (distance, step-outs): the exit.

## The one idea
A nuisance is a factor the label does not depend on. Invariance to it is bought by showing the learner the world's range of it, no wider (wider: frames that are not in the pixels + heavier alarm tail; and
more frames for the same exam), and the range comes from pixels whose content is known (sky, road) read through the calibrated camera. Which nuisances to vary is measured (cross-look matrix on free labels).

## Exit
With abba/lum-only the program still draws pedestrians that are too strong (CNR 37 vs 22) and all within 8-16 m, none stepping out: what the scene never draws is Lesson 5's question.
