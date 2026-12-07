# ASSIGNMENT rob10 — What cameras cannot see: contact and force
Read `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **Training a Robot Model, from first principles**, lesson **10 of 15**, slug `10_what_cameras_cannot_see`.

## Deliverables (only these)
1. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/10_what_cameras_cannot_see.html`
2. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/verify/rob_10_what_cameras_cannot_see.js` (the oracle)
3. optional private engine `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/insertion_lab.js` (suggested name; load it from the page with its own `<script src>`)

Prototype scratch dir: `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob10/` (create it).

## Spec
`/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/BIBLE_rob.md` §0–§3 and the spec of this lesson in §4 (title: **What cameras cannot see: contact and force**). Also skim the specs of lessons 9 and 11.
One-line move: Give the policy the signal the task depends on, force, and an action that yields to it, instead of position alone.
Summary: Insertion with a millimetre of clearance, the success ceiling of a position-only policy, compliance and force feedback, and why the force has to be in the data.

## Batons (fixed text; copy exactly)
Entry (S09-10): A model that infers the missing actions from a few hours of labelled motion can turn a large pile of video into demonstrations, and what it learns is what to do next, not how hard to push. Video records where things moved, never the force that moved them: an insertion with a millimetre of clearance, watched through a camera that cannot resolve a millimetre, looks the same when it succeeds and when it jams. What must a policy sense, and how must it act, when the task is decided by something the camera cannot see?

Exit (S10-11): A policy that feels force and yields to it, instead of holding a position stiffly, inserts the peg where position control jams, and the force it needs is in the data only if someone recorded it with a force sensor in the loop, on a real robot, slowly, with wear. A simulator produces force, actions and unlimited demonstrations, at the price of a physics that is not quite the real one. How wrong can a simulator be before a policy trained in it fails on the robot, and what buys back the difference?

## Neighbours
Previous lesson `09_watching_video.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/robot_model_training_new/09_watching_video.html`).
Next lesson `11_simulation_gap.html` (does not exist yet; its entry is your exit baton; do not teach its idea).

## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_sim.md` — sections: 0 (traps), 6a (Whitney 1982, remote centre compliance), 6b (Lee et al. 2019), 6c (IndustReal), 6d (FORGE), 7a (Adaptive Compliance Policy), 7b (ForceMimic), 7c (Reactive Diffusion Policy); never section 11

## Validate
`cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io && python3 tools/chain/validate_chain.py --series rob --only 10 --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.

## Reminders specific to this lesson
* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wrob10/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.
* Read the exemplars `01_the_policy_contract.html` and `02_the_policy_writes_its_own_test_set.html` (robot track) with their oracles before writing; copy their structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{"facts": ...}` last line).
* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.
* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations.
