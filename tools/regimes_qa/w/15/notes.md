# 15 notes — 崩溃为什么总是突然

Status log (so an interruption is cheap):
- [x] read BIBLE, lessons.json, exemplars 00/03, 01, skim 14/07, FACTS_change B + CNV + teaching notes, FACTS_found A1/A4/A5
- [x] proto tools/regimes_qa/proto/w15.js
- [x] write lesson (45,833 B)
- [x] verify errors=0 warnings=0; kpi hint/prose numbers all checked; layout 320/540/700 × 14 states, 0 out-of-bounds

Batons: in = batons["14-15"], out = batons["15-16"] → 16; next h1 = 民主如何死去：一刀一刀的拆除
Facts to use: Kuran 1991 WP (abstract paraphrase), Kuran 1995 def quote; Leipzig 9 Oct 1989 (~70,000, ~8,000 security forces, withdrew, "Wir sind das Volk!"); Schabowski 9 Nov; Romania 16–25 Dec (army switched sides; ~1,100 dead mostly after 22 Dec);
Bouazizi 17 Dec 2010 / d. 4 Jan 2011 / Ben Ali left 14 Jan 2011 after 23 yrs; Tunisia army [~] phrasing; Egypt 25 Jan / 31 Jan army statement / 11 Feb, 18 days, [~] phrasing; Syria Mar 2011 Daraa, 18 Mar 4 killed, by May ≥1,000, FSA summer 2011, core army loyal, civil war; fell 8 Dec 2024 via HTS offensive;
Nepstad 2013 (benefits + perceived fragility), Nepstad 2011 (defections critical), Lee 2015 (personalism); Belarus 2020 (80.23% official, 十万以上 on 16 Aug, security forces did not split);
Chenoweth & Stephan 2011/2008: 323 campaigns 1900–2006, 53% vs 26%; 3.5% quote + caveats (descriptive; Bahrain >6% failed; most successes below 3.5%); JoD 2020: up to 65% in 1990s, since 2010 <34% / 8%, peak participation 1.3% vs 2.7%.
BANNED: "no campaign reaching 3.5% failed", "3.5% guarantees", Ammar refused to shoot (as fact), "candles and prayers" quote, Belarus single arrest number.

## Model (proto: tools/regimes_qa/proto/w15.js, run `SCEN=1 node …` for the hint scenarios)
Spec model (single normal per world, m_B = m_A − Δ, floor 1) was DEGENERATE: (i) to keep 0 public protesters before the spark, thresholds
must be ≥1, and a single normal then either piles a mass at the floor (spark size irrelevant: any k ≥ 1 triggers the same cascade) or
is so narrow that every cascade runs to ~100% (army line never matters); (ii) "if army loyal, repression doubles and the cascade stops"
had no observable effect. FIX: two-group mixture.
- 200 citizens; share q privately oppose ("藏起来的不满"); slider q_A 10–50%, world B = q_A + 10 pts.
- opponents' base thresholds: quantiles of N(μ_o, 4), μ_o = 17.6 − 16q (more opponents → also more intense), floor 1.
- others: quantiles of N(90, 15) (would only join a big crowd once the guns are gone).
- repression r (0.1–1.0): every threshold × (1+r). Spark k: the k lowest-threshold people step out regardless.
- cascade n_{t+1} = max(k, #{θ ≤ n_t}); army defects iff stall ≥ a·N (a 20–80%); defection → thresholds lose the ×(1+r) → cascade continues → 倒台.
  Loyal army → protest stops at the stall, regime survives (dropped the spec's "repression doubles": it changed nothing).
- KPI extra: 最小火花 (smallest k that topples each world) = the number nobody can see.
Defaults q_A=30%, r=0.50, k=12, a=35%: A 火花熄灭 12; B 12>17>41>80>81 → defect → 200. minK A 70 (opponents 60 < line 70), B 11.
k=10: B fizzles (10); k=11: B → 200. k=16: A 16>18>25>50>60, army loyal. k=16 & a=30%: A falls (200). a=50%: B 81, loyal.
r=0.7: B fizzles (minK 13). r=0.2: A 61 loyal, B 200.

## Fact audit fixes made
- removed unsourced "最常被引用" (twice), Tocqueville-paradox description, "蔓延全国", "陆军参谋长" (→ 军方首脑…将军), Syria "被打死" (→ 死亡),
  Egypt 11 Feb cell now quotes FACTS wording; AER 1991 paper cited by title only (content not in FACTS).
Facts wanted but not in FACTS (written around): nothing load-bearing; would have liked Kuran's own examples of pre-1989 forecasts, and
Bahrain 2011 details beyond Chenoweth's one-line caveat.
