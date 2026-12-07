# BIBLE_dat.md — "What the Training Eats, from first principles" (9 lessons, dir `embodied_training_data`)

Read §0–§3 once, then your lesson's spec (§4) and its neighbours'. Batons: `tools/chain/batons_dat.json` (S00-01 = the robot track's S15-x … S09-x). This track is the *economics* of the robot track: each lesson adds one column to a ledger
and the last one reads the ledger. Old lessons live in `all_lessons/embodied_training_data/*.html` until the swap: ideas only, never copy their numbers.

## 0. Thesis and relay

**Value per dollar = marginal value × exchange rate ÷ price.** An hour of data is not an hour: sources differ in what an hour is worth (exchange rate), what it costs (price), how fast the next hour is worth less (diminishing returns),
how long it stays worth anything (shelf life), how many of the recorded hours are really distinct (effective hours), and what it costs to move. Each lesson measures or derives one of these on the Bench; the last combines them.

| N | Lesson (slug) | Opens with | The move |
|---|---|---|---|
| 1 | exchange_rates | a programme needs data of several kinds, no common unit | measure every source in own-robot-hour equivalents on the Bench |
| 2 | prices_and_the_ledger | rates are not dollars | price per source from labour, throughput, compute, authoring; cost per *effective* hour; two rankings disagree |
| 3 | diminishing_returns | a price is the price of the first hour | power-law value curves; buy until marginal value per dollar is equal |
| 4 | perishable_data | hours were treated as an asset that keeps its value; do corrections expire? | shelf life measured on the Bench: old corrections keep their value per frame, it falls only when the world moves outward, and what runs out is the supply of failures to correct |
| 5 | the_flywheel | corrections expire; the cheapest supply is the fleet | fleet as a source: take-off success rate |
| 6 | the_allocation_problem | sources with returns, shelf lives and a loop | max–min allocation as a sequence of purchases; instruments before price rank |
| 7 | effective_hours | an hour is not an hour of information | effective sample size, duplicates, quality, tail loss in loops |
| 8 | moving_the_bits | effective hours must reach the accelerators | bytes per hour, decode throughput, utilisation |
| 9 | what_it_eats | everything priced separately | one procedure for what to buy next; the honest answer |

## 1. The Bench for this track (engine files in `all_lessons/embodied_training_data_new/`)

* Same Bench as the robot track (read `BIBLE_rob.md` §1 and the robot lessons R03, R07, R08, R09, R10, R11 whose mechanisms the sources reuse). `bench.js` is a copy of the robot track's engine; `bodies_lab.js`, `insertion_lab.js` and `dagger_lab.js` are copies of the engines of lessons 8, 10 and 3 (read-only: E01 runs the first two live, E04 may use the third; any other engine a lesson needs it writes itself).
* **Own-robot hour.** One demonstration on the Bench is 9.3 s of expert motion (186 steps at 20 Hz), so an own-robot hour of demonstrations is 387.1 demonstrations (`LG.UNIT`). Motion hours are *not* wall-clock hours: resets, layout changes and discards are priced in lesson 2. A "layout" of lessons 7 and 8 is one demonstration of one arrangement of the posts, so on the layouts task hours = attempted layouts x 9.3 / 3600.
* **The ledger is a table, built by the lead.** `ledger.js` is read-only for writers; read its head comment first (it documents every field). It exposes
  * `LG.TABLE`: measured success-versus-hours curves per (task, source); three tasks, each measured with the engine of the robot lesson that introduced it.
    **layouts** (lessons 7, 8: how many layouts has the policy seen): own demonstrations are the baseline; sources `twin` (an arm of the same make, labelled in task space), `old` (an older arm from another laboratory), `video` (footage of a person, hand tracked in pixels, 3 mm tracker error, wobblier than the arm), `sim0.001`, `sim0.003`, `sim0.01`, `sim0.03` (a simulator whose arm model is off by that fraction, joint angles as labels: the gap), `simH0.03` (the 3 % simulator again with hand positions as labels). Each source is added to 8 or 32 own layouts: `TABLE.layouts.src[key].s[base][i]` is the success with `TABLE.layouts.M[i]` attempted source layouts, `.rho[base][i]` the exchange rate at that operating point, `.kept` the demonstrations that succeeded and were kept.
    **recover** (lessons 1-3, the five-post course): own demonstrations recorded calm, under gust 0.05 and under gust 0.10; and corrections (DAgger rounds of 5 runs each, every visited frame relabelled by the expert).
    **contact** (lesson 10, a peg with 1 mm of clearance): demonstrations with and without the force channels, and the two hand-written policies.
  * `LG.assume` and `LG.price(key, assume)`: the ONE table of price assumptions and the dollars per motion hour of each source (own, twin, old, video, sim, corr, force) it implies (wage, duty cycle, discard fraction, depreciation, compute, authoring). Every lesson reads `LG.assume` unchanged; lesson 2 argues each line and lets the reader move a copy (`LG.copyAssume()`).
  * helpers: `LG.hours(n)`, `LG.demos(h)`, `LG.pooled(key, base)`, `LG.ownCurve(space)`, `LG.ownEquivalent(curve, s)`, `LG.rate(key, base, i)`, `LG.fitPower(h, err)`, `LG.powerAt(fit, h)`.
  If a lesson needs a cell the table does not have, say so in the final message and compute it in the page or a private engine from the copied engines (`tools/chain/verify/engine/build_ledger.js` shows how every cell is made, and `--check` recomputes a sample). Do not edit `ledger.js`.
* **Scale.** The Bench task is small: its whole curve lives within an hour or two of motion. Exchange rates, cost ratios, exponents, crossings and thresholds carry to larger tasks; totals do not (lesson 3 says by how much a larger task multiplies the hours). Say this once, prominently.
* **Prices are assumptions, labelled as such.** A price enters the page in a visible table of assumptions with units (it is `LG.assume`). Use real published throughput or hours only if tagged VERIFIED in the FACTS files (FACTS_data_econ section 1: no source prints a dollar cost per collected hour); otherwise state the assumption and let the reader move it in the widget. Never present an assumed price as a fact.
* **Honesty rule.** The exchange rates and curves are Bench measurements. The lesson teaches the method and the structure of the answer (what orders of magnitude, what sign, what crosses), and says once, prominently, that real values depend on the task, the policy and the year.

## 2. Process rules specific to this track

* Baton defects: same protocol as `BIBLE_rob.md` §2 (prototype the entry/exit numbers first; if a baton's number fails, STOP, write `BATON_DEFECT.md`, return).
* Facts: `$SP/FACTS_robot_scale.md`, `FACTS_robot_video.md`, `FACTS_robot_imitation.md` and (second wave) `FACTS_data_econ.md`. DERIVED arithmetic from stated assumptions is welcome and must be labelled as arithmetic on assumptions.
* Every lesson has one widget that *computes the ledger line it introduces* from `LG` (not a picture of the answer).

## 3. Vocabulary

own-robot hour · exchange rate ρ_s (own hours replaced per hour of source s, at an operating point) · price p_s ($ per motion hour of s) · cost per effective hour = p_s / ρ_s · value curve V_s(h) (success vs hours) · marginal value per dollar = ρ_s·V′/p_s ·
capital / inventory / corrections (shelf-life classes: capital keeps its value, inventory saturates, corrections last as long as the policy stays among the states they were made in) · keep fraction r_k (value of a correction set made k generations earlier, relative to a fresh one of the same size) · supply of failures · generation (one retraining of the policy) · structural zero · effective hours · duplicate cluster · tail · decode-bound · utilisation.

## 4. Per-lesson specs

Format: **Entry · Constraints · Rejected by computation · Move · Widget · Numbers · Exit · Facts · Dedupe · Risks**. Slugs as in §0.

### E01 — exchange_rates (exemplar of the data track)
* **Entry.** S00-01: data of several kinds. Make the reader *see* that hours of different sources are not comparable: the programme's tally (8 own layouts, plus 256 attempted layouts of each other source) next to what each tally buys for the same policy, live from the layouts engine: the same count of hours, success from about 6 % to 99 %.
* **Constraints.** A unit that is (i) the same for every source, (ii) measured, not asserted, (iii) tied to the policy and the task, (iv) defined at an operating point because value is not linear (E03).
* **Rejected by computation.** Hours (the tally); frames (footage keeps more frames and buys less: show the frames stored); the copy error on held-out frames (lesson 1: flat while success falls; cite, no new computation); dollars (not yet: a price is not a usefulness; lesson 2).
* **Move.** Exchange rate rho_s = (N_eq(S) - n_own) / m, read off the own success curve by inversion at the operating point (n_own own layouts plus m attempted layouts of source s give success S; N_eq(S) is the own-layout count that gives S on the own curve): 1 = as good as your own hour, 0 = worthless, negative = harmful; the Wilson interval of S carried through the (monotone) inversion. Measured table (quote only table cells; the operating point is stated each time): twin about 1.0; older arm 0.38 at (8 own, 64 attempted) and falling as m grows (0.76 at 16, 0.17 at 256); footage 0.16; simulator 0.93 / 0.83 / 0.42 / -0.12 at gaps 0.1 / 0.3 / 1 / 3 % with joint angles as labels, and 1.0 with hand positions as labels at any gap; at 32 own layouts every rate is lower (the operating point matters; show both baselines and say so).
* **Structural zero.** On the contact task a source that lacks the force column replaces none of it: demonstrations without force reach 52-67 % whatever their number (63 % at 40), with force 82 % from one and 98 % from ten: rho = 0 above the ceiling, however many hours.
* **Widget.** Live: layouts engine `BL` (bodies_lab.js, with the footage and simulator bodies of `build_ledger.js` added to `BL.bodies`) and, for the toggle, `insertion_lab.js`. First control: hours of the source (log-spaced slider over 0..256 attempted layouts). Selectors: source, own baseline (8 / 32 own layouts), task needs force (contact block on its demonstration grid). Canvas: the own curve with the pooled point and the inversion bracket; readouts: success with interval, own layouts that give the same success, rho with interval, kept demonstrations, frames stored.
* **Exit.** S01-02: a rate is not a price. rho x (price of an own hour) is the most an hour of the source is worth paying; lesson 2 prices every hour.
* **Facts.** None external is needed; if one is used (OXE/RT-X, DROID, VPT) it comes from FACTS_robot_scale / FACTS_robot_video sections 0, 3, 13, 4. **Dedupe.** The robot track R07-R11 own the mechanisms; this lesson owns only the unit.
* **Risks.** rho depends on the operating point and on the draw of layouts; the table is one draw: say so, quote ranges where it wobbles.

### E02 — prices_and_the_ledger
* **Entry.** S01-02 (rates, not dollars).
* **Constraints.** A price per motion hour for each source that includes everything the source costs: operator labour, duty cycle (motion time / wall-clock time), setup time per layout, resets, discards (failed or unusable demonstrations), robot depreciation per hour, compute (IDM labelling GPU-hours, simulation core-hours), authoring (engineer-weeks per simulated scene, amortised over its use), review/QA.
* **Move.** Ledger columns: price per motion hour p_s (computed from the assumption table), exchange rate ρ_s (E01), cost per effective hour p_s/ρ_s. Two rankings: by volume (hours obtainable per dollar) and by cost per effective hour; they disagree by orders of magnitude; and some columns (force, recovery) are not supplied by the cheap sources at any price.
* **Rejected by computation.** Ranking by $/hour of motion (ignores ρ); ranking by $/GB (ignores everything); ranking by ρ alone (ignores price).
* **Widget.** Sliders for the dominant assumptions (wage, duty cycle, discard fraction, GPU $/h, authoring weeks); first slider = duty cycle; canvas: the ledger as two sorted bar charts (by volume, by cost per effective hour) with the structural-zero columns hatched; readouts.
* **Exit.** S02-03. **Facts.** FACTS_data_econ (second wave) and FACTS_robot_scale throughput numbers (DROID collection hours / trajectories / collectors, RT-1 collection effort, UMI-type throughput if verified). **Dedupe.** `financials/*` unit economics: link.

### E03 — diminishing_returns
* **Entry.** S02-03: the price is the price of the first hour. Show the marginal hour value falling for one source (live from `LG.TABLE`).
* **Move.** For each source error(h) = A_s·(h + h₀)^(−α_s) + floor_s (fit from the table; report α, floor, R²); marginal value per dollar λ_s(h) = ρ_s·|dV/dh|/p_s; **buy until λ_s are equal** (water-filling, derive in ≤ 6 lines for the power law); which source is cheapest changes as you buy (crossing points).
* **Rejected by computation.** All-in on the cheapest source (saturates at its floor); equal split (ignores λ); buying until a target success per source (ignores prices).
* **Widget.** Slider budget (first); price multipliers; canvas: marginal value per dollar vs hours spent (log), the equal-λ line and the optimal split; readouts: hours per source, success reached, λ.
* **Exit.** S03-04. **Facts.** scaling-law papers for robot data if VERIFIED (Lin et al. 2024). **Dedupe.** robot track R07 owns the coverage law; this lesson owns the economics of falling returns.

### E04 — perishable_data (title: "Is data perishable? Shelf life and the supply of corrections")
* **Entry.** S03-04: corrections were made in the states of an older policy; do they keep their value?
* **Move (already MEASURED once; reproduce it, do not trust it: the earlier writer's report is `$SP/wdat04/BATON_DEFECT.md`, its scripts `lib.js`, `t6`, `t8`, `t11`, `t12` are in `$SP/wdat04/`).** Relevance r_k = gain from a correction set collected k generations earlier / gain from a fresh set of the same size, as success-point gain at equal frames (DAgger rounds of lesson 3 as generations, program labeller, 800-frame sets, 4 lineages x 10 draws) and as the smooth copy-error reduction: r about 1.02 to 1.06 +- 0.2, flat in k (the oldest set is worth up to 2x a fresh one per frame on the smooth measure). Why: old sets cover 93 to 98 % of the newer policy's own frames (supports are nested: a better policy visits a subset of the states of a worse one) and the expert's label is a function of the state, so a stored label never goes wrong. Where value does fall: only when the world moves OUTWARD (corrections made at gust 0.05 used at 0.075: 0.83; at 0.10: 0.66; made at a harsher gust: gains). What falls with the generation is the SUPPLY: the gain of a fresh 800-frame set 17.6 -> 11.2 -> 7.2 -> 0.8 -> 1.0 -> 0.0 points, the share of runs ending in a post 35 % -> 24 % -> 13 % -> 5 % -> 5 % -> 3 %. Classify: capital (demonstrations and force recordings: sampled from the expert, exchangeable), inventory (footage, simulation: value saturates), corrections (the value of the stock does not expire, the supply of failures to correct runs out). Also report (it matters to E05): once the stock holds two rounds of corrections, dropping the calm demonstrations raises success (they dilute the pull-back), so `LG.TABLE.recover.corr` understates what corrections alone reach.
* **Rejected by computation.** Treating corrections as capital (overstates the next set: its gain falls from 17.6 points to under 1); treating them as rent with a guessed decay (the measured r_k is flat); throwing old corrections away (lesson 3: keeping only the newest round costs 19 points).
* **Widget.** First control: generation gap k. Canvas: r_k with its interval, and beside it the supply curve (gain of a fresh set and runs ending in a post, by generation); a selector for where the world moves (gust at collection against gust at use); readouts.
* **Exit.** S04-05 (revised from the original draft): the stock does not expire, the supply runs out; then the fleet question.
* **Output for E05.** `shelf_lab.js` exports `SL.table()` returning a JSON-able `{gen, keep, valueByGen, postsByGen, driftKeep, framesPerRound, notes}` (keep is flat at about 1; valueByGen in success points of a fresh 800-frame set; postsByGen in percent); the lead merges it into `LG.TABLE.relevance`.
* **Facts.** FACTS_robot_imitation sections 2 (DAgger) and 5 (HG-DAgger); FACTS_robot_sim HIL-SERL sections only if needed. **Dedupe.** Robot lesson 3 owns DAgger and the aggregation table.

### E05 — the_flywheel
* **Inputs.** `LG.TABLE.recover.corr` (success against labelled frames), `LG.TABLE.relevance` (the share of a correction's value that survives each retraining, measured by lesson 4; the lead adds it to the table after E04 is done: if it is absent you are writing too early, stop and report) and the E03 fits.
* **Entry.** S04-05: continuing supply of corrections from the deployed fleet.
* **Model.** A fleet of F robots, u working hours per day, task failure rate (1 − s) per hour-equivalent; each failure needs a supervisor to take over (minutes), producing c correction frames and (via E04) value that decays; supervision cost per correction; retraining every generation improves s along the E03 curve with the E04 relevance. Simulate generations on the Bench-calibrated curves: s_{g+1} = f(s_g, corrections gathered). **Take-off condition:** the success s* above which the value of the corrections gathered per dollar of supervision exceeds the cost (derive); below s*, the fleet is a cost centre that does not pay for itself; above, s climbs.
* **Rejected by computation.** "Deploy and it will improve" without checking s*; unlimited supervisors (cost); ignoring that the supply of failures depletes as the policy improves (E04).
* **Widget.** Slider initial success s₀ (first); fleet size; supervision ratio; canvas: s_g and cumulative cost over generations with the threshold line. Readouts: s*, generations to 90 %, cost per percentage point.
* **Exit.** S05-06. **Facts.** FACTS_data_econ (second wave: fleet data from deployed robots, e.g. Tesla/Waymo disengagement-based pipelines if VERIFIED; HIL-SERL hours). **Dedupe.** robot R03 (takeover) and R12.

### E06 — the_allocation_problem
* **Inputs.** The programme's capabilities are the three tasks of the table: generalise (layouts), recover (course), contact (insertion); a success is the product of the three (a stated modelling assumption). Value curves per capability and source come from `LG.TABLE` (layouts: own, twin, old, video, simulators; recover: calm, gust-recorded, corrections; contact: with and without force); prices from `LG.price`.
* **Entry.** S05-06: sources with returns, a shelf life and a loop.
* **Model.** Capabilities i = 1…4 (e.g., reach/transport, grasp, insertion/contact, recovery) compose like a product: P(success) = Π_i s_i. Each capability's value curve saturates at a scale differing by orders of magnitude and is supplied by different sources (only the force-bearing source feeds contact; corrections feed recovery). Maximise the weakest capability (max–min) under a budget: greedy by marginal value per dollar for the weakest, a *sequence* (cheap breadth first, the scarce column when the cheap source saturates).
* **Instrument before price rank.** A column that no cheap source supplies needs an instrument (force-sensing rig, correction pipeline) before its dollar-per-hour rank means anything: the instrument is a fixed cost with a threshold.
* **Rejected by computation.** A fixed mixture by proportions (shown to lose to the sequence at equal budget); maximising the sum of capabilities (ignores the product); funding by price rank alone.
* **Widget.** Slider budget (first); instrument costs; canvas: the purchase sequence as a timeline with capability bars; compare with the best fixed mixture.
* **Exit.** S06-07. **Facts.** second-wave FACTS. **Dedupe.** E03 (single-source equalisation), E05.

### E07 — effective_hours
* **Entry.** S06-07: a hundred thousand recorded episodes holding eight hundred distinct situations (build such a dataset on the Bench: scripted repeats of 800 situations) and the policy trained on it vs on 800 once.
* **Move.** Effective hours: n_eff = (Σ w_i)² / Σ w_i² (Kish) with weights from cluster counts (k-means on situation features); duplicates are not just wasted, they are *up-weighted* (a duplicated situation counts k times in the loss); quality weights (a bad batch looks like a good one: a mis-calibrated operator offset detected by held-out consistency); tail loss when a model is trained on its own samples (measure the shrinking tail over generations with a Gaussian-mixture or NW sampler; relate to model collapse literature).
* **Widget.** Slider duplication factor / number of distinct situations (first); selector: bad batch share; self-training generations; canvas: coverage of the situation space and the tail; readouts: recorded vs effective hours, success.
* **Exit.** S07-08. **Facts.** model collapse (Shumailov et al. 2024) if VERIFIED; data-pruning scaling (Sorscher et al. 2022) if VERIFIED; deduplication results. **Dedupe.** `world_model_training/10_data_mixture`.

### E08 — moving_the_bits
* **Entry.** S07-08: effective hours must reach the accelerators.
* **Model (arithmetic on stated constants, labelled DERIVED/assumption).** Bytes per motion hour = cameras × (bitrate for the codec at resolution/fps) × 3600; decoded bytes per second = cameras × width × height × 1.5 × fps; tokens per hour from patch size and frame rate; decode throughput per core (assumed, editable); accelerator consumption (tokens/s at stated FLOPs and model size) ⇒ the number of cores per accelerator to keep it busy; utilisation = min(1, supply/demand); storage and network bill per epoch.
* **Rejected by computation.** Pre-decode everything (storage explosion: decoded/encoded ratio); lower resolution and frame rate blindly (information per token; R-track claim that fine contact needs resolution); more accelerators (stall just moves).
* **Widget.** Slider: resolution (first) or fps; cameras; cores; canvas: supply and demand bars, utilisation, bytes per epoch; readouts.
* **Exit.** S08-09. **Facts.** FACTS_data_econ (codec bitrates, decode throughput, accelerator specs, DROID dataset size per hour (DROID 1.7 TB?) if VERIFIED). **Dedupe.** `data_engineering/*`, `data_intensive_systems/*`, `world_model_training` data pipeline lessons.

### E09 — what_it_eats
* **Entry.** S08-09.
* **Move.** One procedure: (1) list columns the task needs; (2) mark structural zeros; (3) for each source measure ρ, price, curve, shelf life, effective size, transport; (4) classify capital/inventory/rent; (5) check the flywheel threshold; (6) buy in sequence by marginal value per dollar of the weakest column; (7) re-measure after each purchase. Worked purchase plan for a stated programme (budget, task, robot) computed from `LG`.
* **Answer.** Which kind of data embodied training eats the most, by volume and by value (they differ), with the ledger numbers.
* **Widget.** The whole ledger as one interactive plan: budget slider (first), task selector, assumption table; output: sequence, expected success, bill split by source and by infrastructure.
* **Exit.** S09-x → `index.html`. Closing paragraph: which prices will move first (compute, simulators), which zeros will not (force, recovery, intent).
* **Facts.** all FACTS files. **Dedupe.** everything above is referenced, nothing re-derived.
