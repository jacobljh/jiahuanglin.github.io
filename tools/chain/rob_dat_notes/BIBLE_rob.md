# BIBLE_rob.md — "Training a Robot Model, from first principles" (15 lessons, dir `robot_model_training`)

Read §0–§3 once, then the spec of your lesson (§4) and the specs of its neighbours. Batons: `tools/chain/batons_rob.json`
(seams S00-01 … S14-15, S15-x; the exit baton of lesson N is S(N)-(N+1), its entry baton S(N-1)-N). Old lessons still sit in
`all_lessons/robot_model_training/*.html` until the swap: read them for ideas only; their numbers are unverified, never copy them.

## 0. The thesis and the relay

**A robot model is a chooser trained from the data of a chooser. Each lesson is the next way the copy fails and the repair.**

| N | Lesson (slug) | Failure it opens with | Repair (the one move) |
|---|---|---|---|
| 1 | the_policy_contract | (from the world-model track) a chooser must be cheap and learnable | copy a person; two scores: copy error vs success |
| 2 | the_policy_writes_its_own_test_set | clone copies the expert, fails in the loop | derive the loop: gain J, extrapolation κ, cost ∝ horizon² |
| 3 | labels_on_your_own_states | only the expert knows what to do in a state the clone wandered into | DAgger / takeover corrections: label the states the policy visits |
| 4 | people_are_not_functions | two operators → regression returns their average | output a distribution, act by sampling |
| 5 | commit_action_chunks | per-step sampling dithers at the fork | sample a whole chunk, execute it |
| 6 | feedback_in_the_action | velocity chunks integrate plant noise | output tracked targets (stiff tracker) |
| 7 | how_much_data_coverage | targets copy the demo world; need layouts | coverage law: success vs number of layouts |
| 8 | other_bodies | hundreds of layouts is weeks on one arm | pool other arms in a shared action space |
| 9 | watching_video | robot data ≪ human video, but video has no actions | inverse-dynamics pseudo-labels |
| 10 | what_cameras_cannot_see | video has no force; insertion at 1 mm clearance | force in the observation, a yielding action |
| 11 | simulation_gap | force data are slow and wear the robot | simulate; randomise and calibrate |
| 12 | reward_as_teacher | no expert in the simulator, only a score | RL, from a good prior, as a residual |
| 13 | anatomy_two_clocks | one model must read, feel, emit chunks, within one step | slow reasoner + fast action network |
| 14 | the_training_recipe | staged training forgets | stages + co-training mixture |
| 15 | evaluation_you_can_afford | a checkpoint needs a verdict | success is a count: intervals, power, price |

The track is the *middle* of a three-track arc: `world_model_training` (kept; its lesson 14 ends by asking what a robot learns by
copying a person, which is baton S00-01) → this track → `embodied_training_data` (its lesson 1 opens with baton S15-x).

## 1. The Bench (shared world; engine `all_lessons/robot_model_training_new/bench.js`, global `BN`)

Read the head comments of `bench.js` and the R01 page+oracle. Standing facts (all lessons use the same world unless the spec says otherwise):

* **Arm.** Planar two-link, 0.5 m + 0.5 m, base at the origin, x right, y up. q = joint angles (rad). Command u = joint velocities (rad/s)
  at 20 Hz (dt = 0.05 s). Plant `BN.plant({gain, lag, delay, noise, vmax})`: realised joint velocity = gain × clipped command (optionally lagged/delayed)
  plus Gaussian noise of std `noise` rad/s every step. Default evaluation noise ("gust") = 0.05 rad/s ≈ 1 cm of open-loop drift per second at the cup.
* **Course (the slalom).** `BN.slalom.world(n, {shift, tilt, s0, body})`: n posts (vases), 0.2 m apart, at height 0.55 m starting x = −0.3 m. The cup starts
  20 cm before the first post (start jitter std 1 cm) and must get 10 cm past the last without touching one. Touch = cup centre within 5 cm of a post centre
  (post radius 3.5 cm + grip 1.5 cm). The expert passes each post 10 cm off its centre on alternating sides, so the margin is 5 cm; `s0 = ±1` picks the side of
  the first post. `shift` moves the whole row up (m), `tilt` tilts it (m per m).
* **Expert.** `BN.slalom.expertAct(w, q)`: a carrot-chaser (aim 6 cm ahead on its S-curve path, 15 cm/s) with a damped least-squares Jacobian. A function of q (and the
  layout), so it can label *any* state: that is what makes DAgger and distillation possible on the Bench. Expert success 100 % at the default gust.
* **Observation and action of a learner.** Default: observation = q (2 numbers), action = u (2 numbers). The layout is *baked into the data* (the policy is a table for
  the course it saw) until lesson 7 gives the layout as an input and lesson 8 changes the observation to the end-effector position.
* **Learners.** `BN.NW(h[])` nearest-demo kernel regressor (store frames; predict = kernel-weighted mean of stored actions; kernel truncated at 3 bandwidths; outside it, copy the
  single nearest stored frame; `NW.sample` draws one stored example ∝ kernel weight); default bandwidth h = 0.02 rad (≈ 1.5 cm at the cup). Also `BN.RFF` (random-feature ridge),
  `BN.MLP(sizes, seed)` (tanh network + Adam), `BN.kmeans`. Lessons may add private learners (mixture head, codebook, small flow/denoiser, inverse-dynamics model).
* **Evaluation.** `BN.evaluate(w, policyFactory, N, seed, {noise, jit, kick, world})` → success, collision, timeout, Wilson interval, mean deviation, rollouts. Headline numbers use
  N = 200 rollouts, 95 % Wilson interval, fixed seeds in the oracle. `BN.costCurve(rolls, T, tube)` = expected number of the first t steps that were lost (collided, or farther
  than `tube` metres from the expert's path).
* **Headline numbers of R01 (recompute by running its oracle; reuse, do not re-derive differently):** 20 demonstrations, 5 posts, gust 0.05: copy error on held-out expert frames
  a few percent of the action scale; error on the clone's own frames ≈ 4× that; success ≈ 62 % at 5 posts and ≈ 48 % at 6; demonstrations recorded calm and clean repeat themselves
  (more of them barely help), plant noise is what exposes a clone; planner-at-every-step vs stored policy arithmetic (500 ms vs 50 ms budget).
* **Prototype findings by the lead (2026-10-01, `$SP/w02/*.js`; reproduce them, do not trust them).** (i) Courses of more than 6 posts leave the arm's reach (7 and 8 posts: 0 % for every policy): **n ≤ 6**.
  (ii) 5 posts, gust 0.05, calm demonstrations: success saturates at ≈ 0.6 once there are ≈ 10 demonstrations (3 → 0.54, 10 → 0.63, 20 → 0.63, 160 → 0.63); demonstrations recorded under the same gust saturate at ≈ 0.85. More of the same kind buys nothing.
  (iii) Cost C(t) = expected steps lost with tube 3 cm: log–log slope ≈ 2.0 (1.9–2.1) at every demonstration count; with a 4–5 cm tube and absorbing collisions the slope reads 2.3–2.9. The expert under the same gust never leaves a 4 cm tube (it does leave a 3 cm one ≈ 7 % of steps), so use a ≥ 4 cm tube when you
  need "the policy left", and say which tube you used. (iv) Cost per step C/T for the clone rises with the course length (≈ 0.10 at 2 posts → ≈ 0.33 at 6); after DAgger it is ≈ 4× lower (0.03 → 0.07) but still grows, because a collision is absorbing: the T → T² story is exact for *recoverable* cost (time out of the tube, run with ghost posts that do not end the
  rollout), and an absorbing failure keeps a hazard per step even when it is small. Report both honestly. (v) DAgger (5 fresh rollouts per round, expert labels every frame, ≈ 900 frames per round): success 0.64 → 0.88 (round 2) → 0.96–0.98 (rounds 3–4), then flat.
* **Honesty rules.** The Bench is low-dimensional and smooth learners hide some failures that high-dimensional image policies show. Say so where it matters instead of manufacturing a failure.
  A number the Bench contradicts (versus the lesson plan or a baton) is reported as measured; see §2 "baton defects".

## 2. Process rules specific to this track

* **Baton defects.** The batons were written before the experiments. Their *qualitative* claims are the design; their *numbers* ("a quarter of the rollouts", "hundreds of layouts") are predictions.
  Prototype the entry and exit claims first (writer step 3). If a claim fails, STOP, write `$SP/w<id>/BATON_DEFECT.md` with the measured values and your proposed replacement sentence, and return
  with that as your final message instead of writing the page. The lead edits the batons and re-launches you. Do not silently soften a claim.
* **Speed budget.** A control change repaints < ~80 ms. Pre-compute expensive sweeps once per parameter combination and cache (as R01 does), fill a default curve progressively with `setTimeout`.
  Use N ≤ 40–60 rollouts inside widgets, N = 200 in oracles for quoted numbers, and quote only digits that are stable.
* **Honest limits.** Every page has a "What this lesson did not do" callout that names the later lesson that owns each limit.
* **External facts** from `$SP/FACTS_robot_*.md` only (named in your spec), tagged VERIFIED/DERIVED, cited by name and year in prose, never URLs.
  If the FACTS file does not hold a fact you would like, derive it with the Bench or leave it out.

## 3. Vocabulary (use exactly; do not introduce synonyms)

the Bench · the course · post (the vases on the table; "vase" only in the lesson that shifts them) · the expert · a demonstration · a frame (one observation–action pair, 0.05 s) ·
the clone (a policy trained by copying) · expert frames / own frames (frames the expert / the clone produced) · copy error (distance of the clone's action from the expert's, on a set of frames) ·
success / collision / timeout · gust (plant noise) · calm / messy demonstrations · the tube (distance band around the expert's path) · horizon T (steps) · cost C(T) (expected steps lost) ·
loop gain J · extrapolation error κ · chunk (a sequence of actions executed without looking) · target (an absolute position command tracked by a stiff controller) · layout (θ = shift, tilt) · coverage ·
exchange rate (own-robot hours replaced by an hour of another source; lesson 1 of the data track owns it) · the baton (never use this word in reader prose; say "the question this leaves").

## 4. Per-lesson specs

Format per lesson: **Entry** (what the reader must feel, with the number to reproduce) · **Constraints** · **Rejected by computation** · **Move** · **Widget** · **Numbers to check** · **Exit** · **Facts** (sections of the FACTS files) · **Dedupe** (what other tracks own) · **Risks / fallback**.
Titles, summaries and the batons are in `batons_rob.json`. Slugs: `NN_slug.html` as in §0.

### R01 — the_policy_contract (exists; the exemplar)
Done and validated. Read it and its oracle. Small pending fixes (lead): interview prompt "plus or minus six points" → data-n `ci_half`; Road-not-taken "more of the same" → quote `demo40_own`.

### R02 — the_policy_writes_its_own_test_set (lead writes it as exemplar #2; if delegated, follow this)
* **Entry.** S01-02: ≈ 4× own-frame error, success 62 % → 48 % from 5 to 6 posts. Show the picture: 30 faint clone rollouts leaving the funnel of stored frames.
* **Constraints.** A model of the loop that predicts cost vs horizon from quantities that are measured, not fitted. Courses are 1–6 posts (beyond that the course leaves the arm's reach: say so).
* **Derivation.** Deviation e_t = distance from the expert's path. e_{t+1} = (J + κ·[outside funnel]) e_t + ε. J = loop gain set by the action representation (a velocity output integrates: J = 1; a tracked
  absolute target pulls back: J < 1, owned by R06); κ = growth of the learner's action error off the data (nearest-frame fallback copies an action meant for a point on the path); ε = per-step
  noise. Hazard h = P(leave the funnel in a step) measured from rollouts ≈ constant ⇒ P(out by t) ≈ ht ⇒ C(T) ≈ hT²/2 when departures absorb (collision or lost task). Measure the log–log slope of C(t) (≈ 2.0 at tube 3 cm; the number depends on the tube and on whether collisions absorb: state it),
  the hazard per step, the funnel width from the data (tube), and what more data does: more calm demos change nothing past ≈ 10 (success 0.54 at 3 demos, 0.63 at 10, 0.63 at 160); demonstrations recorded under the gust lower the curve (≈ 0.85) and leave the slope.
* **Widget.** Sliders: posts 1–6 (first), demonstrations 5–40, gust; canvas: rollouts + funnel; log–log cost curve with fitted slope and slope-1/slope-2 guides; readouts h, slope, C(T).
* **Exit.** S02-03. Caveat paragraph: smooth learners and absolute targets hide compounding in a low-dimensional world; image policies do not (R06 returns to J).
* **Facts.** FACTS_robot_imitation: Ross & Bagnell 2010 / Ross, Gordon, Bagnell 2011 T² bound; Pomerleau 1989 ALVINN failure; Bojarski 2016 driving. **Dedupe.** `reinforcement_learning/lessons/17_imitation_irl`, old `02_imitation_and_its_lie`.

### R03 — labels_on_your_own_states
* **Entry.** S02-03: slope 2; more demos only shift; the expert is the only oracle. Reproduce R02's cost curve at 20 demos as the opening picture (computed again, same seeds).
* **Constraints.** Labels from the expert; states from the policy; budget counted in labelled frames (and, second, in expert-seconds).
* **Rejected by computation.** (a) 2×, 4× more expert demonstrations at an equal label budget: curve moves down, slope stays 2. (b) Noise injection (the expert drives under injected noise, labels are the clean actions):
  widens the funnel; there is a best noise level and it is not zero; it needs the expert to operate off its path. (c) Labelling the clone's own *recorded* runs offline with a *noisy human-like labeller*: show label noise σ_label degrading it.
* **Move.** DAgger: round 0 = demonstrations; each later round, run the current policy (a β-mixture with the expert in early rounds), the expert labels every frame visited, aggregate, retrain (for the NW learner: store). Measure success and cost vs rounds at equal cumulative
  labelled frames: success 0.64 → ≈ 0.96 after 4 rounds of 5 rollouts (≈ 900 labelled frames per round); cost per step falls ≈ 4× at every course length. The textbook "quadratic → linear" holds for recoverable cost; show it with the time-out-of-tube cost on ghost rollouts and say plainly that with absorbing collisions the
  hazard per step is small but nonzero (see §1 findings iv). Do not claim a bend of the log–log slope that the measurement does not show. Then the price of labels: the expert here is a program; a person cannot label states they did not drive. Model the **takeover** (human-gated): the person watches the clone, takes over after a reaction delay τ (0.3 s = 6 frames) when it leaves the tube,
  drives it back, hands back; only takeover frames are labelled. Compare labelled frames and expert-seconds per point of success for full-run labelling vs takeover.
* **Widget.** Slider: DAgger rounds 0–10 (first); selectors: labeller (every frame / takeover with delay), compare-with (more demos / noise injection). Canvas: rollouts at the chosen round with labelled frames dotted by round; right: success vs labelled frames for the three strategies.
* **Exit.** Add a second operator who passes the first post on the other side (`s0 = −1`): at the start frame the two operators' actions point opposite ways and the kernel average points into post 1. Show the action arrows at the start frame and the success collapse (S03-04: "a route that runs into the post").
* **Facts.** FACTS_robot_imitation: DAgger (Ross, Gordon, Bagnell 2011), DART (Laskey et al. 2017), HG-DAgger (Kelly et al. 2019), interventions (Spencer et al. 2020; Jang et al. 2021 BC-Z if verified). **Dedupe.** RL/17; old `05_fixing_the_distribution`.
* **Risks.** DAgger may reach ~100 % in 2–3 rounds on the Bench; then the story is "rounds and labelled frames needed", say so. If the cost slope does not bend because the NW fallback already keeps the policy near the path, report and use the tube cost.

### R04 — people_are_not_functions
* **Entry.** S03-04 + R03's exit picture. Two-operator dataset (A: `s0 = +1`, B: `s0 = −1`; 20 + 20 demos): mean regression success ≈ low; show the averaged action and the two route clusters at the start frame and at each crossing between posts (the two routes cross midway between posts).
* **Constraints.** The policy must (i) put mass on two separate actions, (ii) sample in ≪ 50 ms, (iii) train on the same frames, (iv) reduce to R01 when the data have one mode.
* **Rejected by computation.** Mean (squared error): collides. Component-wise median / L1: still between the modes. Argmax (mode): succeeds on this course but is discontinuous where the modes' weights cross, chatters, and throws away the other operator on tasks where both routes are needed
  (e.g. an operator-conditioned task or a layout with both sides blocked at different times). Candidates that survive: kernel sampling (`NW.sample`), a K-component mixture head fitted by EM/gradient (private learner), a codebook of K prototypes via k-means plus a classifier over bins (the action-tokenisation idea), and mention the high-capacity samplers (diffusion/flow) as "learn to draw instead of learn the density" without implementing them (or a 1-D toy denoiser if it fits the size).
* **Move.** Represent p(u | o) and act by drawing from it every step. Show sampling recovers both routes; show a mixture head with K = 1 (mean again) vs K = 2 vs K = 8 and the codebook resolution trade (too few bins → coarse, too many → sparse).
* **Widget.** Slider: share of operator B in the data 0–50 % (first); selector head type (mean / kernel sample / mixture / codebook), K. Canvas: scatter of sampled actions at the start frame vs their mean + route histogram of rollouts. Readouts: success, collisions, share of rollouts passing post 1 above/below, route flips per course.
* **Exit.** Per-step sampling dithers where the two routes cross: count flips of the lateral velocity sign near the crossing and the collisions it causes (S04-05 says "a quarter of the rollouts still end in a post": measure it; if it is not about a quarter, report it as a baton defect).
* **Facts.** FACTS_robot_imitation: Implicit BC (Florence et al. 2021), Behavior Transformers (Shafiullah et al. 2022), Diffusion Policy (Chi et al. 2023), mixture density networks (Bishop 1994, textbook), RT-1 action bins (Brohan et al. 2022: 256 bins). **Dedupe.** old `03_multimodality_and_chunking`; `world_model_training/07_stochastic_futures_heads` (distribution heads in prediction: link, do not repeat).
* **Risks.** Dithering strength depends on bandwidth h and gust. Choose h and the data (hold-out) before quoting; say which knob makes dithering worse.

### R05 — commit_action_chunks
* **Entry.** S04-05: dithering at the crossings. Reproduce R04's per-step sampling number.
* **Constraints.** The route must be chosen once per fork; execute it for a while; we pay by not looking.
* **Rejected by computation.** Hysteresis / lower sampling temperature (still re-decides every step, commits too hard or not at all); holding a latent mode per course (chooses once and never recovers); averaging overlapping chunks (temporal ensembling) is the old averaging problem again for multimodal data: show that it re-creates the collision for a two-route fork.
* **Move.** Sample a chunk of H consecutive actions from the joint distribution of the next H actions given the observation (nearest-demo sampling of whole sequences: store (frame, next-H actions) pairs), execute all of it, resample. Measure decisions per course = T/H, route flips per course vs H, collision at the fork vs H.
  The price: open loop for H steps. Drift of a chunk of velocity commands under gust σ: std ≈ σ·dt·√H per joint (random part) + gain error × displacement (systematic part, from `plant.gain`). Measure at H = 1…40: success is humped; the left slope is dithering, the right slope is drift. State the H* implied by the margin and the noise.
* **Widget.** Slider: chunk length H 1–40 (first); gust, plant gain; canvas: rollouts with chunk boundaries; curves vs H (route flips, drift at the end of chunk, success). Readouts.
* **Exit.** S05-06: drift pays back the gain. Show the gain-error (e.g. gain 0.85) case where chunks of 20+ steps drift out of the 5 cm margin.
* **Facts.** FACTS_robot_scale/imitation: ACT (Zhao et al. 2023; chunk 100 at 50 Hz; temporal ensembling), Diffusion Policy (execute 8 of 16), π0 (Black et al. 2024; 50-step chunks), RT-2/OpenVLA single-step actions. **Dedupe.** old `03_multimodality_and_chunking`.

### R06 — feedback_in_the_action
* **Entry.** S05-06: chunk drift and the success hump from R05 at gain 0.85 / gust 0.08.
* **Constraints.** The output must (i) say where to be, not how to move, (ii) be corrected by a fast inner loop, (iii) not fight the world.
* **Derivation.** Velocity output: e_{t+1} = e_t + ε (J = 1, random walk, std ≈ σ dt √t). Target output with a stiff tracker u = K(q* − q) (clipped to vmax): e_{t+1} = (1 − K dt·gain) e_t + ε (J < 1, stationary std σ dt/√(1 − J²)). With delay d the loop is stable only if K dt·gain < ~1/(d + 1)-ish (derive or measure the stability boundary: too stiff oscillates). Measure success and drift vs chunk length for both outputs and vs stiffness K.
  Resolution of an action: a target must be accurate to the margin / lever arm (5 cm / 1 m ≈ 0.05 rad ≈ 3°); relate to action quantisation (256 bins over ±π is 0.025 rad per bin).
* **Rejected by computation.** Lower gust (changes the world, not the policy); shorter chunks (gives up the commit of R05); stiffer than the delay allows (oscillation); a target that is an end-effector point with no tracker (a tracker is what removes the noise).
* **Move.** Chunk of absolute joint targets + stiff tracker. On the demonstrated layout: success nearly 100 % at every chunk length, including the whole course in one chunk.
* **Widget.** Slider: chunk length 1–full course (first); selector output (velocity / target), stiffness K, delay. Canvas: rollouts, drift vs time with the two J's. Readouts: success, final drift, stability flag.
* **Exit.** Targets are anchored to the demonstrations' world: shift the row by 0–10 cm (`shift`): success falls from ≈ 100 % to ≈ 0 near the 5 cm margin; the tracker walks into the vase faithfully (S06-07).
* **Facts.** FACTS_robot_imitation/scale: ACT/ALOHA joint-position targets with PD; Diffusion Policy position vs velocity control finding if verified; RT-1/RT-2 delta end-effector actions; DROID/OXE action conventions. **Dedupe.** old `01_the_action_is_the_hard_part`.
* **Risks.** Absolute targets can make the Bench *too* easy (the cup is re-anchored every step); report J < 1 honestly and keep the exit (layout shift) as the reason the story continues.

### R07 — how_much_data_coverage
* **Entry.** S06-07: the shift curve. The reader sees the policy must read the layout.
* **Constraints.** The policy must take the layout θ (shift s, tilt τ; two numbers) as input; the test layouts are new; data cost is counted in layouts × demonstrations per layout.
* **Derivation.** A local learner's error at a test layout θ* ≈ distance to the nearest demonstrated layout (measure: the error of NW over (q, θ) vs that distance). Success needs the nearest-layout distance below a tolerance r; with N layouts uniform in a d-dimensional box the nearest-distance quantile scales as N^(−1/d), so error ∝ N^(−1/d) and the coverage fraction is 1 − exp(−N·V_r/V). Repeated demonstrations of one layout only average the per-step noise: past 2–3 they buy almost nothing (measure).
* **Move.** Layouts, not demonstrations, are the currency. Fit the exponent from the Bench (d = 1: shift only; d = 2: shift and tilt) and compare with 1/d; extrapolate the number of layouts for 90 %.
* **Widget.** Slider: number of layouts N 1–256, log (first); demonstrations per layout 1–8; layout dimension d ∈ {1, 2}. Canvas: layout space with demonstrated layouts as dots and a success heat map; log–log error vs N with fitted exponent and the 1/d guide.
* **Exit.** S07-08 (revised after the first writer's baton-defect report; its measurements stand): 90 % needs 13 layouts at d = 1 and 112 at d = 2 (box ±10 cm shift, ±0.2 tilt); N90 scales as (range varied)/(width one layout covers) per number, so every further number multiplies the count by that ratio; operator time at stated Bench prices (9.3 s per demonstration + 20 s cup reset + 120 s layout rebuild) is 4.6-6.4 h for the 112 layouts at 1-3 demonstrations each, and RT-1's fleet pace (130k demonstrations, 13 robots, 17 months = 588 per robot-month, DERIVED) makes 112-336 demonstrations 0.8-2.4 weeks of one robot; a real scene has many more than two numbers, so one arm cannot pay; other labs have collected data on other arms.
* **Facts.** FACTS_robot_scale: "Data Scaling Laws in Imitation Learning for Robotic Manipulation" (Lin et al. 2024: power laws in environments/objects, diminishing returns in demonstrations per environment), DROID (Khazatsky et al. 2024), RT-1 (Brohan et al. 2022), Bridge V2 (Walke et al. 2023), operator throughput numbers. **Dedupe.** old `04_where_demonstrations_come_from`; E track owns prices.
* **Risks.** d = 2 may saturate quickly; widen the layout box until the curve has range (shift ±10 cm, tilt ±0.2). State the box.

### R08 — other_bodies
* **Entry.** S07-08 + the N₉₀ cost. Other arms exist (`BN.arm.body(L1, L2)`: e.g. 0.6 + 0.4, 0.45 + 0.55; and one with different dynamics: slower, lagged).
* **Constraints.** A foreign demonstration must be a correct label for *my* arm; each arm has its own joints and dynamics.
* **Rejected by computation.** (a) Pool joint-space (q, u) frames directly: the same joint command moves the foreign cup a different way (angle between labelled and correct motion measured) ⇒ worse than no data. (b) Pool and add an embodiment tag: the kernel treats tags as far apart ⇒ no transfer; a learned tag embedding recovers some. (c) Pool in the end-effector frame: observation = cup position p (+ layout), action = desired cup velocity or target; each arm maps that to joints through its own Jacobian/inverse kinematics (the per-body controller). This works.
* **Move.** Shared action space + per-body low-level controller. Measure success of arm A vs number of arm-B demonstrations (0…100) for joint-space pooling vs task-space pooling. Interference: B is slower / lagged / cannot reach part of A's workspace ⇒ negative transfer on A's fast frames; weight foreign frames lower (measure the best weight).
* **Widget.** Slider: number of foreign demonstrations (first); selector: action space (joint / task), foreign body (similar / different lengths / different dynamics); foreign weight. Canvas: both arms drawn + success curves.
* **Exit.** S08-09. Total robot data is a small fraction of human video (use the FACTS numbers); video has no action channel.
* **Facts.** FACTS_robot_scale: Open X-Embodiment / RT-X (2023: 22 embodiments, > 1 M trajectories; RT-1-X, RT-2-X results), Octo (2024), CrossFormer (2024), action-space unification in π0 / OpenVLA, "embodiment as a nuisance" results. **Dedupe.** old `06_cross_embodiment`; computer_vision_3d not needed.
* **Risks.** The exchange rate (own-hours replaced) measured here is reused by E01: keep the measurement function clean and exported in a private engine file.

### R09 — watching_video
* **Entry.** S08-09: pooled robot data ≪ video; video has no actions.
* **Constraints.** A way to recover actions from consecutive states; a handful of labelled hours; a way to know what the recovered actions are worth.
* **Move.** Inverse-dynamics model (IDM): f(o_t, o_{t+1}) → u_t, trained on a few labelled demonstrations, then used to label unlabelled state-only trajectories; train the policy on pseudo-labels. Bench: "video" = state trajectories (q or cup positions) of the slalom, other layouts or an unseen demonstrator, without actions. Measure IDM error vs labelled hours (power law?), policy success vs hours of video at fixed labelled hours: rises, then hits a floor set by IDM error and by what the plant hides (the realised velocity is not the command: lag, gain, noise).
* **Rejected by computation.** Pseudo-label with the policy itself (self-training: no new information, copies errors); latent actions learned with no labels at all (mention; the IDM needs a handful of labelled frames to ground units); predicting the next frame and decoding it (the world model of the upstream track) is the same IDM in disguise.
* **The missing column.** Add a pressing task (a wall at table height: the demonstrator pushes down with command −v, state does not change): the IDM infers zero command; the pseudo-labelled policy does not press; success stays 0 however many hours of video. Effort and force are not in a state change.
* **Widget.** Slider: hours of unlabelled video (first); labelled hours; selector: slalom / pressing. Canvas: IDM scatter (true vs inferred command) + success vs video hours with the floor.
* **Exit.** S09-10. Insertion with 1 mm clearance looks the same succeeding and jamming to a camera that cannot resolve 1 mm.
* **Facts.** FACTS_robot_video: VPT (Baker et al. 2022: IDM on ≈ 2k labelled hours, 70k hours pseudo-labelled), latent-action methods (LAPA 2024, Genie 2024), human-video robot learning (e.g. EgoMimic 2024, R3M/VIP if verified), GR-1/GR-2, dataset hours (Ego4D 3,670 h if verified). **Dedupe.** `world_model_training/06_inferring_the_actions`: link, then derive only what this chain needs (here: the labelled-hours trade and the missing column).

### R10 — what_cameras_cannot_see
* **Entry.** S09-10. The peg-in-hole at clearance c (mm); the camera/pose estimate resolves δ (mm); the arm repeats to σ (mm).
* **Constraints.** Contact is a spring: lateral force ∝ misalignment × stiffness; a position policy commanding a stiff position jams, and force rises with error; the sensor that sees misalignment is the wrist force sensor.
* **Rejected by computation.** (a) Better position accuracy: success ceiling ≈ P(|error| < c/2) for σ and c (compute the ceiling from the normal CDF; it moves only with σ/c). (b) Stiffer position control: jams harder. (c) A softer position gain with no force input: slides, but does not know which way.
* **Move.** Put force in the observation and make the action yield: admittance u = −C·F (+ the approach). Train from demonstrations *that recorded force* (NW over (position, force) → velocity), compare with the same demonstrations stripped of force: the policy cannot learn to yield from data that do not contain the cause. Success vs clearance for position-only / force-aware.
* **Widget.** Slider: clearance 0.2–3 mm (first); selector policy (position / position + compliant gain / force-aware); noise σ. Canvas: close-up of peg and hole, trajectory, force trace. Readouts: success, jam fraction, peak force, time to insert.
* **Exit.** S10-11. Real force data: slow insertions, wear, a real robot per demonstration; a simulator produces force for free but with the wrong stiffness and friction.
* **Facts.** needs second research wave (FACTS_robot_sim: contact, compliance, force-aware policies, remote-centre compliance, peg-in-hole learning, sensors). Only [VERIFIED] items. **Dedupe.** old `08_contact_force_and_touch`; `reinforcement_learning/lessons/75_robotic_grasping` (grasping, not insertion).
* **Engine.** Private `insertion_lab.js` (1-D or planar peg, spring contact, Coulomb friction optional).

### R11 — simulation_gap
* **Entry.** S10-11: force data are scarce; simulation gives unlimited demonstrations with wrong physics.
* **Constraints.** A policy trained on a simulator plant P_sim must work on the real plant P_real; the simulator's expert labels are free; some parameters of P_real are unknown.
* **Rejected by computation.** (a) Exact simulation (not available: measure the gap as lost success vs gain error, lag, delay on the Bench, and for the insertion stiffness). (b) More simulated data alone (the gap does not shrink with data: show). (c) Randomise as wide as possible (policy becomes cautious: success on the nominal plant falls). 
* **Move.** Randomise physics with width w around calibrated values, and calibrate (system identification: fit gain, lag, delay from n real rollouts by least squares, error ∝ 1/√n). Interior optimum: the best w is about the remaining uncertainty after calibration. Measure success on the real plant vs w for several n_cal.
* **Widget.** Slider: randomisation width w (first); real-plant mismatch; calibration rollouts n_cal; canvas: success vs w for the chosen gap, interior optimum marked; readouts.
* **Exit.** S11-12: no scripted expert exists for most tasks, only a score.
* **Facts.** needs second research wave (FACTS_robot_sim: Tobin et al. 2017 domain randomisation; OpenAI et al. 2018/2019 Dactyl and the Rubik's cube; Peng et al. 2018 dynamics randomisation; Chebotar et al. 2019 SimOpt; Makoviychuk et al. 2021 Isaac Gym; sim-to-real gap numbers). **Dedupe.** `synthetic_vision/06_sim2real_hybrid_training`, `reinforcement_learning/lessons/04_reward_and_sim`, old `09_simulation_as_data_engine`.

### R12 — reward_as_teacher
* **Entry.** S11-12: no expert, a score only (here: the course completion with a clearance bonus, optionally a progress reward).
* **Constraints.** Improve a stochastic policy using only scored rollouts; every attempt costs robot time (use 30 s per attempt including reset as the stated price).
* **Rejected by computation.** Random search over a sparse success reward from scratch (success never seen: ≈ 0 gradient); hand-shaping the reward (is prior knowledge you paid for); trusting a single seed (curves are bands, not lines).
* **Move.** Policy gradient / evolution-strategy updates (keep what scored): attempts to reach 90 % from scratch (with progress shaping), from a cloned prior (R01-style, 20 demos), and as a **residual** (frozen prior + small learned correction). Report attempts, robot-hours and the ratio.
* **Widget.** Slider: attempts 0–3000 (first); selector: start (scratch / prior / residual), reward (sparse / shaped), seeds. Canvas: learning curves with bands; readouts: attempts to 90 %, robot-hours.
* **Exit.** S12-13. Every source so far feeds a starting point; one model must read language and images, feel force, emit chunks within one control step.
* **Facts.** needs second wave (FACTS_robot_sim/rl: QT-Opt (Kalashnikov et al. 2018: ~580k grasps, ~800 robot hours), Levine et al. 2016 arm farm, HIL-SERL (Luo et al. 2024), residual RL (Johannink 2019; Silver 2018), DayDreamer (Wu et al. 2022), RL-from-prior in VLAs (π*0.6/Recap 2025 if verified)). **Dedupe.** `reinforcement_learning/lessons/{06,10,31}`: do not re-derive the policy gradient; derive the estimator you run (a few lines) and move on. Old `10_rl_as_the_residual`.

### R13 — anatomy_two_clocks
* **Entry.** S12-13.
* **Constraints.** A control step is 50 ms (20 Hz); a chunk step 20 ms (50 Hz) etc. A backbone with P parameters over N tokens costs ≈ 2PN FLOPs to read (prefill) and memory-bound time to decode; an action network emits a chunk by iterating K denoising/flow steps.
* **Rejected by computation.** One big model at the control rate (latency arithmetic: 3–7 B parameters × a few hundred tokens ⇒ tens to hundreds of ms on a stated accelerator); one small model for everything (cannot read language or generalise; the Bench stand-in: a policy without the layout/instruction input, R07); merging them into one network of the control-rate size (capacity).
* **Move.** Slow reasoner (updates the plan / layout / target every K steps with latency L) + fast action network (every step, feedback). Bench experiment: a kick or a moved post at step t; success vs L, K and chunk length; the staleness rule (the chunk must outlive latency + decision interval: H·dt > L + K·dt).
* **Widget.** Slider: reasoner latency L in frames (first); K (decision interval), chunk length, event type (kick / vase moved / none). Canvas: timeline of the two clocks over a rollout + success vs L.
* **Exit.** S13-14: training the parts in order forgets.
* **Facts.** FACTS_robot_scale (VLA models): RT-2 (Brohan et al. 2023), OpenVLA (Kim et al. 2024), π0 (Black et al. 2024: 3.3 B VLM + action expert, flow matching, 50 Hz), GR00T N1 (2025), Helix (2025), Gemini Robotics (2025), Octo. **Dedupe.** old `11_architecture_of_a_robot_model`; `world_model_training/12_distillation_realtime`.

### R14 — the_training_recipe
* **Entry.** S13-14. Bench analogue of "language knowledge": a shared MLP trained on a *knowledge task K* (a mapping unrelated to the arm, stored in the same weights) and then fine-tuned on slalom tasks B; K-accuracy falls while B-success rises. Say plainly that this is an analogue and which real result it stands for.
* **Constraints.** One set of weights; data of very different size/quality; compute per stage.
* **Rejected by computation.** Fine-tune only on B (forgets K); freeze everything but the head (cannot learn B's new features); lower the learning rate (slower forgetting, not none); replay of K at the end only.
* **Move.** Stages (pretrain broad/noisy → post-train curated → correct with on-policy corrections, R03), with a co-training mixture ρ of K-data in every batch; forgetting curve K(t); retained K and B-success vs ρ → a recommended ρ; a held-out probe of K logged every N steps is how the loss is noticed (set an alarm threshold).
* **Widget.** Slider: fraction ρ of K-data (first); selector: stage schedule, learning rate; canvas: K-probe and B-success vs training step.
* **Exit.** S14-15: a checkpoint needs a verdict at a price.
* **Facts.** needs second wave or FACTS_robot_scale: π0 pretrain/post-train recipe, RT-2 co-fine-tuning, OpenVLA, π0.5 co-training, knowledge insulation (Driess et al. 2025), "VLA forgetting" results if verified. **Dedupe.** `world_model_training/{09_training_curriculum_stages,10_data_mixture,11_post_training}`: link; here the new thing is *what forgets in a robot model and how the mixture prevents it*.

### R15 — evaluation_you_can_afford
* **Entry.** S14-15.
* **Constraints.** A trial = a robot + a person for minutes; outcomes are Bernoulli; two policies differ by a few points.
* **Derive.** Binomial, Wilson interval (n = 20 at 15/20 → ≈ 53–89 %), minimum detectable difference (two-proportion; n per arm ≈ 2(z_α/2 + z_β)² p̄(1 − p̄)/Δ²), paired comparison on the same starting conditions (only discordant pairs count), sequential stopping, rank reversals between success and progress metrics, the price (trials × minutes × cost per robot-hour).
* **Measure.** Pre-simulate 2,000 rollouts for each of two clones (e.g. 20 vs 40 demonstrations; or two recipes); subsample N trials per policy many times: probability that the verdict is right vs N, unpaired vs paired; a pair where the metric ranking reverses.
* **Widget.** Slider: trials per policy N 5–400, log (first); paired on/off; metric (success / progress); canvas: the two intervals + correct-verdict probability vs N. Readouts: interval widths, power, robot-hours.
* **Exit.** S15-x → data track E01.
* **Facts.** needs second wave (FACTS_robot_eval: RoboArena (Atreya et al. 2025), SIMPLER (Li et al. 2024), sequential/Bayesian evaluation papers, common trial counts in published papers). **Dedupe.** old `13_evaluation_you_can_afford`; `world_model_training/13_training_side_eval`.
