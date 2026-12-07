# ASSIGNMENT rob06 — Targets, not velocities: feedback in the action
Read `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **Training a Robot Model, from first principles**, lesson **6 of 15**, slug `06_feedback_in_the_action`.

## Deliverables (only these)
1. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/06_feedback_in_the_action.html`
2. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/verify/rob_06_feedback_in_the_action.js` (the oracle)
3. optional private engine `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/tracker_lab.js` (suggested name; load it from the page with its own `<script src>`)

Prototype scratch dir: `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob06/` (create it).

## Spec
`/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/BIBLE_rob.md` §0–§3 and the spec of this lesson in §4 (title: **Targets, not velocities: feedback in the action**). Also skim the specs of lessons 5 and 7.
One-line move: Make the output a target position tracked by a stiff controller, so that the plant's noise is corrected every step instead of accumulating.
Summary: Why a velocity output is an integrator and a tracked target is not, the loop gain of each, the units and resolution of an action, what stiffness costs, and why targets copy the demonstrations' world.

## Batons (fixed text; copy exactly)
Entry (S05-06): Sampling a whole sequence of actions at once and executing it commits the policy to one route, and the dithering stops. But the sequence is a list of velocities, a velocity command is added to the joint angles at every step, and every bit of noise in the plant stays added for the whole chunk: the longer the chunk, the further the arm drifts from where the sequence meant it to be, and the gain from committing is paid back as drift. What should the policy output, so that the plant's noise does not accumulate while it commits?

Exit (S06-07): A chunk of target positions, tracked by a stiff controller that pulls the arm back to the target at every step, removes the accumulation: on the demonstrated layout the policy completes the course nearly every time at any chunk length. But targets are anchored to where the demonstrations were. Shift the vases by a few centimetres and the policy walks faithfully into them. The policy has to read where the vases are and generalise across layouts, and nobody has said how many layouts that takes. How does success on a new layout grow with the data, and which data buy it?

## Neighbours
Previous lesson `05_commit_action_chunks.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/05_commit_action_chunks.html`).
Next lesson `07_how_much_data_coverage.html` (does not exist yet; its entry is your exit baton; do not teach its idea).

## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_imitation.md` — sections: 0, 6, 7 (position targets, PD control)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_scale.md` — sections: 1 (RT-1), 3 (OXE action conventions), 6 (pi0)

## Validate
`cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io && python3 tools/chain/validate_chain.py --series rob --only 06 --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.

## Reminders specific to this lesson
* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob06/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.
* Read the exemplars `01_the_policy_contract.html` and `02_the_policy_writes_its_own_test_set.html` (robot track) with their oracles before writing; copy their structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{"facts": ...}` last line).
* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.
* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations.
