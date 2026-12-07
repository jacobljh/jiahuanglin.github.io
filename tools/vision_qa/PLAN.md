# Vision tracks — beginner-first, engineering-first redesign (draft, 2026-12-07)

Scope: `all_lessons/computer_vision/` (19 lessons, EN/中文) and `all_lessons/computer_vision_3d/` (14 lessons, EN).

## 1. What the reader needs, from first principles

A vision system is one pipe: **light → sensor → pixels → program/model → decision → action**. It runs under a
**budget** (time, compute, money, labels) and in a **world that changes**. Every practical problem sits at one joint of
that pipe. So someone who "knows less" needs, in this order:

1. To see that a photo is just numbers, and to ask whether the answer is in those numbers at all. Most field failures
   are fixed at capture: light, exposure, blur, lens and where the camera is mounted.
2. To meet each tool only when a running system breaks without it. That is the linearized chain: each lesson is forced
   by a *practical* failure of the previous fix, not by a gap in the mathematics.
3. Intuition first, then a picture, then a tiny example with small numbers, and only then the formula, read aloud in
   words.
4. To learn what breaks in practice and how you would notice. Symptom → cause → check → fix, plus a cost and a rule of
   thumb.

## 2. Diagnosis of what exists

**3D Vision (14)**: rigorous and verified (1,766 recomputed numbers), and it runs real algorithms in widgets. But:
- **Entry bar.** "Comfortable with linear algebra, calculus and probability." SE(3), Jacobians, MAP and covariances
  appear from lesson 3 on.
- **Spine.** One research exam (novel-view PSNR in dB) grades every lesson. Engineers have other goals: *how far is the
  obstacle, where am I, map this room, measure this box, place this AR object*. Forcing everything onto PSNR makes, for
  example, LiDAR detection (lesson 12) awkward.
- **Toy-only world.** Flatland runs the mechanism but never meets the real problems:
  - calibration and crop/resize bugs, lens distortion;
  - rolling shutter, motion blur, exposure changes;
  - textureless walls, shiny or black surfaces, sunlight on ToF;
  - sensor time sync, scale drift, COLMAP failing, the capture protocol;
  - memory and compute budgets on the device.
- **Density.** Numbers are packed into nearly every sentence ("5,529,600 evaluations, 83.2% idle…"). The visible baton
  apparatus repeats ~150 words per lesson.

**Computer Vision (19)**: an interview-prep topic tour ("you know basic ML"). Its useful practical material (01
coordinate bugs, 07 debugging, 19 serving) is scattered. Its storyline is model families (FCOS, CenterNet,
GIoU/DIoU/CIoU, RT-DETR…), not a system you are building. It does not really follow a chain. Lessons 04–05 duplicate
what 3D re-derives (stereo, epipolar geometry, SfM, NeRF vs 3DGS).

## 3. Proposal: two forced chains around one running project in one shared world

**Shared world: a warehouse.**
- In **CV**, a fixed camera watches the packing line: is the part there, is it damaged, how many, which product,
  following items, then shipping it.
- In **3D**, a small robot drives the same warehouse: how far, where am I, build a map, a photoreal digital twin,
  learned guesses, forklifts and people moving.
- **World Models** comes next, with predicting what happens if the robot acts.

**Division of labour.** CV owns *what is in the image*. 3D owns *where it is in the world*. The camera
geometry (pinhole, calibration, stereo, epipolar) moves out of CV into 3D.

### CV, "Make a camera answer a question" (18)
I. Is the answer in the pixels?
- 01 a photo is a grid of numbers: the first program (a threshold) works until the lights change
- 02 light, exposure, sensor, blur at line speed: fix capture first
- 03 neighbourhoods: filters, edges, template matching, which breaks when the part rotates
- 04 features that survive change: corners, descriptors, matching, RANSAC. Fails on "is it scratched?", because there
  is no rule to write.

II. When you can't write the rule
- 05 learning from examples: splits, overfitting, shortcut learning (it learned the tray)
- 06 why convolution: transfer learning, so you rarely train from scratch
- 07 data is the product: labelling, noise, 0.5% defects, augmentation, leakage
- 08 is it good enough? Precision/recall, the operating point as a business decision, calibration

III. Where, how many, which one
- 09 detection (count parts)
- 10 segmentation (measure the scratch)
- 11 tracking over time (don't double count)
- 12 embeddings and retrieval (10k SKUs, new ones daily)

IV. Fewer labels, bigger models
- 13 ViTs and pretrained backbones
- 14 self-supervised learning on a million unlabelled frames
- 15 vision-language: zero-shot, open-vocabulary, VLM as labeller, hallucination
- 16 generation and restoration: synthetic rare defects, low-light cleanup

V. Shipping
- 17 the latency budget: quantize, prune, batch, p99, the edge box
- 18 keeping it working: drift, lens dirt, monitoring, feedback loops, the design checklist

### 3D, "Where things are, and where I am" (14)
I. Distance
- 01 a photo has no distance: a pixel is a ray, parallax
- 02 the camera as an instrument: calibration, distortion, the crop/resize bug
- 03 stereo: disparity, error ∝ Z², blank walls and repeated shelves
- 04 sensors that measure range (structured light, ToF, LiDAR): sun, black, shiny, multipath, sync

II. Where am I?
- 05 frames and rotations ("which frame is this in?" is the #1 bug)
- 06 aligning scans with ICP: corridors, initial guess
- 07 pose from images: monocular scale ambiguity, visual odometry
- 08 drift, loop closure, SLAM/bundle adjustment, IMU fusion, COLMAP

III. A usable map
- 09 points → occupancy/TSDF/mesh: voxel size vs memory, free space for collision
- 10 photoreal capture with NeRF and Gaussian splats as a pipeline: capture protocol, floaters, exposure, people walking
  through

IV. Learning to fill gaps
- 11 monocular depth and feed-forward reconstruction: scale, when it lies
- 12 networks for point clouds, BEV detection for forklifts and cars
- 13 generative 3D: good for assets, not for measurement

V. A world that moves
- 14 dynamic scenes, 3D tracking, hand-off to World Models

## 4. House rules (become BIBLE.md)
- **Assumed background:** high-school algebra and a little programming. Vectors, matrices, slopes and probability are
  introduced where a failure needs them, with a picture.
- **Lesson shape:**
  1. "What broke": the widget opens on the failure.
  2. The idea in plain words.
  3. A tiny worked example.
  4. At most ~4 key formulas, each said in words.
  5. **In the field**: symptom → cause → check → fix.
  6. **Decisions & costs**, with rules of thumb.
  7. Glossary.
  8. Practical interview prompts ("you deploy X and see Y; what do you check?").
- **Jargon budget:** define every term at first use. Paper and model names go only in a short "names you'll hear" box.
- **Numbers:** few and meaningful, each recomputed by a check script (light kit like `tools/serving_qa`). Facts about
  real sensors and systems come only from a sourced `FACTS.md`, researched first.
- **Length:** 20–35 KB (currently 35–80 KB). Batons are kept but shortened to one sentence. The Linear position box is
  ≤ 60 words.
- **Reuse:** existing engines and widgets (flatland.js, geom3, icp, ba3, tsdf, l09/l10, IoU/NMS, convolution,
  receptive field …) wherever the mechanism is the same. Old pages remain in git.

## 5. Process (coordinator + Opus-high subagents, per memory feedback)
1. Research facts: sensors, typical errors, real failure cases, costs.
2. Write BIBLE, writer brief and review brief.
3. Write 2 exemplar lessons per track.
4. Writers in groups of 3–4 lessons.
5. Independent reviewers, who recompute every number and include a beginner-read pass.
6. Integrate: indexes, master index, inbound links, World Models' opening baton.

Run ≤ 4–5 agents at a time; the machine's swap is already near full.
