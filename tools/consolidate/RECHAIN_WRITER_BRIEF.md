# Writer brief — Level-3 tracks (LLM Serving, RL for LLMs)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. You write a group of consecutive lessons of one new forced-chain
track. Other writers do the neighbouring groups at the same time; the chain seams in lessons.json are the contract between you.

## Read first, in this order
1. `tools/consolidate/BIBLE_rechain.md` — the rules for these two tracks (sources, facts, seams, house rules).
2. `tools/moe_qa/BIBLE_moe.md` §1–2 — red lines and the page skeleton (apply with BIBLE_rechain's substitutions).
3. `all_lessons/moe/01_more_parameters_same_flops.html` — the exemplar: structure, voice, widget code, "Show the core JS".
4. The track's lessons.json (`tools/serving_qa/lessons.json` or `tools/rlllm_qa/lessons.json`): all entries, so you know what the
   neighbours teach; yours in detail, including `sources`.
5. The track's FACTS file (`tools/serving_qa/FACTS_serving.md` or `tools/rlllm_qa/FACTS_rlllm.md`), especially its CORRECTIONS and
   DO NOT CLAIM lists and the per-source-lesson verdicts. Many old lessons contain numbers FACTS shows are wrong: do not carry them.
6. Every source lesson of your group, in full, including widget code.

## Write
- `all_lessons/<track>/NN_<name>.html` with the exact file names from lessons.json; `style.css` and `index.html` already exist (do not edit them).
- `tools/<kit>/checks/NN.js`: a node script that prints every computed number your prose quotes (and the widget's numbers at the
  settings the prose quotes). Node-check every number before it goes into prose.
- New verified facts go into the FACTS file under `## Addenda (writer NN)` with URL and a short quote (append only; others append too —
  re-read the file just before appending and add only your own section).

## Each lesson
- Skeleton per BIBLE_moe §2: crumbs, step pill `lesson N / 19` (serving) or `/ 20` (RL), subtitle, "Linear position" callout with the
  `.chain` block (forcedBy / thisStep / forces verbatim from lessons.json), "The thesis, here", "The plan", numbered `<h2>N · ` sections,
  exactly one `.widget` with a canvas (deterministic: no Math.random, no Date; seeded PRNG if needed; `addEventListener`, a range
  slider as the first control; devicePixelRatio-aware canvas), "Show the core JS" details, "Where this points next" ending on the
  next lesson's Forced-by sentence, a Takeaway callout, 6–8 interview prompts, a Sources callout (primary sources with links), footer
  `lesson-nav` (prev/next; lesson 1 prev = index.html, last lesson next = index.html).
- Teach one idea, derived, with worked numbers. Port the best widget among the sources and improve it rather than inventing a weaker one.
- Absorb the sources: everything they teach (derivations, worked numbers, pitfalls, widget ideas, interview prompts) is in your lesson
  or dropped with a reason in your report. Old lessons will become redirects to yours.

## Checks (all light; run them yourself, one at a time)
- `node tools/consolidate/verify_track.js <track> <lessons.json> "<Series title>" NN [NN...]` must pass for your lessons (a link to a
  neighbour lesson not yet written is the only acceptable warning — say so in your report).
- `node tools/chain/dom_probe.js all_lessons/<track>/NN_*.html` must run clean.
- `node tools/<kit>/checks/NN.js` output matches the prose.
- Pronoun-neutral prose (grep -ciwE "he|she|his|her|him" → 0), no LaTeX, no "Vera Rubin", no TODO/FACTS/BIBLE words in pages.

## House rules
Edit only your lessons, their check scripts and your FACTS addenda section. Not the source lessons, not indexes, not other tracks.
Do not commit. Do not start servers or browser tabs. Do the work yourself: do not spawn sub-agents.
Machine rule (this Mac has 16 GB; parallel heavy jobs have crashed it): run every heavy check through the shared lock,
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call; never in the background or
with `&` to get around it. A verify run, a dom_probe run or a check script is light and needs no lock. If dom_probe runs longer than
two minutes on one page, stop it and make the widget cheaper.

## Report (your final message, short)
Per lesson: file, size, verify/dom_probe result; a source-absorption table (source lesson → what it taught → where it now is, or
dropped + why); factual corrections you made relative to the sources; facts you added to FACTS; open issues and seams you could not
close (e.g. a neighbour's sentence you depend on).
