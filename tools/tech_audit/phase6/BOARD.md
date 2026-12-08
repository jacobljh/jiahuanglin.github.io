# Phase 6 board: OS, Networking, Security & Cryptography (2026-12-07)

User request: "let's do those" (OS + networking; security and cryptography). English tech tracks, forced chains,
first principles, educational. Subagents opus/high; coordinator instructs, coordinates, reviews. Machine rule in every
brief; at most ~6 concurrent agents (rate-limit lessons).

## Plan
1. Three architects in parallel (os_qa, net_qa, sec_qa): FACTS, lessons.json, BIBLE, WRITER/REVIEW briefs, toy,
   exemplars 01 + one mid-chain, index. Coordinator reviews each design.
2. Writers in disjoint groups of 3–4 (≤6 concurrent across tracks).
3. Reviewers recompute every number with their own scripts; capstones written after review with the change list.
4. Integration: master index (Systems path: OS → Networking → Security → Data-Intensive …), banners, EPUB volumes,
   cross-links between the three and from existing tracks, verify_track, linkcheck (heavy-run).
5. Commit + push only when the user asks.

## Log
- 2026-12-07 late: brief written (ARCHITECT_BRIEF.md); three architects launched.
- Security architect done: 18 lessons (reordered: passwords/people after E2E; least privilege before the web), FACTS
  48 V / 4 ~ / 3 CNV, sec_lab.js (38/38 node test), exemplars 01 + 06 pass verify_track (except links to unwritten).
  Rulings 1–8 in tools/sec_qa/WRITER_FLAGS.md. Writers launched: G1 02–05, G2 07–10 (+ PQ paragraph in 06), G3 11/12/16,
  G4 13/14/15/17. 18 capstone after review. (OS + Networking architects still running; 6 agents live.)
- OS architect done: 18 lessons, FACTS 48 V / 12 ~ / 0 CNV, os_lab.js (28/28), exemplars 01 + 06 pass. Rulings in tools/os_qa/WRITER_FLAGS.md. OS writers queued (G1 02–05 launched first; G2 07–10, G3 11–14, G4 15–17 as slots free).
- Networking architect done: 17 lessons, FACTS 53 V / 3 ~ / 5 CNV, netsim.js (test passes), exemplars 01 + 10. Accent clash with security (#0f766e both) → networking indigo #4338ca. Rulings in tools/net_qa/WRITER_FLAGS.md. Net writer A 02–05 launched; queue: OS G2 07–10, G3 11–14, G4 15–17; net B 06–09, C 11–13, D 14–16.
- Security G4 (13/14/15/17) done; checks OK; spec changes flagged (14 teaches 2^b for re-randomised layout + leak toggle; 17 seed 1 fixed in advance; Spectre prose only). Red-line grep clean. OS G2 07–10 launched.
- Security 01–17 written (G1 02–05, G2 07–10 + PQ paragraph in 06, G3 11/12/16, G4 13/14/15/17); verify_track: only 18
  missing. Coordinator: .evil → .test (12, 16). Venona kept (CIA-hosted NSA–CIA volume, [V]). OS G3 11–14 and net C
  11–13 launched; security reviewers wait for a free slot (writing first).
- OS G1 02–05 done (verify 0/0). Seam 03→04 reworded by coordinator. OS G4 15–17 launched. Queue: net D 14–16, then reviewers (security first).
- Net A 02–05 done (verify 0/0; 03 keeps one widget with modes; CRC-32 not claimed for Ethernet). Net D 14–16 launched: all writers now launched.
- OS G3 11–14 done (11 hybrid corrected 23.8% → 46.7%; livelock collapse modelled; 12 open costs 9 reads). Security reviewer R1 02–05 launched.
- Net C 11–13 done (verify pass; Vegas vs Reno 4.3 vs 15.7 measured 5–30 s; NAT 2,764 hosts). Security reviewer R2 07–10 launched.
- OS G4 15–17 done (16 coherence model + spinlock scenarios; 17 nested walk + huge pages). Security reviewer R3 11/12/16 launched. Running: OS G2, net B, net D, sec R1, R2, R3.
- OS G2 07–10 done (lower-median run rule, futex 3-state lock). OS 01–17 written; verify: only 18 missing. Security reviewer R4 13/14/15/17 launched. OS reviewers next.
- Net B 06–09 done; 09 uses its own flow simulator (netsim window-update quirk), accepted. OS reviewer O1 02–05 launched.
- Sec R3 11/12/16 done (2 real errors in 12 fixed, one caused by my .test rename). OS reviewer O2 07–10 launched.
- Sec R1 02–05 done (wording only). OS reviewer O3 11–14 launched.
- Sec R2 07–10 done. OS reviewer O4 15–17 launched.
- Sec R4 done → security 02–17 all reviewed. Security capstone 18 writer launched.
- OS O1 02–05 done. Net reviewer N1 02–05 launched.
- Net D 14–16 done (14 explicit round model, 74 objects: 8,582/2,452/1,502 ms; 15 means over 20 seeds 16.2 vs 1.9 ms; 16 distance-based origin). Networking 01–16 written. Net reviewer N2 06–09 launched.
- OS O3 11–14 done (two number errors fixed). Net reviewer N3 11–13 launched.
- OS O2 07–10 done. Net reviewer N4 14–16 launched.
- OS O4 15–17 done → OS 02–17 all reviewed. OS capstone 18 writer launched. Catalog: three cards added at the head of the Systems path (9 tracks), counts 83 tracks / ~1,750 lessons.

## 2026-12-08 00:50 — inbound links
- 20 existing lessons got one inbound paragraph each (script `$CLAUDE_JOB_DIR/tmp/inb6.py`, backups in `tmp/inb6/`): llm_serving 04; cpp 04/17/18/19; kubernetes 01/06/07/12; data_intensive_systems 03/15; system_design 02/05/case_26/case_41; go 08; system_ml 03; rust 01/19; ml_math 14 (Chinese). All 25 targets exist; key terms checked in each target.
- Cross-links among the 3 new tracks (24 unlinked "X track" mentions, mostly networking 08/12–15 → security 09, security 13–17 → OS): deferred until networking reviews N1–N4 and the capstones finish, so no concurrent edits.

## 2026-12-08 00:55 — reviews
- Net N1 (02–05), N3 (11–13), N4 (14–16) done; details + CAPSTONE lines in tools/net_qa/WRITER_FLAGS.md. Sec capstone 18 written (44.9 KB, verify 0/0); capstone reviewer launched.
- Gap found: the six architect exemplars (OS 01/06, net 01/10, sec 01/06) were never independently reviewed. Brief `EXEMPLAR_REVIEW_BRIEF.md`; three exemplar reviewers launched (one per track).

## 2026-12-08 01:05 — net reviews done, net capstone launched, cross-links
- Net N2 (06–09) done (flags in net WRITER_FLAGS). All net 02–09, 11–16 reviewed. Net capstone 17 writer launched (brief inline: DNS first line, one RTT convention, RULING 3/5, migration resets cwnd).
- Cross-links among the three tracks: 24 edits in 13 lessons (script tmp/xl6.py, backups tmp/xl6/). Three promises were untrue and got reworded instead of linked: net 08 "how ISNs are randomised … security track's subject" (security never teaches ISNs → links sec 01/05 for what an off-path forger can do), net 12 DNS trust (no DNSSEC in security → certificates, sec 08), net 13 "security track treats filtering" (→ least privilege, sec 15). sec 13 "the stack itself … OS track" dropped (OS never covers the stack). Gate PASS on all edited pages (OS 17 only: link to unwritten 18).
- Still to cross-link after their agents finish: sec 18 (mentions OS/Networking tracks), OS 18, net 17.
- Note: verify_track's <dir> is relative to all_lessons/ (e.g. `networking`).

## 2026-12-08 ~01:40 — capstones
- Security: all 18 reviewed (exemplars 01/06 + capstone 18 incl. 01-ladder consistency). Track PASS 0/0. sec 18 links OS + Networking indexes.
- Networking: all 17 reviewed (exemplars 01/10: 8.7 is a lockstep artefact, swings 0.3–10 → 10/11/14 reworded; capstone 17 reviewed, 42.5 KB). Track PASS 0/0. Coordinator fixes: 13 "cold lookup 95 ms" → new name under com; 09 "Of the three…"; 14 "across a continent" → intercontinental.
- OS: exemplars 01/06 reviewed (ten instructions; index fixed); capstone 18 written (52.0 KB, at the warn line); OS 14's last two over-strong fsync sentences softened by coordinator. Capstone reviewer running (net-zero size brief).
- Remaining: OS 18 review → linkcheck (heavy-run) → EPUB os-networking + security (heavy-run) + validate → shot.js spot screenshots → memory/BOARD → wait for the user's commit request.

## 2026-12-08 ~02:00 — DONE (uncommitted)
- OS 18 reviewed (51,995 B, no number wrong). All 53 lessons carry reviewed:v1. verify_track PASS 0/0 on all three tracks.
- linkcheck (heavy-run): 2367 files, 0 broken links. EPUB (heavy-run, --jobs 2): os-networking 35 lessons 2.5 MB, security 18 lessons 1.9 MB; validate ok; manifest 57 volumes (dist/ untracked, not committed).
- shot.js: OS 18 / net 17 / sec 18 / net index at 1280 + 390, sec 18 dark: no overflow, look right.
- Commit when asked: three track folders, three kits, tools/tech_audit/phase6, catalog + homepage, path-banner hunks on systems indexes, 20 inbound-link lessons, my volumes.py hunk only (not the CV hunk), not dist/, not tools/epub/transform.py, not tools/vision_qa/BOARD.md.
