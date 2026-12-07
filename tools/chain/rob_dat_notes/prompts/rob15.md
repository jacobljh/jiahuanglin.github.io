# ASSIGNMENT rob15 — Evaluation you can afford
Read `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **Training a Robot Model, from first principles**, lesson **15 of 15**, slug `15_evaluation_you_can_afford`.

## Deliverables (only these)
1. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/15_evaluation_you_can_afford.html`
2. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/verify/rob_15_evaluation_you_can_afford.js` (the oracle)
3. optional private engine `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/eval_lab.js` (suggested name; load it from the page with its own `<script src>`)

Prototype scratch dir: `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob15/` (create it).

## Spec
`/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/BIBLE_rob.md` §0–§3 and the spec of this lesson in §4 (title: **Evaluation you can afford**). Also skim the specs of lessons 14 and 15.
One-line move: Treat the success rate as a count of trials: put an interval on it, size the experiment for the difference you care about, and price it.
Summary: Wilson intervals for twenty trials, the minimum detectable difference, trials per arm, rank reversals between metrics, and the robot-weeks an honest evaluation costs.

## Batons (fixed text; copy exactly)
Entry (S14-15): Staging the training and mixing the old data into the new keeps the language the model started with, at a measurable price in speed and in the tasks it learns. We now have a recipe and a checkpoint, and need to say whether the checkpoint is better than the last one. An evaluation is a count of trials, and each trial costs a robot and a person for minutes. How many trials does it take to tell one policy from another, and what does that do to the cost of the whole programme?

Exit (S15-x): Twenty trials cannot tell seventy-six percent from sixty-eight, telling a ten-point improvement apart takes hundreds of trials per policy, and a programme that evaluates honestly spends more robot time on evaluation than on training. The programme also needs data of several kinds, each from a source with a different price, a different usefulness and a different shelf life. How much of each kind do we need, in what unit can they even be compared, and what does each cost?

## Neighbours
Previous lesson `14_the_training_recipe.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/14_the_training_recipe.html`).

## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_eval.md` — sections: 0 (traps), 1 (RoboArena), 2 (SIMPLER), 3 (trial counts in published papers), 4 (textbook statistics and trial-count arithmetic), 5 (rigour studies); never section 6

## Validate
`cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io && python3 tools/chain/validate_chain.py --series rob --only 15 --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.

## Reminders specific to this lesson
* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob15/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.
* Read the exemplars `01_the_policy_contract.html` and `02_the_policy_writes_its_own_test_set.html` (robot track) with their oracles before writing; copy their structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{"facts": ...}` last line).
* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.
* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations.
