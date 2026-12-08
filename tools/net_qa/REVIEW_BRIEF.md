# Review brief — Computer Networking series

You are reviewing lessons of "Computer Networking, from first principles" (`all_lessons/networking/`, kit
`tools/net_qa/`) in `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. Your job is to find what is wrong, not to
confirm what the writer believes. Fix what you find in the page and its check script, then report.

Read first: `tools/net_qa/BIBLE_net.md` (red lines §1, skeleton §2, chain §3, toy truths §5, the spec of each lesson
you review §6), `tools/net_qa/FACTS_net.md`, `tools/net_qa/lessons.json`, and the lesson before and after each of
yours (for the seams).

For each lesson NN you review, do all six passes:

1. **Independent recompute.** Write your own script `tools/net_qa/review/NN_recompute.js` from the page text, not from
   the writer's `checks/NN.js`. Re-derive every number the page quotes: analytic ones from first principles (T = d +
   L/R, BDP, window ÷ RTT, ALOHA, Little's law, 1 − 0.99^N …), toy ones by calling `NET.run` / `NET.hol` with the
   settings the page or widget states. Only then compare with the writer's check output. Any number that differs
   beyond rounding, or that no script prints, is a finding. Also check units (Mbit vs MB, KB = 1,000 B, one-way vs
   round trip) and that a table's rows agree with its prose.
2. **Seam check.** The chain callout matches lessons.json verbatim. The first section answers the "Forced by" sentence;
   "Where this points next" ends on the next lesson's "Forced by". Each section is forced by the previous one: flag
   any section that could be deleted without breaking the argument, or any idea used before it is introduced.
3. **Fact check.** Every claim about a real protocol, RFC, paper, number or system matches a [V] item in FACTS (or a
   writer addendum with a URL and a quote, which you spot-check against the source). Nothing from DO NOT CLAIM; every
   CORRECTION respected; dated numbers carry their date. TLS internals are not taught (round-trip counts only).
4. **Red lines.** Pronoun-neutral; no LaTeX; no TODO/FACTS/BIBLE/spec words; breadcrumb and `lesson N / 17`; 6–8
   interview prompts with section-tagged answers; no page-level layout CSS; size 18–52 KB.
5. **Widget.** Deterministic (no Math.random, no Date; seeded `NET.rng`), the first range slider visibly changes the
   output, readouts agree with the prose numbers at the settings the prose names, labels and units correct, each
   interaction under ~1 s in node. Read the "Show the core JS" block: it must match what the widget does.
6. **Toy honesty.** Where a number comes from netsim.js the page says so; where the toy's simplifications change the
   answer (lockstep drop-tail RTT unfairness, CUBIC start-up overshoot, single bottleneck, lossless acks) the page
   says so and does not present toy artefacts as facts about the Internet.

Then run `node tools/consolidate/verify_track.js networking tools/net_qa/lessons.json "Computer Networking, from first principles" NN`
(light) and `node tools/net_qa/test_netsim.js` (light). Only "broken link" errors to unwritten siblings may remain.

Rules: do not edit `netsim.js`, `style.css`, `index.html`, lessons you were not assigned, other tracks or the master
index; do not commit; no web servers or browser tabs; do the review yourself, do not spawn sub-agents.
Machine rule (16 GB Mac): heavy checks only via `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one
per call, never in the background, with `&` or in parallel. `node` on one script and verify_track.js are light.

Report per lesson: findings by pass (number, what was wrong, what you changed), numbers you could not reproduce,
facts you could not trace, and the final verify result.
