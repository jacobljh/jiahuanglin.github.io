# Writer brief: 《作曲的逻辑》 audio overhaul, lessons 07–12 (phase 2, 2026-12)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`, track `all_lessons/music/lessons/`.

## The task
Lessons 00–06 were rebuilt in October:
- the melodies actually play, including on phones;
- many real, correct samples are embedded, each forced by the sentence before it and handing a question to the next;
- every sample is labelled as synthesized, and is public-domain, traditional, or an original or acoustic demo.

Do the same for 07–12.

`tools/music/PLAN_07_12.md` holds the architecture, what is done, the decided lesson-07 design (its scores already exist
in `scores_07.js` and verify), and the plan for 08–12. Read it first, then:
- lessons 03 and 06, as wired exemplars;
- `musickit.js`, `sampleplayer.js`, `scores_common.js`;
- `tools/music/verify_scores.js` and `tools/music/SAMPLES.md`.

## Split
Two writers run at once. Your half is in your prompt.

| | music-A | music-B |
|---|---|---|
| Lessons | 07, 08, 09 | 10, 11, 12 |
| Shared engine (`musickit.js`, `sampleplayer.js`, `scores_common.js`) | may edit; every change backward compatible | must not edit; per-lesson helpers go in your own `scores_NN.js` |
| `SAMPLES.md` | its own rows | writes its rows to `tools/music/SAMPLES_10_12.md` |

If music-B needs an engine change, it describes it as a `NEEDS` line.

## Each lesson
- Scores in `scores_NN.js`, verified by `node tools/music/verify_scores.js` (0 failures). Add numeric oracles where the
  plan names them; put them in `tools/music/physics.js`, not the scratchpad.
- Wire the page:
  - script tags `musickit.js`, `scores_common.js`, `scores_NN.js`, `sampleplayer.js`;
  - `.widget.sample` divs with `data-piece`;
  - prose that forces each sample and hands a question to the next.
- Port any live widget to `MusicPlayer.audioContext()`.
- Replace unverified or copyrighted examples. Verify any claim of public-domain status or of a traditional source with
  web search, and say where you checked.
- Add a `<section class="self-check"><h2>自测</h2>` with 2–4 `<details><summary>question</summary><p>answer</p></details>`
  before the 下一步 callout. A question may ask the reader to listen to a sample and predict.
- Pronoun-neutral prose, no LaTeX, deterministic widgets.

You cannot hear the output. Rely on the numeric oracles (YIN pitch, onsets, swing ratio, level). In your report, say
plainly that nothing was verified by ear or on a real phone.

## Ownership
- **Yours:**
  - your three lessons and their `scores_NN.js`;
  - the shared files, as the split table allows;
  - your scratch folder, `/private/tmp/claude-501/s/393037397943/scratchpad/music_<A|B>/`.
- **Not yours:** music 00–06, `index.html` of the music track (write `NEEDS` lines), the master index, and
  `tools/epub/`.

## Checks
- `verify_scores.js`, through the lock:
  `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh node tools/music/verify_scores.js`;
- `node tools/chain/dom_probe.js` on your pages;
- a relative-link check.

Do not commit, start servers or browser tabs, or spawn sub-agents.

**Machine rule** (this Mac has 16 GB): run heavy checks through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background or
in parallel.

## Report (at most 50 lines)
- Per lesson:
  - samples added;
  - oracles and their numbers;
  - sources checked.
- What was replaced, and why.
- Check results.
- `NEEDS` lines.
- What was not verified.
