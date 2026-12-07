# BIBLE: the rewritten vision tracks (CV 18 + 3D 14), bilingual EN/中文

Two tracks, one argument, one world:
- **Computer Vision, from the packing line up**: `all_lessons/computer_vision/`, later swapped to
  `computer_vision/`. Chain in `lessons_cv.json`.
- **3D Vision, from the warehouse floor**: `all_lessons/computer_vision_3d/`, later swapped to
  `computer_vision_3d/`. Chain in `lessons_3d.json`.

The CV track's last baton is the 3D track's first. The 3D track's last baton is World Models' first, verbatim.

## 0. Why the rewrite (read this, it decides every judgement call)

The old tracks were written for people who already know the field:
- 3D assumed linear algebra and calculus, and graded every lesson by one research score (novel-view PSNR).
- CV was an interview tour of model names.

The user wants the tracks to work for **someone who knows less about this field**, and to lean towards **practice,
engineering and the problems you actually hit**, built from first principles with *linearized thinking*.

From first principles, a vision system is one pipe: **light → sensor → pixels → program or model → decision →
action**. It runs under a **budget** (time, compute, money, labels) and in a **world that changes**. Every practical
problem sits at one joint of that pipe. Each lesson is forced by a *practical failure* of the previous lesson's fix,
on the warehouse floor. It is never forced by "the next chapter of the textbook".

## 1. The reader
- **Knows:** high-school algebra, what a function and a graph are, a little programming (can read a for-loop).
- **Does not know:**
  - linear algebra, calculus, probability beyond "chance";
  - any ML;
  - any camera optics.
- **Introduce these at the moment a failure needs them, with a picture and small numbers:**
  - a vector (a list of numbers / an arrow), a matrix (a table that moves arrows), a slope or gradient (which way is
    downhill);
  - a mean and a spread, a probability.
- **Wants:** to understand why systems work and fail, to make engineering decisions, to debug, and to talk about it in
  an interview.
- **Test for every paragraph:** could a smart 17-year-old who has read only the earlier lessons follow it? If not,
  add the missing step or cut the paragraph.

## 2. Voice
- Short sentences. Concrete before abstract. One idea per paragraph.
- Always say *why*, then *how*, then *what it costs*, then *how it breaks*.
- **Order for every concept:**
  1. the failure on the floor;
  2. the intuition in plain words;
  3. a picture (the widget, or a small table);
  4. a tiny worked example with friendly numbers;
  5. the formula, if it earns its place;
  6. the formula read aloud in words.
- **At most ~4 formulas per lesson** that the reader must hold. Write formulas in `<span class="math">` /
  `<p class="math block">` with Unicode (·, ², √, ≈, ×, θ, Σ, subscripts as `<sub>`). **Never LaTeX.**
- **Jargon budget:**
  - define every technical term in plain words at first use, and put it in the lesson's glossary;
  - paper, model and product names appear only where they help (at most a short "Names you'll hear" line or callout,
    each with year and one plain sentence), never as lists of acronyms;
  - a reader must be able to skip every name and lose nothing.
- **Numbers:**
  - few, each one meaningful, rounded to what matters (2–3 significant figures);
  - every *computed* number the prose quotes is printed by the lesson's check script
    (`tools/vision_qa/checks_{cv,3d}/NN.js`);
  - every number about the *real world* (a sensor's range, a dataset's size, a model's year) comes from
    `FACTS_cv.md` / `FACTS_3d.md` and is cited by name and year;
  - numbers about the *story world* come from §4 below.
- **Pronouns:** use they/them for any person. No he/she for hypothetical engineers, annotators or customers.
- **Out of scope:** Vera Rubin (never mentioned). Do not say "clearly", "obviously", "it can be shown". Do not leak
  working words (TODO, FACTS, BIBLE, lessons.json) into pages.
- Engineering honesty: when a method is the wrong tool, say so and say what to use instead. Cost and failure modes are
  first-class content, not footnotes.

## 3. Lesson anatomy (the verifier checks the starred items; copy `TEMPLATE.html`)
1. ★ `<title>NN · Title | Computer Vision, from the packing line up</title>` (or `| 3D Vision, from the warehouse floor`).
   Topnav with crumbs, `step-pill` "lesson N / 18" (or "/ 14"), and the `.lang-toggle`.
2. ★ `h1.en` + `h1.zh`. ★ `p.subtitle.en` + `p.subtitle.zh`: 2–4 sentences on what broke and what we will do.
3. ★ **Chain box** `div.callout.chain`:
   - *Forced by* (the previous lesson's `forces` / `forces_zh`, **verbatim**, in `span.baton`);
   - *This lesson* (one sentence);
   - *Forces next* (one short pointer sentence, not the full baton).
   - Keep the box short: the full next baton appears once, at the end.
4. ★ **By the end you can**: 3 bullets of practical abilities ("estimate how much motion blur a 1/250 s shutter gives
   at belt speed", not "understand exposure").
5. ★ **At least 4 numbered sections** `<h2>N · …</h2>`.
   - Section 1 is **What broke**: the concrete failure, which the widget opens on whenever possible.
   - Then the idea, the worked example, the widget, then deeper sections.
   - The section number goes outside the language spans: `<h2>2 · <span class="en">…</span><span class="zh">…</span></h2>`.
6. ★ **Exactly one widget** (see §6). It is followed by a ★ **What to try** paragraph that names the control to move
   first and the numbers the reader will see.
7. ★ **In the field**: `table.field.en` + `table.field.zh`, ≥ 4 rows of
   *Symptom | Likely cause | How to check | Fix*. These are real problems an engineer meets with this technique.
   This table is the heart of the "practice" requirement: make it specific (e.g. "depth is fine at the dock and wrong
   at the far wall" → "error grows as Z²" → "plot error vs distance on a measured target" → "wider baseline or
   LiDAR beyond 6 m").
8. ★ **Decisions and rules of thumb**: `div.callout.rule`, 3–6 bullets, each a decision with its cost.
9. ★ **Words to keep**: `dl.glossary.en` + `dl.glossary.zh`, ≥ 5 terms. In Chinese, write `术语（English term）` at
   first use.
10. ★ **Check yourself**: one practical numeric problem, with a worked answer in `details.answer`.
11. ★ **Where this points next**: a short paragraph that **ends on this lesson's `forces` / `forces_zh`, verbatim**,
    in `span.baton`.
12. ★ **Takeaway**: 3–4 sentences.
13. ★ **Interview prompts**: `ol.prompt-list.en` + `ol.prompt-list.zh`, 6–8 each.
    - Mostly practical ("You deploy X and see Y. What do you check first?"), plus a few "explain why".
    - Each ends with "(§N: short answer.)".
14. ★ Footer `footer.lesson-nav` (inside `<main>`) with previous / next links. Lesson 01 goes back to `index.html`
    and the last lesson goes on to `index.html`.
15. ★ The cvLang toggle script, verbatim from TEMPLATE.html, as the last script.
- Optional: one `callout.road` "Road not taken", one `callout.limit`, and cross-links to other tracks (only to files
  that exist).

**Length:** 35–75 KB per bilingual page; English prose ≈ 2,000–3,500 words. Shorter than the old lessons: cut
breadth, not clarity.

## 4. The shared world: the warehouse (use these numbers; do not invent conflicting ones)

A mid-sized e-commerce warehouse: one building, about 60 m × 40 m. It has a packing area, a loading dock with a
roll-up door on the west wall (afternoon sun comes through it), aisles 3 m wide between shelves 2.5 m tall, polished
concrete floor, overhead LED lighting, forklifts and people.

**CV, the packing-line camera (fixed):**
- **Belt and camera:**
  - a conveyor belt 0.6 m wide, dark grey, moving at **0.5 m/s**;
  - one colour camera **1.0 m above the belt**, looking straight down;
  - **1280 × 960 px** sensor, field of view covering **0.8 m × 0.6 m** of belt, so **1.6 px per mm** (0.625 mm per
    pixel) at belt height;
  - default exposure 1/250 s at first (4 ms), which smears **2 mm = 3.2 px** at belt speed.
  - Widgets use small images (e.g. 160 × 120 or 128 × 96) that stand for this camera. Say so.
- **What passes:**
  - cardboard parcels (brown, 15–60 cm sides, brown tape, a white shipping label with a barcode, about 10 × 15 cm);
  - later, blue plastic **totes** (open bins, 60 × 40 cm) holding 1–8 loose items.
- **Damage types:** crushed corner, torn flap, wet stain. **Base rate: 0.5% of parcels are damaged** (1 in 200).
- **Costs (story-world assumptions, say "in this warehouse"):**
  - a missed damaged parcel that ships costs **$25** (return, reship, complaint);
  - a needless manual check costs **$0.50** (about 30 s of a packer's time).
- **Volume:** the line handles **2,400 parcels per hour** at peak (0.67 per second).
- **Catalogue:** **10,000 products (SKUs)**, and **about 50 new ones every week**.
- **Compute:** at first the model runs on a workstation GPU at **5 frames/s**. The line needs **30 frames/s** on a
  small edge box beside the conveyor (lesson 17).
- **Drift events (lesson 17's baton → lesson 18):** a new box supplier (glossier cardboard), dust on the lens, the
  enclosure's LED bar dimming with age. (The station is enclosed since lesson 02, so drift is never "different room
  lights".)

**CV station numbers frozen by the exemplars (lessons 01–02; reuse them):**
- **Camera model:**
  - full well 4,000 e⁻;
  - 667 e⁻ per ms per unit light (the white label is 2,400 e⁻ at 4 ms);
  - read noise 4 e⁻.
- **Reflectance:** belt about 4%, label about 90%.
- **Light:**
  - the ceiling lamps flicker ±20% at 100 Hz;
  - the enclosure LED bar is 4× the ceiling light and flicker-free (`PL.STATION` is the fixed station after lesson 02);
  - after lesson 02 the shutter is locked at **1.25 ms (1/800 s)**.
- **Sizes:**
  - the narrowest label bars are 1.25 mm (2 px);
  - the smallest damage worth catching is a tear **about 5 mm wide (8 px)**.
- **Lesson 01 presence check:** the region is the central 400 × 300 mm and the threshold is 62.
- **Lesson 02 ratio check:** a frame counts as a parcel when its brightness is above 2 × the empty-belt reference.
- **Widget image:** the 160 × 120 widget image is 5 mm per pixel, so fine detail needs a full-resolution crop (see
  ENGINE_NOTES).
**CV story numbers added by lessons 04–08 (reuse them):**
- **Label image (04):** the label image the warehouse system printed travels with the parcel to the station, so the
  station can compare against this parcel's exact label.
- **Night shift (07):** the night shift carries a second client's orders in lighter, glossier boxes from another
  supplier; dents show less contrast on them. It is a coverage gap that existed from day one, not drift. Lesson 18's
  new glossy supplier is a *different*, later change.
- **Data (07):** frames saved at 5 fps give 8 frames per parcel (0.8 m view / 0.5 m/s = 1.6 s); the first dataset is
  400 parcels over 10 day shifts, a quarter from the damage bay, labelled by two people from the returns desk.
- **Liquids (15–16):** in this warehouse, totes holding a bottle of liquid must have their items bagged; a leak is a
  rare case with almost no examples.
- **Paper years:** cite the conference/journal year from the FACTS Source line; the arXiv year only where FACTS lists
  no venue.
- **Operating point (08):** packers can spare 15 min/h = **30 checks per hour**; the damage model after lesson 07 has
  **recall 85%** (95% day, 76% night), precision 22%, AUC 0.98, at threshold 0.39 ($62.7/h).


**3D, the warehouse robot (mobile):**
- **The robot:**
  - a small wheeled robot, about 0.6 m wide and 1.2 m tall, top speed **1.5 m/s** (usually 1.0 m/s);
  - it docks at a **charging dock** near the packing area;
  - it fetches parcels from shelves and must avoid people and forklifts.
- **Sensors, introduced lesson by lesson:**
  - a wide-angle front camera (lessons 1–2, with visible barrel distortion). Fixed by the exemplars: 1280 px wide, nominal f = 640 px (a 1.92 mm lens on 3 µm pixels, 90° view); calibrated f = 612 px, cx = 652 px, k1 = −0.12 (about 106° real view); corner-detector noise 0.2 px; the camera sits at the world origin looking north up the main aisle, robot centre at (0, −0.35);
  - a **stereo pair** with baseline **b = 0.12 m** and focal length **f = 700 px** at 1280 px width (lesson 3);
  - a time-of-flight depth camera for close range (lesson 4);
  - a spinning **LiDAR** on top (lesson 4 on);
  - wheel encoders and an **IMU** (lessons 5–8).
- **Standard numbers:**
  - stereo disparity at Z m: d = 700 · 0.12 / Z = 84/Z px (8.4 px at 10 m);
  - matching precision **±0.25 px** (1 sd) unless a lesson varies it;
  - depth error σZ = Z² · σd / (f·b) = Z² · 0.25 / 84 ≈ **0.30 m at 10 m**, 0.012 m at 2 m.
- **Distances:** a lap of the warehouse loop is about **200 m**. The robot drives one lap and, by odometry alone,
  ends **3 m** from the dock (lesson 7's baton): a 1.5% drift.
- **Forklifts:** up to 3 m/s. **People:** about 1.4 m/s walking.
- **Remote team:** wants to inspect shelves visually (lesson 9's baton → lesson 10).

**3D sensor numbers frozen by lessons 03–08 (reuse them):**
- **ToF camera:** 320 px over 70°, 20 MHz modulation (wrap-around at 7.5 m).
- **LiDAR:**
  - 16 rings over 30°, 0.2° steps, 10 Hz, ±2 cm;
  - range about 30 m on light surfaces, about 13 m on black;
  - mounted **0.30 m ahead of the robot's centre** (lesson 05's convention; lesson 04's widget simplifies it to the
    centre).
- **Map frame:** the origin is lessons 1–2's camera spot, x east, y (Flatland z) north.
- **Lesson 06:** scan 1 at (0, 4); the robot drives 2 m and turns 10°, while odometry says 2.3 m and 16°.
- **Visual odometry (07):**
  - the camera is about 1 m above the floor, cy 480;
  - match noise 0.5 px, RANSAC threshold 2 px.
- **Odometry noise (08):** per 2 m step, 1% of distance and 0.30° of heading.
- **Loop-closure gate (08):** 3 × 1.5% × the distance between visits + 0.5 m.
- **Roof LiDAR geometry (11–12):** mounted 1.2 m above the floor, beams symmetric −15° … +15°.
- **Safety lane (12):** lane 1.0 m wide; SLOW when an obstacle is within 4 m, STOP within 2 m.
- **Drum bundles (13):** cleaning-fluid drums in two-drum and three-drum bundles, about 1.2 m across.
- **Tracking (14), stated as assumptions on the page:** detector box-centre noise 15 cm per axis; forklift footprint
  2.4 × 1.1 m; unannounced forklift acceleration up to 0.5 m/s²; perception latency example 0.3 s.

**2D / Flatland convention for 3D widgets:**
- The 3D track's widgets may keep the old engine `flatland.js`, a top-down 2D world seen by 1D cameras. Present it
  as **"the warehouse seen from above"**, and the 1D camera strip as "one row of the camera's image".
- Say once per lesson, in one sentence, what the extra dimension would change.
- Lessons that need true 3D (rotations, epipolar geometry) may use `geom3.js`.

**Flatland caveats learned by the exemplars:**
- A single straight board cannot calibrate a 1D camera, so any Flatland calibration uses the two-arm "calibration corner" target (`l02_calib.js`, CAL.corners).
- For speed inside the verifier's sandbox, use `FL.renderCam`, `D.sceneX` and `FL.runs` on 1280-px images, not the old `FL.render`, `FL.raycast` or `D.scene` (see ENGINE_NOTES "3D").

## 5. Bilingual rules (EN default, 中文 toggle; both written natively, not machine-literal)
- Every visible text block exists twice, `.en` immediately followed by its `.zh` twin, with the **same tag**:
  `p.en`+`p.zh`, `li` inside `ul.en`/`ul.zh` lists, `span.en`+`span.zh` inside headings, labels and buttons,
  `table.field.en`+`table.field.zh`, `dl.glossary.en`+`dl.glossary.zh`, `ol.prompt-list.en`+`ol.prompt-list.zh`.
  The verifier fails any orphan.
- **Shared, never duplicated** (leave unclassed):
  - `.math` blocks, `<canvas>`, `<input>`/`<select>`, the readout `.metric .k` labels (short English, or
    "EN · 中文"), runtime values;
  - `<pre><code>`, `<script>`, every `id`.
- **Select options and canvas labels:** keep them short English, or bilingual like `slide · 平移`. Widget text drawn
  on the canvas may read `document.body.classList.contains('lang-zh')` to switch labels if the writer wants to, but
  this is not required.
- **Chinese style:**
  - natural 简体中文 technical prose, like a good Chinese engineering blog;
  - keep standard acronyms inline (CNN, IoU, LiDAR, ToF, SLAM, ICP, NeRF, GPU, FPS, RGB);
  - give 术语（English term） at first use;
  - numbers and formulas identical to the English.
- Batons in Chinese are given in the lessons JSON (`forces_zh`, `forcedBy_zh`). Copy them **verbatim**. If a
  Chinese baton reads wrongly, flag it to the coordinator. Do not edit it.

## 6. Widgets
- **One widget per lesson. It runs the real mechanism on small data:**
  - a real convolution, a real threshold sweep, a real ICP, a real stereo match, a real volume render;
  - it is not an animation of a diagram.
- **It opens on the failure from section 1** whenever possible. The first range slider is the main experiment: the
  probe fails a page whose first slider changes nothing visible.
- **Deterministic:** no `Math.random`, `Date` or `performance.now`. Use a seeded generator (mulberry32, as in
  `flatland.js` `FL.rng`).
- Draw on a DPR-aware `<canvas>`. Re-render on `input` / `change` / `resize`. Readouts go in `.readout .metric`.
  Layout must work at 375 px width: switch to a stacked layout when the canvas is narrow, and truncate labels.
- **Show the core JS:** 10–30 lines copied verbatim from the page script or its engine. The verifier checks that the
  lines exist.
- **Shared engines:**
  - CV: `computer_vision/packline.js` (built with lesson 01–02; API in its header);
  - 3D: `computer_vision_3d/flatland.js` and the old helper engines copied from `computer_vision_3d/`
    (`geom3.js`, `icp.js`, `tsdf.js`, `ba3.js`, `l10_speed.js`…).
  - **Read the engine header before writing.**
  - Extending an engine: add functions, never change existing behaviour. Keep `tools/vision_qa/ENGINE_NOTES.md`
    updated with what you added.
  - If you need a big new piece, put it in a per-lesson file `lNN_name.js` in the track directory.
- **Check script** `tools/vision_qa/checks_{cv,3d}/NN.js`:
  - recomputes every computed number in the prose and prints `label value` lines;
  - where the prose says "the widget shows X", drives the page with `require('../../chain/dom_probe.js').loadPage`
    and asserts it;
  - exits non-zero on mismatch.
  - Run it from the repo root: `node tools/vision_qa/checks_cv/NN.js`.

## 7. Verification
`node tools/vision_qa/verify_vision.js cv NN` (or `3d NN`) is a light check, so it needs no lock. It checks:
structure, batons verbatim in both languages, en/zh pairing, untranslated blocks, tag balance, links, prev/next,
core-JS lines, the check script, and widget runtime under the DOM stub.

A lesson is done when the verifier passes, the check script passes, and you have read it once in each language as
the §1 reader.
