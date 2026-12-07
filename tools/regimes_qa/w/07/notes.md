# 07_repression_information — writer notes

## Status
- [x] read BIBLE, lessons.json, exemplars 00/03, skim 01 (§六 promises: 07 算「抬高门槛」的账 + 讲信息控制的发现), FACTS §F + A5 + E1 (moral hazard) + CNV + teaching notes
- [x] proto tools/regimes_qa/proto/w07.js
- [x] write lesson
- [x] verify / kpi / layout

## Facts I may use (all FACTS_foundations_autocracy)
- Svolik 2012: control vs power-sharing problems; repression + co-optation ("sticks and carrots"); Assad early 2011 sequence; moral hazard quote (E1); Ben Ali kept army small.
- Wintrobe 1998 book (questions; cases); Svolik's summary of Wintrobe (substitutes; preferences of individual dictators). Dictator's dilemma: paraphrase only, "conventionally credited to Wintrobe 1998".
- KPR 2013 (nearly 1,400 services; 85 topic areas; criticism not more likely censored; collective action targeted).
- KPR 2017 (~448 million comments a year; distraction, cheerleading; government employees per Wikipedia's summary). BANNED: 2 million commentators; 50 cents per post; Zhanggong leak.
- Guriev & Treisman 2019 JEP + 2022 book (spin vs fear dictators; examples named).
- Kuran A5 — already taught in 01; cite only.

## Model (proto tools/regimes_qa/proto/w07.js) — spec kept, extended
- Spec (r only; d, i, k): convex, interior r* = (0.4+1.2i)d/((0.4+1.2i)d+0.7k); r* rises with i (0.26 → 0.57 at d .5 k .8). NOT degenerate.
- Extension 1 (co-optation, lead asked for "mix"): ruler also picks c ∈ [0,1]; d1 = d(1 − 0.8·b·c), cost 0.15c²; b = 可收买程度 slider. b = 0 ≡ spec.
  c*(r) closed form = d·0.8·b·φ(r)/0.3, φ = 0.8(1−r)² + 0.6(1−i)(1−(1−sr)²); then 1001-pt grid on r.
- Extension 2: 「统治者掌握的」 = e + i(d1 − e) (spec showed only public e); B = 0.6(d1 − known) == spec's 0.6(1−i)(d1−e).
- Extension 3: toggle 「审查只删串联」: e = d1(1 − 0.35r)², U unchanged (串联 still suppressed) — KPR 2013 pattern, read through the model.
- Numbers (defaults d .5 b .5 i .3 k .8): r* .36 c* .38 d1 .42 public .17 known .25 (58%) T .30
  k .2: r* .70 known 36% | i 0: r* .22 public .24 known 60% | i .9: r* .56 public .09 known 92%
  b 0: r* .40 c 0 | b 1: r* .15 c .93 d1 .13 | sel on: r* .48 known 79% T .23

## Final (widget uses r grid step 0.01, NR = 100 — the 0.001 grid hit .xx5 knife edges in rounding)
- default: r .37 c .38 real .42 known .24 (58%) total .30 | k .2: r .70 known 36% | i 0: r .22 public .25 known 61%
- i .9: r .56 public .09 known 92% | b 0: r .40 c 0 | b 1: r .15 c .93 real .13 | sel: r .48 known 78% total .23
- verify errors=0 (only warning: 08 planned-not-written); layout 320/700 × 16 states, 0 OOB; 39 KB.
- Facts wanted but not in FACTS: Fujimori's country (left out); any empirical test of "surveillance → more repression" (said so in boundary);
  Chinese name of Jennifer Pan (transliterated 珍妮弗·潘).
