# ASSIGNMENT dat04 — Is data perishable? Shelf life and the supply of corrections
Read `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **What the Training Eats, from first principles**, lesson **4 of 9**, slug `04_perishable_data`.

## Deliverables (only these)
1. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/embodied_training_data_new/04_perishable_data.html`
2. `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/verify/dat_04_perishable_data.js` (the oracle)
3. optional private engine `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/embodied_training_data_new/shelf_lab.js` (suggested name; load it from the page with its own `<script src>`)

Prototype scratch dir: `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wdat04/` (create it).

## Spec
`/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/BIBLE_dat.md` §0–§3 and the spec of this lesson in §4 (title: **Is data perishable? Shelf life and the supply of corrections**). Also skim the specs of lessons 3 and 5.
One-line move: Classify data by how long it stays useful: capital that keeps its value, inventory that saturates, and corrections, whose value lasts as long as the policy stays among the states they were made in.
Summary: The relevance of old corrections to a retrained policy, measured across generations (it does not fall); where it does fall (the world moves outward); why the supply of corrections, not the stock, runs out; and what demonstrations and force recordings keep.

## Batons (fixed text; copy exactly)
Entry (S03-04): The value of every source falls as a power of the hours bought, so the rule is to buy from each source until its marginal value per dollar equals that of the next, and which source is cheapest changes as you buy. This treats the hours as an asset that keeps its value once bought. Demonstrations do, for the policy trained next year as well as for the one trained today. Corrections were made in the states an older policy visited, and the policy trained next year will not visit quite the same ones. How long does a correction keep its value?

Exit (S04-05): A correction does not lose its value when the policy it was made for is retrained: a better policy stays among the states of a worse one, and on the Bench a set made for the first clone is worth as much per frame to the fourth clone as a fresh set, losing value only when the world moves outward, by about a fifth when the gust doubles. Demonstrations and force recordings, which the expert made and no policy did, keep theirs whoever is trained. What runs out is the supply: a correction teaches what its policy got wrong, the first set adds about eighteen points of success and the fourth about one, and a policy that fails one run in twenty has little left to show. The cheapest continuing supply of corrections is the deployed robots themselves, working, with a person stepping in when they fail. Does a fleet like that improve the policy fast enough to pay for the people who supervise it?

## Neighbours
Previous lesson `03_diminishing_returns.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/embodied_training_data_new/03_diminishing_returns.html`).
Next lesson `05_the_flywheel.html` (does not exist yet; its entry is your exit baton; do not teach its idea).

## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_imitation.md` — sections: 2 (DAgger), 5 (HG-DAgger)
* `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/FACTS_robot_sim.md` — sections: HIL-SERL and interventions

## Validate
`cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io && python3 tools/chain/validate_chain.py --series dat --only 04 --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.

## Reminders specific to this lesson
* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad/wdat04/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.
* Read the exemplars: robot lesson `02_the_policy_writes_its_own_test_set.html` with its oracle and private engine `loop_lab.js` (robot track), and the data track's own exemplar `01_exchange_rates.html` when it exists; the shared engines `bench.js` and `ledger.js` in `embodied_training_data_new/` are read-only. Copy the page structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{"facts": ...}` last line).
* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.
* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations.
