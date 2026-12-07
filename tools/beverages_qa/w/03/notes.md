# 03_bitter — working notes

Status: reading done; writing file.

Model decision (report to lead): liking_n = h_n + V_n (innate taste now + RW learned value of the flavour),
V_{n+1} = V_n + 0.25·(R − V_n), R = +1 caffeine / −0.3 without; h = −b(1−m) + 0.5·m (spec 0.6 → 0.5 so the
masked default starts just below zero). Spec's L tracked (R+h) with lag — taste changes should be immediate.
Added 示意 quit rule: two consecutive cups below −0.5 → stops drinking (makes "mask = bridge" computable).

Facts used: body B (Meyerhof 2010, Suess 2018, Rosenstein & Oster 1988, Steiner 2001, Yeomans 1998, Kim 2003,
Breslin & Beauchamp 1997, Keast & Breslin 2003), A4 (Juliano & Griffiths 2004), coffee B (USDA Jul 2026,
Frost & Sullivan via Luckin F-1, 澎湃 2023 Nestlé), market H (界面 2022 生椰拿铁), coffee H (20-F 700m), coffee F (coconut fat).

TODO: write → verify → kpi targets → layout 320/700 all presets → pronoun/LaTeX grep → fact re-check.

## 2026-10-07 progress
- DONE: file written (≈37 KB); verify errors=0 (2 planned-link warnings); kpi hint numbers match
  (tea −0.15→cross 2; decaf −0.45 @40; black quits after 2; milk −0.02→cross 2; sched +0.20 @40; sched+decaf quits after 12);
  layout 0 OOB @320/700 for all presets + toggles; pronouns fixed; facts re-checked (hedged Nathanson "可能", removed
  "很多人" claims, removed coconut "甜", Yeomans "4 次早餐").
- Left: nothing (final report only).
