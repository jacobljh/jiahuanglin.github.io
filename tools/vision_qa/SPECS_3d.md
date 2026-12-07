# SPECS: 3D Vision, from the warehouse floor (lessons 03–14)

**What this file is for.** It gives each lesson's must-cover list, a widget idea, seeds for its In the field table,
its boundaries, and what to do with the old lessons it absorbs. The JSON's `thisStep`/`forces` are binding; this file
is guidance (improve on it and say so). Lessons 01–02 are the exemplars.

**Engines.** The old track's engines in `computer_vision_3d/` already run many of these mechanisms. Read their
headers and reuse them: `flatland.js` (stereo, lidar, render, vol, gs, shape), `icp.js`, `tsdf.js`, `ba3.js`,
`geom3.js`, `rigid_motion.js`, `triangulation_lab.js`, `l09_nerf.js`, `l10_speed.js`, `l11_priors.js`,
`l12_pointnet.js`, `l13_sampling.js`, `l14_dynamic.js`. Present Flatland as "the warehouse seen from above".

**Story numbers** (BIBLE §4):
- stereo f = 700 px, b = 0.12 m, ±0.25 px matching, so d = 84/Z and σZ ≈ 0.30 m at 10 m;
- top speed 1.5 m/s, usually 1.0;
- the lap is 200 m, ending 3 m off by odometry;
- forklifts up to 3 m/s; people about 1.4 m/s.

---

## 03 · Two eyes: stereo depth
- **Must cover:**
  - two cameras side by side: one point lands in different columns;
  - **d = f·b/Z** worked: 10 m → 8.4 px, 2 m → 42 px;
  - rectification makes the search one row (the epipolar intuition only; the general constraint is in 07);
  - **window matching along the row:** a cost curve with a minimum, sub-pixel refinement by a parabola fit;
  - **the error law σZ = Z²·σd/(f·b):** a table at 1, 2, 5, 10, 20 m;
  - **baseline trade-off:**
    - wider means better far but a larger near blind zone: Zmin = f·b/dmax, so dmax = 128 px gives 0.66 m;
    - and more occlusion;
  - **failures:** textureless (a flat cost curve), repeating racks (several minima), glossy wrap (looks different to
    each eye), occlusion edges (left–right consistency check), unsynchronised cameras while moving;
  - a confidence/validity mask is part of the output.
- **Widget:** the Flatland warehouse with the stereo pair, left/right strips. Main slider: pixel column, showing the
  cost curve, chosen disparity, depth and error bar. Scene selector: textured shelf / blank wall / repeating rack.
  Baseline and noise sliders. Readouts: d, Z, σZ, confidence. Open on a blank wall giving garbage.
- **Field seeds:**
  - fine at the dock, bad at the far wall (Z²);
  - holes on white walls;
  - "ghost" obstacles on racks (wrong minimum);
  - noise near edges;
  - drift after the rig is bumped (recalibrate: lesson 02).
- **Absorb** old 3D 02 (triangulation, the Z² law, epipolar search) and old CV 05 §1. ToF and LiDAR error models go
  to 04; back-projection goes to 04.

## 04 · Sensors that measure distance
- **Must cover:**
  - active sensing = bring your own light or texture;
  - structured light (a projected pattern plus triangulation; the same Z² law; short range; dies in sunlight);
  - **time of flight:**
    - 1 ns of round trip ≈ 15 cm;
    - the continuous-wave phase method and the wrap-around range c/(2·f_mod): 20 MHz → 7.5 m;
    - multipath in corners;
    - flying pixels at edges;
    - black surfaces give low signal;
  - **LiDAR:**
    - spinning beams make rings;
    - angular resolution → points on a person at 5 m vs 25 m (computed from a FACTS spec or a stated example
      resolution);
    - 905 vs 1550 nm (FACTS);
    - rain and dust; glass and mirrors;
    - **motion smear within a sweep:** 1 m/s at 10 Hz = 10 cm; deskew with odometry;
  - **back-projection of a depth pixel:** X = (u − cx)·Z/f;
  - a sensor-choice table for the robot (ToF for docking and picking, LiDAR for navigation, stereo as a cheap
    backup);
  - **fusion needs extrinsics and time sync:** 20 ms at 1.5 m/s = 3 cm; turning at 30°/s for 20 ms = 0.6°, which is
    10 cm at 10 m.
- **Widget:** the Flatland robot with a sensor selector (stereo / ToF / LiDAR) and conditions (sunlight, black
  parcel, glass door, corner, robot moving). Main slider: sunlight strength, or range. Readouts: valid returns, mean
  error. Open on stereo failing on the blank wall.
- **Field seeds:**
  - ToF dead near the dock door in the afternoon;
  - phantom points around a glass door;
  - a black parcel invisible;
  - a doubled wall while turning (no deskew);
  - camera colours land on the wrong LiDAR points (sync or extrinsics).
- **Absorb** old 3D 02's active-sensor part.

## 05 · Where and which way: poses and frames
- **Must cover:**
  - every number lives in a frame (map/world, odom, base_link, camera, lidar; FACTS: REP 103/105);
  - **a 2D pose (x, y, θ):** transforming a point = rotate, then translate, worked with numbers;
  - **chaining:** T_world_cam = T_world_base · T_base_cam;
  - inverse;
  - name each transform by the two frames it connects (T_a_b takes b-coordinates to a);
  - **the #1 bug:** the inverse or the wrong order, shown numerically;
  - **3D:** three angles whose order matters (show it with a box); gimbal lock;
  - a rotation matrix as "where the axes go";
  - **quaternions:** 4 numbers from axis and angle, normalise, q ≡ −q, convention traps (FACTS);
  - **conventions:** degrees vs radians, handedness, the camera optical frame (z forward, y down) vs the robot frame
    (x forward, z up), which is the mystery-90° bug;
  - averaging angles (359° and 1°);
  - a small rotation as a vector (axis × angle) in one paragraph;
  - **practice:** draw the axes, test with a known motion, unit-test the transforms.
- **Widget:** two panels in one widget.
  - **(a)** A Flatland transform chain (robot pose + camera/LiDAR mount → a LiDAR point in the world). Main slider:
    robot heading. A bug selector: correct / inverted / wrong order / degrees-as-radians / optical-frame mix-up,
    showing where the point lands.
  - **(b)** A small geom3 box turned by yaw-pitch-roll in two orders.
  - Open on an inverted transform.
- **Field seeds:**
  - the map rotates when the robot turns (the inverse transform);
  - an obstacle appears behind the robot (sign or frame);
  - a 90° offset between camera and LiDAR (optical frame);
  - jumps at ±180° (angle wrap);
  - a quaternion that drifts off unit length.
- **Absorb** old 3D 03 (exp/log and the tangent-space machinery simplified to the one-paragraph "small rotation
  vector").

## 06 · Lining up two scans: ICP
- **Must cover:**
  - odometry drifts (slip);
  - two LiDAR scans of an aisle;
  - **known matches:** subtract the centroids, then in 2D the best angle θ = atan2(Σ cross, Σ dot), then the
    translation (worked with three points);
  - **unknown matches:** nearest neighbour → solve → repeat;
  - **basin:** a large initial rotation fails (show it);
  - outliers (people, moved pallets): a max-distance gate and robust weights;
  - point-to-plane slides along walls and converges faster;
  - **degeneracy:** in a long featureless corridor the along-corridor shift is unconstrained (a flat direction in the
    error), so fuse with odometry;
  - **practice:** voxel downsampling, a schedule for the max correspondence distance, and a success test (final
    residual + overlap ratio);
  - scan-to-scan vs scan-to-map;
  - the reflection fix in 3D gets one sentence.
- **Widget:** Flatland LiDAR scans (FL.lidar). Main slider: initial rotation offset. Also an offset slider, step/run
  ICP, scene (featured aisle / plain corridor), a person outlier toggle. Readouts: iterations, residual, error vs
  truth. Open on odometry-only misalignment.
- **Field seeds:**
  - converges to a wrong pose (bad initial guess);
  - slides in corridors;
  - jumps when a forklift passes;
  - slow (no downsampling);
  - "converged" but wrong (check overlap).
- **Absorb** old 3D 04.

## 07 · Pose from pictures: visual odometry
- **Must cover:**
  - match features between frames (CV 04);
  - **the two rays of a match must meet:** given the camera's motion, a pixel in image 1 can only appear on a line
    in image 2 (the epipolar line; draw it);
  - one equation per match; 8 matches (or 5 with smarter maths) give rotation + direction of travel;
  - the essential matrix as "the 3×3 table that stores this constraint" (no derivation beyond intuition);
  - RANSAC;
  - **scale ambiguity:** a world twice as big, moving twice as far, gives identical images (show it). Fix it with
    stereo, an IMU (FACTS: VIO), wheels or a known size;
  - triangulating points;
  - **degeneracies:** pure rotation (no baseline), little parallax, planar scenes;
  - **failures:** blur, low texture, moving people and forklifts, lighting changes, rolling shutter;
  - drift as the baton.
- **Widget:** true 3D (geom3/ba3) two views with matches and outliers. RANSAC recovers R and the translation
  direction vs truth. A scale slider scales scene and motion with identical pixels. Main slider: outlier share, or
  scene scale. Readouts: inliers, rotation error, direction error, "metres: unknown". Open on two worlds that give
  the same picture.
- **Field seeds:**
  - the scale wanders (monocular);
  - lost when the robot spins in place;
  - pose jumps when a forklift fills the view;
  - fails in dark aisles;
  - a slow drift in heading.
- **Absorb** old 3D 05 (8-point, cheirality, RANSAC; bundle adjustment goes to 08) and old CV 05's epipolar
  section.

## 08 · Drift and loop closure: SLAM
- **Must cover:**
  - drift is errors adding up;
  - **heading error dominates:** 1° over 50 m = 0.87 m sideways;
  - fusing sensors with complementary errors (IMU short-term, wheels, VO);
  - **loop closure:**
    - recognise the place (image retrieval: CV 12; bag of words: FACTS);
    - verify geometrically;
    - add a constraint;
  - **pose graph:** nodes = poses, edges = measured motions (the springs analogy). Optimisation spreads the 3 m
    error around the loop;
  - bundle adjustment refines poses and points together by reprojection error (the same idea as lesson 02's
    calibration);
  - a **false loop closure** between identical aisles folds the map, so verify, check consistency and use robust
    kernels;
  - offline SfM (COLMAP, FACTS) for photo sets, used in lesson 10;
  - **in practice:** map once, then localise in the known map (name a localiser only via FACTS);
  - map maintenance when shelves change.
- **Widget:** a Flatland loop with odometry noise. Main slider: odometry noise or heading bias. An "add loop
  closure" button runs a real small 2D pose-graph optimisation (Gauss–Newton). A false-closure toggle folds the map.
  Readouts: end error before/after, max error along the path. Open on 3 m of end error.
- **Field seeds:**
  - the map bends over a long run;
  - a map fold after visiting a twin aisle;
  - relocalisation fails after shelves are restocked;
  - the IMU bias grows (temperature);
  - SfM fails on a photo set (too little overlap, repeated texture).
- **Absorb:** the bundle-adjustment part of old 3D 05, old 14's SLAM part, and old CV 05's SLAM failures.

## 09 · From points to a map you can use
- **Must cover:**
  - which questions a map must answer (free space, surfaces to measure, localisation);
  - **occupancy grid:** free / occupied / unknown cells by tracing each beam (free along it, occupied at the end).
    Evidence adds up (log-odds as "votes", clamped), which also clears people who walked away;
  - inflate by the robot radius (0.3 m) for planning;
  - **TSDF:** each cell averages the signed distance to the surface over frames (noise ↓ √n, truncation); the
    surface is the zero crossing;
  - marching squares/cubes → a contour or mesh;
  - measuring a parcel's dimensions from the fused surface;
  - **voxel size vs memory:** cells = volume / v³. A 60 × 40 × 3 m warehouse at 5 cm → 57.6 M cells; at 1 cm →
    7.2 G. Hence sparse, hashed or octree storage;
  - ghosts from dynamic objects;
  - updating the map.
- **Widget:** the Flatland robot scanning along a path, building an occupancy grid and a TSDF live. Main slider:
  voxel size. Also noise, a walking person (ghost vs decay), and a view switch (occupancy / TSDF contour). Readouts:
  cell count/memory, surface error, % free/unknown. Open on a raw noisy point cloud that cannot say what is free.
- **Field seeds:**
  - the robot refuses to enter a free aisle (stale occupied cells);
  - a person's ghost;
  - thin poles missed (voxel too big);
  - memory blows up;
  - parcel dimensions off by the voxel size.
- **Absorb** old 3D 06 (sphere tracing gets one sentence) and old 3D 07's Lambert/forward model (simplified, or
  sent to 10).

## 10 · Photoreal capture: NeRF and Gaussian splats
- **Must cover:**
  - novel view synthesis as a product (a digital twin for remote inspection);
  - why mesh + texture fails (thin, glossy, view-dependent);
  - **the scene as fog** (density + colour);
  - **rendering a pixel:** walk the ray, each sample adds colour × (chance light gets this far) × (chance it stops
    here). Work it with 3 samples and small numbers. A solid surface = very dense thin fog;
  - training = render, compare with the photo, nudge (gradient descent, CV 05). It needs exact poses (08) and
    calibration (02);
  - **NeRF:** a network stores the fog. It is slow (hundreds of samples per pixel; FACTS timing). Positional
    encoding in one paragraph;
  - **Gaussian splats:** millions of soft blobs, each projected to an ellipse and blended front to back, in real
    time (FACTS). Densify where the error is high;
  - **PSNR on held-out photos:** dB in words. It measures looks, not geometry;
  - **capture protocol** (FACTS/docs): overlap, slow motion, locked exposure and white balance, coverage, nothing
    moving;
  - **failures:** floaters, blur from bad poses, colour shifts from exposure changes, people ghosts, garbage where
    nothing was seen, mirrors and glass;
  - cost: GPU minutes to hours, file size.
- **Widget:** a Flatland fit of 2D Gaussians (l10_speed.js) or of a grid field (l09_nerf.js) to N photos. Main
  slider: number of training views (few → floaters: good on training views, bad on held-out ones). Readouts: train
  PSNR, held-out PSNR, render work. Open on the mesh/texture baseline vs the fitted fog.
- **Field seeds:**
  - floaters in mid-air;
  - blurry everywhere (poses);
  - a colour flicker between views (auto exposure);
  - a ghost person;
  - a beautiful render with wrong geometry (do not measure in it).
- **Absorb:** old 3D 07 (PSNR/the exam), 08 (simplified derivation), 09 (NeRF) and 10 (grids/hashes become a
  names paragraph; splats are the main thread).

## 11 · Learned guesses: depth from one image
- **Must cover:**
  - the prior from many scenes;
  - **learned cues:** familiar sizes, floor perspective, texture gradient, occlusion;
  - **relative (affine-invariant) vs metric depth:** many models give depth up to scale and shift (FACTS). Fix it
    with known points. Worked: a least-squares fit of scale + shift from a few LiDAR points; or the known camera
    height and the floor;
  - **failures:** mirrors, glass doors, reflections in polished concrete, unusual objects, edge bleeding, confidence
    with no uncertainty;
  - feed-forward multi-view reconstruction (FACTS: DUSt3R-type) and learned matching;
  - **safe use:** initialisation, coarse obstacle hints, densifying sparse LiDAR, never the sole safety sensor;
  - metrics AbsRel and δ < 1.25 in words;
  - "where the cameras did not look, the guess comes from experience and its uncertainty is widest there" (from old
    lesson 11, simplified).
- **Widget:** a Flatland "monocular depth network" simulated as a prior-based guess (with errors on reflective
  surfaces), shown as predicted vs true depth along the strip. Main slider: number of LiDAR anchor points (0 → scale
  unknown, ≥ 2 → metric). A mirror/glass toggle. Readouts: AbsRel before/after alignment, worst error. Open on a
  plausible shape with the wrong scale.
- **Field seeds:**
  - depth right in shape but off in scale;
  - a hole "seen" through a glass door;
  - a floor reflection read as a pit;
  - a new site with a different look;
  - temporal flicker between frames.
- **Absorb** old 3D 11.

## 12 · Networks for 3D data: finding things in point clouds
- **Must cover:**
  - **point cloud facts:**
    - unordered;
    - sparse;
    - density falls with range: points on a person at 5 m vs 25 m, from an angular resolution;
    - the count varies;
  - **three ways in:**
    - points directly (a shared per-point function + max pool; show order invariance numerically);
    - sparse voxels (compute only where occupied);
    - bird's-eye view (squash height, then reuse the CV 09 detectors);
  - **3D boxes** (x, y, z, l, w, h, yaw); 3D IoU and AP;
  - **practice:**
    - recall falls with range;
    - rare classes;
    - a new LiDAR or mounting height means a domain shift (FACTS);
    - latency at 10 Hz;
    - camera fusion (paint points with class scores);
  - **safety:** keep a simple geometric safety layer (any points in the path → slow down) under the learned
    detector.
- **Widget:** a Flatland LiDAR sweep with a person, a forklift and pallets; a BEV view; a simple detector
  (l12_pointnet.js or cluster + max-pool features). Main slider: target distance (or beam count). A shuffle toggle
  (max-pool unchanged vs naive concatenation changed). Readouts: points on target, detected?, recall vs range. Open
  on a person at 25 m with 3 points, missed.
- **Field seeds:**
  - people missed at range;
  - a forklift detected as two objects;
  - a drop after a sensor swap;
  - boxes jittering frame to frame (tracking, 14);
  - a reflective vest giving spurious points.
- **Absorb** old 3D 12.

## 13 · Imagining the unseen: generative 3D
- **Must cover:**
  - average vs sample: the hidden back of a parcel has two plausible answers, and their average is a ghost.
    Squared-error training gives the average (show it numerically with two modes);
  - diffusion draws one plausible sample (CV 16);
  - **three 3D routes:**
    - (a) score a 3D model's renders with a 2D generator and adjust it (score distillation; the Janus problem);
    - (b) generate consistent views, then reconstruct (the lesson 10 machinery);
    - (c) generate native 3D or run image-to-3D in seconds (FACTS);
  - **uses:** simulation assets for training robots (link the Synthetic Vision track), filling twin holes with a
    visible "imagined" flag, catalogue 3D;
  - **dangers:** plausible ≠ true, so never measure in it or plan for safety with it; label imagined content;
  - evaluation is hard (no ground truth).
- **Widget:** a Flatland hidden-side completion (l13_sampling.js): the front is observed, the prior is two shape
  families. An MSE regressor gives the average; a sampler gives draws (seed control). Main slider: how much is
  observed, with the spread of samples. Readouts: error of the mean, error of a sample, validity. Open on the
  impossible average shape.
- **Field seeds:**
  - generated assets look right but have wrong physics or scale;
  - multi-face artefacts;
  - imagined content mistaken for scanned content;
  - sim-trained policy fails on real objects (a link to synthetic data);
  - outputs change run to run (fix the seeds, keep several).
- **Absorb** old 3D 13.

## 14 · A world that moves
- **Must cover:**
  - **the static assumption breaks:** ghosts in the map (09), VO outliers (07), splat ghosts (10);
  - separate static from dynamic (detection 12, motion residuals);
  - **3D tracking:** a constant-velocity Kalman filter in BEV (CV 11);
  - **predicting a forklift 2 s ahead:** at 3 m/s it moves 6 m. Show how fast the uncertainty grows, and the time to
    collision;
  - dynamic reconstruction (one canonical shape + motion per moment; FACTS: D-NeRF, 4DGS) in one section;
  - **monocular speed ambiguity:** near-slow and far-fast give the same image motion, so you need depth or a known
    size;
  - **the limit:** a reconstruction explains the past. Predicting what happens if the robot acts is World Models'
    job (the final baton is verbatim World Models S00-01; link to `../world_models/01_what_is_a_world_model.html`).
- **Widget:** a Flatland forklift crossing the aisle, tracked with a Kalman filter. Main slider: prediction horizon,
  with an ellipse that grows. A monocular-only toggle (a family of speed solutions) vs with depth. Static map with or
  without dynamic removal. Readouts: predicted position error at the horizon, time to collision. Open on a map ghost
  plus a surprise forklift.
- **Field seeds:**
  - map ghosts;
  - tracks lost behind racks;
  - a late reaction to a fast forklift (horizon/latency);
  - a person standing still treated as static, who then moves;
  - jittery velocity estimates.
- **Absorb** old 3D 14.
