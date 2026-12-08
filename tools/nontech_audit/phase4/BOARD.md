# Phase 4 board — 《医学的逻辑》 + 《战争的逻辑》 (started 2026-12-07)

User: "let's do the clean up and E-books / let's do those two new tracks … apply linearized thinking, think from first
principles, this is for educational purpose"; then "instruct, coordinate and review a bunch of parallel subagents
(opus 5.5 high) to do the class implementation work" → writers/reviewers run with model opus, effort high.

- Cleanup: *_next staging folders deleted (live had everything + theme/link fixes); cm/crim lessons.json "dir" → live.
- EPUB: full rebuild via heavy lock, 52 volumes, validate all ok; dist/ untracked. Pre-existing: llm-from-scratch 43/44,
  reinforcement-learning-2 12/13 canvases rendered.
- Architects launched (brief phase4/ARCHITECT_BRIEF.md §8.6 medicine, §8.7 war).
- War architect done: 16 lessons, REPORT saved with coordinator decisions (Kargil kept procedural; UCDP release labels;
  no top-up research; badges allowed on empirical claims). Writers G1 02–04, G2 05–07, G3 08–11, G4 12–15 launched (opus/high).
- Medicine architect done: 19 lessons (8 parts); REPORT saved with decisions (no 3rd research pass; NICE hedged; placement
  between biology and psychology). Writers G1 01/02/04, G2 05–08, G3 09–11, G4 12–14, G5 15–18 launched (opus/high).
- Running: 9 writers (war 4 + medicine 5).
- War writers all done; reviewers R1 00–04, R2 05–07, R3 08–11, R4 12–14 launched (opus/high); finale 15 reviewed last.
- War R2 (05–07) done: verify 0/0, reviewed:v2. Open point sent to R1: 04's prose must state the clamped commitment
  condition (tomorrow's share max(0, p1 − cA); war only if p0 − cA > 1 − δ) that 04's widget computes and 05 cites.
- War R1 (00–04) done: all reviewed:v2, verify 0/0; 04 prose now states the clamp side condition; W00 widget clamped
  (Δ 0.2 → 83.3%), BIBLE §5 updated; rulings in war_qa/briefs/WRITER_FLAGS.md.
- War R4 (12–14) done: reviewed:v2, verify 0/0; 13 widget hint fixed (total pressure not monotone in α); 14 keeps the
  UCDP two-release case (both [V]); unverified asides removed. No open decisions.
- War R3 (08–11) done: reviewed:v2, verify 0/0 (+1 accepted 以色列 warning); model bugs fixed in 08 (first-strike
  follower rule) and 09 (provocation accounting; self-check 2 rewritten, entrapment peak 15.6%); 10 clamp explicit.
- War finale reviewer R5 (15) launched (opus/high) with the list of review changes 15 must agree with.
- War integrated in master index (card after law in 通识 E; PATHS updated; war index rebuilt; 16 lessons synced).
  sync_master_lists can't fill an empty lesson-list (regex needs a line) — seed with a placeholder line first.
- Medicine writers G1, G3, G4, G5 done (flags + rulings in med_qa/briefs/WRITER_FLAGS.md); G2 (05–08) running.
- War finale R5 done: 15 reviewed:v2, verify 0/0; fixed W00 dispute count, 算错 as a relaxation not a 4th cause, law 20
  link wording. **War: all 16 reviewed; verify 0 errors (1 accepted 以色列 warning).**
- War integration: theme injected, path banners re-run (69), EPUB volume "war" (社会如何运转 #5; world-regions → #6).
  Link integrator agent launched for the 20 inbound links (law/politics/economics/regimes/history/religion/antifragile/
  world_regions/psychology/reconnaissance → war).
- war + medicine added to sibling lists of law/econ/regimes/rel/psy/bio/energy/crim kits (text insert, formats kept).
- Medicine card added after biology in 通识 C (PATHS updated); lesson list to sync once 08 exists.
- Medicine reviewers MA 00–04, MC 09–11, MD 12–14, ME 15–17 launched (opus/high); MB 05–08 after G2; finale 18 last.
- Medicine G2 (05–08) done → all 19 lessons written. Kit fixes: med/war verify sibOf longest-name-first; p.ascii CSS
  in medicine/style.css (explicit <br> rule). ME (15–17) done, reviewed:v2, 0/0; ProtecT "randomised" kept (FACTS noted).
- Medicine MA (00–04) done, reviewed:v2, 0/0 (Rush/Lind/MRC/Franklin overclaims cut; ASCOT clause; p.ascii <br>).
- Medicine index built + synced (19), theme injected, banners 70; master meta 79 tracks.
- Medicine MC (09–11) done, reviewed:v2, 0/0. 11 model fixed (exact per-step hazard: 33.4 → 33.7, 213‰ → 208‰; w11.js
  and spec_check2 now stale, review_mc_11.js is canonical). 10 keeps a plain "benefit real, not same order as harms"
  statement. Coordinator fixed 16's "背景死亡率" (clashed with 11's term) → FACTS Gompertz wording.
- War inbound links: 18 links in 15 source lessons (law 12/19/20, politics 03/11×3, economics 10×2, regimes 02/06×2,
  history 16×2, religion 04/17, antifragile 06, world_regions 05, psychology 06, reconnaissance 12); world_qa verify
  given war as a sibling; all kit verifiers back to baseline, linkcheck 0 broken.
- Medicine MD (12–14) done, reviewed:v2, 0/0; W14 point/verdict colour bugs fixed; first-ever claims removed.
- Medicine MB (05–08) done, reviewed:v2, 0/0. Finale reviewer MF (18) launched with the list of review changes.
- Medicine inbound links: 17 links in 16 source lessons (biology 16/17×2, psychology 02/07/10/25×2/26, crim 01,
  antifragile 05, economics 01/09, politics 02, beverages 02, drinks 17, training 13); beverages verify given medicine
  as a sibling (02 back to 《》). All touched verifiers 0/0, linkcheck 0 broken.
- Medicine finale MF (18) done, reviewed:v2, 0/0 (recap table re-synced to 00–17; E-value wording; widget decimals).
  **Medicine: all 19 reviewed.**
- Final checks: all kit verifiers 0 errors (war 1 accepted warning, rel 2 old 正信 warnings); linkcheck 0 broken outside
  the untracked computer_vision*_new drafts (another session's); EPUB --all via lock: 54 volumes, validate all ok.
- COMMITTED + PUSHED 2a3b53b (origin/master). Commit set was: all_lessons/{medicine,war}, tools/{med_qa,war_qa},
  tools/nontech_audit/phase4, modified tracked files. Exclude dist/, computer_vision*_new/, tools/vision_qa/.
