# REPORT: 《医学的逻辑》 (medicine), architect hand-off, 2026-12-07 (saved by the coordinator from the architect's reply)

Kit tools/med_qa/: lessons.json (19 lessons, 8 parts, 20 batons, 16 siblings, every lesson `health: true`);
briefs/BIBLE.md (93 KB: §0 red lines, §1 engine, §5.0 research overrides, per-lesson specs with checked numbers),
WRITER.md, REVIEW.md, RESEARCH.md; facts/FACTS_{history_trials (00,03), body_counting (01,02,04), tests_drugs (05–09),
prevention_chronic (10–14), evidence_decisions (15–18)}.md; verify.js (bio verifier + 「不是医疗建议」 in every lesson,
real-drug dose-pattern warning, 回到主线 must name one of the three questions; skips consolidated stubs);
proto/spec_check1–3.js, w00.js, w03.js; index_meta.json. Track: all_lessons/medicine/lessons/ (style.css; exemplars
00_orientation, 03_fair_comparison; index.html — re-run theme inject after any build_index).

Engine: the body is invisible and regulates itself, so "I used it and got better" proves almost nothing; every claim
answers 哪里出了错（诊断，取决于验前概率）· 有没有用（公平比较，绝对数 NNT）· 值不值（剂量与伤害，现在与以后，对这个人）.
Chain: 00 放血两千年 → 01 会自己拉回来的身体 → 02 「我用了就好了」 → 03 公平的比较 → 04 绝对数与 NNT → 05 诊断 → 06 筛查 →
07 剂量 → 08 罕见的伤害 → 09 抗生素 → 10 疫苗 → 11 寿命 → 12 风险因素 → 13 癌症 → 14 观察性证据 → 15 证据的总账 →
16 一个病人 → 17 一群人的账 → 18 收官 → 《心理学》.
Departures: no surgery lesson (Semmelweis in 09, sham surgery in 03, operate-or-wait in 16); no psychiatry lesson (link
psychology 25–26); life expectancy at 11 forces chronic disease at 12; observational after cancer (smoking = seam);
16 before 17. Dedup: biology owns immunity/R₀; psychology owns regression-to-mean and publication bias as concepts;
crim owns base rates/thresholds — medicine cites them with its own numbers.
FACTS ≈130 [V] / ≈50 [~] / ≈70 banned (BIBLE §5.0 lists them: Koch 1882, Lister 1867, Fagan nomogram, Trevan 1927, 73%
rapid-test sensitivity, Murray 2022, ISIS-2 star signs, Egger test, Framingham/Kannel, Doll & Hill raw counts, Cornfield
"9 times", Stacey, ProtecT side-effect %, any real disease's R₀, WHO "47%" …).
Spec corrections from node checks: 00 two-sided ledger; 07 no time-to-effective-level for IV; 11 life table recalibrated
to 79.9; 13 power-law cancer form; 15 graded publication rule; 16 surgical risk rises with age; 05 Cochrane 2025
asymptomatic rapid-test preset.
Writer groups: G1 01,02,04 · G2 05–08 · G3 09–11 · G4 12–14 · G5 15–18.
Links wanted (coordinator): biology 17 → 00, 10; biology 16 → 10; psychology 07, 10 ↔ 02; psychology 02 ↔ 15;
psychology 25, 26 ↔ 00, 18; crim 01 → 05; antifragile 05 ↔ 00; economics 09 + politics 02 ↔ 10; economics 01 ↔ 17;
beverages 02 + drinks 17 ↔ 07; training 13 → 15. War (later): triage ↔ 17, wartime epidemics ↔ 10, Lind ↔ 03.

## Coordinator decisions (2026-12-07)
1. No third research pass: writers use the specs' qualitative fallbacks for 08, 12, 14–17.
2. NICE 2025 threshold stays hedged exactly as the [~] wording says.
3. Placement: 通识 C between biology and psychology (last baton → psychology). Index theme inject, EPUB volume: coordinator.
4. Writers G1–G5: model opus, effort high (user request).
