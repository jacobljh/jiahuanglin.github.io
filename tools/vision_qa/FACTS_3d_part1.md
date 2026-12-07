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
