# ASSIGNMENT rob04 — People are not functions: distributions over actions
Read `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **Training a Robot Model, from first principles**, lesson **4 of 15**, slug `04_people_are_not_functions`.

## Deliverables (only these)
1. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/04_people_are_not_functions.html`
2. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/verify/rob_04_people_are_not_functions.js` (the oracle)
3. optional private engine `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/heads_lab.js` (suggested name; load it from the page with its own `<script src>`)

Prototype scratch dir: `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob04/` (create it).

## Spec
`/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/BIBLE_rob.md` §0–§3 and the spec of this lesson in §4 (title: **People are not functions: distributions over actions**). Also skim the specs of lessons 3 and 5.
One-line move: Replace the single answer by a distribution over actions and sample it, so that two good routes stay two routes.
Summary: The average of two routes, why squared error returns it, nearest-demo sampling, a mixture head and a codebook of prototypes, and the dithering that sampling at every step still allows.

## Batons (fixed text; copy exactly)
Entry (S03-04): Training on the policy's own states, with the expert's actions as labels, takes a policy that finishes five posts about six times in ten to one that finishes them about nineteen times in twenty after four rounds of five rollouts, and a person supplies those labels best by taking over when the policy goes wrong. But people are not functions: asked from the same pose, or asked by two operators, one goes left of the post and another right, and a regression asked to fit both returns their average, a route that runs into the post. What should a policy output when the right action is not one point?

Exit (S04-05): A policy that outputs a distribution over actions, and acts by sampling it, recovers both routes instead of their collision. But it draws a new sample at every step, and near the fork each draw can pick a different route: the arm dithers between them and a quarter of the rollouts still end in a post. Committing to one route for a while would stop the dithering, at the price of not looking while committed. How long should a policy commit, and what should it commit to?

## Neighbours
Previous lesson `03_labels_on_your_own_states.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/03_labels_on_your_own_states.html`).
Next lesson `05_commit_action_chunks.html` (does not exist yet; its entry is your exit baton; do not teach its idea).

## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_imitation.md` — sections: 0, 6 (Diffusion Policy), 9 (Implicit BC), 10 (Behavior Transformers)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_scale.md` — sections: 1 (RT-1: action bins)

## Validate
`cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io && python3 tools/chain/validate_chain.py --series rob --only 04 --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.

## Reminders specific to this lesson
* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob04/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.
* Read the exemplars `01_the_policy_contract.html` and `02_the_policy_writes_its_own_test_set.html` (robot track) with their oracles before writing; copy their structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{"facts": ...}` last line).
* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.
* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations.
