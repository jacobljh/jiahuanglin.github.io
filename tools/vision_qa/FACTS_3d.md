# FACTS: 3D Vision, from the warehouse floor (merged from part1 = lessons 01–07, part2 = lessons 08–14)

Each part keeps its own DO NOT CLAIM and Practical failure cases lists; both apply to every lesson.

---
# FACTS — 3D Vision, lessons 01–07 (warehouse robot)

This is the only source writers may use for real-world claims in 3D lessons 01–07. Story-world numbers (robot, stereo
b = 0.12 m, f = 700 px, σd = 0.25 px, 200 m lap, 3 m drift) come from BIBLE §4, not from here.

Tags:
- `[VERIFIED]`: checked against the primary source named (paper text or abstract, maker's datasheet or official docs)
  on 2026-12-07.
- `[DERIVED]`: arithmetic from verified or story numbers, shown in full.
- `[COMMON]`: standard textbook knowledge, checked.

Rules for writers:
- Quote specs with their conditions.
- Cite by name and year in the page ("Intel's D400 datasheet", "Zhang, 2000").
- Use the "Safe phrasing" when unsure.

---

## 3D 01 · A photo has no distance

- [F-3d01-01] [COMMON] Pinhole model: a 3D point (X, Y, Z) in camera coordinates lands at pixel u = fx·X/Z + cx,
  v = fy·Y/Z + cy. Every point on the ray through the camera centre and that pixel lands on the same pixel, so a
  single pixel fixes a direction but not a distance. Source: Hartley & Zisserman, *Multiple View Geometry*, ch. 6;
  MATLAB docs define fx = F/px (focal length F over pixel size px) and (cx, cy) as the optical centre in pixels,
  https://www.mathworks.com/help/vision/ug/camera-calibration.html. Safe phrasing: "A pixel tells you which way,
  not how far."
- [F-3d01-02] [DERIVED] Size–distance ambiguity. Image height h = f·H/Z. With f = 700 px:
  - a 0.4 m box at 2 m: 700·0.4/2 = 140 px;
  - a 0.8 m box at 4 m: 700·0.8/4 = 140 px.

  Same pixels, different worlds. If H is known, Z = f·H/h; e.g. a 0.4 m box that spans 70 px is at 700·0.4/70 = 4 m.
- [F-3d01-03] [VERIFIED] The pinhole model ignores lens distortion: "The pinhole camera model does not account for
  lens distortion because an ideal pinhole camera does not have a lens." — Source: MathWorks, "What Is Camera
  Calibration?", Computer Vision Toolbox docs, https://www.mathworks.com/help/vision/ug/camera-calibration.html.
  Safe phrasing: "Real lenses bend straight lines; the pinhole model is the ideal they approximate."
- [F-3d01-04] [VERIFIED] AprilTag (Olson, ICRA 2011): 2D barcode-style tags; one image is enough to estimate a
  tag's full six-degree-of-freedom pose (position and orientation), robust to occlusion, warping and lens
  distortion. — Source: E. Olson, "AprilTag: A robust and flexible visual
  fiducial system", ICRA 2011, https://april.eecs.umich.edu/papers/details.php?name=olson2011tags. Safe phrasing: "A printed tag of
  known size lets one camera recover its distance and angle from a single photo."
- [F-3d01-05] [VERIFIED] ArUco (Garrido-Jurado, Muñoz-Salinas, Madrid-Cuevas & Marín-Jiménez, Pattern Recognition
  47(6), 2014): markers "specially appropriated for camera pose estimation in applications such as augmented reality
  and robot localization", with error-correcting dictionaries; implemented in the free ArUco library. Source: "Automatic generation and detection of highly reliable fiducial markers under occlusion", DOI
  10.1016/j.patcog.2014.01.005.
- [F-3d01-06] [VERIFIED] OpenCV's ArUco pose estimation needs the camera matrix and distortion coefficients and "the
  size of the marker side in meters or in any other unit. Note that the translation vectors of the estimated poses
  will be in the same units." — Source: OpenCV docs, "Detection of ArUco Markers" tutorial (4.x),
  https://github.com/opencv/opencv/blob/4.x/doc/tutorials/objdetect/aruco_detection/aruco_detection.markdown.
  Safe phrasing: "The marker's printed size is the ruler: get it wrong by 10% and every distance is wrong by 10%."
  (The 10% example is [DERIVED] from Z = f·H/h.)
- [F-3d01-07] [VERIFIED] Motion parallax alone is a depth cue for people. Rogers & Graham (Perception 8:125–134,
  1979): with random-dot displays and no other cues, motion parallax alone conveyed shape and depth, more effectively
  when observers moved their own heads. — Source: B. Rogers & M. Graham, "Motion parallax as an independent cue for depth perception",
  https://journals.sagepub.com/doi/10.1068/p080125.
- [F-3d01-08] [DERIVED] Parallax geometry. A camera that slides sideways by s sees a point at depth Z shift by
  f·s/Z px. With f = 700 px and s = 0.1 m:
  - a shelf at 2 m shifts 35 px;
  - a wall at 10 m shifts 7 px.

  Near things move more. This is the same formula as stereo disparity (lesson 03) with s in place of b.
- [F-3d01-09] [VERIFIED] The Ames room. Viewed with one eye through a peephole it looks like an ordinary rectangular
  room, but its real shape is trapezoidal. People walking across it seem to grow or shrink, and the illusion
  overrides familiar-size knowledge. Sources disagree on the date: 1946 in several encyclopedias, 1934 in others
  (Wolfram Demonstrations, Scientific American). Source: New World Encyclopedia, "Ames room",
  https://www.newworldencyclopedia.org/entry/Ames_room; Wolfram Demonstrations,
  https://demonstrations.wolfram.com/AmesRoom/. Safe phrasing: "the Ames room, a distorted room built by Adelbert
  Ames Jr." (Give no year, or "in the 1930s–40s".)
## 3D 02 · Calibrating the camera

- [F-3d02-01] [VERIFIED] Zhang's method (IEEE TPAMI 22(11):1330–1334, 2000):
  - it "only requires the camera to observe a planar pattern shown at a few (at least two) different orientations";
  - the camera or the pattern can be moved freely and the motion need not be known;
  - radial lens distortion is modelled;
  - the procedure is a closed-form solution followed by a nonlinear refinement based on the maximum-likelihood
    criterion.

  Source: Z. Zhang, "A flexible new technique for camera calibration",
  https://www.microsoft.com/en-us/research/?p=145334 (Microsoft Research page and PDF of the TPAMI paper). Safe
  phrasing: "Print a checkerboard, photograph it from several angles, solve."
- [F-3d02-02] [VERIFIED] Distortion model in OpenCV:
  - radial: x_d = x(1 + k1 r² + k2 r⁴ + k3 r⁶);
  - tangential: x_d = x + [2 p1 x y + p2 (r² + 2x²)], y_d = y + [p1 (r² + 2y²) + 2 p2 x y];
  - "we need to find five parameters, known as distortion coefficients given by: (k1 k2 p1 p2 k3)".

  Radial distortion "becomes larger the farther points are from the center of the image". Source: OpenCV Python
  tutorial "Camera Calibration" (4.x),
  https://github.com/opencv/opencv/blob/4.x/doc/py_tutorials/py_calib3d/py_calibration/py_calibration.markdown.
- [F-3d02-03] [VERIFIED] OpenCV accepts more coefficients for unusual lenses: (k1, k2, p1, p2[, k3[, k4, k5, k6[, s1,
  s2, s3, s4[, τx, τy]]]]); k4–k6 form a rational model. Source: OpenCV calib3d docs (F-3d02-10).
- [F-3d02-04] [VERIFIED] The radial/decentering (tangential) model is credited to D. C. Brown:
  - "Decentering distortion of lenses", Photogrammetric Engineering 32:444–462, 1966, building on Conrady (1919);
  - "Close-range camera calibration", Photogrammetric Engineering 37:855–866, 1971.

  Often called the Brown–Conrady model. Source: bibliographic records (BibBase; ADS abstract of Fryer & Brown 1986,
  https://ui.adsabs.harvard.edu/abs/1986PgERS..52...51F/abstract). Full texts not read. Cite only names and years.
- [F-3d02-05] [VERIFIED] Fisheye lenses need a different model. Kannala & Brandt (IEEE TPAMI, 2006) note that fisheye
  lenses cover a field of about 180°, and "it is impossible to project the hemispherical field of view on a finite
  image plane by a perspective projection". They propose a generic model for conventional, wide-angle and fisheye
  lenses. Source: J. Kannala & S. S. Brandt, "A generic camera model and calibration method for conventional,
  wide-angle, and fish-eye lenses", author PDF
  https://users.aalto.fi/~kannalj1/calibration/Kannala_Brandt_calibration.pdf.
- [F-3d02-06] [VERIFIED] OpenCV's fisheye module uses θ_d = θ(1 + k1θ² + k2θ⁴ + k3θ⁶ + k4θ⁸), where θ is the angle
  of the incoming ray. That is four coefficients, a polynomial in angle rather than radius. Source: OpenCV
  calib3d docs, calib3d_fisheye (F-3d02-10). Safe phrasing: "Wide fisheyes get their own model; do not force
  them into the five-number one."
- [F-3d02-07] [VERIFIED] OpenCV on reprojection error: it "gives a good estimation of just how exact the found
  parameters are. The closer the re-projection error is to zero, the more accurate the parameters we found are." The
  same tutorial says "For better results, we need at least 10 test patterns." Source: OpenCV calibration tutorial
  (as F-3d02-02). OpenCV gives no pass/fail threshold.
- [F-3d02-08] [VERIFIED] MathWorks gives a rule of thumb: "As a general rule, mean reprojection errors of less than
  one pixel are acceptable." Its Calibrator app guidance:
  - "use between 10 and 20 images";
  - it "requires at least three images";
  - remove images with the pattern "at an angle greater than 45 degrees relative to the camera plane";
  - if the pattern covers only a small part of the image, "the distortion estimation can be incorrect".

  Source: MathWorks, "Using the Single Camera Calibrator App",
  https://www.mathworks.com/help/vision/ug/using-the-single-camera-calibrator-app.html.
- [F-3d02-09] [VERIFIED] A MathWorks worked example reaches an overall mean reprojection error of 0.18 px. The same
  page says acceptability "depends on the precision requirements of your particular application". Source:
  MathWorks, "Evaluating the Accuracy of Single Camera Calibration",
  https://www.mathworks.com/help/vision/ug/evaluating-the-accuracy-of-single-camera-calibration.html. Safe phrasing:
  "Under one pixel is a common rule of thumb; good setups reach a few tenths of a pixel. Your application sets the
  real bar."
- [F-3d02-10] [VERIFIED] OpenCV: "if an image from the camera is scaled by a factor, all of these parameters [fx, fy,
  cx, cy] need to be scaled (multiplied/divided, respectively) by the same factor". Distortion coefficients "remain
  the same regardless of the captured image resolution". The intrinsic matrix "can be re-used as long as the focal
  length is fixed (in case of a zoom lens)". Source: OpenCV calib3d module docs (calib3d.hpp, 4.x),
  https://github.com/opencv/opencv/blob/4.x/modules/calib3d/include/opencv2/calib3d.hpp.
- [F-3d02-11] [DERIVED] Resize and crop:
  - Resize 1280 → 640 px wide (factor 0.5): fx 700 → 350 px, and cx (if 640) → 320.
  - Crop 100 px off the left without resizing: fx unchanged, cx 640 → 540.
  - Forgetting the resize leaves f off by a factor of 2. Every Z = f·H/h distance then comes out off by the same
    factor of 2.
- [F-3d02-12] [VERIFIED] Intrinsics hold only while the optics are fixed. See OpenCV's zoom caveat (F-3d02-10). In photogrammetry, Fryer &
  Brown (1986) extended Brown's 1966 model "to account for the observed variation of decentering distortion with
  focusing". Source: Fryer & Brown, "Lens distortion for close-range photogrammetry", Photogrammetric Engineering and
  Remote Sensing 52:51ff, 1986 (ADS record above). Safe phrasing: "Zoom or refocus and you must recalibrate; lock
  autofocus on a measuring camera."
- [F-3d02-13] [VERIFIED] Rolling-shutter cameras expose rows at different times, which distorts images when the
  camera or scene moves. Oth, Furgale, Kneip & Siegwart (CVPR 2013) calibrate the line delay from video of a known
  pattern, without special hardware. Source: "Rolling Shutter Camera Calibration", CVPR 2013, pp. 1360–1367,
  https://openaccess.thecvf.com/content_cvpr_2013/html/Oth_Rolling_Shutter_Camera_2013_CVPR_paper.html.

## 3D 03 · Two eyes: stereo depth

- [F-3d03-01] [COMMON] For rectified stereo:
  - Z = f·b/d (f in px, b in m, d = disparity in px);
  - first-order error propagation gives σZ = Z²·σd/(f·b).

  Source: Hartley & Zisserman; also Intel's librealsense docs compute depth = fx·baseline/disparity,
  https://github.com/IntelRealSense/librealsense/blob/master/doc/depth-from-stereo.md.
- [F-3d03-02] [DERIVED] Robot stereo pair (BIBLE §4: f = 700 px, b = 0.12 m, σd = 0.25 px), d = 84/Z:

  | Z | d | σZ |
  |---|---|---|
  | 2 m | 42 px | 0.012 m |
  | 5 m | 16.8 px | 0.074 m |
  | 10 m | 8.4 px | 0.30 m |

  Doubling the distance quadruples the error.
- [F-3d03-03] [COMMON] Rectification warps both images so that matching points lie on the same pixel row. The 2D
  search becomes a 1D search along the row (epipolar lines made horizontal). Source: Hartley & Zisserman, ch. 11.
- [F-3d03-04] [VERIFIED] Semi-global matching (SGM), Hirschmüller (CVPR 2005; IEEE TPAMI 30(2):328–341, 2008):
  - It approximates a global smoothness cost by 1D optimisations "from all directions"; "The number of paths must be
    at least eight and should be 16".
  - It uses a small penalty P1 for disparity changes of 1 px and a larger P2 for bigger jumps.
  - The paper notes disparity images can contain outliers "due to low texture, reflections, noise".

  Source: H. Hirschmüller, "Stereo processing by semiglobal matching and mutual information",
  https://www.cvlibs.net/projects/autonomous_vision_survey/literature/Hirschmueller2008PAMI.pdf.
- [F-3d03-05] [VERIFIED] OpenCV's StereoSGBM by default considers "only 5 directions instead of 8" (MODE_HH = full)
  and uses a Birchfield–Tomasi cost instead of mutual information. Source: OpenCV calib3d docs (F-3d02-10).
- [F-3d03-06] [VERIFIED] Census transform (Zabih & Woodfill, ECCV 1994, LNCS 800:151–158). Each pixel's
  neighbourhood becomes a bit string recording which neighbours are darker than the centre. Matching minimises the
  Hamming distance between strings. Because it uses only comparisons, it is unaffected by gain and bias
  (brightness/contrast) differences between the cameras. Source: "Non-parametric local transforms for computing
  visual correspondence", https://link.springer.com/doi/10.1007/BFb0028345.
- [F-3d03-07] [VERIFIED] Intel RealSense baselines (D400 Series datasheet, Mar 2026, doc 337029-017, Table 3-11 and
  camera table):

  | Camera | Baseline |
  |---|---|
  | D415 | 55 mm |
  | D435/D435i/D435f/D435if/D436 | 50 mm |
  | D455/D455f/D456 | 95 mm |
  | D405 | 18 mm |

  The datasheet: baselines are "typically in the range of 18 mm to 95 mm". Source:
  https://www.realsenseai.com/wp-content/uploads/2026/03/RealSense-D400-Series-Datasheet-Mar-2026.pdf.
- [F-3d03-08] [VERIFIED] RealSense depth quality spec (same datasheet, Table 4-15):
  - D43x: Z-accuracy ±2%, RMS error (spatial noise) ≤ 2%, temporal noise ≤ 1%, fill rate ≥ 99%, at "≤ 2 Meters and
    80% ROI, HD Resolution";
  - D450/D455: the same percentages "≤ 4 Meters and 80% ROI, HD Resolution".

  Active models are measured on "a texture-less (white) target with default laser power". Safe phrasing: "Intel
  specifies the D455 to within 2% RMS out to 4 m, twice the distance of the D435's 2 m figure, with a baseline about
  twice as wide."
- [F-3d03-09] [VERIFIED] RealSense advertised ranges ("varies with lighting conditions"):

  | Camera | Range |
  |---|---|
  | D435 | 0.2 m to over 3 m |
  | D455 | 0.4 m to over 6 m |
  | D405 | 7 cm to 1 m |

  Minimum depth at 1280×720 (Table 4-12) is 280 mm for D43x and 520 mm for D45x. The wider baseline sees farther but
  is blind closer in. Source: datasheet as F-3d03-07.
- [F-3d03-10] [VERIFIED] The left edge of a RealSense depth image has an invalid band (no overlap between the two
  views). Its width is "Invalid Depth Band (in Pixels) = B ∗ F/Z", which shrinks as distance grows. Source:
  datasheet §4.5 (as F-3d03-07).
- [F-3d03-11] [DERIVED] For the robot pair, the invalid band is B·F/Z = 0.12·700/Z = 84/Z px, the same number as the
  disparity: 42 px at 2 m, 168 px at 0.5 m. A wider baseline means a wider blind strip up close.
- [F-3d03-12] [VERIFIED] Stereolabs ZED 2: baseline 120 mm. The Stereolabs support FAQ lists depth range 0.3–20 m
  and accuracy "< 0.8% at 2 m, < 4% at 12 m" (as fetched). Stereolabs pages disagree on the ZED 2 minimum range:
  0.2 m, 0.3 m, or a 0.4 m SDK default. Source: Stereolabs, "For the depth sensing what is the range for the ZED
  cameras…",
  https://support.stereolabs.com/hc/en-us/articles/1500008533841.
  Safe phrasing: "Stereolabs' ZED 2 uses a 12 cm baseline (the same as our robot's) and is rated to about 20 m, with
  error growing from under 1% at 2 m to a few percent at 12 m."
- [F-3d03-13] [VERIFIED] Stereo depends on texture, and datasheets list the other failure cases:
  - librealsense: quality "depends primarily on the density of visually distinguishable points (features)". A
    texture projector (usually outside the visible spectrum) adds texture and also works in the dark.
  - RealSense datasheet (Table 3-50): "Repetitive pattern — May cause false depth"; "Specular reflections — May
    cause image saturation".
  - The projector "projects a non-visible static IR pattern to improve depth accuracy in scenes with low texture".

  Sources: https://github.com/IntelRealSense/librealsense/blob/master/doc/depth-from-stereo.md; datasheet as
  F-3d03-07.
- [F-3d03-14] [VERIFIED] Benchmarks:
  - Middlebury: Scharstein & Szeliski, "A taxonomy and evaluation of dense two-frame stereo correspondence
    algorithms", IJCV 47:7–42, 2002, https://vision.middlebury.edu/stereo/.
  - KITTI 2015: Menze & Geiger, "Object scene flow for autonomous vehicles", CVPR 2015. It has 200 training and 200
    test scenes from real driving, with car ground truth fitted from 3D CAD models,
    https://www.cvlibs.net/projects/objectsceneflow/.
  - The KITTI paper (Geiger et al. 2012) found methods that rank high on Middlebury "perform below average when
    being moved outside the laboratory to the real world".

  No leaderboard numbers.
- [F-3d03-15] [VERIFIED] Learned stereo: RAFT-Stereo (Lipson, Teed & Deng, 3DV 2021) adapts the RAFT optical-flow
  network to rectified stereo with multi-level recurrent units. A variant runs in real time. Source:
  https://arxiv.org/abs/2109.07547. Safe phrasing: "Since about 2020, trained networks lead the stereo benchmarks;
  they still need rectified, calibrated pairs." No rankings.
- [F-3d03-16] [VERIFIED] Sub-pixel disparity is usually found by fitting a curve (e.g. a parabola) through the
  matching costs at neighbouring integer disparities. Shimizu & Okutomi (ICCV 2001) showed this produces systematic
  error called "pixel-locking": estimates are pulled toward integer disparities, with error tied to the fractional
  part. Source: M. Shimizu & M. Okutomi, "Precise sub-pixel estimation on area-based matching", ICCV 2001, pp. 90–97,
  https://mlanthology.org/iccv/2001/shimizu2001iccv-precise/. Safe phrasing: "Sub-pixel estimates are biased toward
  whole pixels, so histograms of disparity show bumps at integers."
## 3D 04 · Sensors that measure distance

- [F-3d04-01] [VERIFIED] Kinect for Windows v1 depth ranges: "Default range (800, 4,000 millimeters)" and "Near range
  (400, 3,000 millimeters)" (near mode on the Windows sensor only). Field of view: 43° vertical × 57° horizontal,
  30 fps. Out-of-range pixels are flagged (too near / too far / unknown) or reported as 0. Sources: Microsoft Learn,
  DepthRange Enumeration (Kinect 1.8),
  https://learn.microsoft.com/en-us/previous-versions/windows/kinect-1.8/hh855246(v=ieb.10); Sensor Components and
  Specifications, …/jj131033(v=ieb.10); Coordinate Spaces, …/hh973078(v=ieb.10).
- [F-3d04-02] [VERIFIED] Kinect v1 used structured light (pattern projection). Its 3D sensing came from PrimeSense,
  announced jointly with Microsoft on 31 March 2010 ("PrimeSense Supplies 3-D-Sensing Technology to 'Project Natal'
  for Xbox 360"). Sources: Microsoft News,
  https://news.microsoft.com/2010/03/31/primesense-supplies-3-d-sensing-technology-to-project-natal-for-xbox-360/;
  Tölgyessy et al. 2021, Table 1 (F-3d04-05).
- [F-3d04-03] [VERIFIED] Kinect for Windows v2: time of flight, depth 512 × 424 px at 30 fps (Microsoft comparison
  table). Sensors began shipping 15 July 2014 (an early release; SDK 2.0 in public preview). Its range, 0.5–4.5 m, is
  from Tölgyessy et al. 2021. Some third parties say 0.4 m minimum, and no Microsoft page with the range was found.
  Sources: Microsoft Learn, "Azure Kinect DK Windows comparison",
  https://learn.microsoft.com/en-us/previous-versions/azure/kinect-dk/windows-comparison; The Next Web, 15 Jul 2014.
- [F-3d04-04] [VERIFIED] Azure Kinect DK (announced Feb 2019, shipped July 2019) uses amplitude-modulated
  continuous-wave (AMCW) time of flight in the near-IR. Depth modes:

  | Mode | Resolution | Range |
  |---|---|---|
  | NFOV unbinned | 640×576 | 0.5–3.86 m |
  | NFOV 2×2 binned | 320×288 | 0.5–5.46 m |
  | WFOV 2×2 binned | 512×512 | 0.25–2.88 m |
  | WFOV unbinned | 1024×1024 (15 fps max) | 0.25–2.21 m |

  Conditions: "15% to 95% reflectivity at 850nm… random error std. dev. ≤ 17 mm, typical systematic error < 11 mm +
  0.1% of distance without multi-path interference". Sources: Microsoft Learn, "Azure Kinect DK hardware
  specifications" and "Azure Kinect DK depth camera",
  https://learn.microsoft.com/en-us/previous-versions/azure/kinect-dk/hardware-specification.
- [F-3d04-05] [VERIFIED] Independent test (Tölgyessy, Dekan, Chovanec & Hubinský, Sensors 21(2):413, 2021):
  - it confirmed Microsoft's ≤17 mm / <11 mm figures;
  - the device "has to be warmed up for at least 40–50 min to give stable results";
  - "Due to the time-of-flight technology, the Azure Kinect cannot be reliably used in direct sunlight";
  - outdoors, WFOV was "extremely noisy", and NFOV gave acceptable data "only within 1.5 m";
  - less reflective materials gave higher noise.

  Source: "Evaluation of the Azure Kinect and its comparison to Kinect V1 and Kinect V2",
  https://www.mdpi.com/1424-8220/21/2/413.
- [F-3d04-06] [VERIFIED] Azure Kinect marks depth pixels invalid (depth = 0) for these reasons: outside the IR
  illumination mask, saturated IR, low IR signal, filter outlier, multi-path interference. Microsoft defines
  multipath as "when one sensor pixel integrates light that's reflected by more than one object", common in corners
  and at object edges. It is only "partly mitigated". Source: Microsoft Learn, "Azure Kinect DK depth camera",
  https://learn.microsoft.com/en-us/previous-versions/azure/kinect-dk/depth-camera.
- [F-3d04-07] [VERIFIED] Apple's LiDAR Scanner (first on iPad Pro, March 2020) "measures the distance to surrounding
  objects up to 5 meters away" and "works both indoors and outdoors". iPhone 12 Pro (Oct 2020) added it for AR,
  Night-mode portraits and up to 6× faster low-light autofocus; that release gives no range. Sources: Apple Newsroom, 18 Mar 2020,
  https://www.apple.com/newsroom/2020/03/apple-unveils-new-ipad-pro-with-lidar-scanner-and-trackpad-support-in-ipados/;
  13 Oct 2020,
  https://www.apple.com/newsroom/2020/10/apple-introduces-iphone-12-pro-and-iphone-12-pro-max-with-5g/.
- [F-3d04-08] [VERIFIED] Velodyne HDL-64E S3 spec sheet (63-9194 Rev-K, 2018):
  - 64 channels, range "up to 120 m", accuracy "up to ±2 cm (typical)";
  - vertical FOV +2.0° to −24.9°, horizontal 360°, rotation 5–20 Hz;
  - ~1,300,000 points/s in single-return mode (~2,200,000 dual-return);
  - wavelength 903 nm, Class 1 eye-safe.

  Source: https://gexcel.it/images/soluzioni/Velodyne/63-9194_Rev-K_HDL-64E_S3_Spec-Sheet_Web.pdf. Note: 903 nm,
  not 905. Earlier S2 numbers differ: say "HDL-64E S3".
- [F-3d04-09] [VERIFIED] HDL-64E in the 2007 DARPA Urban Challenge:
  - Boss (Carnegie Mellon), which won: "The primary sensor is a Velodyne HDL-64 lidar, mounted on the top of the
    vehicle" (Urmson et al., AI Magazine 2009).
  - Junior (Stanford), second place: an HDL-64E on the roof "incorporates 64 laser diodes and spins at up to 15 Hz"
    (Montemerlo et al., J. Field Robotics 2008).

  Sources: https://www.cmu.edu/traffic21/pdfs/aimag2009_urmson-compressed.pdf;
  https://ai.stanford.edu/manips/publications/pdfs/Montemerlo_2008_FSR.pdf. "Five of six finishers" was NOT
  verified.
- [F-3d04-10] [VERIFIED] KITTI (Geiger, Lenz & Urtasun, CVPR 2012) used a Velodyne HDL-64E "that produces more than
  one million 3D points per second" (10 Hz, 64 beams, range 100 m). The paper also says "structured-light systems
  such as the Microsoft Kinect do not work in outdoor scenarios and have a very limited sensing range". Source: "Are
  we ready for autonomous driving? The KITTI vision benchmark suite",
  https://www.cvlibs.net/publications/Geiger2012CVPR.pdf.
- [F-3d04-11] [VERIFIED] Ouster OS1 (Rev 7 datasheet, v3.0):
  - range 170 m at 80% Lambertian reflectivity and 90 m at 10%, both "@ >90% detection probability, 100 klx
    sunlight" (1024 @ 10 Hz mode);
  - minimum range 0.5 m; 32/64/128 channels; vertical FOV 45°;
  - 865 nm, Class 1 eye-safe;
  - 5,242,880 points/s at 128 channels.

  Source: https://cdn.shopify.com/s/files/1/0400/1752/6943/files/datasheet-rev7-v3p0-os1.pdf. An older OS1 sheet
  listed 850 nm and 120 m at 80%: always cite "Rev 7".
- [F-3d04-12] [DERIVED] 128 channels × 2048 columns × 20 Hz = 5,242,880 points/s (matches the datasheet). Dark (10%)
  vs light (80%) target: 90/170 ≈ 0.53, about half the range.
- [F-3d04-13] [VERIFIED] Wavelengths. 1550 nm lidars can emit more power than 905 nm ones because the eye's cornea,
  lens and humours "absorb wavelengths longer than 1400 nm so strongly that essentially no light reaches the
  retina". But "laser pulses of sufficient power at 1550 nm can damage the cornea and lens". A camera owner at CES
  2019 reported sensor damage attributed to a 1550 nm lidar. Source: J. Hecht, "Safety questions raised about
  1550 nm lidar", Laser Focus World, 25 Sep 2019,
  https://laserfocusworld.com/blogs/article/14040682/safety-questions-raised-about-1550-nm-lidar. Safe phrasing:
  "Near-infrared (around 850–905 nm) reaches the retina, so its power is tightly capped; around 1550 nm the front of
  the eye absorbs it, so more power is allowed — not unlimited."
- [F-3d04-14] [VERIFIED] Low reflectivity costs range:
  - Loetscher et al. (arXiv 2309.10504, 2023, IEEE WF-IoT): on ill-reflecting surfaces, "LiDAR ranging performance
    drops significantly to 33% of its nominal operating conditions", while radar and depth cameras kept up to 100%
    in their tests.
  - Datasheets specify range at stated reflectivities (F-3d04-11).

  Source: https://arxiv.org/abs/2309.10504.
- [F-3d04-15] [VERIFIED] Mutual interference. Azure Kinect: "To prevent the lasers from interfering with one another,
  the camera captures should be offset from one another by 160μs or more". Each capture fires the laser 9 times for
  125 μs. Lidar-to-lidar interference has been measured experimentally (Kim, Eom & Park, ITNG 2015,
  https://dblp.org/rec/conf/itng/KimEP15.html). Source: Microsoft Learn, "Synchronize multiple Azure Kinect DK
  devices", https://learn.microsoft.com/en-us/previous-versions/azure/kinect-dk/multi-camera-sync.
- [F-3d04-16] [COMMON] Back-projection of a depth pixel (u, v) with depth Z: X = (u − cx)·Z/fx, Y = (v − cy)·Z/fy.
  Note that Kinect and Azure Kinect report Z (distance from the camera plane), not ray length. Microsoft: "Each pixel
  contains the Cartesian distance, in millimeters, from the camera plane to the nearest object" (Kinect 1.8
  Coordinate Spaces page, F-3d04-01).
- [F-3d04-17] [DERIVED] Time of flight: round trip Δt = 2Z/c. 10 m → 66.7 ns; 1 cm of depth → 66.7 ps. This is why
  ToF needs very fast electronics or phase measurement (AMCW, F-3d04-04).
- [F-3d04-18] [VERIFIED] Camera–lidar extrinsic calibration with a planar target: Zhang & Pless's method finds the
  rigid transform between camera and laser range finder from a checkerboard seen by both in several poses. Source:
  Q. Zhang & R. Pless, "Extrinsic calibration of a camera and laser range finder", Washington Univ. tech report
  WUCSE-2003-58, https://openscholarship.wustl.edu/cse_research/1103. Commonly cited as IROS 2004; that venue was
  not verified.
- [F-3d04-19] [VERIFIED] Time synchronisation:
  - IEEE 1588-2008 (Precision Time Protocol) "supports system-wide synchronization accuracy in the sub-microsecond
    range" over networks such as Ethernet (superseded by 1588-2019).
  - Ouster sensors accept PTP, GPS PPS/NMEA, or an internal clock; lidar and IMU data share a timer with 10 ns
    precision.

  Sources: IEEE SA, https://standards.ieee.org/ieee/1588/4355/; Ouster docs, "Time Synchronization",
  https://docs.ouster.com/sensor-docs/time-synchronization.
- [F-3d04-20] [DERIVED] Why sync matters. A forklift at 3 m/s (BIBLE) moves 3 m/s × 0.010 s = 3 cm during a 10 ms
  timestamp error. The robot turning at 1 rad/s moves a point 10 m away by 10 m × 1 × 0.010 = 0.1 m.
- [F-3d04-21] [VERIFIED] Motion distortion in a sweep. LOAM (Zhang & Singh, RSS 2014): with a moving lidar "the range
  measurements are received at different times, and errors in motion estimation can cause mis-registration of the
  resulting point cloud". KITTI used GPS/IMU positions "to compensate egomotion in the 3D laser measurements"
  (Geiger et al. 2012). Sources: https://www.roboticsproceedings.org/rss10/p07.html; KITTI paper (F-3d04-10).
- [F-3d04-22] [DERIVED] Sweep skew for the robot: at 1.0 m/s and a 10 Hz sweep (0.1 s per turn), the robot moves
  0.10 m between the first and last points of one scan (0.15 m at 1.5 m/s). A wall can appear doubled or bent by
  that much unless points are de-skewed.

## 3D 05 · Where and which way: poses and frames

- [F-3d05-01] [VERIFIED] ROS REP 103 (Foote & Purvis, 2010):
  - "All systems are right handed."
  - Body frames: "x forward, y left, z up".
  - Camera "_optical" frames: "z forward, x right, y down".
  - Units: metres and radians.
  - Yaw increases counter-clockwise, and for geographic poses "yaw is zero when pointing east", unlike a compass.

  Source: REP 103, "Standard Units of Measure and Coordinate Conventions",
  https://www.ros.org/reps/rep-0103.html.
- [F-3d05-02] [VERIFIED] REP 103's preferred rotation representations, in order:
  1. quaternion ("Compact representation, No singularities");
  2. rotation matrix;
  3. fixed-axis roll-pitch-yaw;
  4. Euler angles, "generally discouraged due to having 24 'valid' conventions".

  Source: REP 103 (as above).
- [F-3d05-03] [VERIFIED] REP 105 (Meeussen, 2010):
  - `base_link` is rigidly attached to the robot.
  - In `odom`, the pose "can drift over time, without any bounds" but "is guaranteed to be continuous… without
    discrete jumps": good for short-term local reference.
  - `map` "should not significantly drift over time" but "can change in discrete jumps at any time".
  - Tree: map → odom → base_link. The localiser publishes map→odom, not map→base_link.

  Source: REP 105, "Coordinate Frames for Mobile Platforms",
  https://www.ros.org/reps/rep-0105.html.
- [F-3d05-04] [VERIFIED] tf2 naming: lookupTransform(target_frame, source_frame, time). target_frame is "The frame to
  which data should be transformed"; source_frame is "The frame where the data originated". Argument order is a
  classic source of inverted transforms. Source: ros2/geometry2, tf2_ros/buffer.hpp,
  https://github.com/ros2/geometry2/blob/rolling/tf2_ros/include/tf2_ros/buffer.hpp.
- [F-3d05-05] [VERIFIED] Transform-naming bugs. Furgale: "There are hundreds of ways of turning a handful of scalars
  into a transformation matrix". Documentation must "clearly specify which rotation matrix this is (world-to-body, or
  body-to-world, for example)". He recommends a frame diagram and, "If it is not 100% clear… use a 3D plotting tool
  to check". He notes "there is no agreement on these phrases across robotics". Source: P. Furgale, "Representing
  robot pose: The good, the bad, and the ugly" (2014), https://rpg.ifi.uzh.ch/docs/teaching/2024/FurgaleTutorial.pdf.
  Safe phrasing: "Name each transform by both frames (T_world_robot) and check adjacent names cancel when chaining"
  (a common habit, not a standard).
- [F-3d05-06] [COMMON] A rotation matrix R is 3×3 with orthonormal columns: Rᵀ R = I, det R = +1, and R⁻¹ = Rᵀ.
  Rotations compose by matrix multiplication, and order matters (R1R2 ≠ R2R1 in general). A pose is (R, t). It acts
  as p' = R p + t, and its inverse is (Rᵀ, −Rᵀ t). Source: Hartley & Zisserman; Diebel 2006 (F-3d05-07).
- [F-3d05-07] [VERIFIED] Euler-angle sequences: "of the 27 possible sequences of three integers in {1, 2, 3}, there
  are only 12 that satisfy the constraint that no two consecutive numbers… may be equal". Diebel covers all twelve and
  their singularities. Source: J. Diebel, "Representing attitude: Euler angles, unit quaternions, and rotation
  vectors", Stanford, 2006, https://www.astro.rug.nl/software/kapteyn-beta/_downloads/attitude.pdf. Sources
  disagree on the count: 12 sequences (Diebel), or 24 "conventions" (REP 103, which also counts fixed vs moving
  axes). Safe phrasing: "a dozen axis orders, two dozen once you ask whether the axes move".
- [F-3d05-08] [VERIFIED] Gimbal lock on Apollo:
  - Gimbal lock happens when the middle gimbal reaches ±90°, making inner and outer axes coincide and losing a degree
    of freedom.
  - The Apollo IMU had three gimbals. MIT chose the simpler Polaris-derived design, though Hoag's April 1963 memo
    (MIT Instrumentation Lab E-1344) noted a redundant fourth gimbal would avoid the problem.
  - The LM computer flashed a gimbal-lock warning at 70° and froze the IMU at 85°.
  - Apollo 11 CMP Michael Collins: "How about sending me a fourth gimbal for Christmas."

  Source: E. M. Jones & P. Fjeld, "Gimbal Angles, Gimbal Lock, and a Fourth Gimbal for Christmas", Apollo Lunar
  Surface Journal (rev. 2011), https://www.apollojournals.org/alsj/gimbals.html.
- [F-3d05-09] [VERIFIED] Quaternions: W. R. Hamilton found the formula i² = j² = k² = ijk = −1 on 16 October 1843,
  walking along the Royal Canal in Dublin. He carved it on Broom (Brougham) Bridge; the carving is gone and a plaque
  marks the spot. Source: Trinity College Dublin School of Mathematics, "Hamilton's Research on Quaternions",
  https://www.maths.tcd.ie/pub/HistMath/People/Hamilton/Quaternions.html.
- [F-3d05-10] [VERIFIED] Double cover: "a quaternion and its negative encode the same rotation, defining a double
  cover of SO(3)". Interpolation must account for this, e.g. by picking the shorter path. Source: J. Solà,
  "Quaternion kinematics for the error-state Kalman filter", arXiv:1711.02508, 2017,
  https://arxiv.org/abs/1711.02508.
- [F-3d05-11] [VERIFIED] Hamilton vs JPL conventions (Solà 2017, Table 2):

  | | Hamilton | JPL |
  |---|---|---|
  | component order | (qw, qv) | (qv, qw) |
  | algebra | ij = k (right-handed) | ij = −k (left-handed) |
  | default meaning | local-to-global | global-to-local |

  Hamilton "coincides with many software libraries of widespread use in robotics, such as Eigen, ROS, Google Ceres".
  JPL is "mostly used in the aerospace domain". "The formulas are thus not compatible." Eigen stores the real part
  last yet still counts as Hamilton. Source: as F-3d05-10.
- [F-3d05-12] [VERIFIED] ROS's geometry_msgs/Quaternion fields are ordered x, y, z, w (default w = 1). This is the
  scalar-last storage order, though the convention is Hamilton. Source: ros2/common_interfaces,
  https://github.com/ros2/common_interfaces/blob/rolling/geometry_msgs/msg/Quaternion.msg.
- [F-3d05-13] [COMMON] Unit quaternions must have norm 1. After many multiplications rounding drifts the norm, so code
  re-normalises. A non-unit quaternion used as a rotation also scales vectors. Source: Solà 2017 (as above).
- [F-3d05-14] [VERIFIED] Units failure (convention, not frames): Mars Climate Orbiter was lost on 23 Sep 1999. The
  Mishap Investigation Board's root cause was "the failure to use metric units in the coding of a ground software
  file, 'Small Forces'", whose thruster data were in English units while the flight software expected newtons. Source:
  NASA, MCO Mishap Investigation Board Phase I Report, 10 Nov 1999,
  https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf.

## 3D 06 · Lining up two scans: ICP

- [F-3d06-01] [VERIFIED] ICP: Besl & McKay, "A method for registration of 3-D shapes", IEEE TPAMI 14(2):239–256,
  1992 (General Motors Research). It needs only a closest-point routine, and "always converges monotonically to the
  nearest local minimum of a mean-square distance metric". Source: catalogue abstract, DOI 10.1109/34.121791,
  https://scilit.net/publications/a7ffbaba5a7b5c5bfd13199da0d2d108. Safe phrasing: "ICP always improves, but only
  down to the nearest valley: start it far off and it settles in the wrong place."
- [F-3d06-02] [VERIFIED] Point-to-plane: Chen & Medioni, "Object modeling by registration of multiple range images"
  (ICRA 1991; Image and Vision Computing 10(3):145–155, 1992). It minimises distances from points to the tangent
  planes at their matches, starting from an approximate initial transform. Source: ICRA 1991 scan,
  https://graphics.stanford.edu/courses/cs164-10-spring/Handouts/paper_chenmedioni.pdf. The method was developed
  independently of and at about the same time as Besl & McKay.
- [F-3d06-03] [VERIFIED] Rusinkiewicz & Levoy, "Efficient variants of the ICP algorithm" (3DIM 2001):
  - point-to-plane "performs significantly better than the point-to-point metric" in their tests and does not let
    planes "slide over" each other as easily;
  - for point-to-plane "no closed-form solutions are available";
  - their tuned version aligns two range images "in a few tens of milliseconds" given a good initial guess.

  Source: https://www.cs.princeton.edu/~smr/papers/fasticp/fasticp_paper.pdf.
- [F-3d06-04] [VERIFIED] Closed-form rotation from known matches:
  - Kabsch, "A solution for the best rotation to relate two sets of vectors", Acta Crystallographica A32:922, 1976,
    DOI 10.1107/S0567739476001873.
  - Arun, Huang & Blostein, "Least-squares fitting of two 3-D point sets", IEEE TPAMI 9(5):698–700, 1987: centre both
    sets, form the 3×3 correlation matrix, take its SVD. If the result has det = −1, it is a reflection, not a
    rotation.

  Sources: bibliographic records; summary of Arun's method,
  https://engineering.purdue.edu/~bethel/rigid_body_3d_ls.pdf.
- [F-3d06-05] [VERIFIED] Umeyama (IEEE TPAMI 13(4):376–380, 1991) estimates the "similarity transformation parameters
  (rotation, translation, and scaling)" with least mean squared error; the abstract says it "always gives the correct transformation parameters even when
  the data is corrupted". Eigen's
  implementation minimises (1/n)Σ‖yᵢ − (cRxᵢ + t)‖² and flips the last singular direction when det(U)·det(V) < 0 (the
  reflection fix). Scale c can be switched off. Sources: abstract record
  https://scilit.com/publications/e4c3a9a93fad5a67ac11de59ae9b5333; Eigen Umeyama.h,
  https://gitlab.com/libeigen/eigen/-/blob/master/Eigen/src/Geometry/Umeyama.h.
- [F-3d06-06] [COMMON] Three non-collinear matched points fix a rigid 3D transform; in the top-down 2D (Flatland)
  world, two distinct points do. More points let least squares average the noise. Source: Arun et al. 1987.
- [F-3d06-07] [VERIFIED] Degeneracy and sliding. Gelfand, Ikemoto, Rusinkiewicz & Levoy (3DIM 2003):
  - Too many points from featureless regions slows convergence or gives the wrong pose.
  - The point-to-plane metric lets surfaces slide in flat regions that do not constrain the transform.
  - They detect this with a covariance (stability) analysis and sample points that constrain the weak directions.

  Source: "Geometrically stable sampling for the ICP algorithm",
  https://www.cs.princeton.edu/~smr/papers/stabicp/stabicp.pdf.
- [F-3d06-08] [VERIFIED] Zhang, Kaess & Singh, "On degeneracy of optimization-based state estimation problems"
  (ICRA 2016). Estimation fails under degeneracy such as "lack of texture for vision sensors and lack of geometric
  structure for range sensors". Their method finds degenerate directions and updates only the well-constrained ones.
  Source: https://www.cs.cmu.edu/~kaess/pub/Zhang16icra.html. Safe phrasing: "In a long featureless aisle, scans
  pin down sideways position and heading but not how far along the aisle you are."
- [F-3d06-09] [VERIFIED] KISS-ICP (Vizzo et al., IEEE RA-L 2023) is a modern practical example. It uses
  "point-to-point ICP combined with adaptive thresholding for correspondence matching", "a robust kernel", and a
  simple motion-compensation step. It yields "a system with only a few parameters that in most cases do not even
  have to be tuned to a specific LiDAR sensor", and works across platforms. Source: "KISS-ICP: In defense of
  point-to-point ICP", https://arxiv.org/abs/2209.15397.
- [F-3d06-10] [VERIFIED] LOAM (Zhang & Singh, RSS 2014) splits the problem in two: a high-frequency, lower-fidelity
  odometry, and a mapping step "at a frequency of an order of magnitude lower". Methods like this often use loop
  closure to correct drift. Source: https://www.roboticsproceedings.org/rss10/p07.html.
- [F-3d06-11] [COMMON] Outlier handling in ICP:
  - reject pairs farther apart than a threshold;
  - reject a fixed fraction of the worst pairs (Rusinkiewicz & Levoy list "rejection… of a percentage of pairs with
    the largest point-to-point distances");
  - or down-weight large residuals with a robust kernel (e.g. Huber, Geman–McClure), as KISS-ICP does.

  Sources: F-3d06-03, F-3d06-09.

## 3D 07 · Pose from pictures: visual odometry

- [F-3d07-01] [VERIFIED] Longuet-Higgins, "A computer algorithm for reconstructing a scene from two projections",
  Nature 293:133–135, 1981. It recovers 3D structure from two perspective views with unknown relative placement, from
  eight or more correspondences, via what is now called the essential matrix. Source: DOI 10.1038/293133a0,
  https://www.nature.com/articles/293133a0.
- [F-3d07-02] [COMMON] Epipolar constraint: for calibrated rays x₁, x₂ of the same point, x₂ᵀ E x₁ = 0 with
  E = [t]× R. Each match confines its partner to a line in the other image. E has scale ambiguity, so t comes out
  only as a direction. Source: Hartley & Zisserman, ch. 9.
- [F-3d07-03] [VERIFIED] Hartley, "In defense of the eight-point algorithm", IEEE TPAMI 19(6), 1997. A "very simple
  normalization (translation and scaling) of the coordinates of the matched points" makes the eight-point algorithm
  perform comparably with the best iterative methods. Secondary summaries: points are shifted to zero mean and
  scaled to average distance √2. Source: https://www.cse.unr.edu/~bebis/CS485/Handouts/hartley.pdf.
- [F-3d07-04] [VERIFIED] Nistér, "An efficient solution to the five-point relative pose problem", IEEE TPAMI
  26(6):756–770, 2004 (CVPR 2003 version):
  - it computes a tenth-degree polynomial in closed form;
  - it is used inside a RANSAC-style hypothesise-and-test loop in real time;
  - calibrated five-point copes with planar scenes (at most a two-fold ambiguity), where uncalibrated methods "fail
    when faced with coplanar scene points".

  Source: https://www-users.cse.umn.edu/~hspark/CSci5980/nister.pdf.
- [F-3d07-05] [VERIFIED] The term "visual odometry": Nistér, Naroditsky & Bergen, CVPR 2004, pp. 652–659. Their
  system estimates the motion of "a stereo head or a single moving camera" in real time with low delay. They name
  "motion estimates from visual input alone" visual odometry, and note these can be combined with GPS, inertial sensors
  and wheel encoders. Source: https://mlanthology.org/cvpr/2004/nister2004cvpr-visual/.
- [F-3d07-06] [DERIVED] RANSAC trials N = log(1 − p)/log(1 − wˢ). With 50% inliers (w = 0.5) and 99% confidence:
  - eight-point (s = 8): N = log 0.01/log(1 − 1/256) ≈ 1177;
  - five-point (s = 5): N ≈ 146.

  Fewer points per sample means far fewer trials.
- [F-3d07-07] [COMMON] Monocular scale ambiguity: scaling the whole scene and the translation by the same factor
  gives identical images, so one camera recovers translation only up to scale. VINS-Mono's abstract notes "the lack
  of direct distance measurement" with a monocular camera. Sources: Hartley & Zisserman; F-3d07-10.
- [F-3d07-08] [COMMON] Pure rotation is degenerate for the essential matrix. With t = 0 there is no baseline: E = 0
  and depth cannot be triangulated. Image motion is then a homography that depends only on R. Practical systems check
  for low parallax before triangulating. Source: Hartley & Zisserman (homography for a rotating camera).
- [F-3d07-09] [VERIFIED] MSCKF (Mourikis & Roumeliotis, ICRA 2007) is an "Extended Kalman Filter (EKF)-based algorithm
  for real-time vision-aided inertial navigation" that does not require putting 3D feature positions in the state
  vector. Source: https://intra.ece.ucr.edu/~mourikis/papers/MourikisRoumeliotis-ICRA07.pdf (abstract via search
  snippets; the PDF did not download cleanly).
- [F-3d07-10] [VERIFIED] VINS-Mono (Qin, Li & Shen, IEEE T-RO 2018): a camera plus a low-cost IMU "forms the minimum
  sensor suite for metric six degrees-of-freedom (DOF) state estimation". It includes loop detection and a 4-DOF pose
  graph for global consistency. Source: https://arxiv.org/abs/1708.03852. Safe phrasing: "The IMU measures real
  accelerations in m/s², which pins down the scale a single camera cannot."
- [F-3d07-11] [VERIFIED] KITTI odometry benchmark:
  - 22 stereo sequences: 11 with ground truth (00–10) and 11 without (11–21), 39.2 km in total;
  - ground truth from a GPS/IMU (OXTS RT 3003 with RTK);
  - the metric "computes translational and rotational errors for all possible subsequences of length (100,...,800)
    meters", in percent (translation) and degrees per metre (rotation);
  - the 2012 paper chose this over end-point error because end-point error "depends strongly on the point in time
    where the error has been made".

  Sources: https://www.cvlibs.net/datasets/kitti/eval_odometry.php; Geiger et al. 2012 (F-3d04-10).
- [F-3d07-12] [VERIFIED] In the 2012 KITTI paper, the best baseline then tested (VISO2-S, stereo, no loop closure) had
  "an average translation error of 2.2% and an average rotation error of 0.016 deg/m". Source: Geiger et al. 2012.
  Safe phrasing: "Early stereo odometry on KITTI drifted about 2% of distance travelled; today's systems do better,
  but none drift zero." No current leaderboard numbers.
- [F-3d07-13] [DERIVED] The robot's lap (BIBLE): 3 m error / 200 m = 1.5%, the same order as KITTI-era odometry.
  At 2.2% the same lap would end 4.4 m off. (This compares a single lap with KITTI's segment average, so it is only
  an order-of-magnitude illustration.)
- [F-3d07-14] [VERIFIED] ORB (Rublee, Rabaud, Konolige & Bradski, ICCV 2011) is a binary descriptor based on BRIEF,
  rotation-invariant and noise-resistant, "at two orders of magnitude faster than SIFT, while performing as well in
  many situations". It was tested on a smartphone. Source: DOI 10.1109/ICCV.2011.6126544 (abstract via
  https://mlanthology.org/iccv/2011/rublee2011iccv-orb).

---

## DO NOT CLAIM

- A Velodyne HDL-64E spec without the variant: S3 is 903 nm, ~1.3 M pts/s single return, 120 m. Do not say "905 nm
  HDL-64E" or "2.2 M points/s" without "dual return".
- "Five of the six Urban Challenge finishers used Velodyne": not verified. Say only that the winner (Boss) and the
  runner-up (Junior) used it as a primary sensor.
- An iPhone LiDAR range from the iPhone 12 Pro release: Apple gave 5 m only for the iPad Pro (2020).
- Kinect v2 range "from Microsoft": no Microsoft page found. Attribute 0.5–4.5 m to Tölgyessy et al. 2021.
- The ZED 2 minimum range as a single number: Stereolabs pages disagree (0.2/0.3/0.4 m). Say "about 20 m maximum".
- A universal reprojection-error threshold: OpenCV gives none. "< 1 px" is MathWorks' rule of thumb; say whose.
- Exact Intel sub-pixel RMS numbers (0.08 px etc.): the BKM paper was not read directly.
- An Ames-room date as fact: sources split between 1934 and 1946.
- Any current leaderboard rank or score (Middlebury, KITTI, ETH3D). RAFT-Stereo's "first on Middlebury" was true when
  published; do not repeat it as current.
- That 1550 nm lidar is "eye-safe at any power", or that 905 nm is "unsafe": both are Class 1 when designed so.
- "Quaternions have no problems": they have the double cover, the need to normalise, and two incompatible conventions.
- "ICP finds the best alignment": it finds the nearest local minimum (Besl & McKay).
- That Umeyama "invented" the reflection fix alone: Arun et al. (1987) flagged the reflection case; Umeyama (1991)
  gave the complete treatment.
- MSCKF details beyond the abstract sentence; VO drift numbers other than KITTI's 2012 paper figure.
- Exact Kannala–Brandt volume/pages, or Zhang & Pless as "IROS 2004": not verified. Cite names and years only.

## Practical failure cases

Each line names the documented failure, then the item(s) holding the source and safe wording.

- **ToF in sunlight:** Azure Kinect unreliable in direct sun; outdoors NFOV usable only within 1.5 m (Tölgyessy et
  al. 2021, F-3d04-05). Structured-light Kinect does not work outdoors (Geiger et al. 2012, F-3d04-10). Tie-in: the
  west dock door's afternoon sun.
- **Active-sensor interference:** two Azure Kinects need ≥ 160 μs capture offsets (F-3d04-15); lidar–lidar
  interference measured by Kim et al. 2015 (F-3d04-15). Intel (a stereo vendor, so partisan) calls structured light
  "fragile since any external interference (from either sunlight or another structured-light device) will prevent
  you from getting any depth" (librealsense depth-from-stereo doc).
- **ToF multipath in corners and at edges:** pixels invalidated in corners and along edges, more during fast motion
  (Microsoft, F-3d04-06).
- **Dark surfaces:** OS1 range 90 m at 10% vs 170 m at 80% reflectivity (F-3d04-11); lidar ranging fell to 33% of
  nominal on ill-reflecting surfaces (Loetscher et al. 2023, F-3d04-14); Azure Kinect noisier on dark materials, and
  aluminium foil acted as a mirror (F-3d04-05).
- **Glass and mirrors:** lidar may return the glass, the object behind it, a mirrored ghost, or nothing. "Reflective
  surfaces present a persistent challenge for reliable 3D mapping and perception" (Zhao & Schwertfeger, 3DRef,
  arXiv 2403.06538, 2024).
- **Rain:** rain lowered return intensity and point count on a Velodyne VLP-16; pavement was least affected
  (Filgueira et al., Measurement 95:143–148, 2017). No wet-road numbers verified, so say only "rain and standing
  water reduce returns".
- **Stereo on blank, repeating, shiny surfaces:** F-3d03-13 (Intel docs and datasheet), F-3d03-04 (SGM outliers
  "due to low texture, reflections, noise").
- **Stereo blind band and minimum range:** F-3d03-09, F-3d03-10. A wider baseline is blinder up close.
- **Sub-pixel bias:** pixel-locking (F-3d03-16), a systematic error that averaging does not remove.
- **Stale intrinsics:** a resize, crop, zoom or refocus changes fx, fy, cx, cy (F-3d02-10 to -12). Too few views, or
  a pattern only in the image centre, gives wrong distortion (F-3d02-08).
- **Rolling shutter:** rows exposed at different times distort fast motion (F-3d02-13).
- **Frame and convention bugs:**
  - target and source swapped in a tf2 lookup (F-3d05-04); "hundreds of ways" to build a transform (F-3d05-05);
  - w-first vs w-last quaternions (F-3d05-11, -12);
  - compass bearing vs ENU yaw (F-3d05-01);
  - units: Mars Climate Orbiter (F-3d05-14).
- **Gimbal lock:** Apollo's warning at 70° and freeze at 85° (F-3d05-08).
- **ICP from a bad start, or in a corridor:** nearest local minimum (F-3d06-01); sliding in flat regions (F-3d06-07);
  degeneracy (F-3d06-08).
- **Lidar motion skew:** F-3d04-21, F-3d04-22.
- **Monocular VO:** no metric scale (F-3d07-07, -10); pure rotation gives no baseline (F-3d07-08); drift adds up
  (F-3d07-12).

---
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
