# ASSIGNMENT dat07 — Effective hours: duplicates, quality and collapse
Read `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **What the Training Eats, from first principles**, lesson **7 of 9**, slug `07_effective_hours`.

## Deliverables (only these)
1. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/embodied_training_data_new/07_effective_hours.html`
2. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/verify/dat_07_effective_hours.js` (the oracle)
3. optional private engine `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/embodied_training_data_new/ess_lab.js` (suggested name; load it from the page with its own `<script src>`)

Prototype scratch dir: `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wdat07/` (create it).

## Spec
`/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/BIBLE_dat.md` §0–§3 and the spec of this lesson in §4 (title: **Effective hours: duplicates, quality and collapse**). Also skim the specs of lessons 6 and 8.
One-line move: Count effective rather than recorded hours: discount duplicates, weight by quality, and watch for loss of the tail in loops.
Summary: Effective sample size, clusters of duplicates that are up-weighted and not merely wasted, tail coverage that decays as a dataset repeats, and training on your own samples.

## Batons (fixed text; copy exactly)
Entry (S06-07): Spending by marginal value per dollar gives a sequence and not a mixture: cheap breadth first, the scarce column when the cheap source saturates, and the instrument for that column before its price rank says so. The plan counts hours as if an hour were an hour of information. A hundred thousand recorded episodes can hold eight hundred distinct situations, a policy trained on its own samples loses its tail, and a bad batch looks like a good one. What is the effective size of a dataset?

Exit (S07-08): Counting effective hours instead of recorded ones shrinks a corpus, sometimes by orders of magnitude, and the hours that survive still have to reach the accelerators: a model that trains on video spends its time decoding it. If the processors wait for the data, the data budget is not the only bill. What does it cost to move the effective hours, and where does the machine stall?

## Neighbours
Previous lesson `06_the_allocation_problem.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/embodied_training_data_new/06_the_allocation_problem.html`).
Next lesson `08_moving_the_bits.html` (does not exist yet; its entry is your exit baton; do not teach its idea).

## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_data_econ.md` — sections: model collapse, data pruning, deduplication, effective sample size
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_video.md` — sections: 4 (VPT: data quality)

## Validate
`cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io && python3 tools/chain/validate_chain.py --series dat --only 07 --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.

## Reminders specific to this lesson
* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wdat07/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.
* Read the exemplars: robot lesson `02_the_policy_writes_its_own_test_set.html` with its oracle and private engine `loop_lab.js` (robot track), and the data track's own exemplar `01_exchange_rates.html` when it exists; the shared engines `bench.js` and `ledger.js` in `embodied_training_data_new/` are read-only. Copy the page structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{"facts": ...}` last line).
* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.
* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations.
