# Spine writer's map: which sport sections now duplicate a spine lesson (2026-12-06)

The spine is 《运动的逻辑》, `all_lessons/sports_logic/lessons/`, lessons 00–08.

| Spine lesson | Sport sections that now duplicate it |
|---|---|
| 00 规则制造稀缺 | the 「九门对照」 section in each sport 00 (§三): soccer, hockey, basketball, baseball, AF, tennis, golf, f1. Cross-sport comparisons in the finales: soccer 21 §六, hockey 16 §三–四 (+widget), basketball 15 §五, baseball 15 §四, AF 15 §三, tennis 15 §三–四 (widget), golf 14 §三–四 (widget), f1 15 §三–四 (widget) |
| 01 泊松与方差 | soccer 03 §四 (noise part), hockey 02 §二 (cross-link callout), the series-length passages in baseball 15 and basketball 01 |
| 02 给状态定价 | baseball 05 §三, AF 05 §三 (「这就是…版的得分期望矩阵」) |
| 03 期望值革命 | the cross-sport 「同一个思想 / 八路同源」 sections in soccer 11 §五, hockey 12 §三 (partly), basketball 11 §五, baseball 11 §四, AF 11 §五, tennis 11 §五, golf 05 §四, f1 11 §三 |
| 04 运气与实力 | baseball 10 §四–五, hockey 10 §三, tennis 10 §四, golf 06 §四–五 |
| 05 保守偏差 | baseball 06 §四, AF 06 §二 and §四, hockey 13 §四 |
| 06 套利会消失 | baseball 14 §二–三, basketball 12 §五, AF 12 §五, part of f1 12 §四 |
| 07 工资帽光谱 | basketball 14 §五, hockey 15 §二, AF 14 §三, soccer 18 §四, baseball 14 §一 (its cap-state box should become a link to 07's dated box), tennis 14 §二, golf 13 §三, f1 13 §四 |
| 08 动力链 (附) | the 「立起中心引擎：动力链」 §二 and its widget in each ball play 00: soccer, hockey, basketball, baseball, AF, tennis, golf |

**Physics fixes in the play tracks:**
- In baseball_play, golf_play, tennis_play, american_football_play 00 (and likely the other play 00s), replace
  「手臂…贡献…几乎是固定的、而且很小」 with a link to spine 08.
- In basketball_play 03, baseball_play 03 and golf_play 00, replace the 「放大」 wording (「力一级级往上传、被放大」,
  「本金…放大」, 「拧紧、放大」, 「重心转移放大出来」) with 「传递、叠加」.
- In tennis_play 05_serve: drop the unconfirmed 31% (wrist) and 5% (pronation) figures; keep only the confirmed ~54%
  for upper-arm internal rotation (Elliott, Marshall & Noffal 1995).
