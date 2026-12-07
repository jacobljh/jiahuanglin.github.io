# Lesson 9 notes: replay, checks and leaks (argument chain; numbers come from the oracle, not from here)

Entry (S08-09): a production renderer obeys the contract once each convention is set and checked; nobody will look at a million frames.
How do we know, automatically and on every run, that the data is the data we meant, and that the exam is not scoring the data against itself?

## The chain
1. Looking fails. P(see a fault touching a fraction f in k looked-at frames) = 1 - (1-f)^k (an upper bound for an inspector: she always notices a corrupted frame she looks at).
   f = 10%, 1%, 0.1% x k = 20, 100, 1000. At a million frames and f = 0.1% a 100-frame spot check finds it 9.5% of the time. Looking is a debugger, not a detector -> the checks must be code on every frame.
2. A frame is a function of (code, config, seeds): the manifest row = 3 seeds + split + ped bit + two 64-bit FNV-1a digests (quantised pixels; quantised labels, masks, depth, range, ids) = 29 bytes vs 6,912 B of pixels.
   Two audits: integrity (re-hash stored frames, no render) and replay (re-render k rows from the manifest, compare). Catches drift, nondeterminism, stale cache (replay), edits/misordering after writing (integrity).
   Cannot catch a deterministic bug present at the first run (replay re-runs the same bug; integrity hashes what was written).
3. The contract as code: 8 per-frame invariants (pixels, ground-plane law + horizon, range law, label rule, mask vs instance map, gain/exposure, sky palette, noise law on a flat road patch) and
   batch checks (dup hash join, lineage join, binomial interval of pPed, pooled noise ratio). Tolerances from numerics (float32 spacing, integer rule, sampling law of a variance, PSF, 2-pixel-wide rule).
   False alarms measured on >= 5,000 clean frames of bbba and aaaa: 0.
4. The bench: 16 faults, 5 classes. For each fault x invariant the per-frame detection probability c; k95 = ln(0.05)/ln(1 - f c); the batch/audit checks have their own (global) probabilities.
   The canary (N = 160 training run, AUC on 240 fixed street frames; cost 240 labelled frames, once) and the exam (N = 1,600, 3 seeds) for what is left. Honest about the never.
5. Leaks: siblings (same scene stream, other look and sensor streams), random vs lineage split; 1-NN / 10-NN on a column edge profile vs the fixed detector: the gap grows with capacity.
   Seed reuse = identical frames (hash join finds it exactly). Barz & Denzler 2020 (CIFAR near-duplicates), Kapoor & Narayanan 2023 (leakage in ML-based science): numbers from FACTS only.
6. Exit: aaaa passes every invariant, the audit and the lineage split (its frames are what the pipeline says) and its detector misses 80% on the street (T.swap.aaaa). The canary is a regression test, not a quality measure.
   Only frames from the street can say how wrong. -> Lesson 10.

## Design decisions (and what the lab said)
* Factory under test = bbba (the exact-stage program of the seam). aaaa is the exit line.
* mask invariant: centroid comparison failed (clean disagreement up to 1.6 px because the instance map is one sample per pixel); containment with a 1-pixel slack on rows where the centre-ray silhouette is >= 2 pixels wide has 0 clean false alarms in 18,000 frames and sees a 1-pixel shift 96% of the time when it applies.
* noise invariant: per-frame z = 8 (heavy right tail: max z 5.8 at z=6 would have been marginal); pooled over a batch the ratio has sd 0.006 and a 3% law bias: the read-noise fault (invisible per frame) shows as 0.88.
* sky palette: warm and blue palettes of the look stage are almost swaps of each other: a red-blue swap of a blue sky lands on the warm palette: the per-frame sky check sees only a part of the swaps.
* kNN feature: column profile of |dI/du| (96 dims), sibling retrieval 53%; random split AUC .77 vs lineage .6 for the memorisers, detector ~equal on both.
