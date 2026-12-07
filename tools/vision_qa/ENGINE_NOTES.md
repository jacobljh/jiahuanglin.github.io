# ENGINE_NOTES: the shared engines of the vision tracks

## Notes for later CV writers (read first)

`all_lessons/computer_vision/packline.js` (global `PL`, also `require`-able in node) renders the packing-line
camera. Its header comment is the API reference. Build every scene with `PL.scene({...})`, never by hand. Render
lessons 3+ through the station preset, `PL.render(PL.scene({objects, light: PL.STATION.light}), {w: 160, h: 120,
sensor: PL.STATION.sensor})`: that is the capture lesson 2 ends with (enclosed, LED bar at 4× the ceiling light,
flicker-free, 1.25 ms, 1 px of smear). Leave the preset only on purpose, for example a drift lesson that brings back
the ceiling lamps (`PL.CEILING_FLICKER`) or the afternoon sun (`PL.sunAt(hour)`).

When a slider changes only sensor settings, cache `PL.radiance(...)` (about 5 ms at 160 × 120) per scene and light,
and call `PL.expose(rad, sensor)` (about 3.5 ms) on every input. Re-render the radiance only when the scene or the
light changes.

The 160 × 120 widget image is 5 mm per pixel. A 5 mm tear, a 1.25 mm barcode bar or a 3 px smear does not survive
it. For detail, render a full-resolution crop by passing `view: {x0, y0, w, h}` in mm with `w/h` in px at 1.6 px/mm,
as lesson 2 does for the barcode. `PL.labelInfo(scene, i)` tells you where a parcel's label and bars are.

Ground truth comes with every frame: `frame.ids` (object id per pixel), `frame.damage` (0 none, 1 crush, 2 tear,
3 stain), and `frame.objects[k].bbox/area`. Use them as the labels for detection, segmentation and tracking widgets;
do not re-derive them from geometry. Item looks are a pure function of `sku` (`PL.skuLook`).

Pitfalls we hit:
- **Speed in the probe.** The page probe runs scripts in a vm context, where global lookups are about 24× slower. Put
  `var PL = window.PL;` at the top of your widget IIFE, and keep `Math`, typed arrays and engine calls out of
  per-pixel global lookups. The engine already receives its globals as IIFE parameters.
- **Determinism.** Fix the noise `seed` per frame (the probe checks two runs print identical text). Use a different
  seed for "the next frame".
- **The probe's canvas** is 640 px wide and has no `ImageData` constructor. Use `PL.drawImage` / `ctx.createImageData`.
  The first range slider must change a readout's text.
- **Layout** without a browser: `node tools/vision_qa/engine_tests/layout_probe.js <page> 375|640|804 [en|zh]`
  reports drawing off the canvas and overlapping text.
- **Numbers depend on everything.** Moving a parcel by 10 mm, changing a seed or adding an object changes the quoted
  readouts in the third digit. Freeze the scene first, then write the prose, then let the check script assert the
  page.

## packline.js (CV): conventions and the story camera

- **Belt coordinates.** In mm, x along the belt (motion +x = image right), y across (image down). The full view is
  x 0..800, y 0..600, with the optical centre at (400, 300). Image pixels are (x = column, y = row down).
- **Height.** The top face of a thing h mm tall is magnified k = 1000 / (1000 − h) about the optical centre. Side
  faces are the convex hull of the footprint and the top, minus the top, so tall parcels off-centre show their sides.
  The ground-truth masks include the sides.
- **Light.** Radiance = albedo × (ambient + overhead × (1 − falloff·r²)) × lamp colour, plus albedo × sun × warm
  colour inside a soft band. Lamp light and sunlight are kept apart (`rad.art`, `rad.sun`), so flicker scales only the
  lamps: `PL.flickerFactor` averages 1 + depth·sin over the exposure.
- **Sensor (story camera).** electrons = radiance × t[ms] × 667, plus shot noise √N and read noise 4 e⁻. The full
  well is 4,000 e⁻. value = min(N, 4000) × gain / 4000, clipped at 1, then optional white balance, then the exact
  sRGB curve, then 8-bit by exact table lookup (`PL.to8`). A white label (0.9) under the ceiling light at 4 ms gives
  2,400 e⁻ = 0.6 → code 203. The belt (0.04) gives 107 e⁻ → code 45. Vignetting is 10% at the corners.
- **Motion blur.** Applied to radiance before noise, along +x, centred, length `beltSpeed[m/s] × t[ms] × pxPerMm`.
  The kernel is a box integrated over the row interpolated linearly between pixel centres (`PL.blurWeights`):
  - 0 px means no change;
  - 1 px gives weights 1/8, 3/4, 1/8;
  - the spread is √(B²/12 + 1/6) for B ≥ 1.

  Every pixel uses the belt-level scale (the top of a tall parcel would smear k× more). Lessons quote belt-level
  numbers.
- **Auto-exposure.** Meters the mean linear green over `aeRegion` (default: whole frame) and sets t so it hits
  `aeTarget` (0.18), clamped to 0.05..30 ms. It is ideal and converges in one frame. `frame.exposureMs` reports the t
  it chose.
- **Albedos** (linear):
  - belt 0.04, with grain, optional seams and scuffs;
  - cardboard ≈ (0.42, 0.29, 0.165), shifted by `tone`;
  - tape ≈ (0.50, 0.34, 0.17);
  - label 0.85, bars and text 0.035–0.10;
  - tote blue (0.03, 0.16, 0.50).
- **Damage geometry** (parcel-local, seeded):
  - crush: a jagged cut-out at a corner (the outline breaks), a crumpled dark zone and a creased dent ring, radius
    `size` (70);
  - tear: a dark irregular gap from a side edge inwards, length `size` (80), width 6–10 mm, frayed light edges;
  - stain: a darker, more saturated blotch with a tide line, radius `size` (50).
- **Drift knobs for lesson 18:**
  - `parcel.gloss` (a ceiling-lamp highlight on glossy cardboard);
  - `sensor.dust` (haze and soft dark spots);
  - `light.color` (night-shift lamps).
- **Performance** (node, quiet machine): a 160 × 120 render with noise and blur takes about 9 ms; `expose` alone about
  3.5 ms. A full 1280 × 960 render takes about 0.5 s, so never run one in an input handler.

### Values the exemplar lessons froze (reuse them; the prose of 01–02 quotes them)
- Lesson 1:
  - ROI x 40, y 30, w 80, h 60 (central 400 × 300 mm);
  - threshold 62;
  - morning empty belt 47.0, small parcel 77.5 (180 × 150 × 100 mm at (420, 290), angle 8, seed 21);
  - 16:00 empty belt 78.4;
  - false alarms 15:15–17:00 (`PL.sunAt`).
- Lesson 2:
  - parcel 420 × 300 × 100 at the centre, seed 12, label module 1.125 mm (appears 1.25 mm = 2 px on top);
  - ratio check = linear ROI mean / (reference × t/4 × g/1) > 2, with the reference taken on the empty belt under the
    station's own light;
  - an empty belt gives 1.00, a parcel about 9.

### Tests
`node tools/vision_qa/engine_tests/test_packline.js` checks:
- determinism;
- that boxes match masks, and the height magnification;
- the blur kernel against its formula;
- the sRGB round trip and exact 8-bit rounding;
- that noise follows √(N + read²);
- that auto-exposure hits its target, and the flicker integral;
- that sequences move at belt speed;
- the helpers and presets;
- speed: CPU time, best of 3, a warning only when the machine is overloaded.

### Change log
- 2026-12-07: created with lessons 01–02 (exemplar writer):
  - scene, radiance, expose, render, sequence;
  - presets (`sunAt`, `CEILING_FLICKER`, `STATION`);
  - image helpers (gray, channel, pixel, regionMean/Stats, histogram, noiseSigma, convolve, crop);
  - drawing (setupCanvas, drawImage, drawZoom, drawHistogram).

---

## 3D: flatland.js additions and notes for later 3D writers (restored by the coordinator)

**Caution.** The CV writer overwrote this section during the exemplar phase, and the coordinator rebuilt it from the
3D exemplar's report. **Append to this file with Edit; never rewrite the whole file.**

**What was added.** All additions sit at the end of `computer_vision_3d/flatland.js`, after the banner "additions
for 3D Vision, from the warehouse floor". Nothing above that banner changed.
- `FL.lens`: a camera may carry `cx` (principal point, px) and `k1`, `k2` (radial distortion).
  - `FL.lens.camera({...})` builds one; `FL.lens.moved(cam, dx, dz, da)` moves it.
  - The model is: normalised x = xc/zc, then xd = x·(1 + k1·x² + k2·x⁴), then u = cx + f·xd.
- `FL.rayHit(scene, ox, oz, dx, dz, tmax)`: exact ray–shape intersection, returning the face normal.
- `FL.renderCam(scene, cam, {ss: 2})`: an exact, lens-aware 1D render with supersampling. Images carry per-pixel ids,
  face normals (`nz`) and so on.
- `FL.runs(img, id, test)`: runs of pixels that see shape `id`, optionally filtered. `FL.diffCount(A, B, tol)`
  counts changed pixels. `FL.outline(sh, n)` gives a shape's outline.
- `FL.warehouse` / `FL.scenes.warehouse(o)`: the shared world (metres, top-down, x east, z north).
  - **Walls:** west x = −9 (dock door gap at z 4…8), east x = 9, south z = −3, north z = 19.5 (blank paint).
  - **Shelves:** four shelf rows, 1 m deep, z = 2…14, centred on x = −6, −2, 2, 6. The **main aisle** is x ∈ [−1.5, 1.5].
  - **Other fixtures:** a pillar at about 16 m ahead in the cross-aisle, the charging dock, a shrink-wrapped pallet and
    a black carton on the racks.
  - **Options:** parcels, person, forklift.
  - Every shape has a material tag (for stereo, ToF, LiDAR, ICP and mapping). Use `FL.warehouse.find(scene, name)` to
    get a shape id.
- `FL.robot`: `W 0.6, L 0.7, FRONT 0.35, STEREO_B 0.12`.
  - `FL.robot.front(pose, o)` returns the front camera (f 640, W 1280 by default).
  - `FL.robot.stereo(pose, o)` returns the stereo pair (f 700, W 1280, b 0.12).
  - `D.robot(ctx, view, pose, o)` draws the robot.
- `D.sceneX(ctx, scene, view, o)`: a fast scene drawer.
- Test: `tools/vision_qa/engine_tests/flatland_3d.js`.
- Lesson 02's private engine is `l02_calib.js` (CAL.corners: the two-arm calibration target).

**Usage notes from the exemplar.**
- **Setup:** put the front camera at the world origin looking north up the main aisle. The robot centre is at
  (0, −0.35).
- **Render, measure, draw:**
  - render with `FL.renderCam(scene, cam, {ss: 2})`;
  - measure with `FL.runs(img, FL.warehouse.find(scene, name))`;
  - draw with `D.sceneX`, `D.camera` and `D.robot`.
- **Speed:** do not use the old `FL.render`, `FL.raycast` or `D.scene` on 1280-px images. Inside dom_probe's vm sandbox
  every global lookup (Math, Infinity) is about 100× slower, so they take seconds per update and the verifier times
  out. The new functions take about 30–50 ms. In hot loops of your own code, alias the globals locally
  (`var Mth = Math`).
- **Measuring:** count front-face pixels (`img.nz[i] < -0.5`). Track an edge whose corner stays on the outline when the
  camera moves.
- **dom_probe pitfalls:**
  - it sets each slider to min+1, which can exceed max, so clamp;
  - redraw canvas labels on the language toggle with `setTimeout`;
  - keep panel captions short, because labels clip only at the canvas edge;
  - check scripts reach the repo root with `path.resolve(__dirname, '../../..')`.
- **Calibration in Flatland:** a straight board cannot calibrate a 1D camera. Use the two-arm corner target.

### l07_vo.js (lesson 07, per-lesson file; no shared engine changed)
`VO`: true-3D two-view geometry for the calibrated front camera (f 612, cx 652, cy 480, 1280 × 960, undistorted),
on geom3.js + ba3.js (same algorithms as ba3's two-view part, hot loops rewritten with Math aliased for the sandbox).
World = camera 1's frame (x right, y down, z forward); camera ~1 m up, shelves x = ±1.5 (2.5 m tall), pillar at z ≈ 16.5.
- `VO.make(kind)`: 'drive' (1.0 m chord of a 5° left arc), 'spin' (10° in place), 'wall' (all features on z = 6 m);
  120 features kept only if both frames see them; fixed noise field (seed 707, 0.5 px) and wrong-match plan (seed 77).
- `VO.scaled(sc, s)` / `VO.pixels(sc, s)`: the world and motion ×s (pixels identical to 1e-13).
- `VO.matches(sc, s, frac)`, `VO.eight(x1, x2, idx)` (nearest essential matrix), `VO.sampson`, `VO.trials(w, s, p)`,
  `VO.ransac(m, {f, thr, seed, p, maxIter})` (adaptive N, final refit on the consensus set), `VO.recoverPose` (cheirality by
  two-depth least squares), `VO.solve(sc, m, 'eight'|'ransac')` → {E, inl, rs, pose, rot, dir, keptBad, heading},
  `VO.epiline(sc, E, u1)` (pixel line a·u + b·v + c = 0). Threshold 2 px. 50 % wrong + RANSAC ≈ 80 ms in node.

### l08_posegraph.js (lesson 08, per-lesson file; no shared engine changed)
`PG`: a 2-D pose graph on a schematic 60 × 40 m building lap of exactly 200 m (corners (4,4) → (56,4) → (56,36) →
(40,36) → (40,20) → (20,20) → (20,36) → (4,36) → (4,4); dock at (4,4)), a node every 2 m (101 nodes).
- `PG.odometry(level, 'both'|'heading'|'distance')`: truth + level × fixed noise (1 % distance, 0.30° heading per step).
  **Lesson 08 sets `PG.SEED = 165`**, which gives the BIBLE's 3.0 m end error (3.01 m; heading only 2.81, distance only 0.31).
- `PG.closures({dock, twin})` (twin = node 38 at (56, 28) ↔ node 72 at (20, 28), both northbound, 36 m apart),
  `PG.gate(poses, c)` (drift budget 3 × 1.5 % × distance between visits + 0.5 m), `PG.optimize(init, edges, loops, iters)`
  (Gauss–Newton, node 0 fixed, dense 300 × 300 Cholesky via FL.solveSPD, step halving), `PG.errors`.
  Results at ×1: dock closure → end 0.01 m, worst node 1.68 m (node 42); + false closure → worst 35.7 m.

## l06_icp.js (lesson 06) and lesson 05's inline scan (2026-12-07)
No shared engine changed. `l06_icp.js` (`L6`) wraps the old `icp.js` for the warehouse:
- `L6.scan(scene, pose, o)`: a fast planar LiDAR on `FL.rayHit` (exact, sandbox-friendly), same output format as `FL.lidar`
  (which uses slow sphere tracing). Defaults 360 beams, 12 m, σ 1 cm, seeded noise drawn for every beam.
- `L6.world(kind, fork)`: scan 1 at (0, 4) facing north, scan 2 at (−0.15, 6) heading 100° (drove 2 m, turned 10°);
  odometry start = truth + 6° + 0.30 m along the aisle. kind 'aisle' (warehouse) or 'corridor' (two flat walls 3.3 m apart,
  80 m long); fork = a forklift parked at (0.75, 10.2) in scan 2 only (22 returns).
- `L6.run` (cached `ICP.run`, 30 rounds, tol 1e-4), `L6.overlap(W, T, tol)`, `L6.weakest(W, T)` (smallest eigenvalue of
  `ICP.normalMatrix` relative to the largest, labelled), `L6.three()` (section 2's three-point example).
- Measured (p2p, best 90 %): basin −70°…+60° at 0.30 m; untrimmed p2p is 16 cm off even with no forklift (a gap seen through
  in scan 2 only); corridor keeps the 0.30 m along-aisle start error with 86 % overlap; weakest ratio aisle 1.5 % vs corridor 0.014 %.
- Lesson 05 casts its 180-beam scan inline with `FL.rayHit` (robot (0, 5), LiDAR mount T_base_lidar = (0.30 m forward, 0°)).

## l03_stereo.js (lesson 03) and l04_sensors.js (lesson 04), 2026-12-07
No change to flatland.js. Both are per-lesson files; lesson 04 loads l03_stereo.js too.
- **`ST`** (l03_stereo.js): block matcher on two `FL.renderCam` rows (already rectified in Flatland). `ST.noise(W, σ, seed)`,
  `ST.grey(img, light, noise)`, `ST.cost(Lg, Rg, u, dmax, h)` (SSD over 2h+1 px vs right pixel u − d, NaN off-image),
  `ST.pick(cost)` → {d, c1, d2 (best rival ≥ 2 px away that is a local minimum), c2, sub (parabola vertex)},
  `ST.texture`, `ST.row(Lg, Rg, dmax, h, {tex 0.02, ratio 0.6, lr 1})` → {d (NaN if invalid), raw, why: 0 valid / 1 blank /
  2 ambiguous / 3 left–right / 4 edge}, `ST.glints(img, cam, scene)` (adds crinkle glints, view-dependent, to 'wrap'
  shapes in place: a shrink-wrap model that fools matching), `ST.depth`.
  Lesson 03's settings: dmax 128, h 6 (13-px window), noise σ 0.01 (seeds 11/12), `ss: 2` renders, shelf loads' stripes ×4.
- **`SN`** (l04_sensors.js), story sensors (not in BIBLE §4 yet): ToF camera 320 px over 70° (f 228.5 px), 20 MHz
  (7.5 m unambiguous), phasor sum of 4 sub-rays per pixel, flags 'low signal' / 'saturated' / 'noisy' (σ > 10 cm);
  LiDAR ring 1800 beams (0.2°), 10 Hz, ±2 cm, range 30 m·(ρ/0.8)^0.3·(1 − 0.25·sun) (black carton ≈ 13 m), strongest echo
  wins, sweep timing + optional de-skew; prose: 16 rings over 30° (288,000 pts/s). Reflectivities `SN.RHO` (card 0.5,
  paint 0.8, black 0.05…). Glass (`mat: 'glass'`): invisible to cameras; ToF/LiDAR get a mirror flash within ~3° of
  face-on, 80 % transmission, 8 % mirror path. `SN.scene(cond, D)` (robot front edge at z = −1.25 in the main aisle,
  LiDAR at the robot centre), `SN.tof/stereo/lidar(S, {sun})`, `SN.summary` (returns on target, median distance ahead,
  median error, phantom count). Sandbox cost: stereo ≈ 0.1–0.2 s per update, ToF and LiDAR < 50 ms.

## packline.js additions for CV lesson 03 (2026-12-07, CV writer 03–04)
Appended at the end of `packline.js` under the banner "additions: neighbourhoods and templates (lesson 3)"; nothing
above it changed (`test_packline.js` still passes).
- `PL.gaussRow(k)` (sigma k/4, sums to 1; k = 1 → [1]) and `PL.boxRow(k)`: 1-D weights.
- `PL.blurSep(grey, row)`: rows then columns, clamped border; equals `PL.convolve` with the k × k outer product to
  < 1e-4 grey levels (checked in `checks_cv/03.js`). Use it for any blur in a widget (2k instead of k² per pixel).
- `PL.sobel(grey)` → `{gx, gy, mag}` grey images (clamped border; gx = right minus left, gy = bottom minus top).
- `PL.matchTemplate(grey, tmpl)` → `{w, h, data, best, bx, by}`: NCC at every top-left position (−1..1; flat windows 0).
  About 13 M multiply-adds for a 41 × 30 template on 160 × 120; fine in the probe if cached per scene.
- **Values lesson 03 froze** (reuse if you show the same parcel): widget parcel `{x 390, y 300, l 400, w 300, h 150,
  seed 31, label {u −50, v −75, seed 5}, damage crush {where 0.1, seed 4}}` at `PL.STATION`, frames seeds 1 and 2;
  the stored label template comes from a reference parcel `{x 400, y 300, l 350, w 250, h 150, seed 77, label {u 0,
  v 0, seed 9}}` rendered with seed 7, label box + 3 px margin (41 × 30 px), frame and template both blurred with
  `gaussRow(5)` before matching. NCC 0.87 on the label at 0°, 0.80 at 5°, 0.70 at 10°, 0.49 at 40°; best score on
  label-less parcels 0.68, so "found" means ≥ 0.75 and on the label. Cardboard ≈ 138, belt ≈ 49 grey; noise on flat
  cardboard 1.39 grey levels (two-frame).

## l09_map.js (lesson 09) and l10_capture.js + l10_fits.js (lesson 10), 2026-12-07
No shared-engine change. Both alias Math (sandbox-fast).
- **`M9`** (l09_map.js): the robot drives the main aisle up (z 0.5 → 9.5) and back, one 720-beam 360° LiDAR scan per 0.5 m
  (38 scans, `FL.rayHit`, range noise 2 cm seeded per scan, identical across modes); a carton 0.40 × 0.50 m at (0.75, 6.5);
  optional person at (0.1, 11.2) ('stays' | 'leaves' = gone for the return pass). `M9.scans(person)` (cached),
  `M9.points`, `M9.walk` (Amanatides–Woo cell traversal), `M9.occupancy(scans, h, cap)` (OctoMap log-odds +0.85/−0.4,
  clamp −2…3.5, once per scan per cell, occupied wins), `M9.inflate(G, r)`, `M9.pathClear` (x = 0, z 1…13: free, not
  inflated, known), `M9.aisleShares`, `M9.tsdf(scans, h, mu)` (projective distance, running mean, μ = max(2h, 6 cm)),
  `M9.crossings` / `M9.segments` (marching squares), `M9.measurePoints/Cells/Surface`, `M9.memory(h)` (60×40×3 m, 8 B).
  Window x −2.6…2.6, z 0…13. Sandbox: load ≈ 1.1 s (scans), a new person mode ≈ 0.7–0.9 s, other updates < 0.4 s.
- **`C10`** (l10_capture.js): a staged load (3 cartons + a tote, own scene) photographed from a 3 m circle by 64-px f 56
  cameras (`FL.renderCam`, ss 2); 16 held-out cameras between. Capture modes 'clean' | 'pose' (told poses off ≤ 4 cm, ≤ 1.5°)
  | 'exposure' (gain ±12…30 %) | 'person' (every third photo). `C10.fit` = `FL.gs` seeded at 36 surface points, 3 rounds of
  150 Adam steps with densify/prune between; `C10.walk(S, cam, u)` = one pixel term by term (equals `FL.gs.render`);
  `C10.midAir` (opacity > 0.15 m from any surface); `C10.greyMesh`. **`l10_fits.js`** stores `C10.FITS[mode|n]` for
  n ∈ {2, 4, 8, 16}, generated by `node tools/vision_qa/checks_3d/10_fits.js` (~30 s, deterministic); checks_3d/10.js
  refits 'clean|4' and requires an exact match. Rerun the generator if l10_capture.js or FL.gs ever changes.

## l04_features.js (CV lesson 04, per-lesson file; packline.js unchanged by lesson 04)
`FT` (needs `PL`): `FT.pyramid`, `FT.corners` (score = smallest window change over all shift directions, i.e. the
smaller eigenvalue of the gradient sums, explained without matrices), `FT.orientation` (36-bin gradient histogram peak),
`FT.describe` (16 × 16 patch turned to the dominant direction, 4 × 4 cells × 8 bins = 128, normalise / clip 0.2 /
normalise), `FT.features(grey, {scales, max, min, blur, step, orientR, border})`, `FT.match` (nearest neighbour + ratio),
`FT.similarity` / `FT.apply` / `FT.fitLS`, `FT.ransac(pairs, {thr, tries, seed})` (2-match samples, size kept in 0.5–2,
refit on the consensus set), `FT.tries(w, s, p)`, `FT.angleDeg`, `FT.scaleOf`.
- **Lesson 04's settings** (reuse to stay consistent): parcel `{x 400, y 300, l 380, w 300, h 150, seed 31, label {u −30,
  v −20, seed 5}}`; live view = 360 × 360 mm centred on (400, 300) at 0.7 px/mm (252 px), seed 1; reference = the same
  label noise-free, upright, at h 150, label + 12 mm (132 × 91 px). Options `{min 0.02, blur 5, step 1.5, orientR 12,
  border 16}`, view pyramid `[1, 0.8, 0.64]` max 70 per level, reference max 80 (→ 27 corners). Ratio 0.8, inlier
  distance 2 px, 200 tries, seed 3. At 40°: 108 view corners, 14 matches, 13 inliers, 40.1°, ×0.99; worst angle error
  over the turns/heights in checks_cv/04.js 0.53°.
- **Why blur 5 first:** at 0.7 px/mm the barcode's 1.47 mm bars alias, and the aliasing changes with the turn; without
  the blur, matches collapse to 1–3 at some angles. Any later lesson matching labels at reduced resolution needs the same.
- Speed (node): one full pipeline (render 252² + 3-level features + match + RANSAC) ≈ 150–250 ms; cached per pose in the page.

## CV lessons 07–08 (2026-12-07, CV writer 07–08)
No change to `packline.js`. New per-lesson file `computer_vision/l07_data.js` (global `D7`, require-able in node):
- A seeded simulated damage dataset: 400 parcels over 10 day shifts (+3 night shifts optionally), a quarter from the
  damage bay; severity s in 0..1, damaged by definition when s >= 0.30; up to 8 near-duplicate frames per parcel; each
  frame = (crease darkness, outline break, brightness). Night = the second client's lighter, glossier boxes (brightness
  1.45, damage contrast 0.5). Two annotators with their own thresholds (0.65 / 0.30) or the written guide (0.30 / 0.30).
- `D7.run({frames, split: 'frame'|'parcel'|'day', guide, night})` returns every readout: test accuracy and per-shift
  catch, the fixed week-one audit (100 damaged + 1,000 OK, half per shift), annotator agreement and kappa, and the
  least-sure 100 of 2,000 unlabelled line frames. The model is kNN (k = 5): a deliberate memoriser.
- Pitfall met: a feature with a large constant offset between groups (day/night brightness) amplifies tiny per-day
  differences in squared distance (2 · offset · delta), so night queries all picked neighbours from the "brightest"
  day. Brightness is therefore exactly constant per group. Keep it that way if you reuse the file.
- Speed (node): one `D7.run` ≈ 30–60 ms; fine in the probe.
Lesson 08's score model (two normal curves per shift for the raw output, analytic counts per hour, a fitted scale +
shift calibration) lives inline in the page; `checks_cv/08.js` recomputes it independently (Simpson tails, not erf).

## l13_hidden.js (3D lesson 13) and l14_track.js (3D lesson 14), 2026-12-07
No shared-engine change (flatland.js, l13_sampling.js untouched). Both are per-lesson files.
- **`H13`** (l13_hidden.js, loads after flatland.js + l13_sampling.js): the old track's two-kind shape world (FL.shape ovals/trefoils)
  re-skinned as shrink-wrapped drum bundles (oval = two-drum, trefoil = three-drum), 1 radius unit = 60 cm, LiDAR noise 2 cm.
  Readings every 5° of outline (72 fixed probes, noise seed 1055) centred on the aisle-facing side (object angle π/3; the page
  rotates by −π/2 − π/3 to put it facing the robot); true bundle = `L13.shape(1, FL.rng(55))` (three-drum). `H13.post(half)` (exact
  mixture posterior, its mean = the squared-error answer, and an L13-compatible `F`), `H13.reverse(F, rng)` (= L13.reverse but keeps
  every step's clean estimate), `H13.draws(half, batch)` (8 draws, cached), `H13.err` (rms over unseen probes, cm), `H13.stats(half,
  batch, k)`. Values lesson 13 froze: at 50° seen, two-drum 56.5%, average h 0.68 (invalid), 6.6 cm; batch 1 samples 7.2 cm median,
  8/8 valid, 4 · 4, spread 8.6 cm; step 1/10/20 → 0/4/8 valid; 150° → 1.2%, average valid, 1.7 cm. ≈ 3 ms per new batch.
- **`T14`** (l14_track.js): robot stopped at the north aisle mouth (centre (0, 13.8), LiDAR (0, 14.1), camera (0, 14.15)); forklift
  (box 2.4 × 1.1 m, `FL.warehouse` forklift at a = π/2) east along z = 15.5 at 3 m/s, x = −5.4 at t = 0; 9 sweeps t = −0.8…0;
  detections ±15 cm (seed 1407). Constant-velocity KF (`T14.step`, `T14.update`, `T14.kf`), init σv 3 m/s; prediction noise =
  piecewise-constant acceleration σa = 0.5 m/s² held over the interval (`Qm(dt)`), so `T14.predict(f, H)` = one step of length H.
  `T14.contact(H, {k, truth})` (box overlap with the robot driving north at 1.0 m/s, forklift box grown by k sd), `T14.decide(H)`
  (2-sd), `T14.map(remove)` = a point map (10 cm cells marked by any return of 1800-beam `FL.rayHit` sweeps; remove drops returns in
  the tracked box + 0.3 m), `T14.marked(G)`, `T14.mono(H)` (the bearing-identical family, s = 0.5…2 about the camera).
  Values lesson 14 froze: speed 2.89 ± 0.21 m/s, final gain 0.38, sd 0.20/0.38/1.12/2.36 m at 0.5/1/2/3 s, error 0.53 m at 2 s,
  contact 1.34 s (truth 1.30), decision flips go → yield at 1.05 s, map 130 forklift cells (65 stale) vs 0 kept out, camera
  family 1.44–5.77 m/s. Sandbox: whole page probe ≈ 0.6 s.
- Pitfall met: with the LiDAR below the rack ends (z < 14.06 at the uprights) most of the cross-aisle is hidden; and an occupancy
  grid (log-odds) shows almost no forklift ghost over 0.8 s because grazing beams miss-vote the face cells far more often than they
  hit them. Hence the robot creeps past the rack ends and the map is a point map.

### l11_mono.js (3D lesson 11, per-lesson file; no shared engine changed)
`L11`: the main aisle (FL.warehouse), the calibrated front camera at the origin looking north (f 612, cx 652, undistorted), and a
**stand-in** monocular depth network (not trained; the page says so): apparent depth (glass is seen through; a mirror shows the
reflected path) → 9-px box blur (edge bleeding) → smooth ±4 % wobble (seed 1101) → per-image min–max normalisation to p ∈ [0, 1].
- `L11.look(kind)` ('open' | 'glass' | 'mirror'; panel across the aisle at z = 8), `L11.net`, `L11.anchors(look, n)` (first n of
  `L11.COLS` = [300, 1000, 652, 150, 1150, 480, 820, 560]; LiDAR ±2 cm, seed 1102; the LiDAR is fooled like the photo),
  `L11.fit` (n 0 raw / 1 scale only / ≥ 2 least squares), `L11.score` (AbsRel, δ < 1.25, worst, pillar column 690), `L11.run`, `L11.floorZ(v, tilt)`.
- Measured: 0 anchors AbsRel 0.977, pillar 0.81; 1 → pillar 56.2; 2 (both shelf faces, 2.66 / 2.64 m) → negative scale; 3 (+ far
  wall 19.49 m) → s 17.75, t 1.92, AbsRel 0.018, pillar 16.30 (true 16.25), worst 2.51 m at the shelf-end edge (col 717); glass/mirror
  with 3 anchors: pillar column 16.30 / 19.06 vs a door at 8.00, AbsRel 0.182. One page update ≈ a few ms after the first look (cached).

### l12_points.js (3D lesson 12, per-lesson file; no shared engine changed)
`L12`: a long aisle (shelves |x| = 1.5…2.5 to z = 34, 2.5 m tall; forklift (−0.75, 12.5) 2.2 m; loaded pallet (−1.0, 4.5) 1.4 m;
person r 0.25 at (0.5, d), 1.7 m) and a **true-3D extruded LiDAR**: shapes carry `h`; 16 beams −15…+15° (2°) or 8 beams −14…+14° (4°),
mount 1.2 m, 0.2° azimuth, 30 m, ±2 cm. Each azimuth casts one horizontal ray per candidate shape (bounding-circle prefilter), then
each ring returns from the first side face it meets between 0 and h, else the floor. A full 360° sweep ≈ 16,400 points, 3–12 ms in node.
- `L12.sweep(scene, beams, {az0, az1, seed})` → {x, z, y, ring, id, az}; `L12.detect` (floor y < 0.15, mapped shelves |x| > 1.42
  dropped, 0.3 m BEV 8-connected blobs, blobs < 3 points = 'too few points'); `L12.phi` / `L12.pool` (max of [y, −y, u, −u, v, −v] →
  top, bottom, width, depth); `L12.head` (softmax over the 4 features + pairwise products, `L12.W`); `L12.listNet` (first 16 points
  flattened, `L12.WL`); `L12.safety` (lane |x| ≤ 0.5, STOP ≤ 2 m, SLOW ≤ 4 m); `L12.personAlone`, `L12.recall(d, beams)` (27 people
  1.50–1.90 m × 3 offsets), `L12.RECALL` (stored table), `L12.shuffled`, `L12.makeSet` / `L12.train` / `L12.accuracy`.
- Stored weights and recall table are outputs of `checks_3d/12_fit.js` (≈ 10 s); `checks_3d/12.js` retrains and compares exactly.
  PointNet head test 95.5 %; list baseline 88.4 % in sensor order, 27.3 % shuffled. Recall: 16 beams ≥ 89 % to 27 m, 44 % at 29–30 m;
  8 beams 44 % at 15 m, 0 from 21 m. Geometry: +1° clears a 1.7 m head beyond 28.6 m, −15° reaches the floor at 4.48 m.
- Pitfall: without the static-map filter, grazing points on far shelf faces become dozens of 1-point "forklift" blobs, and a forklift
  0.2 m from a shelf merges into the shelf blob. A forklift's side face seen at a grazing angle still splits off (a 4-point "other"), kept on purpose.

## CV lessons 05–06 (2026-12-07, CV writer 05–06): packline.js print marks + l05_learn.js + l06_cnn.js

### packline.js additions (block "additions: harmless print on parcels (lesson 5)"; nothing existing changed, test_packline.js passes)
- `PL.randomMarks(seed, scene, idx, n, kinds)` → 0..n marks `{kind: 'logo'|'text'|'marker'|'sticker', u, v, angle, size, seed[, ink]}`
  on the top face of `scene.objects[idx]`, placed clear of the label and of each other. Deterministic in `seed`.
- `PL.inkMarks(rad, scene, idx, marks)` darkens `rad.art` / `rad.sun` in place by per-channel ink factors (logo [0.16,0.17,0.22], text
  [0.20,0.20,0.22], marker [0.10,0.10,0.13], three sticker colours), 3×3 subsampled coverage, only on that object's top face.
  It does NOT touch ids or the damage mask: print is harmless by construction. Call after `PL.radiance(...)` and before
  `PL.expose(rad, sensor)` (see `L5.render`). Why: without print, intact parcels have zero dark pixels and a one-line rule is perfect.

### l05_learn.js (CV lesson 05, per-lesson)
- `L5.spec(id, damaged)` (sides 220–450 mm, angle ±25°, h 80–280, label; damage crush/tear/stain, size ×1.4), `L5.render(id, damaged,
  beltShade, seed)` (160×120 station frame, 0–2 marks of logo/text/marker), `L5.measure(scene, frame)` → {dark (<120), edge
  (Sobel > 60), belt (mean belt grey), n, region} over the parcel's pixels minus a 1-px rim and the label (+8 mm).
- Frozen story data: pile = ids 5000–5239 (odd = damaged), week 1 = ids 7000–7119. Damaged pile parcels were photographed on the
  returns belt (`L5.BELT.returns` 0.075, belt grey ≈ 71) and intact ones on the line belt (0.040, ≈ 51); week 1 is all on the line belt.
  That is the planted shortcut. Split: pile shuffled with `PL.rng(505)`, 160 train / 80 validation. Hand rule: "dark share > 0.5 %".
- The page embeds measured rows (data05) rather than re-rendering 360 photos on load; `checks_cv/05.js` re-renders every 3rd row (0 mismatches).

### l06_cnn.js (CV lesson 06, per-lesson)
- Crop 64×48 of the station frame, `VIEW {x0 80, y0 300, w 320, h 240}` (5 mm/px). `L6.spec(id, crushed, offPx)`: parcel 300×240×100,
  x = 240 + l/2 + off·5, y = 420 − w/2, crush at where 0.3 (front-left corner), size 60–90.
- Net: layer 1 frozen = Sobel split by sign with ReLU (4 maps) + mid-dark band `max(0, min(a−55, 125−a)/35)` on the 3×3 mean; 2×2 max
  pool stride 2; one learned 5×5×5 filter + bias (126 knobs); global max; sigmoid. Comparison: per-pixel logistic regression (3,073).
  `L6.crop`, `L6.layer1`, `L6.pool`, `L6.conv`, `L6.cnnScore` → {p, map, bx, by, l1, pooled}, `L6.pixelScore`, `L6.RF` = {1, 3, 4, 12}.
- Training: `L6.trainSet()` = 32 crops (ids 100+i, offsets ((i·5) % 9) − 4, i.e. only ±4 px); `L6.trainPixel(set, 300, 0.05)`;
  `L6.trainCnn(set, 300, 1, 66)` (max-pool MIL: gradient flows only through the argmax). Knobs stored as `L6.PACKED` (base64 floats,
  custom decoder because dom_probe has no atob/Buffer); `checks_cv/06.js` retrains and compares exactly.
- Pitfall: MIL training stalls from some starts: of seeds 66, 7..13 at step size 1, four end at loss 0.67–0.68 (≈ ln 2, the same
  answer for every crop); the page quotes "four of eight". Seed 66 is one that works. Without the mid-dark band channel it stalls more often.

## packline.js addition for CV lesson 09: per-item ground truth inside totes (2026-12-07, CV writer 09–10)
Appended to `packline.js` under the banner "additions: one owner per item inside a tote (lesson 9)", just before the module
export; nothing above it changed (`test_packline.js` still passes).
- **Why:** `PL.radiance` gives every pixel of a tote, items included, the tote's id (`frame.ids`), and `frame.objects` has one
  box per tote. Detection, instance segmentation and tracking of tote items need one owner per item.
- `PL.partIds(scene, {w, h, view, ss})` → `{w, h, view, ids, parts}`. `ids` is a Uint16Array of 1-based indices into `parts`
  (0 = belt); each part is `{n, id (scene object id), type 'parcel'|'item'|'tote', item (index into the tote's items, −1
  otherwise), sku, bbox [x0,y0,x1,y1] inclusive px, area}`. A tote's own part is its rim, walls and floor; each item is its top
  plus visible sides. Same hit tests, item order (sorted by height) and ss × ss majority vote as `PL.radiance`, so the union of a
  tote's parts equals its `frame.ids` pixels (checked: 0 mismatches on lesson 9's tote). Items are identified by (id, item),
  not by new ids. Cost ≈ the hit-testing half of a render (≈ 5 ms at 160 × 120, ss 2, warm).

## l09_det.js (CV lesson 09, per-lesson file)
`DET` (needs `PL`): `DET.scenes` (spread / pressed / small totes, items in tote coordinates), `DET.toteScene(items, {x, y, angle})`,
`DET.batch(n, seed)` (n random totes, 1–8 items placed side by side, not piled), `DET.truth(scene, {ss, minArea 12})` (visible
item boxes from `PL.partIds`, right/bottom exclusive), `DET.detect(truth, seed)` (stand-in dense detector: one candidate per 8-px
grid cell within normalised distance 0.75 of an item centre, score = sigmoid((size − 11)/2) × (0.95 − 0.55 d²), box jitter
0.03 + 0.07 d; touching pairs get a merged box 0.28–0.52 with chance 0.7; empty cells fire with chance 0.012), `DET.iou`,
`DET.nms(cands, tau, minScore)` → {keep, trace}, `DET.match(dets, truth, thr)`, `DET.ap(rows, nTruth)` (all-point interpolated),
`DET.evaluate(set, tau, minScore)` → {ap50, apCoco, curve50, exact, meanAbsErr, nTruth}.
- **Values lesson 09 froze:** scenes rendered at `PL.STATION`, 160 × 120; detector seed 7 for the three scenes; batch
  `DET.batch(24, 2024)` with truth at ss 1 and detector seeds 100 + i (110 items). Spread tote: 27 candidates (25 item, 2 empty-cell),
  NMS off → 25 kept at score 0.5; τ 0.5 → 6/6. Pressed: tube pair true-box IoU 0.64, τ 0.5 → 7/8, 0.55–0.60 → 8/8, 0.7 → 13/8.
  Small (cans ~50 mm, 11–12 px): 2/8 at score 0.5, 9/8 (7 right) at 0.05. Batch: NMS off AP50 0.61; τ 0.5 → AP50 0.95,
  AP@[.5:.95] 0.64, 19/24 exact; score 0.05 → AP50 0.99, 0/24 exact.

## l10_seg.js (CV lesson 10, per-lesson file; packline.js unchanged by lesson 10)
`SEG` (needs `PL`): `SEG.frame(kind)` renders a 208 × 156 full-resolution crop (1.6 px/mm, 130 × 97.5 mm) centred on the defect of
`SEG.parcel(kind)` = `{x 400, y 300, l 400, w 300, h 150, seed 31, label {u −50, v −75, seed 5}}` with damage tear {where 0.6,
seed 9} / short tear (same, size 30) / stain {where 0.5, seed 4, size 30}; truth = `frame.damage != 0`. `SEG.coarse(mask, w, h, s)`
= share of each s × s cell that is defect (an upper bound for a stride-s map); `SEG.predict(f, s, skip)` = bilinear grow-back cut at
0.5, plus (skip) pixels with coarse value > 0.25 whose blurred grey differs from cardboard 138 by > 20%; `SEG.score`; `SEG.MM2_BELT`
(0.390625), `SEG.mm2Top(h)` = (0.625 (1000 − h)/1000)².
- **Values lesson 10 froze:** tear 2,295 px = 648 mm² on the 150-mm top (896 mm² at the belt scale), box 47 × 150 px; stride 16
  IoU 0.63 / area −29%, skip 0.89 / 653 mm²; stride 8 0.93, 4 0.97; short tear stride 16 0.56 / −39%; stain stride 16 0.95.
  A new defect seed or crop changes these in the second digit: rerun `checks_cv/10.js`.

## l13_attn.js and l14_ssl.js (CV lessons 13–14, per-lesson files; packline.js unchanged), 2026-12-07
- **`A13`** (l13_attn.js, needs `PL`): one `PL.STATION` frame rendered once at 320 × 240 (2.5 mm/px, noise seed 1): parcel 1
  `{x 300, y 310, l 440, w 330, h 150, seed 31, label {u 90, v 70, seed 5}, damage tear {size 130, where 0.35, seed 4}}`, parcel 2
  `{x 655, y 300, l 230, w 260, h 120, seed 44, no label, damage stain {size 60, where 0.5, seed 2}}`. `A13.SIZES` = input widths
  256/320/512/640/1280 with 16-px patches → patch 20/16/10/8/4 render px = 50/40/25/20/10 mm. `A13.patches(ps)` → per patch four
  hand-set numbers (mean grey, grey sd, share < 75, saturation), z-scored over the frame, plus damage shares, label flag and a kind.
  `A13.attend(G, q, usePos, ps)`: score = dot / 2 (− (distance in 10-cm steps)² with position), softmax. `A13.queryIndex`, `A13.cost`.
  Render ≈ 0.15 s once (cached); every update is a few ms.
  **Values lesson 13 froze:** 256 × 192 tear query: 192 tokens, fill 17%, weight on other tear patches 1.7%, on label 11.1%;
  1280 × 960: fill 100%, 2.1% / 93.5% (no position), 71.4% / 0.3% (position); 256 with position 16.4%; label query 98.8% on label.
- **`S14`** (l14_ssl.js, needs `PL` for the rng): 120 frames (4 kinds × 30, alternating day/night boxes), six summary numbers
  (outline, crease, gap, colour cue ×1.2 for stains, box tone ±1.2, position ±1.5), seed 1401. Linear 2-D encoder, init seed 5;
  160 steps, step 0.08, two views per frame per step (seed 77), loss = agree + λ · mean over all pairs of max(0, 1 − dist)², then a
  soft threshold of 0.0045 per step (so λ = 0 collapses EXACTLY to W = 0; with an L2 decay instead, tiny surviving weights still
  rank neighbours and the k-NN probe would not fall to chance). Augmentations: 'crop' (position resampled + sensor noise 0.05),
  'jitter' (+ colour cue N(0, 1.0) + box tone N(0, 1.2)), 'bright' (+ box tone only). `S14.probe(run, perClass)`: k-NN (k 3, or 1
  when perClass < 3) on clean-frame embeddings, 5 picks (seeds 500–504), ties go to the nearest (index order).
  **Values lesson 14 froze** (5 labels per kind): λ 0 → spread 0.00, 25%; λ 1 jitter 0.82 / 75% (74–78) / stains 65% / colour 0%;
  bright 0.91 / 98% (96–99) / 98% / 28%; crop 1.15 / 81% (69–89) / box tone 28%; crop with 1 label 48%, 20 labels 98%.
  One training ≈ 30–120 ms in node; cached per (λ, augmentation) in the page.

## CV lessons 15–16 (2026-12-07, CV writer 15–16): l15_clip.js and l16_restore.js
No change to `packline.js`. Two per-lesson files (require-able in node):
- `l15_clip.js` (global `VL`): a toy CLIP. The scoring is real (unit vectors in a 32-d shared space, cosine, two-way
  softmax with temperature, prompt ensembles = averaged sentence vectors, few-shot probe = nearest class average of
  `shots` labelled frame vectors from a separate 64-per-class pool, 8 seeded draws). The encoders are stand-ins: a frame
  vector = Σ concept directions × fixed "seen on the web" strengths (`VL.SEE`) + noise 0.5/√D; a sentence vector = named
  concepts + context words × 0.5 + a seeded per-wording quirk. Crushed corners are encoded along `crushTop` (cos 0.4
  with the text's `crushed`), so zero-shot fails and a probe works; "three"/"four" are nearly parallel. The printed
  word BOTTLE adds 0.9 × the bottle direction to ~26% of no-bottle frames, drawn from its own rng stream so ticking it
  changes nothing else. Three questions × 8 wordings, 200 test frames each. `VL.run({q, k, shots, tau, printed})`
  returns every readout. **Values lesson 15 froze** (τ 0.01): bottle 1 wording 75% @ 99% conf, swing 60–90%; 8
  wordings 88%; τ 0.2 → conf 82%; printed 25/26 fooled, 76%; crush 8 wordings 60%, probe 8/class 94% (91–96); count
  1 wording 49% @ 100%, 8 wordings 64%, probe 32/class 62%. Page renders 3 example frames per question with
  `PL.render` (totes/parcels built from the frame's own item list; SKUs filtered to l ≤ 165 mm), cached.
- `l16_restore.js` (global `R16`): one full-resolution scan line (160 px = 80 modules of 1.25 mm) across lesson 02's
  parcel label (seed 12, module 1.125 at h 100), rendered noise-free at `PL.STATION` from the guard start (`labelInfo`
  guardMm[0]) at mid-bar height. `R16.printedBars` re-derives the label printer's pattern exactly as packline's
  prepParcel does (label rng `(seed)*17+3`; guard + runs of 1–4); `checks_cv/16.js` asserts it agrees with the render
  module by module, so if packline's label code ever changes, that check fails first. Frames = line + N(0, σ²) seeded
  per frame (7000 + 97f), clipped, rounded. Restorers: `smooth` (PL.gaussRow(3)) and `snap` (Viterbi over (colour, run
  length 1–4) with the printer's run-length hazard, levels = clean-line module means w 217.6 / b 76.1, painted flat, so
  its PSNR tops out at 23.3 dB even when every bar is right). **Values lesson 16 froze:** σ 60 frame 1: snap 16/23 right,
  3 invented, smooth 18/80 unsure, PSNR 14.5 / 16.7 / 16.2; σ 40 23/0; σ 100 11/7; σ 60 frame 6 22/0, frame 7 14/7;
  average of 8 → σ 21, 23/0. Across all 8 frames the snap's first error appears at σ 30.

## l11_track.js, l12_embed.js + l12_feats.js (CV lessons 11–12, per-lesson files; packline.js unchanged), 2026-12-07
- **`TRK`** (l11_track.js, needs `PL`): a 20-s clip, 13 parcels (`TRK.PARCELS`, belt mm at t = 0, all at 0.5 m/s; touching pair = indices
  4–5, gap 15 mm; crossings 1.4–18.6 s), count line at x = 400 mm (= 640 full-res px). Tracker works in **full-resolution px**.
  `TRK.truthBox(p, t)` = footprint ∪ top face magnified by 1000/(1000 − h) about (400, 300), clipped, null below 30% in view (agrees
  with `PL.render` boxes within 5.2 full-res px = 0.65 widget px; checked in checks_cv/11.js). `TRK.detect(fps)` stand-in detector:
  4% misses, 3 mm edge jitter, touching pair merged with chance 0.2 per frame, a one-frame ghost in 2% of frames, the hand
  (`TRK.HAND`, 0.4 s around parcel 6's crossing) hides that parcel. `TRK.run(fps, {method frame|tracks|line, motion last|belt, k, m})`:
  predict (belt shift + P += Q) → 1 − IoU cost → `TRK.hungarian` (O(n³) potentials) → gate IoU ≥ 0.2 → scalar Kalman blend of the box
  centre (R = (3 mm)²) → tentative tracks die on first miss, confirmed after k consecutive hits, ended after m misses; line count when a
  confirmed track's first centre < line ≤ current centre. Returns count, ID switches (CLEAR-MOT style, merged boxes excluded),
  ghosts, mean confirm lag, per-frame snapshots. **Values lesson 11 froze:** per-frame count 109 (5 fps) / 647 (30 fps); line,
  no motion model, k 3, m 8: 10 & 11 IDSW (5 fps), 13 & 1 (15 fps), 12 (30 fps: hand 12 frames > m 8), m 15 → 13; belt model 5 fps
  m 15 → 13, 2 IDSW (both tentative births), lag 0.48 s; tracks method, 30 fps, k 1 → 24 tracks, 11 ghosts; k 3 → 0 ghosts.
  One run ≈ 2–10 ms; the page renders only the shown frame (`TRK.sceneAt(t)`, cached).
- **`EMB`** (l12_embed.js, needs `PL` and `l12_feats.js`): 24 known SKUs (`EMB.KNOWN`, training) + 8 new (`EMB.NEW`, never trained on);
  12 photos each (`EMB.photoScene(sku, i)`: item turned 0–360°, shifted ±40 mm, light 0.6–1.4 × station, lamp tint ±0.08, photos 0–4
  = receiving desk gallery with +0.06 warmer tint, 5–8 = line photos for training, 9–11 = line queries). `EMB.measure(frame, 1)` =
  30 numbers over the item's ground-truth pixels (15 product: chroma overall / darkest third / brightest third, log area, length,
  width, fill, edge density, colour spread; 15 photo: brightness, max, mean RGB, bbox w/h, centroid offsets, gradient-direction
  shares, quadrant shares). Stored in `l12_feats.js` (82 KB) by `checks_cv/12_feats.js` (≈ 6 s, 130 px renders over 260 mm);
  `checks_cv/12.js` re-renders 4 photos and requires an exact match — rerun the generator if packline rendering or `EMB.measure` changes.
  `EMB.train({steps 300, hard, seed})`: 8 × 30 linear map, unit-length output, triplet loss margin 0.2 on squared distances, batch 32,
  lr 0.05, hard = closest of 12 random negatives; snapshots every 10 steps. `EMB.evaluate(Wq, Wg, {threshold, withNew, keep})`.
  **Values lesson 12 froze:** step 0 r@1 69%, known rejected 32% (thr 0.40); hard 300 steps r@1 97%, r@5 99%, rejected 11%, false
  accept 29%; random negatives r@1 86%; thr 0.30 → FA 17% / rejected 19%, 0.50 → 46% / 3%; + new gallery 160 vectors r@1 96%;
  gallery from another run (seed 3) r@1 0%. Query A = 233 photo 9 (0.22), C = 3529 photo 9 → 153 at 0.23 (→ 3529 at 0.14 once added).
  Training ≈ 40–90 ms in node per run, done lazily per negatives kind in the page.

## CV lessons 17–18 (2026-12-07, CV writer 17–18): l17_budget.js + l18_monitor.js (packline.js unchanged)
### l17_budget.js (global `B17`, require-able)
- A deterministic frame-pipeline simulator: camera frames every 33.3 ms; steps decode → resize → model → post with
  story step times per device (`B17.DEVICES`: workstation 4/3/180/4 ms, edge box 9/6/453/6 ms at 1280 × 960; capture
  8 ms is latency only). Model time = call cost + full-frame cost × backbone factor × number-format factor × pixel
  share; batch b costs `call + b·perFrame·(1 − 0.25(1 − 1/b))`. Jitter: 4% per step (2% model), crowded tote 1 in 25
  (+10 ms post), OS pause 1 in 100 (+15 ms decode), mulberry32 seed 17.
- `B17.simulate({device, res 0..6, backbone, prec, pipeline, batch, window})` → fps, dropped, latency mean/p99, the
  busiest worker's per-frame time (`procs`, `procP99`), recalls from the stated accuracy-cost table, and step spans of
  `window` frames after the first second. Sequential = one worker, frames arriving while busy are lost; pipelined =
  one worker per step, at most batch + 2 frames in flight, otherwise dropped.
- 3,000 frames per call, a few ms in node; fine in the probe. The page also renders the 5 mm tear crop
  (view x0 373, y0 178, 48 × 30 mm of the seed-7 parcel with tear seed 5) at each model resolution with packline.
### l18_monitor.js (global `M18`, require-able; needs `PL`)
- Weeks 0..12 after acceptance; story events: dust 0.06 packline dust amount per week, LED −0.8%/week (applied as
  exposure × (1 − dim), the same electrons), new glossy supplier from week 4 (50% / 85% / 100% of day-client boxes).
  Maintenance 'lens' / 'all' resets dust (and LED) every 2 weeks; a retrain at week R ≥ 5 removes the box effect.
- Image monitors are packline exposures of cached radiances: a reference card (label, 2 mm tall "parcel") for linear
  brightness and (p90 − p10)/(p90 + p10) contrast, and parcel-top p95 grey for three box types (day plain, night
  tone 0.5 gloss 0.3, new supplier gloss 0.7). Cached per state, so the week slider is cheap.
- Scores reuse lesson 8's model (`M18.SHIFT8`, threshold 0.39) with stated shifts (`M18.SHIFT`); week 0 reproduces
  08 (36.4 false alarms/h, recall 85.2%, $62.7). PSI over deciles of a 4,000-score reference sample (seeded per week).
