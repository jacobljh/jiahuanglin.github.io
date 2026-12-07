# Lesson tracks → Kobo EPUBs

Binds the HTML lesson tracks in `all_lessons/` into sideloadable e-books.

```bash
python3 tools/epub/build.py --list                  # show volume slugs
python3 tools/epub/build.py --volume sport-soccer   # build one
python3 tools/epub/build.py --all                   # build all 48
python3 tools/epub/validate.py dist/epub/*.epub     # structural check
```

Output lands in `dist/epub/`: a `.epub` per volume, plus a `.kepub.epub` if
`kepubify` is on PATH — Kobo's own flavour, which paginates noticeably better
and is what makes progress percentages and reading statistics work. A
`manifest.json` records which file to ship per volume; the kepub is preferred
unless conversion damaged it, in which case the plain EPUB is used instead.

## Syncing to a Kobo

```bash
python3 tools/epub/sync_kobo.py                            # dry run — show the delta
python3 tools/epub/sync_kobo.py --apply --prune --eject    # copy, tidy, unmount
```

The everyday loop after editing a lesson is:

```bash
python3 tools/epub/build.py --all && python3 tools/epub/sync_kobo.py --apply --eject
```

Editing one lesson rebuilds in ~11 s and syncs 1 file instead of 48 — measured
at 1.4 MB rather than 61 MB.

This works because **the build is reproducible**: rebuilding unchanged sources
produces byte-identical files, so comparing digests is meaningful. Four things
had to be pinned to get there — zip entry timestamps, `dcterms:modified` (taken
from the newest source lesson rather than the clock), PNG metadata chunks in the
generated cover, and kepubify's entry ordering, which is randomised because Go
iterates maps in random order. Without that last one every volume looks changed
on every build.

Reproducibility matters for more than transfer time. Replacing a book makes the
Kobo re-import it, and re-importing all 48 after every build is how you lose
your place in all of them.

Safety: only `Fundamentals/` on the device is ever written to — books you
sideloaded yourself live at the root and are never touched. `--prune` deletes
only files inside that folder that are no longer in the manifest, and never
anything it does not recognise. Without `--apply` nothing is written. Each copy
lands under a `.part` name and is verified before taking its real name, so an
interrupted transfer cannot masquerade as a good book.

`--eject` unmounts when finished, which is what makes the Kobo scan and index
the changes.

## Requirements

| | |
|---|---|
| Google Chrome | renders the interactive widgets headless |
| ImageMagick (`magick`) | image conversion and cover art |
| `kepubify` | optional; `brew install kepubify` |

Python is stdlib-only — no lxml, no BeautifulSoup.

## Why it works this way

**Kobo will not run the lessons' JavaScript.** 1,024 of the 1,504 lessons draw
their diagrams into a `<canvas>`, which on an e-reader would page as a blank
box. Every widget is therefore executed ahead of time in headless Chrome and
read back with `toDataURL`.

**Sweeping a slider is often the whole point.** A single frozen frame throws
that away, so `render.py` drives the first range input to each end of its
travel and keeps all three frames as a filmstrip. The numbers printed under
each figure are read out of the live DOM at capture time — the values sitting
in the source HTML are placeholders the widget's own script overwrites.

**Polarity is normalised per image.** The English tracks draw light-on-white;
the Chinese 科普 and sports tracks draw light-on-dark. Dark panels waste ink,
ghost between page turns and clash with the text page, so any render whose
mean luminance falls below 0.5 is inverted and restretched.

**Animation loops are capped before the page's own scripts run.** 188 lessons
drive `requestAnimationFrame`; under `--virtual-time-budget` a self-
perpetuating rAF loop means the budget never drains and the render hangs until
the subprocess timeout. Capping rAF and `setInterval` bounds every page and
makes the captured frame deterministic. One lesson went from a 120 s timeout to
3.2 s.

**HTML5 is re-serialised as XHTML with a real tag stack.** EPUB content
documents must be well-formed XML. The corpus has 9,893 unclosed void tags and
relies on HTML5 implied end tags — one lesson has 39 `<p>` and 38 `</p>`.
`HTMLParser` is a tokeniser, not a tree builder, so `transform.py` maintains an
open-element stack and applies the implied-end-tag rules itself.

**The stylesheet is written from scratch, not flattened.** The site's CSS is
built on 20 custom properties, plus sticky positioning, backdrop filters and
CSS grid — none of which mean anything in a book. `epub.css` targets the class vocabulary the lessons actually use and
sets neither `font-family` nor `line-height` on `body`, so the reader's own
typography settings win.

**Inline SVG needs three repairs.** The 246 graphics paint with the site's
custom properties — 3,412 `var()` references — which resolve to nothing once
the screen stylesheet is gone, so they are substituted for literal greys at
build time. `HTMLParser` lower-cases attribute names, which is right for HTML
and wrong for SVG: a lower-cased `viewBox` is not `viewBox`, and 391 graphics
lost their coordinate system to it. And 19 lessons put HTML inside an SVG
`<text>` (`<em>`, `<br>`, `<sub>`); those tags are on the HTML5 foreign-content
breakout list, so a compliant parser closes the `<svg>` right there and the
rest of the graphic spills into the page as body text — which also happens on
the live site. They are mapped to `<tspan>` equivalents.

**No CJK font is embedded.** Kobo ships CJK faces and handles Chinese natively;
embedding Apple's system fonts would add tens of megabytes per book and would
not be redistributable. The volumes just declare `lang="zh-CN"`.

## Volume plan

`volumes.py` groups 76 tracks into 42 volumes (plus the Rust track, added later as a 43rd) under three rules, in priority
order:

1. **Language is a wall.** English and Chinese never share a volume — different
   fonts, justification and line height, and Kobo sorts its library per book.
2. **Never cut through a dense link cluster.** The corpus has 1,898 cross-track
   links; `llm_from_scratch` points at `cs336` 52 times. Those pairs ship
   together or the references degrade to plain text.
3. **Target 6–20 hours of reading.** Below that a volume is a pamphlet
   cluttering the library; above it, Kobo's TOC and progress bar stop being
   usable.

Where a track is too big to satisfy rule 3 alone, it is split at a boundary the
track itself declares — `reinforcement_learning` names its own Parts I–IV.
Those splits are expressed as `only=` / `drop=` filename patterns rather than
invented here.

Rule 2 beats rule 3 when they conflict. `system_design` was split into its 19
principles and 44 cases, which fits the size rule — but the cases cite the
principles 376 times and the principles cite back 44 more, 42% of every
degraded cross-reference in the library. It ships as one 64-chapter volume
instead. Library-wide that took live links from 67.2% to 80.9%.

Two groupings are worth calling out. The eight `*_play` tracks (从零学会踢足球
and siblings) are not linked from the site index at all, and each pairs 1:1
with a sports theory track — so `soccer` + `soccer_play` becomes one book,
theory and practice of the same game. And `markets` + `trader` + `financials` +
`valuation` + `investing` is 115 lessons currently scattered across a 25-track
group; here it is a three-volume set.

Coverage is exact: 1,504 lessons in, 1,504 out, none duplicated across volumes,
none dropped.

## Cross-references

A link's target decides its fate:

- same volume → rewritten to the internal chapter filename;
- another volume → rendered as `<span class="xref">` — the words survive, the
  link does not, because a dead `href` raises a visible error on Kobo;
- a track index → dropped entirely; the e-reader's own TOC replaces it.

## Files

| | |
|---|---|
| `build.py` | CLI and orchestration |
| `volumes.py` | the volume plan |
| `render.py` | headless-Chrome widget capture |
| `transform.py` | HTML → XHTML, strip, widget substitution |
| `package.py` | EPUB 3 assembly, nav, NCX, cover |
| `epub.css` | e-ink stylesheet |
| `validate.py` | structural checks on a built file |
| `sync_kobo.py` | delta sync to a connected Kobo |

## What is lost

Interactivity. 990 lessons have sliders; the filmstrip recovers the comparison
but not the exploration. Colour also collapses — the accent purple and the
cyan/amber/green/red callout variants are distinguished by border weight and
style instead, since e-ink is greyscale.
