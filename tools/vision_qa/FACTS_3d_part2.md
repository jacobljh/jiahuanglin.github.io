# FACTS, 3D track part 2 (lessons 08–14): the only source for real-world claims

Built 2026-12-07. Each [VERIFIED] item was checked against the primary source named (arXiv abstract or full text,
CVF/publisher PDF, official project page, repo README or standards text). [DERIVED] items show their arithmetic;
the lesson's check script must print any derived number the prose quotes. [COMMON] items are checked textbook
knowledge. Hardware in a timing claim is part of the claim: always quote it with the GPU/CPU named, or say
"on the authors' hardware". Story-world numbers (warehouse, robot, forklift 3 m/s, people 1.4 m/s) come from BIBLE §4,
not from here.

Year convention: the year a reader sees is the publication year given in the entry; arXiv preprint years are noted
where they differ.

---

## 3D 08 · Drift and loop closure: SLAM

- [F-3d08-01] [VERIFIED] ORB-SLAM (2015) is a feature-based monocular SLAM system that runs in real time and uses
  the same ORB features for tracking, mapping, relocalisation and loop closing; it was evaluated on 27 sequences.
  — Source: Mur-Artal, Montiel & Tardós, "ORB-SLAM: a Versatile and Accurate Monocular SLAM System", IEEE Trans.
  Robotics, 2015, https://arxiv.org/abs/1502.00956. Safe phrasing: "ORB-SLAM (2015) used one kind of image feature
  for everything: tracking, mapping, recognising places and closing loops."
- [F-3d08-02] [VERIFIED] When ORB-SLAM closes a loop it optimises a pose graph (its "Essential Graph") over
  similarity transformations, which spreads the loop error along the graph and corrects monocular scale drift.
  — Source: same paper, Sec. VII (full text). Safe phrasing: "With one camera even the scale drifts, so ORB-SLAM's
  loop correction also fixes scale."
- [F-3d08-03] [VERIFIED] ORB-SLAM2 (2017) supports monocular, stereo and RGB-D cameras, runs in real time on standard
  CPUs, has map reuse, loop closing and relocalisation, and with stereo/RGB-D gets metric scale; evaluated on 29
  public sequences. — Source: Mur-Artal & Tardós, "ORB-SLAM2: an Open-Source SLAM System for Monocular, Stereo and
  RGB-D Cameras", IEEE Trans. Robotics, 2017, https://arxiv.org/abs/1610.06475. Safe phrasing: "ORB-SLAM2 (2017)
  runs on an ordinary CPU and, with a stereo or depth camera, knows the true scale."
- [F-3d08-04] [VERIFIED] ORB-SLAM3 (2021) adds tightly coupled visual-inertial SLAM and a multi-map system: when
  tracking is lost it starts a new map and merges it with older maps when it revisits them. Reported stereo-inertial
  accuracy: 3.6 cm average on EuRoC (drone) and 9 mm in the TUM-VI room sequences. — Source: Campos, Elvira,
  Gómez Rodríguez, Montiel & Tardós, "ORB-SLAM3: An Accurate Open-Source Library for Visual, Visual-Inertial and
  Multi-Map SLAM", IEEE Trans. Robotics, 2021, https://arxiv.org/abs/2007.11898. Safe phrasing: "ORB-SLAM3 (2021)
  fuses the camera with an IMU, and when it gets lost it starts a fresh map and stitches it back on later."
- [F-3d08-05] [VERIFIED] DBoW2-style place recognition: a bag of words over binary FAST+BRIEF features with a
  vocabulary tree, followed by a geometric check; reported 22 ms per frame including feature extraction on a
  26,300-image sequence, with no false positives in the reported datasets. The paper says bag-of-words matching alone
  is "not a perfect solution for closing loops, due mainly to perceptual aliasing", which is why a geometric
  verification step follows. — Source: Gálvez-López & Tardós, "Bags of Binary Words for Fast Place Recognition in
  Image Sequences", IEEE Trans. Robotics 28(5), 2012, http://doriangalvez.com/papers/GalvezTRO12.pdf
  (DOI 10.1109/TRO.2012.2197158). Safe phrasing: "Place recognition first asks 'do these two pictures contain the
  same visual words?' and then checks the geometry, because many places share the same words."
- [F-3d08-06] [VERIFIED] Perceptual aliasing is "the phenomenon in which different sensory inputs lead to the same
  sensor signature"; with it, data association produces false matches that give wrong back-end estimates, and "it is
  unavoidable that wrong loop closures are fed to the backend". Wrong loop closures "can severely corrupt" the
  estimate. The survey's example: two rooms may look identical to a 2D laser scanner while a camera can tell them apart.
  — Source: Cadena et al., "Past, Present, and Future of Simultaneous Localization and Mapping: Towards the
  Robust-Perception Age", IEEE Trans. Robotics 32(6), 2016, https://arxiv.org/abs/1606.05830. Safe phrasing: "Two
  identical aisles can fool place recognition; a survey of the field calls a few wrong loop closures unavoidable and
  says they can badly corrupt the map."
- [F-3d08-07] [VERIFIED] Switchable constraints let the optimiser switch off loop-closure constraints that disagree
  with the rest of the graph; the paper reports coping with up to 1,000 false-positive loop closures on 2D and 3D
  datasets, where a standard least-squares back-end (g2o, even with a Huber robust cost) failed with 100 added wrong
  loop closures on the Manhattan dataset (3,500 poses, 2,099 true loop closures). — Source: Sünderhauf & Protzel,
  "Switchable Constraints for Robust Pose Graph SLAM", IROS 2012,
  https://nikosuenderhauf.github.io/assets/papers/IROS12-switchableConstraints.pdf. Safe phrasing: "Robust back-ends
  give every loop closure an off-switch, so a wrong one can be voted out."
- [F-3d08-08] [VERIFIED] g2o is an open-source C++ framework for optimising graph-based nonlinear least-squares
  problems such as SLAM and bundle adjustment. — Source: Kümmerle et al., "g2o: A
  General Framework for Graph Optimization", ICRA 2011,
  http://ais.informatik.uni-freiburg.de/publications/papers/kuemmerle11icra.pdf. Safe phrasing: "Tools such as g2o
  (2011) solve the pose graph: they nudge every pose until the whole set of constraints disagrees as little as possible."
- [F-3d08-09] [VERIFIED] GTSAM ("Georgia Tech Smoothing and Mapping") is a BSD-licensed C++ library based on factor
  graphs: bipartite graphs linking unknown variables to factors that encode measurements or prior knowledge. Longer
  introduction: Dellaert & Kaess, "Factor Graphs for Robot Perception", 2017. — Source: GTSAM tutorial (F. Dellaert),
  https://gtsam.org/tutorials/intro.html. Safe phrasing: "A factor graph is a drawing of the problem: circles for the
  unknown poses, small boxes for each measurement that ties them together."
- [F-3d08-10] [VERIFIED] Bundle adjustment is the refinement of a visual reconstruction to produce jointly optimal
  3D structure and camera (viewing) parameters; the standard survey is Triggs et al. — Source: Triggs, McLauchlan,
  Hartley & Fitzgibbon, "Bundle Adjustment — A Modern Synthesis", in Vision Algorithms: Theory and Practice, LNCS 1883,
  pp. 298–372, Springer 2000 (workshop held 1999), https://doi.org/10.1007/3-540-44480-7_21.
- [F-3d08-11] [VERIFIED] IMU preintegration summarises the many high-rate inertial readings between two keyframes
  into a single relative-motion constraint, so a visual-inertial optimiser stays real-time; it fits into a factor
  graph. — Source: Forster et al., "On-Manifold Preintegration for Real-Time Visual-Inertial
  Odometry", IEEE Trans. Robotics, 2017 (arXiv 2015), https://arxiv.org/abs/1512.02363.
- [F-3d08-12] [VERIFIED] COLMAP comes from "Structure-from-Motion Revisited": an incremental SfM pipeline for unordered
  image collections, released as open source. — Source: Schönberger & Frahm, CVPR 2016,
  https://demuc.de/papers/schoenberger2016sfm.pdf. Safe phrasing: "Offline, the same machinery (match, triangulate,
  bundle-adjust) is structure from motion; COLMAP (2016) is the free tool most people use."
- [F-3d08-13] [VERIFIED] NeRF used COLMAP to estimate camera poses, intrinsics and scene bounds for its real scenes.
  — Source: Mildenhall et al., NeRF, ECCV 2020, https://arxiv.org/abs/2003.08934 (Sec. 5.3). Safe phrasing: "The
  photoreal methods of lesson 10 get their camera poses from exactly this step."
- [F-3d08-14] [DERIVED] Story-world drift: 3 m error after a 200 m lap = 3/200 = 1.5% (BIBLE §4). If the error grows
  like a random walk, n independent steps each off by s give about s·√n (COMMON): 100 steps of 1 cm → about 10 cm.

## 3D 09 · From points to a map you can use

- [F-3d09-01] [VERIFIED] The occupancy grid began with sonar mapping: each sonar reading becomes a probability profile
  on a grid, readings from many viewpoints are merged, and the map distinguishes probably occupied, probably empty and
  unknown cells. — Source: Moravec & Elfes, "High Resolution Maps from Wide Angle Sonar", ICRA 1985, pp. 116–121,
  https://www.ri.cmu.edu/publications/high-resolution-maps-from-wide-angle-sonar. Safe phrasing: "Occupancy grids
  (1985) were invented for blurry sonar: many vague readings add up to a sharp map."
- [F-3d09-02] [VERIFIED] Elfes (1989) presented the occupancy grid as a probabilistic tessellation of space updated
  incrementally by Bayesian estimation from range readings and sensor models, used for mapping and path planning.
  — Source: Elfes, "Using Occupancy Grids for Mobile Robot Perception and Navigation", Computer 22(6), 1989,
  pp. 46–57, DOI 10.1109/2.30720.
- [F-3d09-03] [VERIFIED] OctoMap stores occupancy in an octree, represents occupied, free and unknown space, and
  updates each voxel in log-odds: L(n|z₁:t) = L(n|z₁:t−1) + L(n|zₜ). It used l_occ = 0.85 and l_free = −0.4
  (probabilities 0.7 and 0.4) and clamps log-odds to [−2, 3.5] (probabilities 0.12 and 0.97) so the map can still
  change. — Source: Hornung et al., "OctoMap: An Efficient Probabilistic 3D Mapping
  Framework Based on Octrees", Autonomous Robots, 2013, http://www.arminhornung.de/Research/pub/hornung13auro.pdf
  (DOI 10.1007/s10514-012-9321-0). Safe phrasing: "Each hit adds a fixed amount of evidence, each pass-through
  subtracts some, and a cap keeps old evidence from becoming unshakeable."
- [F-3d09-04] [DERIVED] Log-odds arithmetic with OctoMap's values: ln(0.7/0.3) = 0.847; ln(0.4/0.6) = −0.405. Three hits
  from unknown (L = 0): L = 2.54 → p = 1/(1+e^−2.54) ≈ 0.93. Upper clamp 3.5 → p ≈ 0.97; lower clamp −2 → p ≈ 0.12.
- [F-3d09-05] [VERIFIED] Memory, indoor example: the FR-079 corridor (43.7 × 18.2 × 3.3 m) at 5 cm needs 78.9 MB as a
  full 3D grid (one 4-byte float per cell), 41.6 MB as a pruned octree in memory, and 15.8 MB as a full-probability
  file (0.67 MB lossy). Outdoor example: New College (250 × 161 × 33 m) at 10 cm: 5,059 MB full grid vs 395 MB pruned
  octree. — Source: OctoMap paper, Table 2 (32-bit architecture). Safe phrasing: "Storing only what is known and
  merging identical neighbours shrinks the map several-fold indoors and over tenfold outdoors."
- [F-3d09-06] [DERIVED] Dense grid for this warehouse (60 × 40 m, 3 m tall): at 5 cm, 1200 × 800 × 60 = 57.6 million
  voxels; at 4 bytes (occupancy float) = 230 MB; at 8 bytes (TSDF + colour + weight, the voxel-hashing layout,
  F-3d09-10) = 461 MB. At 2 cm: 3000 × 2000 × 150 = 9.0 × 10⁸ voxels × 8 B = 7.2 GB. Halving the voxel size multiplies
  memory by 2³ = 8.
- [F-3d09-07] [VERIFIED] Curless & Levoy (1996) fuse aligned range images into a cumulative weighted signed distance
  function on a voxel grid, one range image at a time with a simple additive update, then extract the surface as an
  isosurface; under certain assumptions the isosurface is optimal in the least-squares sense. They fill holes using
  the boundary between space seen to be empty and space never observed, and integrated up to 70 range images into
  models of up to 2.6 million triangles. — Source: Curless & Levoy, "A Volumetric Method for Building Complex Models
  from Range Images", SIGGRAPH 1996, https://graphics.stanford.edu/papers/volrange/volrange.pdf. Safe phrasing:
  "Each voxel keeps a running weighted average of 'how far am I in front of or behind the surface'; the surface is
  where that average crosses zero."
- [F-3d09-08] [VERIFIED] KinectFusion fuses Kinect depth (640 × 480, 30 Hz) into one global TSDF volume and tracks
  the sensor at 30 Hz by ICP against the fused model, on a GPU. Its timing experiment ran from 64³ to 512³ voxels inside
  a 3 m³ volume; a full 512³ volume update took about 2 ms; each voxel stores 16 bits per component (SDF and weight).
  The authors say it works for rooms of ≤ 7 m³ and that a whole building "would require too much memory" and would
  drift. Main failure: a large flat surface filling the view leaves 3 of the 6 motion degrees unconstrained, so
  tracking drifts or fails. — Source: Newcombe et al., "KinectFusion: Real-Time Dense Surface Mapping and Tracking",
  ISMAR 2011, https://www.cs.princeton.edu/courses/archive/fall16/cos526/papers/newcombe11.pdf (DOI
  10.1109/ISMAR.2011.6092378). Safe phrasing: "KinectFusion (2011) rebuilt a room live from a depth camera, but its
  fixed box of voxels fits a room, not a warehouse, and a blank wall filling the view makes it lose track."
- [F-3d09-09] [DERIVED] KinectFusion memory: 512³ = 134,217,728 voxels × 4 bytes (two 16-bit components) = 537 MB
  (512 MiB). If that cube spans 3 m per side (an assumption: the paper gives "3m³"; read as a 3 m cube), each voxel is
  3/512 m ≈ 5.9 mm.
- [F-3d09-10] [VERIFIED] Voxel hashing allocates 8 × 8 × 8 voxel blocks only near observed surfaces and finds them
  through a spatial hash table, so no regular grid is needed; each voxel stores a TSDF value, colour and weight in
  8 bytes. Reported: scenes about 20 m wide and 4 m high captured in under 5 minutes; whole pipeline 21.8 ms per frame
  (~46 fps) on a GTX Titan; hash table and buffers 34 MB. — Source: Nießner et al., "Real-time
  3D Reconstruction at Scale using Voxel Hashing", ACM TOG (SIGGRAPH Asia) 2013,
  https://niessnerlab.org/papers/2013/4hashing/niessner2013hashing.pdf.
- [F-3d09-11] [VERIFIED] Voxblox builds Euclidean signed distance fields (distance to the nearest obstacle, for path
  planning) incrementally from TSDFs; reports building TSDFs faster than OctoMaps and running in real time on a single
  CPU core on board a drone. — Source: Oleynikova et al., "Voxblox: Incremental 3D Euclidean
  Signed Distance Fields for On-Board MAV Planning", IROS 2017, https://arxiv.org/abs/1611.03631.
- [F-3d09-12] [VERIFIED] Marching cubes builds triangle models of constant-value surfaces from 3D grid data: each cube
  has 8 corners that are inside or outside, so there are 2⁸ = 256 cases, enumerated in a lookup table; vertices are
  placed by linear interpolation. It was developed for CT/MRI medical data. — Source: Lorensen & Cline, "Marching
  Cubes: A High Resolution 3D Surface Construction Algorithm", Computer Graphics 21(4) (SIGGRAPH), 1987, pp. 163–169,
  https://courses.cs.duke.edu/cps124/fall01/resources/p163-lorensen.pdf. Safe phrasing: "Marching cubes (1987, from
  medical scans) looks up one of 256 corner patterns per cube and drops triangles where the value crosses zero."
- [F-3d09-13] [VERIFIED] Dynamic objects leave traces: when scans are accumulated into a point-cloud map, moving
  vehicles and pedestrians "often leave unwanted traces in the map", which act as phantom obstacles and hurt
  localisation and navigation. — Source: Lim, Hwang & Myung, "ERASOR: Egocentric Ratio of Pseudo Occupancy-based
  Dynamic Object Removal for Static 3D Point Cloud Map Building", IEEE RA-L / ICRA 2021,
  https://arxiv.org/abs/2103.04316. Safe phrasing: "A person who walked past while you mapped can stay in the map as a
  ghost wall."
- [F-3d09-14] [VERIFIED] Parcel dimensioners are regulated for trade in the US: NIST Handbook 44 Section 5.58 "Multiple
  Dimension Measuring Devices" applies to devices that measure dimensions/volume "for the purpose of calculating
  freight, storage, or postal charges", generally for box-shaped (hexahedron) objects; maintenance and acceptance
  tolerance is ± 1 division; divisions are 1, 2 or 5 times a power of ten (or binary fractions of US units); NTEP
  type-evaluates only devices complying with the code. — Source: NIST Handbook 44 (2026 ed.), Sec. 5.58, A.1, S.1.5,
  T.3, https://doi.org/10.6028/NIST.HB.44-2026 (section PDF: https://www.nist.gov/document/2026-nist-handbook-44-section-558).
  Safe phrasing: "In the US, a dimensioner used to bill shipping must pass a legal test, and its reading may be off by
  at most one display step." Do not quote a division size in mm (devices choose their own).

## 3D 10 · Photoreal capture: NeRF and Gaussian splats

- [F-3d10-01] [VERIFIED] Porter & Duff (1984) introduced four-channel (RGB + matte/alpha) pictures and the arithmetic
  for compositing separately rendered elements (the "over" operator family). — Source: Porter & Duff, "Compositing
  Digital Images", Computer Graphics 18(3) (SIGGRAPH), 1984, https://keithp.com/~keithp/porterduff/p253-porter.pdf.
 
- [F-3d10-02] [VERIFIED] Max (1995) surveys optical models for volume rendering, from absorption only and emission only
  to emission plus absorption and scattering, deriving the light-transport equations for each. — Source: Max, "Optical
  Models for Direct Volume Rendering", IEEE Trans. Visualization and Computer Graphics, 1995,
  https://courses.cs.duke.edu/spring03/cps296.8/papers/max95opticalModelsForDirectVolumeRendering.pdf.
- [F-3d10-03] [DERIVED] Compositing example: two fog slabs with opacity α = 0.5 each: light surviving both =
  (1−0.5)·(1−0.5) = 0.25; the front slab contributes 0.5 of its colour, the back slab 0.5·0.5 = 0.25 of its colour.
- [F-3d10-04] [VERIFIED] NeRF represents a scene by a fully connected network that maps a 5D input (3D position plus
  viewing direction) to volume density and view-dependent colour, renders by classical volume rendering, and needs only
  images with known camera poses. Architecture: positional-encoded position through 8 layers of 256 units; density
  from position only, colour also from direction. A positional encoding (sines and cosines at increasing frequencies)
  lets the network represent fine detail. — Source: Mildenhall et al., "NeRF:
  Representing Scenes as Neural Radiance Fields for View Synthesis", ECCV 2020, https://arxiv.org/abs/2003.08934.
- [F-3d10-05] [VERIFIED] NeRF cost: optimising one scene takes about 100–300k iterations, 1–2 days on one NVIDIA V100;
  rendering one image needs 150–200 million network queries (640k–762k rays per image), about 30 s per frame on a V100.
  The network weights are 5 MB, versus over 15 GB for the LLFF baseline on one synthetic scene. — Source: same paper,
  Sec. 5.3, 6.3 and appendix. Safe phrasing: "The original NeRF (2020) took a day or two to fit one scene and about
  half a minute per rendered frame on a 2020 data-centre GPU, but the whole scene fit in 5 MB."
- [F-3d10-06] [VERIFIED] Mip-NeRF 360 extends mip-NeRF to unbounded scenes (camera rotating 360° with content at any
  distance) with a non-linear scene parameterisation, online distillation and a distortion regulariser; it reduces
  mean-squared error by 57% versus mip-NeRF. — Source: Barron et al., "Mip-NeRF 360:
  Unbounded Anti-Aliased Neural Radiance Fields", CVPR 2022, https://arxiv.org/abs/2111.12077.
- [F-3d10-07] [VERIFIED] Instant-NGP replaces most of the network with a multiresolution hash table of trainable
  feature vectors and a small network; for NeRF it is competitive with NeRF after about 15 s of training and with
  mip-NeRF after 1–5 min (Table 2 reports results after 1 s to 5 min), on an RTX 3090; the abstract says "training ...
  in a matter of seconds, and rendering in tens of milliseconds" at 1920 × 1080. — Source: Müller, Evans, Schied &
  Keller, "Instant Neural Graphics Primitives with a Multiresolution Hash Encoding", ACM TOG 41(4) (SIGGRAPH), 2022,
  https://arxiv.org/abs/2201.05989. Safe phrasing: "Instant-NGP (2022) cut fitting from days to seconds or minutes by
  storing the scene in a lookup table and keeping the network tiny."
- [F-3d10-08] [VERIFIED] 3D Gaussian Splatting represents the scene with 3D Gaussians initialised from the sparse SfM
  points of camera calibration, optimises them with interleaved adding/removing ("density control"), and renders with
  a tile-based rasteriser; it reports real-time (≥ 30 fps) novel-view synthesis at 1080p and 1–5 million Gaussians per
  scene. — Source: Kerbl et al., "3D Gaussian Splatting for Real-Time Radiance Field
  Rendering", ACM TOG 42(4) (SIGGRAPH), 2023, https://arxiv.org/abs/2308.04079.
- [F-3d10-09] [VERIFIED] 3DGS paper Table 1, Mip-NeRF 360 dataset averages (A6000 GPU, except Mip-NeRF 360's time,
  which is 12 h on a 4×A100 node counted as 48 h): 3DGS 30k iterations: 41 min 33 s training, 134 fps, 734 MB stored,
  PSNR 27.21 dB; Mip-NeRF 360: 48 h, 0.06 fps, 8.6 MB, 27.69 dB; Instant-NGP (Base): 5 min 37 s, 11.7 fps, 13 MB,
  25.30 dB. The paper also notes peak training GPU memory "can exceed 20 GB" for large scenes. — Source: same paper,
  Table 1 and Sec. 7.4. Safe phrasing: "Splats trade memory for speed: about the same quality as the best NeRF, over
  2,000 times faster to render, but around a hundred times bigger on disk."
- [F-3d10-10] [VERIFIED] The official 3DGS README lists 24 GB of GPU memory to train to paper quality ("significantly
  less" for 7k iterations), targets images around 1–1.6K pixels wide, requires COLMAP poses with a PINHOLE/SIMPLE_PINHOLE
  camera model, and offers exposure compensation for captures "when the exposure setting of the camera is not fixed".
  — Source: graphdeco-inria/gaussian-splatting README, https://github.com/graphdeco-inria/gaussian-splatting.
- [F-3d10-11] [VERIFIED] Capture advice (Nerfstudio docs): "COLMAP can be finicky. Try your best to capture overlapping,
  non-blurry images"; reduce motion blur; view the target from as many viewpoints as possible; good lighting, move
  slowly; capture all images with the same camera. — Source: Nerfstudio documentation, "Using custom data",
  https://docs.nerf.studio/quickstart/custom_dataset.html. Safe phrasing: "Overlap, sharp frames, one camera, and as
  many viewpoints as you can get." (Locked exposure: cite F-3d10-10 or F-3d10-12, not Nerfstudio.)
- [F-3d10-12] [VERIFIED] NeRF in the Wild: plain NeRF assumes static subjects under controlled capture and cannot
  model variable illumination or transient occluders; NeRF-W adds per-image appearance embeddings and a transient
  component to handle internet photo collections. — Source: Martin-Brualla, Radwan, Sajjadi, Barron, Dosovitskiy &
  Duckworth, "NeRF in the Wild", CVPR 2021, https://arxiv.org/abs/2008.02268. Safe phrasing: "Change the lighting or
  let someone walk through, and plain NeRF tries to bake both into the scene."
- [F-3d10-13] [VERIFIED] NeRF-style models "often fail to accurately capture and reproduce the appearance of glossy
  surfaces"; Ref-NeRF restructures view-dependent colour around reflection. — Source: Verbin, Hedman, Mildenhall,
  Zickler, Barron & Srinivasan, "Ref-NeRF", CVPR 2022, https://arxiv.org/abs/2112.03907. Safe phrasing: "Shiny
  shrink-wrap is hard: reflections move with the viewer, and the fog model tends to fake them with extra geometry."
- [F-3d10-14] [VERIFIED] Metrics. LPIPS: a distance between deep-network features of two images, which agrees with
  human similarity judgements far better than PSNR and SSIM, which the authors call "simple, shallow functions".
  — Source: Zhang et al., "The Unreasonable Effectiveness of Deep Features as a Perceptual
  Metric", CVPR 2018, https://arxiv.org/abs/1801.03924.
- [F-3d10-15] [COMMON] PSNR = 10·log₁₀(MAX²/MSE) in dB (MAX = 1 for images in [0,1]); +10 dB = 10× smaller mean squared
  error. SSIM (Wang, Bovik, Sheikh & Simoncelli, IEEE TIP 2004) compares local brightness, contrast and structure,
  1 = identical. Lower LPIPS = more similar. All three compare a render with a held-out photo; none checks geometry.

## 3D 11 · Learned guesses: depth from one image

- [F-3d11-01] [VERIFIED] MiDaS mixes several depth datasets with incompatible labels by training with a loss that is
  invariant to depth range and scale (scale-and-shift invariant), trained on five datasets including a new source,
  3D films, and evaluated zero-shot on unseen datasets. Output is relative depth (up to an unknown scale and shift).
  — Source: Ranftl et al., "Towards Robust Monocular Depth Estimation: Mixing Datasets
  for Zero-shot Cross-dataset Transfer", IEEE TPAMI (accepted 2020), https://arxiv.org/abs/1907.01341. Cite as
  "MiDaS (2020)"; the print issue is often cited as 2022.
- [F-3d11-02] [VERIFIED] DPT uses a vision transformer backbone for dense prediction and reports up to 28% relative
  improvement in monocular depth over a state-of-the-art fully convolutional network. — Source: Ranftl, Bochkovskiy &
  Koltun, "Vision Transformers for Dense Prediction", ICCV 2021, https://arxiv.org/abs/2103.13413.
- [F-3d11-03] [VERIFIED] Large mixed-dataset monocular models "achieve zero-shot generalization by learning
  affine-invariant depths, which cannot recover real-world metrics"; Metric3D resolves the metric ambiguity across
  camera models with a canonical camera transformation and trains on over 8 million images from thousands of camera
  models. — Source: Yin et al., "Metric3D: Towards Zero-shot Metric 3D Prediction from A Single Image", ICCV 2023,
  https://arxiv.org/abs/2307.10984. Safe phrasing: "Metric depth from one photo needs to know the camera: the same
  picture could be a toy shelf up close or a real shelf far away."
- [F-3d11-04] [VERIFIED] ZoeDepth combines relative-depth pre-training on 12 datasets with metric fine-tuning (NYU
  Depth v2, KITTI) and routes each image to an indoor or outdoor metric head. — Source: Bhat, Birkl, Wofk, Wonka &
  Müller, "ZoeDepth: Zero-shot Transfer by Combining Relative and Metric Depth", 2023, https://arxiv.org/abs/2302.12288.
- [F-3d11-05] [VERIFIED] Depth Anything trains on 1.5M labelled images plus about 62M unlabelled images that a teacher
  model labels automatically. — Source: Yang et al., "Depth Anything: Unleashing the Power of
  Large-Scale Unlabeled Data", CVPR 2024, https://arxiv.org/abs/2401.10891.
- [F-3d11-06] [VERIFIED] Depth Anything V2 replaces all labelled real images with synthetic images, scales up the
  teacher, and teaches students through large-scale pseudo-labelled real images; models range from 25M to 1.3B
  parameters. Its reasons: real labels are noisy, e.g. depth sensors fail on transparent objects and stereo matching
  fails on textureless or repetitive patterns; the paper notes V1 "is vulnerable to transparent objects and
  reflections". — Source: Yang et al., "Depth Anything V2", 2024 (NeurIPS 2024 per project page, venue not checked),
  https://arxiv.org/abs/2406.09414. Safe phrasing: "Real depth labels are wrong exactly where it is hard (glass, mirrors),
  so V2 learned those from rendered scenes whose depth is exact."
- [F-3d11-07] [VERIFIED] Depth Pro predicts metric depth with absolute scale without camera intrinsics, producing a
  2.25-megapixel depth map in 0.3 s "on a standard GPU", and estimates focal length from the image. — Source:
  Bochkovskii et al. (Apple), "Depth Pro: Sharp Monocular Metric Depth in Less Than a Second", ICLR 2025 (arXiv 2024),
  https://arxiv.org/abs/2410.02073.
- [F-3d11-08] [VERIFIED] Glass and mirrors: the Booster benchmark targets specular and transparent surfaces, "the main
  causes of failures for state-of-the-art stereo networks"; the extended version (606 samples, 85 scenes, 12 Mpx) adds
  a monocular test set and names non-Lambertian materials as an open challenge for depth from images. — Sources:
  Zama Ramirez et al., "Open Challenges in Deep Stereo: the Booster Dataset", CVPR 2022,
  https://arxiv.org/abs/2206.04671; Zama Ramirez et al., "Booster: a Benchmark for Depth from Images of Specular and
  Transparent Surfaces", IEEE TPAMI, 2023/24, https://arxiv.org/abs/2301.08245.
- [F-3d11-09] [VERIFIED] "Mirror surfaces are a significant source of errors" for both depth sensors and depth
  estimation; Mirror3D annotates 7,011 mirror instances across Matterport3D, NYUv2 and ScanNet. — Source: Tan, Lin,
  Chang & Savva, "Mirror3D: Depth Refinement for Mirror Surfaces", CVPR 2021, https://arxiv.org/abs/2106.06629.
- [F-3d11-10] [VERIFIED] DUSt3R reconstructs from image pairs with no known calibration or poses by regressing
  pointmaps (a 3D point per pixel), with a global alignment step for more than two images, and recovers matches and
  relative/absolute poses from them. — Source: Wang et al., "DUSt3R: Geometric 3D Vision
  Made Easy", CVPR 2024, https://arxiv.org/abs/2312.14132 (venue: https://github.com/naver/dust3r).
- [F-3d11-11] [VERIFIED] MASt3R adds a dense local-feature head and matching loss to DUSt3R plus a fast reciprocal
  matching scheme; reports a 30% absolute gain in VCRE AUC on the Map-free localisation benchmark. — Source: Leroy,
  Cabon & Revaud, "Grounding Image Matching in 3D with MASt3R", ECCV 2024, https://arxiv.org/abs/2406.09756.
- [F-3d11-12] [VERIFIED] VGGT is a feed-forward network (~1.2 billion parameters) that predicts cameras, point maps,
  depth maps and 3D point tracks from one to hundreds of views in under one second; the paper reports 0.2 s versus
  more than 10 s for optimisation-based alternatives on the same hardware. It won the CVPR 2025 Best Paper Award.
  — Sources: Wang et al., "VGGT: Visual Geometry Grounded Transformer", CVPR 2025,
  https://arxiv.org/abs/2503.11651; award: https://cvpr.thecvf.com/Conferences/2025/News/Awards_Press.
- [F-3d11-13] [VERIFIED] Learned matching: SuperGlue (CVPR 2020) matches two sets of local features with a graph
  neural network and optimal transport, in real time on a modern GPU (https://arxiv.org/abs/1911.11763); LoFTR (CVPR
  2021) skips keypoint detection and matches densely with transformers, which helps in low-texture areas
  (https://arxiv.org/abs/2104.00680); LightGlue (ICCV 2023) revisits SuperGlue to be faster and adapts its effort to the
  difficulty of the pair (https://arxiv.org/abs/2306.13643); its README reports 150 fps at 1024 keypoints on an RTX
  3080 and 20 fps at 512 keypoints on an i7 CPU (https://github.com/cvg/LightGlue).
- [F-3d11-14] [COMMON] Affine-invariant (relative) depth d_true ≈ s·d_pred + t has two unknowns; two or more pixels with
  known true depth (from LiDAR, a stereo pair, a marker of known size) fix s and t by least squares. (Some models output
  affine-invariant inverse depth/disparity; check the model card before fitting.)

## 3D 12 · Networks for 3D data: finding things in point clouds

- [F-3d12-01] [VERIFIED] PointNet consumes raw point clouds directly and respects permutation invariance of the
  input points (a shared per-point function followed by a symmetric max pool); used for classification, part
  segmentation and scene parsing. — Source: Qi et al., "PointNet: Deep Learning on Point Sets for 3D
  Classification and Segmentation", CVPR 2017, https://arxiv.org/abs/1612.00593.
- [F-3d12-02] [VERIFIED] PointNet++ applies PointNet recursively on nested local regions to capture local structure,
  and notes that varying point density "results in greatly decreased performance for networks trained on uniform
  densities". — Source: Qi et al., NeurIPS 2017, https://arxiv.org/abs/1706.02413.
- [F-3d12-03] [VERIFIED] VoxelNet divides the cloud into equally spaced 3D voxels, encodes the points in each voxel
  with a learned layer, and detects end to end on KITTI. — Source: Zhou & Tuzel, CVPR 2018,
  https://arxiv.org/abs/1711.06396.
- [F-3d12-04] [VERIFIED] SECOND uses an improved sparse convolution that significantly speeds up training and
  inference of voxel-based LiDAR detectors; reported 20 fps (larger model) and 40 fps (smaller). — Source: Yan, Mao &
  Li, "SECOND: Sparsely Embedded Convolutional Detection", Sensors 18(10), 2018,
  https://www.mdpi.com/1424-8220/18/10/3337.
- [F-3d12-05] [VERIFIED] PointPillars groups points into vertical columns (pillars), encodes each with a PointNet and
  runs a 2D convolutional detector on the resulting bird's-eye-view image; it reports 62 Hz (a faster variant 105 Hz).
  With 0.16 m × 0.16 m bins, an HDL-64E scan has 6k–9k non-empty pillars in the KITTI range, about 97% sparsity. — Source:
  Lang et al., "PointPillars: Fast Encoders for Object Detection from Point Clouds", CVPR
  2019, https://arxiv.org/abs/1812.05784. [DERIVED] 62 Hz → 1000/62 ≈ 16 ms per frame.
- [F-3d12-06] [VERIFIED] CenterPoint detects object centres as keypoints and regresses 3D size, orientation and
  velocity; tracking becomes greedy closest-point matching; 65.5 NDS on nuScenes for a single model. — Source: Yin,
  Zhou & Krähenbühl, "Center-based 3D Object Detection and Tracking", CVPR 2021, https://arxiv.org/abs/2006.11275.
- [F-3d12-07] [VERIFIED] KITTI: car platform with stereo cameras (grayscale and colour), a Velodyne HDL-64E LiDAR
  (> 1 million points per second) and GPS/IMU; 389 stereo/flow pairs, 39.2 km of odometry sequences, over 200k 3D object
  annotations; methods ranking high on lab datasets "perform below average" on it. — Source: Geiger, Lenz & Urtasun,
  "Are we ready for Autonomous Driving? The KITTI Vision Benchmark Suite", CVPR 2012,
  https://www.cvlibs.net/publications/Geiger2012CVPR.pdf.
- [F-3d12-08] [VERIFIED] nuScenes: 6 cameras, 5 radars, 1 LiDAR, 1000 scenes of 20 s, 3D boxes for 23 classes. The
  LiDAR spins at 20 Hz with 32 beams, −30° to +10° vertical field of view, ≤ 70 m range, ±2 cm accuracy. The nuScenes
  detection score: NDS = (1/10)·[5·mAP + Σ over five true-positive errors of (1 − min(1, error))], so half is detection
  and half is box location, size, orientation, attributes and velocity quality. — Source: Caesar et al., "nuScenes: A
  multimodal dataset for autonomous driving", CVPR 2020, https://arxiv.org/abs/1903.11027.
- [F-3d12-09] [VERIFIED] Waymo Open Dataset: 1150 scenes of 20 s, five LiDARs and five cameras, about 12 million 3D
  LiDAR box labels; LiDAR labels cover objects within 75 m. — Source: Sun et al., "Scalability in Perception for
  Autonomous Driving: Waymo Open Dataset", CVPR 2020, https://arxiv.org/abs/1912.04838.
- [F-3d12-10] [VERIFIED] BEVFormer builds a bird's-eye-view representation from multiple cameras with grid-shaped BEV
  queries, spatial cross-attention into the images and temporal self-attention; 56.9% NDS on nuScenes test from cameras
  only. — Source: Li et al., ECCV 2022, https://arxiv.org/abs/2203.17270.
- [F-3d12-11] [VERIFIED] Two different 2022 papers are called BEVFusion: (a) Liu, Tang et al. (MIT), which fuses camera
  and LiDAR features in a shared BEV space and speeds BEV pooling by over 40×, ICRA 2023, https://arxiv.org/abs/2205.13542;
  (b) Liang, Xie, Yu et al. (Peking University / Alibaba), whose camera stream does not depend on LiDAR so it still
  predicts when the LiDAR malfunctions, NeurIPS 2022 (arXiv), https://arxiv.org/abs/2205.13790. Say which one.
- [F-3d12-12] [VERIFIED] Cross-dataset drop and the car-size explanation: a PointRCNN model trained on KITTI (Germany)
  gets 45.2% AP_BEV (moderate) on Waymo, over 40 points below a model trained on Waymo; in AP_3D it gets 11.9% vs 85.3%.
  The authors conclude "the primary adaptation hurdle to overcome are differences in car sizes across geographic
  areas" (KITTI cars are smaller); correcting with the target area's average car size closes much of the gap. They
  also find far-range accuracy drops sharply on datasets with fewer beams (nuScenes, 32). — Source: Wang et al., "Train in Germany, Test in The USA: Making 3D Object Detectors
  Generalize", CVPR 2020, https://arxiv.org/abs/2005.08139.
- [F-3d12-13] [DERIVED] Points thin out with distance. nuScenes LiDAR: 40° vertical / 32 beams ≈ 1.25° average spacing
  (assumes even spacing; real beam layouts are not uniform). Gap between rings at range Z ≈ Z·tan 1.25° = 0.22 m at
  10 m, 0.44 m at 20 m, 1.09 m at 50 m. A 1.7 m-tall person spans about 7.8 gaps at 10 m, 3.9 at 20 m, 1.6 at 50 m. With
  both horizontal and vertical spacing growing with Z, points on an object fall roughly as 1/Z².

## 3D 13 · Imagining the unseen: generative 3D

- [F-3d13-01] [VERIFIED] DreamFusion optimises a randomly initialised NeRF so that its renders from random angles get a
  low loss under a frozen pretrained 2D text-to-image diffusion model (score distillation sampling, SDS); it needs no
  3D training data. — Source: Poole et al., "DreamFusion: Text-to-3D using 2D Diffusion", 2022
  (arXiv; ICLR 2023 per common citation, venue not checked), https://arxiv.org/abs/2209.14988.
- [F-3d13-02] [VERIFIED] DreamFusion cost and settings: 15,000 iterations taking about 1.5 hours on a TPUv4 machine with
  4 chips; classifier-free guidance weight ω = 100 (image samplers use 5–30). Its limitations section says SDS "often
  produces oversaturated and oversmoothed results". — Source: same paper, Sec. 4 and A.5 (PDF).
- [F-3d13-03] [VERIFIED] The Janus (multi-face) problem: in score-distilled text-to-3D, "the most canonical view of an
  object (e.g., face or head) appears in other views"; attributed to biases of the 2D diffusion model. DreamFusion's own
  ablation without view-dependent prompts produced a dog with multiple heads. — Sources: Hong, Ahn & Kim, "Debiasing
  Scores and Prompts of 2D Diffusion for View-consistent Text-to-3D Generation", NeurIPS 2023,
  https://arxiv.org/abs/2303.15413; DreamFusion Fig. 6 text.
- [F-3d13-04] [VERIFIED] ProlificDreamer states that SDS "suffers from over-saturation, over-smoothing, and
  low-diversity problems" and proposes variational score distillation, working at a common guidance weight of 7.5.
  — Source: Wang et al., NeurIPS 2023, https://arxiv.org/abs/2305.16213.
- [F-3d13-05] [VERIFIED] Magic3D: coarse-to-fine (low-res diffusion prior with a sparse hash grid, then a textured
  mesh with a high-res latent diffusion model); 40 minutes per model, which it reports as 2× faster than DreamFusion
  ("reportedly taking 1.5 hours on average"); 61.7% of user-study raters preferred it. — Source: Lin et al., "Magic3D:
  High-Resolution Text-to-3D Content Creation", CVPR 2023, https://arxiv.org/abs/2211.10440.
- [F-3d13-06] [VERIFIED] Zero-1-to-3 fine-tunes a large image diffusion model to generate a new view of an object from
  one image given a relative camera change, trained on renderings of Objaverse (800K+ 3D models, 12 views each); also
  usable for single-image 3D reconstruction. — Source: Liu et al.,
  "Zero-1-to-3: Zero-shot One Image to 3D Object", 2023, https://arxiv.org/abs/2303.11328.
- [F-3d13-07] [VERIFIED] MVDream is a multi-view diffusion model that generates consistent multi-view images from a
  text prompt and, used as the prior in SDS, makes 2D-lifting more consistent and stable; its paper reports about
  2 hours per asset on one V100 (as for DreamFusion-IF), versus over 10 hours for ProlificDreamer. — Source: Shi et al., "MVDream: Multi-view Diffusion for 3D Generation", 2023, https://arxiv.org/abs/2308.16512.
- [F-3d13-08] [VERIFIED] LRM predicts a NeRF of an object from a single image in about 5 seconds with a 500-million-
  parameter transformer trained on about 1 million objects (Objaverse renderings plus MVImgNet captures). It is a
  regression model trained with reconstruction losses. — Source: Hong et al., "LRM: Large Reconstruction Model for
  Single Image to 3D", ICLR 2024, https://arxiv.org/abs/2311.04400.
- [F-3d13-09] [VERIFIED] OpenAI's Point-E generates a synthetic view with a text-to-image model, then a point cloud with
  a second diffusion model, in 1–2 minutes on one GPU, one to two orders of magnitude faster than then state-of-the-art
  methods but lower quality (https://arxiv.org/abs/2212.08751, 2022). Shap-E generates parameters of implicit functions
  renderable as meshes or NeRFs, in seconds, and converges faster than Point-E (https://arxiv.org/abs/2305.02463, 2023).
- [F-3d13-10] [VERIFIED] TRELLIS uses a structured 3D latent (a sparse 3D grid with visual features) decodable to
  radiance fields, 3D Gaussians or meshes, generated by rectified-flow transformers of up to 2 billion parameters trained
  on about 500K 3D assets, conditioned on text or images. — Source: Xiang et al. (Microsoft), "Structured 3D Latents for
  Scalable and Versatile 3D Generation", 2024 (arXiv), https://arxiv.org/abs/2412.01506.
- [F-3d13-11] [VERIFIED] Generated assets for simulation: Gen2Sim generates 3D assets for robot simulation by lifting
  2D object images to 3D with image diffusion models, asks language models for plausible physics parameters, and
  trains manipulation policies on them. — Source: Katara, Xian & Fragkiadaki, "Gen2Sim: Scaling up Robot Learning in
  Simulation with Generative Models", 2023, https://arxiv.org/abs/2310.18308. Safe phrasing: "Researchers already use
  generated objects to fill robot simulators with variety."
- [F-3d13-12] [COMMON] A generative model returns a sample from a distribution of plausible answers. Two samples for the
  same input can differ; neither is evidence about the real hidden side. Use samples for variety (assets, simulation,
  test cases), never as a measurement for picking, dimensioning or safety.

## 3D 14 · A world that moves

- [F-3d14-01] [VERIFIED] Most SLAM assumes a rigid (static) scene. DynaSLAM builds on ORB-SLAM2, detects moving
  objects by multi-view geometry, deep learning (instance segmentation) or both, keeps a map of the static parts and
  inpaints the background behind dynamic objects; it beats standard visual SLAM in highly dynamic scenes for mono,
  stereo and RGB-D. — Source: Bescos et al., "DynaSLAM: Tracking, Mapping and Inpainting in Dynamic
  Scenes", IEEE RA-L 3(4), 2018, https://arxiv.org/abs/1806.05620.
- [F-3d14-02] [VERIFIED] AB3DMOT: 3D multi-object tracking from LiDAR detections with a 3D Kalman filter plus the
  Hungarian algorithm for association; runs at 207.4 FPS on KITTI. — Source: Weng et al., "3D
  Multi-Object Tracking: A Baseline and New Evaluation Metrics", IROS 2020, https://arxiv.org/abs/1907.03961.
  Note: 207.4 FPS counts tracking only, given detections.
- [F-3d14-03] [VERIFIED] Scene flow is the three-dimensional motion field of points in the world; optical flow is its
  projection onto an image plane. — Source: Vedula et al., "Three-Dimensional Scene Flow",
  ICCV 1999, https://www.ri.cmu.edu/publications/three-dimensional-scene-flow-2.
- [F-3d14-04] [VERIFIED] D-NeRF extends NeRF to dynamic scenes from a single moving camera by adding time as an input:
  one network maps each point at time t to a canonical space, another stores the canonical scene; it handles rigid,
  articulated and non-rigid motion. — Source: Pumarola et al., "D-NeRF: Neural Radiance
  Fields for Dynamic Scenes", 2021 (arXiv 2020), https://arxiv.org/abs/2011.13961.
- [F-3d14-05] [VERIFIED] Nerfies warps each observed point into a canonical NeRF with a deformation field; the authors
  observe such fields "are prone to local minima" and add coarse-to-fine optimisation and an elastic regulariser;
  evaluation used a rig of two phones for paired views. — Source: Park et al., "Nerfies: Deformable Neural Radiance
  Fields", ICCV 2021, https://arxiv.org/abs/2011.12948.
- [F-3d14-06] [VERIFIED] Dynamic 3D Gaussians let each Gaussian move and rotate over time while keeping colour, opacity
  and size fixed, with local-rigidity regularisation; dense 6-DOF tracking emerges without correspondence or flow
  input. — Source: Luiten et al., "Dynamic 3D Gaussians: Tracking by Persistent Dynamic View
  Synthesis", 3DV 2024, https://arxiv.org/abs/2308.09713 (venue: https://dynamic3dgaussians.github.io/).
- [F-3d14-07] [VERIFIED] 4D Gaussian Splatting keeps one set of 3D Gaussians plus 4D neural voxels and a small network
  predicting deformations per timestamp; 82 FPS at 800 × 800 on an RTX 3090. — Source: Wu et al., "4D Gaussian
  Splatting for Real-Time Dynamic Scene Rendering", CVPR 2024, https://arxiv.org/abs/2310.08528.
- [F-3d14-08] [VERIFIED] Ghosts in the static map: see F-3d09-13 (ERASOR 2021). Velocity per object: CenterPoint
  regresses it directly (F-3d12-06); BEVFormer reports better velocity from temporal attention (F-3d12-10).
- [F-3d14-09] [COMMON] Constant-velocity prediction: x(t+Δt) = x(t) + v·Δt, the usual baseline motion model (and the
  Kalman filter's motion model in AB3DMOT-style trackers). [DERIVED] Story world: a forklift at 3 m/s moves 3·2 = 6 m in
  2 s; a person at 1.4 m/s moves 2.8 m.
- [F-3d14-10] [COMMON] Monocular scale ambiguity for motion: from one camera, a small object near and moving slowly
  and a large object far and moving fast (same ratio) produce the same image motion; speed in m/s needs depth (stereo,
  LiDAR, known size or ground-plane assumption).

---

## DO NOT CLAIM

- No forklift or pedestrian speed from a safety standard (OSHA, ANSI/ITSDF B56.1): not sourced here. Use BIBLE §4's
  story numbers and say "in this warehouse".
- Do not say NeRF renders in real time, or that 3DGS is "smaller" than NeRF (it is far larger on disk: F-3d10-09).
- Do not quote "3DGS trains in minutes" without the GPU and iteration count (41 min on an A6000 at 30k iterations;
  ~5–7 min at 7k).
- Do not quote KinectFusion's voxel size as a paper fact; 5.9 mm is derived from an assumed 3 m cube (F-3d09-09).
- Do not call DUSt3R, VGGT or Depth Anything metric by default; MiDaS / Depth Anything (base) are relative.
  Depth Pro and Metric3D claim metric output, but "claims metric" is not "is accurate on your floor".
- Do not state venues not listed here: DreamFusion (ICLR 2023), Zero-1-to-3 (ICCV 2023), MVDream (ICLR 2024),
  TRELLIS (CVPR 2025), Depth Anything V2 (NeurIPS 2024), D-NeRF (CVPR 2021) were not checked; use the year only.
- Do not say VGGT won a "best paper" at any venue other than CVPR 2025.
- Do not merge the two BEVFusion papers (F-3d12-11).
- Do not give a per-Gaussian byte count or "Gaussians per MB" (the SH degree/storage layout was not verified).
- Do not claim LPIPS "measures geometry" or that a higher PSNR means a correct 3D shape.
- Do not claim marching cubes has "15 cases" from the paper; the verified number is 256 cases (the symmetry reduction
  is not in this file).
- Do not claim generated 3D (DreamFusion, LRM, TRELLIS) recovers the true hidden side of a real object.
- No parcel-dimensioner accuracy in millimetres (devices declare their own division; HB 44 says ± 1 division).
- Do not use OIML R 129 (dimensioner recommendation) figures: not checked.

## Practical failure cases (each sourced; details in the items cited)

1. **False loop closure from look-alike aisles (perceptual aliasing):** "can severely corrupt" the map — Cadena et al.
   2016 (F-3d08-06); robust back-ends switch bad loops off — Sünderhauf & Protzel 2012 (F-3d08-07); bag-of-words alone
   is not enough — Gálvez-López & Tardós 2012 (F-3d08-05).
2. **Dense fusion loses track facing a big flat wall** (3 of 6 motion degrees unconstrained) — KinectFusion 2011 (F-3d09-08).
3. **Dense voxel maps outgrow memory and drift at building scale** — KinectFusion (F-3d09-08); sparse storage fixes the
   memory part (F-3d09-05, F-3d09-10).
4. **Moving people and vehicles leave ghost obstacles in maps** — ERASOR 2021 (F-3d09-13); rigid-scene SLAM breaks in
   dynamic scenes — DynaSLAM 2018 (F-3d14-01).
5. **Floaters in NeRF/3DGS:** casually captured NeRFs show floaters away from the capture path, and every-8th-frame
   evaluation hides them — Nerfbusters, Warburg et al., ICCV 2023, https://arxiv.org/abs/2304.10532; 3DGS reports
   floaters near input cameras and artefacts in poorly covered views — Kerbl et al. 2023, Sec. 7.3–7.4.
6. **Lighting changes and passers-by baked into a capture** — NeRF-W 2021 (F-3d10-12); unlocked exposure → exposure
   compensation in the 3DGS repo (F-3d10-10).
7. **Glossy wrap and reflections** — Ref-NeRF 2022 (F-3d10-13).
8. **Depth (learned and sensed) fails on mirrors and glass** — Booster 2022 (F-3d11-08), Mirror3D 2021 (F-3d11-09),
   Depth Anything V2 2024 (F-3d11-06).
9. **LiDAR detectors drop across sensors and countries** (11.9% vs 85.3% AP_3D; car sizes; fewer beams hurt far
   objects) — Wang et al. 2020 (F-3d12-12); non-uniform density hurts — PointNet++ (F-3d12-02).
10. **Janus problem and oversaturation in score-distilled 3D** — F-3d13-02, F-3d13-03, F-3d13-04.
11. **Deformation fields get stuck in local minima** — Nerfies 2021 (F-3d14-05).
12. **A nice mesh is not a legal measurement:** shipping dimensioners must meet NIST HB 44 §5.58 (F-3d09-14).
