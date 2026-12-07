# Writer brief: trim the sports tracks to the shared spine, and add self-checks (phase 2, 2026-12)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

## Background
《运动的逻辑》 (`all_lessons/sports_logic/lessons/`, 00–08) now teaches, once, the ideas every sport track re-derived:
- the scarcity engine and the nine-sport table;
- Poisson and variance;
- pricing states;
- the expected-value revolution;
- luck vs skill;
- conservative coaching;
- arbitrage disappearing;
- the salary-cap spectrum;
- the kinetic chain for the play tracks.

Read its index and the spine lessons that your sports point to. `tools/nontech_audit/SPINE_REPORT.md` maps every
duplicated section.

## Your job, for each track in your prompt
1. **Trim each duplicated section** listed for your sports in SPINE_REPORT.md.
   - Replace it with a short 「本项运动的那一格」 passage: 2–5 sentences or a small table.
   - That passage keeps only what is specific to this sport: its numbers, its case, its twist.
   - Then add a link to the spine lesson: `../../sports_logic/lessons/NN_….html` with its title.
   - Keep a section's widget only if it shows something sport-specific. Otherwise remove the widget with its script,
     and make sure no other script on the page referred to it.
   - Never delete a whole lesson, and never renumber. This pass trims sections only.
   - Fix any 「下一节」 or 「第N节」 references that the trim breaks.
2. **Fix the count framing.** Each 00 and finale gets one paragraph that links to spine 00 for the nine-sport
   comparison, replacing any 「六项 / 七项 / 八项」 frame.
   - Search your tracks for stale counts (六项, 七项, 八项, 九项, 八大) and make them right or remove them.
   - The series has 9 sports: soccer, hockey, basketball, baseball, american_football, tennis, golf, f1, snowboard.
3. **Play tracks.**
   - Apply the physics fixes in SPINE_REPORT.md that fall in your play tracks.
   - Cut each play 00's 「动力链」 §二 to a short recap with a link to spine 08. Keep the sport-specific chain (which
     segments, in what order, for this movement).
4. **Self-checks.** Add a 自测 section to every lesson of your tracks and play tracks, following
   `tools/nontech_audit/SELFCHECK_BRIEF.md` (its markup, CSS, question rules and checks). Write the questions *after*
   trimming, so they test what the lesson now teaches.
5. **Pronoun-neutral prose** in what you touch. No LaTeX, deterministic widgets.

## Ownership
- **Yours:** only the tracks in your prompt, plus your scratch folder,
  `/private/tmp/claude-501/s/393037397943/scratchpad/trim_<id>/`.
- **Not yours:** `sports_logic/`, the master index and `tools/epub/`. Report what they need as `NEEDS` lines.

## Checks (light)
- `node tools/chain/dom_probe.js` on every page you changed: no worse than `git show HEAD:<path>`.
- A relative-link check.
- The self-check structure script, as in SELFCHECK_BRIEF.md.
- Read each trimmed lesson once, top to bottom, to make sure it still flows.

Do not commit, start servers or browser tabs, or spawn sub-agents.

**Machine rule** (this Mac has 16 GB): run heavy checks through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background or
in parallel.

## Report (at most 40 lines)
- Per track:
  - sections trimmed, and the size before and after in characters;
  - widgets removed;
  - lessons with self-checks.
- `FOUND` lines for errors you saw but did not fix.
- `NEEDS` lines.
- Check results.
