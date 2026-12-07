# REPORT: 《战争的逻辑》 (war), architect hand-off, 2026-12-07 (saved by the coordinator from the architect's reply)

Kit: tools/war_qa/ (lessons.json; briefs/{BIBLE,WRITER,REVIEW,RESEARCH}.md; facts/FACTS_engine.md (00–07),
facts/FACTS_structures_endings.md (08–15); verify.js; proto/spec_check_{a,b,c}.js; proto/w00.js, w01.js; index_meta.json).
Track: all_lessons/war/lessons/ (style.css; exemplars 00_orientation, 01_bargaining_range; index.html — rebuilding it
with build_index drops the theme tags: re-run `python3 tools/theme/inject.py --paths all_lessons/war`).

## Chain (16 lessons, 6 parts)
00 导览 · 01 讨价还价区间 · 02 私有信息 · 03 让威胁可信 · 04 承诺问题 · 05 不可分的赌注 · 06 谁来拍板 · 07 算错 · 08 核武器 ·
09 联盟 · 10 内战 · 11 战争怎样结束 · 12 和平怎样维持 · 13 无人机与网络 · 14 战争在变少吗 · 15 收官：六个问题.
Engine (BIBLE §1, Fearon 1995): a bargaining range always exists; war = the deal failing, from private information + bluffing
incentive, commitment problems, indivisible (or treated-as-indivisible) stakes. "解释的眼镜，不是辩护."
Throughlines: 看不清 02→03→07→11→13; 信不过 04→08→09→10→12; 分不开 05→10→15; relaxations 06 (decider ≠ payer), 07 (misjudgment).

## Departures from the draft
Balance of power folded into 04 (cite 《政治的逻辑》第 11 课); 06/07 added as relaxations (audience costs theory in 03,
evidence in 06); 12 durable peace added; civil-war duration merged into 11; decline debate = 14; 16 lessons.
Seam: after 《法律的逻辑》 (law 12 ≅ lesson 01; law 19 is the question 00 opens with).

## FACTS
FACTS_engine 44 [V] / 23 [~] / 31 CNV; FACTS_structures_endings 33 / 28 / 29. Banned items folded into BIBLE §0.B1 and §5
(e.g. Schelling ch. 8 not 9; SIPRI Jan 2025 totals only 12,241 / 9,614 / 3,912; no recurrence percentage in 12; Clauset
「一百年以上」, 95 wars 1823–2003; Beckley "188 MIDs, 5 conflicts" only, no case list).

## Writer groups
G1 02–04 (engine; later widgets reuse its formulas) · G2 05–07 (engine) · G3 08–11 (structures; strictest review) ·
G4 12–15 (structures; 14 also engine §00; 13–14 strict review).

## Links wanted into this track (coordinator adds at integration)
law 19, 20 → 00; law 12 → 01; politics 11 → 00, 04, 08; politics 03 → 10; economics 10 → 02, 03; regimes 06 → 04, 10;
regimes 02 → 06; history 16 → 08, 14; religion 17 → 05; religion 04 → 03; antifragile 06 → 14; world_regions 05 → 11;
psychology 06 → 07; reconnaissance 12 → 08. NOT from world_regions 13/17 (would read as diagnosing a current conflict).
Out to medicine (not linked yet): 14 (Fazal, battlefield medicine) → a trauma/emergency lesson if planned.

## Coordinator decisions (2026-12-07)
1. Kargil 1999 stays in 08 as a dated procedural case for the stability–instability paradox: the interpretation is
   attributed, the opposing reading given, nothing about who is right on Kashmir or its sovereignty.
2. UCDP: every figure carries its release ("UCDP 2026 年发布的 2025 年数据" / "2025 年发布的 2024 年分类数据"); never
   combined across releases. 00 keeps 2025 figures; 10 keeps the 2024 split.
3. No top-up research. Writers write around COULD NOT VERIFY items; 12 quotes no recurrence percentage.
4. Evidence badges allowed throughout on empirical claims (as 00 introduces A–D), not on pure theory.
5. Writers: model opus, effort high (user request).
