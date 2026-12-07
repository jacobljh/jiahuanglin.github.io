# Lesson 5 — Cover the cases: the argument chain (writer's notes)

## Entry (S04-05)
Light repaired (66 -> 62); a scene repair worth 5.5 points while the pixels were wrong is worth 14.8 now; every pedestrian the program drew stood in the open within 16 m.
Which real cases does the scene never draw, and how do we count them?

## Measured before writing (lab, not spec)
* Close step-out (axis nearer than 12 m, behind a van): **1 frame in 123** (8,136 of 10^6 scene draws), NOT 1 in 142: the spec's 142 is 3000/21, the test set's own count. 1,600 frames hold 13.
* Ruler: foot row -> distance; reads in whole rows; relative half-width 3.4% (8 m) .. 10.3% (24 m); band edges where the row changes: 12.58, 16.05, 22.16 m. 16 m falls on a row boundary (16.05) so the program's range edge is resolved exactly.
* Step-out call = pedestrian's outline touches a vehicle outline whose lowest row (in the touching columns) is at/below his feet: 228 of 228 step-outs, 0 false calls on 1,323 exam pedestrians. Width-of-mask is NOT a usable visible-fraction ruler (2.6 px wide at 16 m); area/whole-area is (corr .83 on step-outs).
* Coverage by ruler 41.5-41.8% (truth 40.4-40.7: the ruler reads 16.0-16.25 m inside); beyond 16 m 52%; step-out 17.2%.
* Detector misses by group (seed 1, tables' models): abba open<=16 m 32.1, open>16 m 80.8, step-out 87.3; bbba 15.6 / 63.1 / 80.3. Close step-outs (stratified, counted by the exam): abba 71.0, bbba 53.2 vs open at the same distances 19.2 / 9.0.
* Scene components on abba (seed 1, N=1600): dist+emerge 54.1; +van 51.6; +clutter 47.2 (!); +van+clutter 47.3; +body 51.6. Clutter alone is worth ~1.4 on abba, ~7 once the pedestrians are right: the third compounding.
* Meter vs clutter rate lam (dist+emerge, seed 1): 0.5 -> 25.4%, .75 -> 18.7, 1.0 -> 16.3, 1.5 -> 13.2, 2.0 -> 8.8; exam 54.1 -> 49.7 -> 48.6 -> 47.2 -> 45.8. The meter crosses its nominal 10% at about twice the street's clutter because the van, red poles and the rest are charged to the one knob.

## The chain
1. FEEL IT. Three groups (open <= 16 m / open > 16 m / stepping out): share of the street, share the program draws (100/0/0), miss of abba and bbba detectors. Fails where no mass. Cash L2's road not taken with table cells: camera+light repairs moved open-pedestrian miss 78.9 -> 56.2 and the step-out miss 87.0 -> 87.4.
2. RULER. Labelled sample (outline each counted pedestrian and each vehicle; cost = outlines per frame x n). Ground-plane law; its error; the row table; the touch test; area fraction. Road not taken: the height ruler z = f*H/h (error constant ~7-14%, needs the height prior; worse than the foot row at every distance).
3. COUNT. 4 bands x {open, stepping out}; same ruler on the program's frames (free); drawn = q >= 1%; coverage = street's share in drawn cells = 41.5%.
4. HOW MANY. (1-p)^n = e^{-np}; 3/p; coverage sd = sqrt(p(1-p)/m); table sd(n); range ends cut short at small n; the rare cell needs hundreds. WIDGET (n slider).
5. TWO HALVES. Exam gains and meter for each component of the scene stage; the exam sees the pedestrian, the meter the background; compounding; lam sweep.
6. REPAIR + PRICE. E(n): ruler sets z range and step-out probability (matched on the ruler's counts, kappa), n = 50/200/800, 3 labelled samples x 3 seeds; vs exact dist+emerge, vs exact + clutter, vs bbba.
7. EXIT. Kinds are not frequencies: close step-out 1 in 123; 13 in 1,600 frames; bbba misses 53% of them vs 9% in the open at the same distance. -> Lesson 6.

## Forcedness check
Could a reader who has Lesson 4 predict the move? The baton asks which cases are never drawn and how to count them -> a cell table needs a coordinate per pedestrian -> only masks + the ground plane are available -> the law; the program's side is free -> compare; sample size follows from counting; the exit (a cell is still a box) follows from the rarest cell's frequency.
