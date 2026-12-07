# 06_coups_power_sharing — writer notes

## Status
- [x] read BIBLE, lessons.json, exemplars 00/03, FACTS §E (+H, CNV, teaching notes)
- [x] proto tools/regimes_qa/proto/w06.js
- [x] write lesson (40 KB)
- [x] verify errors=0 warnings=0; kpi matches hint/prose; layout 320/700 0 OOB in 10 states; headless-Chrome shots checked

## Spec check (BIBLE §5 06)
- Spec π(s) = (1−s)/((1−s)+κs): for κ ≥ 1 it is linear (κ=1) or convex, so the coup value falls FASTER than the
  status-quo value as s rises → under "first t with C > SQ" the answer is always "year 0 or never" (degenerate:
  no late coup is possible). Needs an S-shaped contest function (Tullock CSF with decisiveness γ > 1).

## Model (proto tools/regimes_qa/proto/w06.js — PART 1 shows spec degeneracy, PART 2 = widget)
- π(s,κ) = [3(1−s)]^4 / ([3(1−s)]^4 + [κs]^4)  (S-shaped; midpoint s = 3/(3+κ))
- C = π·0.6/(1−β) − (1−π)·4 ; β = 0.85 ; s_t = min(0.95, 0.3 + tΔ) ; floor F = 0.05/0.15 = 1/3
- allies: optimal stopping, W_t = (1−s_t) + β·V_{t+1}, strike first t ≥ 1 with C ≥ W
- consolidation = first t with C ≤ F (threat no longer credible); else 40 年仍在分享
- army effectiveness E = 1/(1+0.2(κ−1)); safe speed = max Δ on slider grid (i/200) without coup
- changes vs spec: π form (S-shaped, + first-move a=3, γ=4); success payoff 0.6 not 0.9; optimal stopping instead of
  "C > never-strike SQ"; consolidation by credibility not s ≥ 0.9; check from t ≥ 1; added KPIs 安全速度 + 战斗力
- presets: 温水慢煮 (2%, κ3) cons@10 · 急于求成 (5%, κ3) coup@1 · 慢但没防 (1%, κ1) coup@10 · 层层防政变 (6%, κ5) cons@2
- safe speed: κ1 none, κ2 0.5%, κ3 2.0%, κ3.5 3.5%, κ≥4 ≥10%; E: κ1 100, κ3 71, κ5 56

## Facts used (all FACTS_foundations_autocracy §E unless noted)
- Svolik counts 316/303/205/32/30/20/16; coup = any insider (quote); Khrushchev 1964, Nkrumah 1966, Ben Ali 1987; Ceaușescu image (§A1/00);
  Bashar quote + 17 Jul 2000; two features quotes; contested/established quote; Stalin Purges / Mao 1958; Ben Ali small army
- GWF 2014: 280 regimes; ~45% leader changes → regime change; personalist rise; 69% vs 37%; medians 14 / 8; >80% coercion
- Boix & Svolik 2013 quote (§G); Quinlivan 1999 list + cost; Talmadge 2015 general claim only
- Powell & Thyne: definition, 457/227/230, Africa 36.5 / Americas 31.9, post-Cold War decline, 7 coups 2008–10, "almost three dozen";
  2020–23 wave table (10 rows), "continued into 2025"
## Wanted but not in FACTS
- that Myanmar's ousted government was elected (wrote around it via Powell–Thyne's "sitting executive")
- concrete purge / commander-rotation practices beyond Quinlivan's list (BIBLE content mentions them) — omitted
- Talmadge mechanisms (banned) — replaced with a one-line intuition not attributed to her
