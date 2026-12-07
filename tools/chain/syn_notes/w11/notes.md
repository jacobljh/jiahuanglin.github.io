# Lesson 11 — What braking changes: argument chain and decisions (writer's notes, 2026-10-06)

## Findings that shaped the design (all measured with l11_episode.js, probes in this folder)
* The lead's probe (proto/episode_probe.js) has a bug: it breaks out of the frame loop when the front is within 0.3 m of the pedestrian's plane
  and so skips the collision test for about 0.3/0.8 of the episodes (frames are 0.8 m apart at 8 m/s). Its "47% without braking" is really about 70% at v0 = 8.
  Do not use its numbers; the engine tests the collision in closed form.
* Cost per frame: render 0.3 ms, sense 0.8 ms, score 1.0 ms. An episode needs frames only up to the decision (the decision is final, the outcome after it is closed-form kinematics).
* Regime chosen: v0 = 7 m/s, a = 3 m/s^2, tau = 0.4 s (assumptions of the lab). Stopping distance 10.97 m ~ case R (closer than 12 m): R is where no braking can stop the shuttle.
  coast collision ~50% (R 96%, 12-16 m 95-100%, 16-22 m 54%, 22+ m 6%). v0 = 8 makes R and B2 hopeless, v0 = 6 makes everything but R easy.
* A decision rule of 2 alarms in 3 frames at the exam's threshold (10% per-frame false alarms) decides in about 4-10 frames.
* Closed loop at v0 = 7 (stratified, natural weights): bbba collides 16-17% with the policy (R 98%, B2 38%, B3 7%, B4 0), aaaa 36%, with detection rates 96% vs 71%.
  Lesson-6 oversampled detectors (q10u, q25u) are the same as natural in closed loop (R is infeasible, B2 differences within noise). The per-frame R-slice gains of Lesson 6 do not reach the closed loop.
* CRN variance ratio k (paired vs independent difference): about 4-10 for near-twin detectors (nat vs q10u/q25u), about 1.1-1.4 for very different ones (nat vs aaaa).
* Human-driver logs (noticing threshold A ~ U(6,40) px^2 on the full silhouette, brake tau_h = 0.7 s after 6 px^2 show): naive contrast -15 points, truth (everyone brakes vs nobody) -44 points,
  stratified -55 / -59 where both kinds exist; R: 91% braked, effect on collisions ~0 but impact speed 6.7 -> 4.4 m/s; B4: 9% braked. No sign reversal in the lab (the toy shows it exactly).
* Street world = REAL pipe + walking speed U(0.6, 2.2) (same mean 1.4 as the program): the same detector collides 14.9% vs 16.5%; R 81-88% vs 98%.

## The chain
1. The exam is open loop; the shuttle has a speed, a deceleration and a latency; the episode; stopping distance and deadline; policy; what the exam cannot say.
2. Logs of human driving: who brakes is who saw him; toy by pencil (reversal), the lab's logs (attenuation), positivity at both ends.
3. The intervention: both branches from the same situation; effect of the policy's braking by distance; saved / caused / same.
4. CRN: Var(X - Y) identity; the measured correlation; k; episodes needed.
5. The stopping margin and the exam; the consecutive-frame correlation; the debounce.
6. Exit: the same detector in the program's world and in the street's world.

## Handoff (2026-10-06, wrap-up)
DONE: page 49,073 B (cap 49,152: only 79 B spare, and S10-11 is Lesson 10's text: if it grows, cut a sentence in w11/assemble_page.py); l11_episode.js (API in header; resample fixed, opts.extra added), l11_view.js (live episodes cached), l11_data.js (merged, build --check ok before the last engine edits), oracle (~15 s, 605 facts); exit baton S11-12 set from w11/exit_baton.txt (measured: k 7.2, z 2.9 vs 1.6, 9.3%→20.0%, 19.2 points); people-neutral wording applied.
VALIDATOR: last run "OK — all checks passed" (310 numbers, 25 s). NOT RUN: qa_layout.py; optional test_l11.js not written.
REBUILD the page (pieces/ + assembler hold the prose; never hand-edit numbers): python3 tools/chain/syn_notes/w11/assemble_page.py && python3 tools/chain/syn_notes/w11/fill.py tools/chain/syn_notes/w11/o11.out && python3 tools/chain/syn_notes/sync_batons.py
FACTS: cd tools/chain/verify && L11_FACTS=1 node syn_11_what_braking_changes.js > ../syn_notes/w11/o11.out
CHECK: node tools/chain/verify/engine/build_l11.js --check ; python3 tools/chain/validate_chain.py --series syn --only 11 --widgets --oracles 2>&1 | head -60 | cut -c1-400 ; python3 tools/chain/qa_layout.py --series syn --only 11
DIFFERS FROM SPEC: v0 = 7 m/s (not 8); lab logs attenuate (-10.5 vs -42.3), no sign reversal (the toy reverses); oversampling does not help the loop; case R is infeasible at 7 m/s (97.6% collide); dom_probe's vm runs scoring ~60x slower (page caches live episodes).
