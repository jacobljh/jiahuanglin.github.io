# w03 — Lesson 3, "The camera is a measurement": argument chain and decisions

Files: page `03_the_camera_is_a_measurement.html`, oracle `tools/chain/verify/syn_03_the_camera_is_a_measurement.js`, engine `l03_camera.js` (evidence, estimators, switchable sensor, CNR),
view `l03_view.js` (drawing only), data `l03_data.js` (written by `tools/chain/verify/engine/build_l03.js`; job cache in `w03/jobs/`). Seeds: 13,000,000 + (flats 13.0M + 50k s, edge 13.4M + 50k s, logs 13.8M + 50k s, program gains 13.9M).

## Entry (S02-03, read-only)
Camera = largest price (16.3 pts; 14.5 with the other stages wrong, 21.5 with them right) and the cheapest evidence (a card, an edge, the exposure log; no labels). Question: how does a camera
turn light into numbers, and how do we measure it well enough to simulate it?

## The one idea
A pixel is a measurement: signal + noise with a law whose few parameters are read off scene-free evidence. The calibration is a program (the switchable sensor), not a picture.

## The chain (each step forced by the one before)
1. The ideal sensor writes the renderer's radiance straight to codes; the street's camera does not. Same radiance through both (widget). `aaaa` 80.3 -> `aaba` 65.8; meter 100 -> 93.7.
   Make it a measurement problem: the camera is a channel P(DN | radiance). Physical decomposition: blur (lens) -> count electrons (Poisson) -> + read noise -> gain (auto-exposure) -> clip at full well -> gamma -> 8-bit.
   Seven unknowns: kappa (=ev/fw), fw, r, gamma, sigma, target, maxGain. Evidence that isolates each: flat card at doubling exposures (gamma, kappa, noise); an edge (blur); the log (controller). Declared: the card is radiance 1.
2. Flats in MANUAL mode (auto mode would rescale every level to the target and erase the ladder: computed). Mean code vs stop: slope 1/gamma. Clipped levels leave automatically (share at codes 0/255 > 0.5%). Mid-tone window (code > 0.2) for gamma because noise bends the mean of a power at dark levels (Jensen).
3. Noise law by elimination on the (mean, variance) pairs of the usable levels (log-log): none / constant / proportional to level^2 / counting only / counting + read, scored by rms log10 residual (inf, .., .., .., ..). Derive the winner: Poisson variance = mean (in electrons), read noise adds r^2: var(q) = q/fw + (r/fw)^2.
   Slope = 1/fw (EMVA K), intercept = (r/fw)^2. The count's own variance supplies the absolute scale. Quantiser adds step^2/12 (step = gamma DN^(gamma-1)/255 in q): ~1-2% of the variance at every level; uncorrected it biases fw 2% low.
   Spatial variance inside a frame = temporal variance (lab has no fixed pattern; real sensors: subtract two frames: checked).
4. Blur is invisible to flats (normalised kernel: constant stays constant). Edge target, sub-pixel position unknown. Naive: 10-90 width / 2.563 (FACTS f, derived) over-reads because it includes the pixel's own footprint and depends on phase. By synthesis: the renderer already averages each pixel
   (2 rays), so render the step as the program would, blur by trial sigma, keep sigma and the sub-pixel position that match: one blur is the difference.
5. The controller: invisible in manual mode; its only trace is the log (gain per frame). level = mean(DN^gamma)/gain; gain = clamp(target/level, 1, maxGain): plateau = maxGain, middle: gain*level = target. The street never leaves the cap/hyperbola (min gain 1.86): the floor at 1 is declared, not measured (the program never reaches it either: min 1.80).
6. Assemble: camera = {ev = kappa fw, fw, read, blur, gamma, target, maxGain} -> L.sense (bit-exact SV.sense with switches). Same scenes/lights as the exact-stage program (paired). Price: aaaa vs calibrated(k) vs aaba; the parts (N, B, A and pairs) by the same Shapley average as Lesson 2 (3 players, 6 orders).
7. CNR: contrast-to-noise ratio of a pedestrian from the calibrated law at the logged gain; ideal-observer bound P(found) = Phi(CNR - z), z from 10% false alarms over 576 cells (1 - 0.9^(1/576) per cell). Table by CNR bin: bound vs the exact-stage detector vs the street-trained detector. Noise explains a small part of the misses.
8. Road not taken: motion. blur = f v t / Z; brute-force integral; here sub-pixel, at 1,920 px several pixels.
9. Exit: the exposure log is a light meter. Program frames: gain 1.80-2.29 (median 1.98), level 0.052-0.067 (all alike). Street: gain 1.86-8 (median 5.9, 33.8% at the cap), level 0.002-0.065 (median 0.0203). 99.7% of the street's frames are darker than the program's darkest 1%.
   Calibrated camera does not move the label-free meter (93.7%). Baton: what should be allowed to vary between two pictures of the same scene, and what must not?

## Numbers that differ from the spec / batons
* program gain: median 1.98 (spec said ~1.6), range 1.80-2.29.
* street logs 1000: min 1.86, median 5.91, cap 33.8%.

## Decisions
* Evidence kit of size k: k frames at each of 11 levels (stops -7..3), k edge frames, 30k logged frames; k = 1, 2, 4, 8, 16, 32. The estimators are matched to the lab's parametric camera, so evidence is not the bottleneck: fw +-0.6% at k = 1; the misspecification risk is what matters (limits box).
* Calibrated programs use the SAME scenes/lights as the table's training sets (paired: only the camera parameters differ).
* Page widget: main slider k; select (flats / edge / log); light slider (stops below noon); checkboxes for the program-side sensor's parts; panel B = same radiance through ideal / calibrated / street camera with heat maps of a chosen detector.

## Final status (2026-10-06 evening)
* Page `03_the_camera_is_a_measurement.html` is assembled by `node fill.js` from `page.tpl.html` + `script.js` + `core.txt` + `facts.json` (facts: `node fill.js --facts` runs the full oracle; with FAST=1 the oracle skips only the from-scratch trained cell).
  The baton spans are filled from `tools/chain/batons_syn.json` (single source); the exit baton S03-04 was reset through `sync_batons.py` with the measured numbers (program gains near 2 against the street's 1.9 to 8; controller worth 1 point in the program's light, 7 in the street's).
* Oracle: full run 75 s on a loaded machine (FAST about 50 s); builder `--check` 85 s. Widget claims in "What to try" are checked by section J of the oracle (verdicts of the ideal-sensor and calibrated detectors at noon and 3 stops; CNR per stop ratios lie between 1/2 and 1/sqrt 2).
* Logic moved out of the page into the private engine: `L.modelOf`, `L.box`, `L.verdict`, `L.storedLog`; the view draws the verdict line itself ("28.6 > -3.3 · alarm elsewhere").
* Page size 45.9 KB (cap 48): 196 quoted numbers; the inline widget script is 4.7 KB.
* Known limits of the lesson: the estimators are matched to the lab's parametric camera (said in the limits box); no fixed pattern, dark current, black level; the floor of the controller (gain 1) is declared, not measured (the street never gets brighter than gain 1.86).
