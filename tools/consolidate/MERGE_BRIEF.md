# Merge brief — Level-2 track consolidation (read fully before touching a file)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. Lessons live under `all_lessons/`. The plan is
`tools/tech_audit/CONSOLIDATION_PLAN.md`. A rollback snapshot exists (git ref `refs/backup/pre-consolidation-2026-12-06`);
still, never delete content you have not merged somewhere.

## What a merge is
For each pair (or group) of lessons that teach the same thing:
1. Read every version in full, including its widget code.
2. Pick the better lesson as the **base** (clearer argument, better widget, fewer errors). The base keeps its file, style and voice
   unless your unit says the merged lesson lives somewhere else.
3. Fold into the base **only what the other version has and the base lacks**: a derivation, a worked example, a table, a
   widget, a pitfall, interview prompts. Rewrite it in the base's voice; never paste two parallel explanations of the same idea.
   If the other version's widget is better, port it (it must keep working: same deterministic behaviour, no Math.random/Date
   if the base series forbids them, assets resolvable from the new location).
4. Do not invent facts. Content you fold in keeps the claims it had; if you add or change a factual claim, it needs a
   primary source (paper, official docs/README, official config). If you find an existing claim that is wrong, fix it and
   list it in your report.
5. Record the retired file in your moves file (below). Do **not** create redirect stubs and do **not** rewrite links in
   other tracks: `tools/consolidate/apply_moves.py` does both for everyone at the end.

## Moves file
Write `tools/consolidate/moves/<unit>.json`: a JSON list of
`{"from": "<path under all_lessons>", "to": "<path under all_lessons>[#anchor]", "why": "<one line>"}`.
Every retired or relocated file must appear once. `to` must exist with its final content when you finish.
A moved file (same lesson, new place) is: copy it to the new path, fix its relative asset links, nav and step pill there,
and list the old path in moves. Leave the old file in place; the script turns it into a stub.

## Inside the tracks you own
- Update the track index pages your unit names: remove retired lessons, add moved-in ones, fix counts and part blurbs.
- Fix prev/next footers and "lesson i / N" step pills across every lesson of the tracks you own, so each track reads as one
  sequence again. Keep existing file names of surviving lessons (gaps in numbering are acceptable; say so in the track index
  only if it would confuse).
- Fix in-text cross references inside your tracks ("see lesson 22") that now point to a retired lesson.
- Do not edit `all_lessons/index.html` (the master index), other units' tracks, or `tools/epub/` — report what they need.

## Checks (all light; no lock needed)
- `node tools/chain/dom_probe.js <file> [...]` on every page you changed or created: every widget must run clean.
- A link check of every page you changed: every relative href/src must resolve (a short python or node script is fine).
- Re-read each merged lesson top to bottom once: one argument, no repeated explanations, no orphaned "as we saw above".

## House rules
Pronoun-neutral prose ("they"). No "Vera Rubin" anywhere. No TODO markers in pages. Do not commit. Do not start web
servers or browser tabs. Do the work yourself; do not spawn sub-agents.

Machine rule (this Mac has 16 GB; parallel heavy jobs have crashed it): run every heavy check through the shared lock,
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call. Heavy = a full test
suite, full lint, typecheck or build. Node/python runs on a few files are light. Never use background runs, `&` or a second
thread to get around the lock.

## Report (your final message)
Files changed / created; the moves file path and count; per merge: which version was the base and what was folded in from the
other; anything you dropped on purpose and why; factual errors you fixed; what the master index and `tools/epub/volumes.py`
need; dom_probe and link-check results.
