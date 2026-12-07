# REPORT — 《犯罪心理学的逻辑》 re-chain (architect hand-off 2026-12-07; saved by the coordinator from the final reply)

Kit tools/crim_qa · staging all_lessons/criminal_psychology_next/lessons (live untouched). Exemplars 00_orientation,
11_eyewitness_memory. verify.js adds 自测, 先读 (between .chain and 出处小注; required 01–18), evidence badges, errata guard
(8 old wrong sentences), `--final` uses dirFinal. ledger.py [--final] [--write] for the finale.

Engine: every step of a case is a noisy test of a rare event; base rate + d′ are facts, the line is a choice priced by
wrongful conviction vs wrongful release. Stance: 把恶翻译成行为——但翻译不是宽恕.

Chain (20; old→new): 00 导览(00) · 01 base rates/d′/threshold NEW · 02 what is crime(01) · 03 dark figure NEW ·
04 roots(02; MAOA C) · 05 place & opportunity NEW · 06 psychopathy + severe mental illness (03; Fazel 2009) ·
07 behavioural evidence(04) · 08 profiling(05) · 09 interrogation(06) · 10 false confessions(07) · 11 eyewitness(08;
matches psych 05) · 12 deception/polygraph(09; NRC 2003, CIT) · 13 investigator bias(10) · 14 insanity/responsibility
(11; 《刑法》第十八条) · 15 jury/who judges(12; 人民陪审员) · 16 risk assessment(13) · 17 rehabilitation(14) · 18 online
crime NEW · 19 synthesis(15).

FACTS: engine 00/01/19 · crime_causes_scene 02–08 · confession_memory 09–11 · court_risk_online 12–18. GRADES 84 keys
(A17 B54 C12 D1; 14 tied to psychology, all match). Banned list in BIBLE/FACTS CNV (e.g. 40–60% 遗传 → 约四成; psychopaths
15–25% of prisoners; Wolfgang 6%→52%; Grove 136/94%; Dressel & Farid %; Casscells 56%; Chinese fraud statistics).

Writer groups: G1 01–03 · G2 04–06 · G3 07–10 · G4 12–14 · G5 15–17 · G6 18–19 (19 last, then `ledger.py --write`).
Reviewers: R1 00–05, R2 06–10, R3 11–15, R4 16–19.

Swap steps: verify all 20 → ledger --write → move staging into criminal_psychology/lessons (old files replaced by stubs
via apply_moves) → copy moves_pending.json to tools/consolidate/moves/crim_rechain.json, dry-run, apply → hand-edit
anchor texts: law 07 (第01→02, 11→14), law 08 (13→16, 14→17), law 09 (06→09, 07→10, 12→15), law 10 (07→10, 08→11,
10→13; + link 01), psychology 04/05 (08→11), recon 10 (《测谎的神话》→ 第 12 课《测谎：人看不穿的谎，机器能看穿多少》),
recon 18 (《假供》→ 第 10 课), master card 16→20 → verify --final → theme inject.
Optional inbound: recon 02/03 → 01; psych 08 → 13, 16; psych 17 → 09; psych 25 → 06; law 08 → 05.
Out (later): biology heritability (04 → bio 08), autonomic stress (12); religion forgiveness (19).

## Coordinator decisions (2026-12-07)
Order approved (05 place before 06; 06 widened). 先读 placement + verify rule approved. Accent rust #9a3412 approved.
Exemplars 00 and 11 get reviewed like the rest (R1, R3). No extra research pass.
