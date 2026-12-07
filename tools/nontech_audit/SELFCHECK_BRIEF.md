# Writer brief: self-check questions (phase 2, 2026-12)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

## The problem
The audit found that none of the society, science or humanities lessons asks the reader to *use* what was just taught.
Reading feels like understanding; retrieval and application are what make it stick.

Add 2–3 self-check questions, with answers, to every lesson in your tracks (the list is in your prompt).

## Markup
Put it right before the lesson's closing next-step callout (「下一步」 / 「逼出下一课」 / the track's equivalent). If there
is none, put it right before the footer nav.

```html
<section class="self-check"><h2>自测</h2>
<details><summary>question</summary><p>answer</p></details>
<details><summary>question</summary><p>answer</p></details>
</section>
```

**Styles.** If the track has its own `style.css`, append these rules once (the pages render without them, but they read
better with them):

```css
.self-check { margin: 28px 0 8px; padding: 14px 16px; border: 1px solid var(--border, rgba(255,255,255,.1)); border-radius: 10px; }
.self-check h2 { margin-top: 0; font-size: 1.05em; }
.self-check details { margin: 8px 0; }
.self-check summary { cursor: pointer; font-weight: 600; }
.self-check details p { margin: 6px 0 0 1.2em; }
```

If the track has no `style.css` of its own (it links another track's sheet), use a small `<style>` block in each page.

## What a good question is
- It makes the reader **use** the lesson's core move:
  - compute a number;
  - predict what happens if one thing changes;
  - apply the idea to a case the lesson did not use;
  - or explain *why*, in one or two sentences.
- At least one question per lesson is of the predict-or-apply kind.
- **Never** recall a sentence ("本课说的 X 是什么？"), never a trick, never a fact the lesson did not teach.

**What a good answer is:**
- 1–3 sentences, giving the reasoning and not just the result;
- it points back to the section if that helps (「见第二节」);
- it adds no new facts;
- any number in it is computed. Check the arithmetic with a script, because a wrong answer key teaches the error.

**Orientations (00) and finales:** two questions that tie the track's engine together.

**Language:** Chinese, in the track's voice, pronoun-neutral (no generic 他). No LaTeX.

## Scope
- Add the section and the CSS. Change nothing else in a lesson.
- If you find an error while reading (a wrong number, a broken claim, a dead link), do not fix it. List it in your
  report as `FOUND <file>: <what>`. The only exception is an obvious typo in a sentence you quote.
- **Kit tracks:**
  - These have a `tools/<x>_qa/verify.js`: energy, world_regions, regimes, law, economics, psychology, cooking,
    beverages.
  - Their BIBLE files may describe a lesson skeleton. Place the section where it fits that skeleton.
  - Then run the verifier through the lock:
    `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh node tools/<x>_qa/verify.js`. For cooking_play add
    `--dir all_lessons/cooking_play/lessons`.
  - If the verifier rejects the new section, report it as a `NEEDS` line; do not edit the verifier.

## Working efficiently
You have many lessons. For each one:
- read its text, stripped of scripts and styles (a short python script in your scratch folder helps);
- then write the questions;
- then insert with an exact, unique-match replacement. Never insert blindly.

Your scratch folder is `/private/tmp/claude-501/s/393037397943/scratchpad/selfcheck_<your id>/`.

## Checks
- A script confirming that every non-stub lesson in your tracks has exactly one `section.self-check` with 2–3
  `<details>`. Stubs contain `<!-- consolidated-stub -->`; skip them.
- `node tools/chain/dom_probe.js` on five of your pages, chosen at random.
- The kit verifier, where there is one.
- Re-read ten of your answer keys as a sceptical student.

Do not commit, start servers or browser tabs, or spawn sub-agents. Edit only the tracks in your prompt.

**Machine rule** (this Mac has 16 GB): run every heavy check through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one heavy command per call. Never run it
in the background or in parallel to get around the lock.

## Report (at most 40 lines)
- Lessons done, per track.
- Kit verifier results.
- `FOUND` lines and `NEEDS` lines.
- Three example questions you are proudest of, and one you were unsure about.
