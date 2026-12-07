# The 2026-10-05 merges (provenance, not re-runnable as is)

Requested: "merge all robotics series into one series, and also the world model series".  Chosen with the user: robotics pair merged
for real; world-model pair "stitched as they are" (the older lessons keep their content).

| script | what it did |
|---|---|
| `merge_rob.py` | embodied_training_data (9) -> robot_model_training lessons 16-24: renamed files, step pill /24, nav, batons S00-01..S09-x -> S15-16..S24-x, "robot lesson N" -> "lesson N", every other "lesson N" +15, hand-reworded "robot track" sentences, E09's lesson column, engines moved (4 shared copies were byte-identical and dropped), oracles dat_NN -> rob_(NN+15), merged `batons_rob.json` |
| `merge_index.py` | the merged series index (hand-written parts) |
| `stitch_wm.py` | world_model_training (15, older format) -> world_models lessons 17-31: +17 renumbering of the older lessons' own references, `world_models/NN` labels -> "lesson N", chain labels, arc and "three tracks" wording, `training.css` / `training_visuals.js` |
| `remap_wmt.py` | every other link to the old lessons, step pills of World Models 1-16 `/ 31`, lesson 16 -> 17 hand-off |

They read the pre-merge files from a scratchpad snapshot (`git show eb885c5:<path>` recreates it).  Validator support for older lessons:
`"legacy": true` in the baton file entry (`check_legacy` in `validate_chain.py`, a legacy row in `gen_index.py`).
