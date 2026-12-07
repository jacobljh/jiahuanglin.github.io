# Brief: a dark / night theme for the whole site (2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io` (a static GitHub Pages site with a custom domain, so
`/assets/...` is the site root). The user asked: "can we make a dark/night theme mode for the website". No Skill
applies; your first action is a Read. Do not spawn agents. Do not commit.

Machine rule (16 GB Mac): heavy checks go through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`,
one per call, never in the background. You may run headless Chrome **one instance at a time** for screenshots (kill it
after each batch); do not start `python3 -m http.server` (use `file://` URLs) and do not leave processes running.

## What the site looks like today (surveyed by the coordinator)

- `index.html`, `404.html`, `archive/` at the root use `/assets/site.css`. `all_lessons/` holds ~1,760 real pages (plus
  redirect stubs marked `<!-- consolidated-stub -->`; skip those) under ~95 stylesheets. About 27 are root sheets (no
  `@import`); the rest `@import` a root sheet (34 import `cosmos/lessons/style.css`, which imports
  `reinforcement_learning/lessons/style.css`).
- Variables are mostly consistent. Family A (`all_lessons/style.css`, `assets/site.css`): `--bg --surface --surface-soft
  --text --muted --dim --border --border-soft --accent --accent-soft --accent-2 --accent-2-soft --ok --shadow*`, with
  `color-scheme: light`. Family B (most track sheets): `--bg --bg-elev --bg-soft --border --text --text-mute --text-dim
  --accent --accent-2 --ok --warn --bad --code-bg`, with per-track accents (`moe`: `--accent-dark --accent-soft --cyan
  --amber --green --red`). Grep every root sheet's `:root` to get the full list.
- Hard-coded light colours exist: in sheets (e.g. callouts `#fffbeb`, `.bet` buttons `#fde9bd/#dcfce7/#fee2e2`, evidence
  badges), in ~210 pages' inline `<style>` blocks, and in ~464 pages' `style="…background…"` attributes.
- **Canvas widgets** (~1,230 pages) draw in JS with fixed colours designed for a light page: text `#1f2430/#5b6573/
  #334155`, grid `#cbd5e1/#e2e8f0`, panels `#ffffff/#f8fafc`. A minority paint their own dark background (`#0b1020`,
  `#0f172a`). Inline `<svg>` diagrams on ~140 pages also use fixed fills.
- The EPUB builder (`tools/epub/transform.py`) strips every `<script>` and uses its own stylesheet; kit verifiers ignore
  `<script src=…>`; `tools/cooking_qa/kpi.js` and `layout.js` run only inline scripts in a node `vm`. So an added
  external script and stylesheet are safe for the tooling, but check that claim by running one kit verifier and kpi.js on
  an injected page.

## Design

1. **`assets/theme.css`** — dark values keyed on `html[data-theme="dark"]` (specificity beats `:root`, so load order of
   variables does not matter):
   - variable overrides for both families and every per-track accent you find (accents lightened for contrast on dark;
     soft accents become dark tints). A calm palette, not pure black: e.g. bg `#0f1218`, elevated `#161b24`, soft
     `#1c2230`, border `#2a3140`, text `#e3e6ec`, muted `#a3abb9`, dim `#6f7889`. Set `color-scheme: dark` so form controls
     and scrollbars follow.
   - component overrides for hard-coded light colours you find in the sheets (callout variants, tables, code blocks,
     `.widget`, `.kpi`, buttons, inputs, badges, `.self-check`, `.bet`, toc cards, the master index cards and chips).
   - inline style attributes: attribute-selector rules with `!important` for the common light backgrounds and dark text
     colours used in `style="…"` (grep for the actual values; cover the frequent ones, not every one).
   - **canvas**: `html[data-theme="dark"] canvas:not([data-native-dark])` gets `filter: invert(.9) hue-rotate(180deg)`
     so light-designed drawings become dark with hues roughly kept. Canvases that paint their own dark background get
     `data-native-dark` from theme.js (below) and are left alone. Do the same for inline content `<svg>` (not tiny icons:
     e.g. only svg wider than ~120 px, or inside `main`), unless it is already dark.
   - images (`img`): leave photos alone; at most a slight `brightness(.9)`.
2. **`assets/theme.js`** — loaded synchronously in `<head>` so there is no white flash:
   - picks the theme: `localStorage['site-theme']` if set (`light`/`dark`), else `prefers-color-scheme`; sets
     `document.documentElement.dataset.theme`; listens for system changes while the user has not chosen.
   - adds a small toggle button (sun/moon, `aria-label`, keyboard-focusable, `title` in Chinese and English: 「夜间模式 /
     Dark mode」) into the page's top nav (`.topnav .inner`, or the root site's header) when present, else a fixed
     button in the top-right corner. It must not cover content at 320 px.
   - after `load` (and again shortly after, for widgets that draw late) samples each canvas's border pixels with
     `getImageData` (try/catch for tainted canvases); a canvas whose opaque border pixels are mostly dark gets
     `data-native-dark`. Transparent pixels count as light-designed.
   - every API use guarded (`localStorage`, `matchMedia`, `getImageData` may be missing or throw, e.g. in jsdom, file://,
     private mode). No dependencies, ES5-safe, small.
3. **`tools/theme/inject.py`** — idempotent: inserts, right before `</head>`, `<link rel="stylesheet" href="REL/assets/theme.css" data-site-theme>` and
   `<script src="REL/assets/theme.js" data-site-theme></script>` with REL computed per file (relative paths, so the
   pages also work from `file://`). Skips redirect stubs and files that already have `data-site-theme`. `--dry-run`
   prints counts. Covers `index.html`, `404.html`, `archive/**/*.html` and `all_lessons/**/*.html`. It also needs a
   `--paths` option to inject only into given folders (the coordinator will run it on new tracks later).
4. Do **not** edit the track stylesheets or the lessons by hand. If a component cannot be fixed from theme.css alone,
   list it in your report.

## Steps

1. Survey (grep the root sheets' variables, the frequent hard-coded colours in sheets, inline styles and `<style>`
   blocks). Write theme.css, theme.js, inject.py.
2. **Test on a sample only** (injected into copies under your scratch dir, or with `inject.py --paths` on these folders):
   the master index `all_lessons/index.html`, the root `index.html`, and one lesson each from: `law`, `psychology` (badges,
   bets), `cooking`, `finance`, `soccer`, `moe`, `world_models`, `synthetic_vision` (renders images on canvas),
   `computer_graphics`, `reinforcement_learning`, `interview_questions/deep_learning`, `music`, `rust`. Screenshot each in
   light and dark (headless Chrome, `--force-prefers-color-scheme` or set the localStorage key, window ≥ 700 px and a
   narrow check), look at every screenshot yourself, and fix what looks wrong: unreadable text, glaring white boxes,
   inverted photos, a toggle that overlaps the title. Iterate until the sample looks right.
3. Run `node tools/law_qa/verify.js <an injected law lesson>` and `node tools/cooking_qa/kpi.js <same file>` to confirm
   the tooling is unaffected.
4. Revert any sample injections into real lesson files (or leave them if they are exactly what inject.py produces; say
   which). **Do NOT run the full injection over the site**: other agents are editing lessons right now. The coordinator
   runs `python3 tools/theme/inject.py` when they finish.

## Final reply (one paragraph)

The files, the design choices (palette, canvas/svg handling, toggle placement), the sample pages checked and what you
fixed, known limitations (pages or components that still look wrong in dark), and the exact command for the
coordinator to run. Save 3–4 representative dark screenshots under `tools/theme/shots/` and name them.
