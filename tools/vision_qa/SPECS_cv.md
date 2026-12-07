# SPECS: Computer Vision, from the packing line up (lessons 03–18)

**What this file is for.** It gives each lesson's must-cover list, a widget idea, seeds for its In the field table,
its boundaries (what belongs to a neighbour), and what to do with the old lessons it absorbs. The JSON's
`thisStep`/`forces` are binding. This file is guidance: writers may improve on it and must say so in their report.
Lessons 01–02 are the exemplars (see the files).

**Absorbing old lessons.** For "absorb", read the old lesson. Keep what a beginner engineer needs. Push advanced
material into a one-paragraph "Names you'll hear" or "Road not taken", or drop it with a reason in the report.

---

## 03 · Neighbourhoods: filters, edges and templates
- **Failure:** "is the corner crushed?" is a question about shape. A single pixel cannot answer it, and per-pixel
  decisions flicker with noise.
- **Must cover:**
  - a neighbourhood and a weighted sum, with a 3×3 example worked by hand with small numbers;
  - box blur vs Gaussian. Averaging n pixels cuts noise by √n but blurs edges;
  - difference filters find edges (Sobel), and gradient magnitude and direction;
  - **edges ignore a uniform brightness change:** a constant cancels in a difference. That ties back to lessons
    01–02;
  - template matching for the shipping label;
  - normalised cross-correlation: what it tolerates (brightness, contrast) and what not (rotation, scale);
  - border handling (padding);
  - cost: k² multiplies per pixel, and separable Gaussian 2k;
  - one paragraph on the correlation-vs-convolution flip as a library gotcha;
  - **aliasing:** shrinking an image without blurring first makes moiré on the barcode. Blur, then downsample.
- **Widget:** the parcel image with a kernel selector (blur, Sobel x/y, magnitude, template score map). A noise
  slider makes per-pixel thresholds flicker. A rotation slider shows the template peak collapsing, which is the baton.
- **Field seeds:**
  - halos at the image border;
  - edges everywhere on corrugated cardboard (blur scale);
  - the template fails when the parcel rotates or sits at a different height;
  - full-resolution filtering is slow (downsample or use a pyramid);
  - JPEG blocking makes false edges.
- **Boundaries:** no corners or descriptors (04). Learned filters belong to 06 (only mention that they come later).
- **Absorb** old CV 02: stride and dilation go to 06; frequency intuition shrinks to the aliasing paragraph.

## 04 · Features that survive change
- **Failure:** the template match fails on a rotated or raised parcel.
- **Must cover:**
  - what makes a point findable again. Thought experiment: shift a small window. A flat area changes in no
    direction, an edge in one, a corner in both. Compute the change in two directions with small numbers; no
    matrices are needed;
  - a descriptor is a list of numbers summarising the patch after turning it to its dominant direction and size
    (SIFT idea). Binary descriptors are fast (ORB);
  - nearest-neighbour matching and the ratio test. Barcodes and corrugation repeat, so matches are ambiguous;
  - RANSAC: pick a few matches, fit a movement, count who agrees, repeat. Work the iteration formula with small
    numbers;
  - result: find the label at any angle and size, measure the parcel's rotation, align images;
  - when classical features still win in practice: alignment, measurement, calibration, debugging, little data,
    explainable;
  - one sentence: a flat label seen from another angle moves by a homography (8 numbers).
- **Widget:** a reference label and the parcel at a chosen rotation and scale. Detect corners, compute
  rotation-invariant descriptors, match them, fit a similarity transform with RANSAC. Main slider: rotation or outlier
  share. Readouts: matches, inliers, recovered angle. Open on the template failing at about 40°.
- **Field seeds:**
  - ambiguous matches on repeating patterns;
  - too few corners on plain surfaces;
  - motion blur kills corners;
  - the RANSAC threshold in pixels;
  - speed (SIFT vs ORB).
- **Boundaries:** pose from matches and the epipolar constraint belong to 3D lesson 07. Point there, do not teach it.
- **Absorb** old CV 03.

## 05 · Learning from examples
- **Failure:** damage has no rule.
- **Must cover:**
  - a model is a function with knobs;
  - a tiny model on 2 features (e.g. edge density and dark-blob area) with a straight boundary (logistic regression);
  - a loss that punishes confident wrong answers;
  - training as walking downhill on the error (the gradient as "which way is downhill", with a picture);
  - why three splits (train / validation / test);
  - overfitting vs underfitting (a model that memorises);
  - **shortcut learning:** all the damaged training photos came from the old belt, so the model learned belt
    brightness. Show it, and show how to test for it (hold out a condition, check what the model uses,
    counterfactual edits);
  - training–serving skew (a feature computed differently in production).
- **Widget:**
  - a scatter of seeded packline parcels in feature space, and a trainable classifier;
  - main slider: model flexibility (or training steps), with train vs validation accuracy;
  - a toggle adds the "belt brightness" feature to expose the shortcut.
- **Field seeds:**
  - great validation, bad production;
  - the loss does not go down (learning rate);
  - features differ between training and serving;
  - imbalance (a pointer to 07/08).
- **Boundaries:** no CNNs (06). Label quality and leakage get a full treatment in 07. Accuracy only here (say it
  lies, and that 08 fixes it).
- **Absorb** the simple parts of old 07 §1 and old 08 §1–2 (sigmoid/softmax turn a score into a probability;
  cross-entropy).

## 06 · Why convolutional networks work
- **Failure:** raw pixels need too many examples.
- **Must cover:**
  - count the inputs and weights of a fully connected layer on 160×120 images;
  - **weight sharing:** lesson 03's filters made learnable. A dent detector fires anywhere. Compute the parameter
    savings;
  - why a nonlinearity (two linear layers collapse into one);
  - stacking and stride grow the receptive field: RF = 1 + 2L for 3×3 layers, plus what stride does;
  - the output-size formula out = (in + 2p − k)/s + 1, with one worked example;
  - what layers learn (edges → textures → parts);
  - skip connections in one paragraph;
  - **transfer learning** (FACTS: ImageNet): freeze vs fine-tune, how few images suffice;
  - normalisation must match pretraining.
- **Widget:** a tiny deterministic CNN on the parcel image (hand-set first-layer edge filters; a second layer
  combines them into a dent detector). Main slider: dent position. The activation map moves with it and the pooled
  score stays the same. A layers slider grows the receptive-field box.
- **Field seeds:**
  - pretrained weights with the wrong normalisation or BGR;
  - small defects vanish after downsampling;
  - overfitting with few images (freeze more);
  - padding artefacts;
  - texture bias.
- **Boundaries:** transformers belong to 13, detection heads to 09. Depthwise separable convolution goes to 17.
- **Absorb** old 06. FPN goes to 09.

## 07 · Data is the product
- **Failure:** 99% on test, but most damaged parcels missed in week one. Diagnose it, cause by cause:
  1. **leakage:** consecutive frames of one parcel land in both train and test, so split by parcel, day and camera;
  2. **label definition:** crushed vs scuffed. Write a guide with examples, and measure agreement (percent agreement
     vs chance-corrected kappa, with small numbers);
  3. **imbalance:** 0.5% damaged (resampling and weighting; a preview of 08);
  4. **coverage:** the test set had no night shift and no new box type, so slice by condition;
  5. **label noise** even in famous datasets (FACTS).
- **Must also cover:**
  - augmentation that keeps the label true (flips and rotations are fine for parcels; colour jitter can erase a wet
    stain);
  - hunting hard cases (low-confidence or disputed frames get labelled first);
  - the data loop;
  - a short "training recipe defaults" rules box: overfit one batch first, check the labels you train on, etc.
- **Widget:** a simulated dataset of seeded frames (parcel id, day, shift, damage). Choose a split strategy (random
  frames / by parcel / by day) and watch the reported test score diverge from next week's real score. Main slider:
  near-duplicate share or label noise.
- **Field seeds:**
  - the test score far above production;
  - inconsistent on borderline cases;
  - drops on the night shift;
  - improvement stalls (noise ceiling);
  - augmentation hurt.
- **Boundaries:** metrics belong to 08, monitoring to 18, synthetic data to 16.
- **Absorb** old 07 (domain adaptation goes to 16/18; the optimiser recipe shrinks to the rules box).

## 08 · Is it good enough? Metrics and thresholds
- **Must cover:**
  - a confusion matrix at warehouse numbers (2,400/h, 0.5%, so 12 damaged per hour);
  - the accuracy trap;
  - precision and recall in plain words;
  - the threshold dial and the PR curve;
  - **choosing a threshold by cost:** cost/h = misses × $25 + false alarms × $0.50, with the optimum computed. Add a
    capacity limit (packers can check N per hour);
  - F1 in one line;
  - ROC looks great under imbalance, PR does not;
  - calibration: does 0.9 mean 90%? (reliability diagram, temperature scaling in one sentence);
  - report numbers per slice;
  - **uncertainty with few positives:** 12 damaged per hour means hours of data before recall is known. Give a
    rough ± with a stated method.
- **Widget:** seeded score distributions for OK and damaged parcels. Main slider: threshold. Live confusion matrix,
  precision, recall, cost per hour, and the PR curve with the current point. Opens on "never damaged = 99.5%
  accurate".
- **Field seeds:**
  - high AUC but packers drowning in alarms;
  - recall measured on 20 positives;
  - a threshold not re-tuned after retraining;
  - the average hides a slice failure.
- **Boundaries:** mAP belongs to 09, drift to 18.
- **Absorb** old 08 (open-set goes to 12; fine-grained and long-tail get one sentence each) and old 19 §1.

## 09 · Where and how many: detection
- **Must cover:**
  - output = a list of (box, class, score);
  - box formats; IoU worked by hand;
  - dense prediction: each location predicts "an object centred here, this big", so there are duplicates;
  - NMS step by step;
  - score and NMS thresholds;
  - **evaluation:** match at IoU ≥ 0.5, the precision–recall curve over the score ranking gives AP, then mAP. COCO's
    AP@[.5:.95] in one sentence;
  - **practice:**
    - small objects (pixels per object, input resolution, feature pyramids in one paragraph);
    - crowded touching items (NMS kills neighbours);
    - box labelling consistency;
    - count accuracy vs mAP: the warehouse cares about the count per tote;
    - "most locations are background" (focal loss in one paragraph);
  - "Names you'll hear": two-stage vs one-stage, the YOLO family, DETR (set prediction, no NMS).
- **Widget:** a tote from packline with ground-truth boxes, and seeded detector candidates (duplicates, jitter,
  false positives). Step through NMS. Main slider: NMS IoU threshold. Readouts: kept boxes, count vs truth,
  precision/recall at IoU 0.5, AP. Opens with duplicates (wrong count).
- **Field seeds:**
  - double counts;
  - merged neighbours;
  - missed small items;
  - jittery boxes;
  - mAP up while the count gets worse;
  - new item types not detected (a pointer to 15).
- **Absorb** old 09 (anchors simplified to "each location predicts a box relative to itself"; log-scale offsets in
  one paragraph).

## 10 · Exactly which pixels: segmentation
- **Must cover:**
  - why boxes fall short (tear area, label coverage, touching items);
  - per-pixel labels: semantic vs instance vs panoptic (one picture);
  - **encoder–decoder:** shrink to understand, grow back to place, skip connections carry fine detail (the U-Net
    idea). Show a stride-8 map losing a thin tear;
  - mask IoU and Dice;
  - **boundary errors dominate small objects:** a 1-px boundary error on a 10-px tear, computed;
  - pixel imbalance;
  - **masks → measurements:** 0.625 mm per px gives 0.39 mm² per pixel. Note that a taller parcel is closer to the
    camera, so mm per px changes (a pointer to the 3D track);
  - labelling cost and promptable segmentation (SAM: click → mask, a human reviews);
  - instance masks = detection plus a mask head (one paragraph).
- **Widget:** a torn parcel with its GT mask. A simulated network output at output stride 1–16, with and without a
  skip/refinement. Main slider: output stride. Readouts: IoU, Dice, area error in mm². Opens at stride 16 without
  skips.
- **Field seeds:**
  - blobby masks;
  - small defects missed;
  - biased area;
  - inconsistent polygons;
  - SAM masks need review.
- **Absorb** old 10.

## 11 · The same thing over time: tracking
- **Must cover:**
  - why per-frame counting overcounts;
  - tracking by detection: predict → match → update;
  - **the belt gives the motion model:** 0.5 m/s at 30 fps = 16.7 mm = 26.7 px per frame at full resolution; at
    5 fps, 100 mm;
  - match by IoU or distance: greedy vs optimal (the Hungarian algorithm in one paragraph);
  - track birth and death rules (confirm after k hits, drop after m misses);
  - count on line crossing;
  - decide from several frames (vote or average). Compute how false alarms fall under an independence assumption,
    and say why the assumption is optimistic;
  - Kalman intuition (blend prediction and measurement by how much you trust each);
  - occlusion by a packer's hand;
  - metrics: ID switches, count error (MOTA/IDF1 named in one sentence);
  - optical flow as pixel motion, for when there is no detector (one paragraph, with the aperture problem picture);
  - "Names you'll hear": keypoints and pose (heatmaps) in one paragraph.
- **Widget:** a belt sequence of parcels with noisy detections. Main slider: frame rate 5–30 fps; ID switches and
  count error rise at low fps. Toggles: IoU vs centre distance, confirm hits. Opens with tracking off (overcount).
- **Field seeds:**
  - counts too high (fragmented tracks);
  - counts too low (merged tracks);
  - IDs swap when items touch;
  - lag from the confirmation hits;
  - works at 30 fps, fails at 10.
- **Absorb** old 11 (pose metrics PCK/OKS dropped, with a reason) and old 16 (3D conv and temporal fusion get one
  paragraph; streaming latency goes to 17).

## 12 · Which one is it: embeddings and retrieval
- **Must cover:**
  - why a 10,000-way classifier breaks with 50 new SKUs a week;
  - an embedding = image → vector, distance = difference (a 2D picture);
  - a gallery of reference photos; nearest neighbour; the "unknown" threshold (open set);
  - training: pull same-product pairs together, push others apart (contrastive or triplet, margin);
  - hard negatives (same box, other flavour);
  - normalise and use cosine similarity;
  - **scale:** 10k × 20 photos = 200k vectors. Exhaustive search cost vs approximate nearest neighbour (the recall vs
    speed trade-off);
  - recall@1 and recall@5;
  - choosing the threshold (false accept vs false reject);
  - add a product = add photos;
  - **gotcha:** a new model version means re-embedding the whole gallery;
  - the same machinery does duplicate detection and re-identification (link to 11).
- **Widget:** a 2D embedding toy over seeded SKUs. A query, its neighbours, the unknown radius. Main slider:
  threshold, margin, or training steps. Readouts: recall@1, unknown rate, false accept.
- **Field seeds:**
  - look-alike SKUs;
  - a new product rejected as unknown;
  - recall drops after a model update (stale gallery);
  - slow search;
  - studio gallery photos vs line lighting.
- **Absorb** old 12.

## 13 · Bigger backbones: transformers and pretraining
- **Must cover:**
  - labels are the bottleneck, so we want big pretrained models;
  - a CNN's built-in assumptions help with little data and cap what it gains from a lot;
  - **patches as tokens:** 224/16 = 14 → 196 tokens; 1280×960 at 16 px → 4,800;
  - attention as "each patch scores every other and takes a weighted average", with a tiny numeric example of 3
    patches;
  - **cost grows with tokens²:** compute 196² vs 4,800²;
  - position must be added;
  - the data regime (FACTS: ViT, DeiT);
  - choose a backbone by latency and data;
  - fine-tune vs linear probe;
  - resolution changes the token count;
  - windowed attention (Swin) and modern CNNs (ConvNeXt) in a names paragraph;
  - patch size vs defect size: 16 px = 10 mm here.
- **Widget:** a patch attention explorer on the parcel image (deterministic features, softmax). Main slider: patch
  size, with token count and a cost readout. A query-patch selector shows the attention weights.
- **Field seeds:**
  - out of memory at high resolution;
  - a ViT fine-tuned on 500 images overfits;
  - small defects lost inside big patches;
  - position embeddings when the resolution changes;
  - edge latency.
- **Absorb** old 13.

## 14 · Learning without labels: self-supervision
- **Must cover:**
  - a task invented from the data;
  - contrastive: two augmented crops of one frame should agree, other frames should differ. Reuse 12's machinery,
    with labels coming from the augmentation;
  - **collapse:** "everything the same vector" also agrees. How negatives or other tricks prevent it, and how to
    detect it (the spread of the embeddings);
  - masked autoencoding (hide 75%, reconstruct; FACTS);
  - **augmentations decide what the model ignores:** colour jitter teaches it to ignore colour, which is bad for wet
    stains;
  - evaluate with a linear probe or k-NN on a few labels;
  - recipe: pretrain on your own footage (curate and deduplicate the empty-belt frames), then fine-tune with few
    labels;
  - when to just use a public foundation model instead (FACTS: DINOv2).
- **Widget:** seeded 2D embeddings under contrastive training. Main slider: repulsion weight (0 → collapse).
  Second control: labels per class for a k-NN probe. Readouts: spread, few-label accuracy.
- **Field seeds:**
  - features blind to the defect;
  - the loss falls but embeddings are identical;
  - pretraining dominated by empty-belt frames;
  - unstable few-label results (use several seeds).
- **Absorb** old 14.

## 15 · Asking in words: vision-language models
- **Must cover:**
  - **CLIP:** two encoders, matching pairs pulled together. Show the batch similarity matrix (a tiny 3×3 example);
  - a zero-shot classifier from text prompts;
  - prompt sensitivity and ensembling;
  - open-vocabulary detection;
  - VLMs (image encoder → projector → LLM);
  - **uses:** pre-labelling with human checks, auditing a sample of decisions, searching footage by text, rare
    questions;
  - **weaknesses:** hallucination, counting, typographic attacks (a printed "OK" sticker; a security note),
    latency/cost too high at 30 fps (so run offline or on a sample);
  - you still need a small labelled test set.
- **Widget:** a CLIP-style toy. Seeded embeddings for frames and prompts in a shared space, a softmax over prompts.
  Main slider: temperature, or a prompt-set selector. Readouts: zero-shot accuracy and its swing with wording.
- **Field seeds:**
  - poor on warehouse-specific defects (few-shot or a probe on CLIP features);
  - answers change with wording;
  - invented items (verify with the detector);
  - too slow;
  - fooled by printed text.
- **Absorb** old 15.

## 16 · Making and repairing pictures
- **Must cover:**
  - the average image is a blur, so we need sampling;
  - **diffusion intuition:** add noise step by step, learn to remove a little, run it backwards from noise.
    Conditioning on text or class;
  - GAN and VAE in a names paragraph;
  - **synthetic rare cases:** benefits; risks (is the label true? domain gap, learning generator artefacts); always
    validate on real footage. Link to the Synthetic Vision track
    (`../synthetic_vision/01_free_labels_and_the_wall.html`);
  - restoration as an inverse problem (known blur and noise);
  - fidelity vs plausibility (perception–distortion);
  - **hallucinated detail:** super-resolution can invent barcode bars. Never inspect restored pixels as evidence;
    keep the raw. Fix capture first (02);
  - metrics: PSNR vs perceptual metrics, and FID for generators.
- **Widget:** a degraded barcode strip from packline. Main slider: noise level. Two restorers: a plain blur, and a
  strong prior that snaps to plausible barcodes and starts inventing wrong bars at high noise. Readouts: PSNR, bars
  right, bars invented.
- **Field seeds:**
  - a model trained on synthetic data fails on real;
  - generated labels are wrong;
  - super-resolved digits are wrong;
  - the denoiser erases real fine scratches;
  - FID improves while the downstream task does not.
- **Absorb** old 17 and the rest of old 18.

## 17 · Fitting the budget: speed and deployment
- **Must cover:**
  - a 33 ms budget per frame;
  - a latency table by stage (illustrative numbers for our system, labelled as such);
  - throughput vs latency;
  - **pipelining:** throughput = 1 / slowest stage;
  - batching (helps throughput, hurts latency; one camera at 30 fps means batch 1);
  - **the knobs in order of price:**
    1. input resolution and region-of-interest crop. Compute scales with pixels, but defects need pixels: the
       lesson 02 minimum;
    2. a smaller backbone or distillation;
    3. INT8 (4× smaller weights; check accuracy per slice);
    4. pruning;
  - p99 vs mean. Frames over 33 ms get dropped;
  - queue growth (Little's law);
  - measure on the target device: warm-up, thermal throttling, CPU preprocessing;
  - **edge vs cloud:** bandwidth of raw 1280×960 at 30 fps (compute it), privacy, the network round trip;
  - edge-module specs from FACTS only;
  - depthwise separable convolution in one paragraph.
- **Widget:** a deterministic pipeline simulator. Main slider: input resolution. Also backbone size, INT8,
  pipelining, batch. Readouts: mean and p99 latency, fps, dropped frames, small-defect recall (from a stated table).
  Opens at 5 fps.
- **Field seeds:**
  - fast in the benchmark, slow on the line (decode and preprocessing);
  - p99 spikes;
  - INT8 broke a slice (unrepresentative calibration data);
  - accuracy dropped after a resize;
  - the queue grows over time.
- **Absorb** old 19 §2–3 and old 16's streaming part.

## 18 · Keeping it right: monitoring and the whole system
- **Must cover:**
  - **drift types:** input (new boxes, dust, lights), concept (the damage policy changes), label/prior shift (the
    rainy season raises the damage rate);
  - **unlabelled signals:**
    - input stats (brightness, a sharpness/blur measure);
    - the score distribution (PSI or KS, in plain words);
    - the unknown rate;
    - model disagreement;
  - **labelled signals:** a review queue mixing a random sample with low-confidence frames; weekly precision/recall
    with uncertainty;
  - **feedback loops:** if only flagged items get checked, recall is invisible, so always keep a random sample;
  - **rollout:** shadow mode, canary, rollback; version model + threshold + calibration + gallery together;
  - physical maintenance (a lens-cleaning schedule, a reference target to check the lights);
  - privacy (faces of workers: blur, retention, purpose; GDPR from FACTS);
  - **the system checklist:** walk the pipe light → sensor → pixels → model → decision → action, naming the lesson
    for each joint (a recap of the track, as a table);
  - the hand-off to 3D.
- **Widget:** a 12-week monitoring simulation with events (new supplier in week 4, dust building up, night shift
  from week 8). Monitors: brightness, sharpness, PSI, unknown rate, sampled precision. Main slider: week. Toggles:
  lens cleaning, retrain at week N, alert threshold. Readouts: false-alarm rate, alerts fired, detection delay. Opens
  at week 12 with false alarms tripled.
- **Field seeds:**
  - false alarms creeping up (dust: the sharpness monitor);
  - a Monday score jump (new supplier);
  - recall unknown (sample audits);
  - a retrained model worse on old slices (regression suite);
  - feedback loops.
- **Absorb** old 19 §1.5, §4 and §5.
