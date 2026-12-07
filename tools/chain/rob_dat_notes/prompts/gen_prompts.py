#!/usr/bin/env python3
"""Generates per-lesson assignment files prompts/robNN.md / datNN.md from the baton JSONs (edit here, rerun)."""
import json, sys
from pathlib import Path
REPO = "/Users/jacob/Desktop/Interview/jiahuanglin.github.io"
SP = "/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad"
IMIT, SCALE, VIDEO = "FACTS_robot_imitation.md", "FACTS_robot_scale.md", "FACTS_robot_video.md"
ENGINE = {3:"dagger_lab.js",4:"heads_lab.js",5:"chunk_lab.js",6:"tracker_lab.js",7:"layout_lab.js",8:"bodies_lab.js",9:"idm_lab.js",10:"insertion_lab.js",11:"gap_lab.js",12:"rl_lab.js",13:"clock_lab.js",14:"forget_lab.js",15:"eval_lab.js"}
FACTS = {
 2:[(IMIT,"0 (wrong-number traps), 1 (Ross & Bagnell 2010), 3 (Pomerleau / ALVINN), 11 (causal confusion)")],
 3:[(IMIT,"0, 2 (DAgger), 4 (DART), 5 (HG-DAgger)")],
 4:[(IMIT,"0, 6 (Diffusion Policy), 9 (Implicit BC), 10 (Behavior Transformers)"),(SCALE,"1 (RT-1: action bins)")],
 5:[(IMIT,"0, 6 (Diffusion Policy: action horizon), 7 (ALOHA/ACT: chunking, temporal ensembling), 8 (Mobile ALOHA)"),(SCALE,"6 (pi0: 50-step chunks)")],
 6:[(IMIT,"0, 6, 7 (position targets, PD control)"),(SCALE,"1 (RT-1), 3 (OXE action conventions), 6 (pi0)")],
 7:[(SCALE,"0, 1 (RT-1), 13 (DROID), 14 (BridgeData V2), 16 (Lin et al. 2024 scaling laws)")],
 8:[(SCALE,"0, 3 (Open X-Embodiment / RT-X), 4 (Octo), 5 (OpenVLA), 6 (pi0), 15 (AgiBot World, RH20T)")],
 9:[(VIDEO,"1 (Ego4D), 4 (VPT), 5 (LAPA), 6 (Genie), 8 (UMI), 9 (EgoMimic, Humanoid Policy), 10 (R3M/VIP/XSkill/VPP), 11 (Cosmos/DreamGen)")],
 10:[("FACTS_robot_sim.md","0 (traps), 6a (Whitney 1982, remote centre compliance), 6b (Lee et al. 2019), 6c (IndustReal), 6d (FORGE), 7a (Adaptive Compliance Policy), 7b (ForceMimic), 7c (Reactive Diffusion Policy); never section 11")],
 11:[("FACTS_robot_sim.md","0 (traps), 1 (Tobin et al. 2017), 2a/2b (OpenAI 2018, 2019), 3 (Peng et al. 2018), 4 (SimOpt), 5a/5b (Isaac Gym, Rudin et al. 2022); never section 11")],
 12:[("FACTS_robot_sim.md","0 (traps), 8a (Levine et al. 2016), 8b (QT-Opt), 8c (DayDreamer), 8d (SERL), 8e (HIL-SERL), 9a (Johannink et al. 2019), 9b (Silver et al. 2018), 10 (pi*0.6 RECAP); never section 11")],
 13:[(SCALE,"0, 2 (RT-2), 5 (OpenVLA), 6 (pi0), 8 (pi0.5), 9 (GR00T N1), 10 (Helix: vendor claims only), 11 (Gemini Robotics), 12 (SmolVLA)")],
 14:[(SCALE,"0, 2 (RT-2 co-fine-tuning), 5, 6 (pi0 pretrain/post-train), 8 (pi0.5, Knowledge Insulating VLAs)")],
 15:[("FACTS_robot_eval.md","0 (traps), 1 (RoboArena), 2 (SIMPLER), 3 (trial counts in published papers), 4 (textbook statistics and trial-count arithmetic), 5 (rigour studies); never section 6")],
}
ENGINE_DAT = {2:"price_lab.js",3:"returns_lab.js",4:"shelf_lab.js",5:"fleet_lab.js",6:"alloc_lab.js",7:"ess_lab.js",8:"pipeline_lab.js",9:"plan_lab.js"}
ECON, SIM = "FACTS_data_econ.md", "FACTS_robot_sim.md"
FACTS_DAT = {
 1:[(SCALE,"0, 3 (OXE/RT-X), 13 (DROID), 16 (Lin et al. 2024)"),(VIDEO,"4 (VPT), 5 (LAPA)"),(SIM,"domain randomisation, SimOpt (simulation exchange rates)")],
 2:[(ECON,"all"),(SCALE,"1 (RT-1), 13 (DROID), 14 (BridgeData V2), 15 (AgiBot World)"),(IMIT,"7 (ALOHA), 8 (Mobile ALOHA)"),(VIDEO,"8 (UMI)")],
 3:[(SCALE,"16 (Lin et al. 2024: scaling laws), 0"),(ECON,"collection throughput")],
 4:[(IMIT,"2 (DAgger), 5 (HG-DAgger)"),(SIM,"HIL-SERL and interventions")],
 5:[(SIM,"HIL-SERL, QT-Opt, DayDreamer (hours, interventions)"),(ECON,"fleet-learning items")],
 6:[(ECON,"all"),(SCALE,"16 (Lin et al. 2024), 0")],
 7:[(ECON,"model collapse, data pruning, deduplication, effective sample size"),(VIDEO,"4 (VPT: data quality)")],
 8:[(ECON,"video bitrates, NVDEC throughput, accelerator specs, tokens per image"),(VIDEO,"11a (Cosmos), 7 (V-JEPA 2)"),(SCALE,"13 (DROID dataset size)")],
 9:[(ECON,"all"),(SCALE,"0"),(VIDEO,"0"),(SIM,"all")],
}
def baton_line(d, key): return d["batons"][key]
def build(series, d, n, factsmap, engine):
    tot = d["total"]; L = d["lessons"][n-1]; sl = L["slug"]
    ent = f"S{n-1:02d}-{n:02d}"; ex = f"S{n:02d}-{n+1:02d}" if n < tot else f"S{n:02d}-x"
    sid = "rob" if series == "rob" else "dat"
    dirn = "robot_model_training_new" if series == "rob" else "embodied_training_data_new"
    bible = "BIBLE_rob.md" if series == "rob" else "BIBLE_dat.md"
    prev = d["lessons"][n-2]["slug"] if n > 1 else None
    nxt = d["lessons"][n]["slug"] if n < tot else None
    lines = [f"# ASSIGNMENT {sid}{n:02d} — {L['title']}",
      f"Read `{SP}/WRITER_BRIEF.md` first (rules of engagement and process), then this file. Series: **{d['title']}**, lesson **{n} of {tot}**, slug `{sl}`.",
      "", "## Deliverables (only these)",
      f"1. `{REPO}/all_lessons/{dirn}/{sl}.html`", f"2. `{REPO}/tools/chain/verify/{sid}_{sl}.js` (the oracle)"]
    if engine: lines.append(f"3. optional private engine `{REPO}/all_lessons/{dirn}/{engine}` (suggested name; load it from the page with its own `<script src>`)")
    lines += ["", f"Prototype scratch dir: `{SP}/w{sid}{n:02d}/` (create it).",
      "", "## Spec", f"`{SP}/{bible}` §0–§3 and the spec of this lesson in §4 (title: **{L['title']}**). Also skim the specs of lessons {max(1,n-1)} and {min(tot,n+1)}.",
      f"One-line move: {L['move']}", f"Summary: {L['sum']}",
      "", "## Batons (fixed text; copy exactly)", f"Entry ({ent}): {baton_line(d, ent)}", "", f"Exit ({ex}): {baton_line(d, ex)}",
      "", "## Neighbours"]
    if prev: lines.append(f"Previous lesson `{prev}.html` (read its 'Where this points next' and the numbers you reuse if the file exists: `{REPO}/all_lessons/{dirn}/{prev}.html`).")
    if nxt: lines.append(f"Next lesson `{nxt}.html` (does not exist yet; its entry is your exit baton; do not teach its idea).")
    lines += ["", "## Facts you may use (only [VERIFIED]/DERIVED items, cited by name and year, no URLs or tags in prose)"]
    for f, secs in factsmap: lines.append(f"* `{SP}/{f}` — sections: {secs}" if f.endswith('.md') else f"* {f}: {secs}")
    lines += ["", "## Validate", f"`cd {REPO} && python3 tools/chain/validate_chain.py --series {sid} --only {n:02d} --widgets --oracles 2>&1 | head -60 | cut -c1-400` must print `OK — all checks passed`.",
      "", "## Reminders specific to this lesson",
      f"* Prototype the entry and exit numbers of the batons FIRST. If a quantitative claim in a baton is false on the Bench, follow the baton-defect protocol (BIBLE §2): write `{SP}/w{sid}{n:02d}/BATON_DEFECT.md` with the measured values and a proposed replacement and return; do not write the page.",
      ("* Read the exemplars: robot lesson `02_the_policy_writes_its_own_test_set.html` with its oracle and private engine `loop_lab.js` (robot track), and the data track's own exemplar `01_exchange_rates.html` when it exists; the shared engines `bench.js` and `ledger.js` in `embodied_training_data_new/` are read-only. Copy the page structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{\"facts\": ...}` last line)." if series == "dat" else "* Read the exemplars `01_the_policy_contract.html` and `02_the_policy_writes_its_own_test_set.html` (robot track) with their oracles before writing; copy their structure and class names; reuse the oracle patterns (independent re-implementation; `loadPage()` driving the widget; `{\"facts\": ...}` last line)."),
      "* Courses have at most 6 posts. Widgets must repaint in < ~80 ms (cache sweeps; progressive fills). Quote only numbers that are stable under the seed.",
      "* Final message ≤ 150 words: files, validator result, FACTS used, defects/deviations."]
    return "\n".join(lines) + "\n"

if __name__ == "__main__":
    rob = json.load(open(f"{REPO}/tools/chain/batons_rob.json")); dat = json.load(open(f"{REPO}/tools/chain/batons_dat.json"))
    for n in range(2, 16):
        Path(f"rob{n:02d}.md").write_text(build("rob", rob, n, FACTS[n], ENGINE.get(n)))
    print("wrote rob02..rob15")
    for n in range(1, 10):
        Path(f"dat{n:02d}.md").write_text(build("dat", dat, n, FACTS_DAT[n], ENGINE_DAT.get(n)))
    print("wrote dat01..dat09")
