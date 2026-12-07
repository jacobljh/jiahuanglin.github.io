# 21 · 上新 — working notes

## Status
- [x] read BIBLE, SPECS (amendments + ## 21), lessons.json, exemplars 00/04/16, FACTS market A/C/D/H, coffee H, body, water_shelf
- [x] write file (33.5 KB)
- [x] verify errors=0; kpi: default best 4 wk / 13 launches / net +5.4 wk; copy c=1 → +4.5, best 5; cost 40 → +2.2, best 9; hit h=8 → best 6 (+5.6); g=1 → +1.2
- [x] layout 320/700 clean in 15 states; headless-Chrome shots checked (scratch shot.py); greps clean; facts re-checked & hedged

## Model decisions (widget w21-)
- Weekly index: normal week = 100. Old-menu boredom: base −0.3 %/week since last launch, a launch resets it (示意, spec).
- Launch pulse: P·r·q^j, q = 0.5^(1/h); after copy lag c weeks the remaining uplift halves (示意, spec).
- Spec model (linear in launches) has no interior optimum → added novelty-appetite recovery:
  r = 1 − 0.5^(g/h) (steady state of "appetite = 1 − residual satiety of earlier pulses"; satiety uses the un-halved pulse).
  Same h drives decay and recovery → longer half-life ⇒ longer best interval.
- Steady-state annual (in %·week): pulse = (52/g)·P·r·A, A = (1 − 0.5 q^c)/(1 − q); erode = 26·0.3·(g−1);
  none-year loss = 0.3·1326 = 397.8; cost = (52/g)·C. net vs 一整年不上新 = pulse − erode + 397.8 − cost.
- P = 12 % (示意).

## Facts used (all [V]/[D])
- 生椰拿铁 2021-04 (Luckin 20-F), 1亿杯 by 2022-04-06 (界面 2022), >7亿杯 by 2024-04 (Luckin FY2024 20-F); 2025 初 9.9 区 hits +3 元 (澎湃 2025-02-26)
- 酱香拿铁 2023-09-04 据瑞幸公布 542万杯 / >1亿元 first day
- 伯牙绝弦 >6亿杯 by 2024-08; 91% of 2024 China GMV 原叶鲜奶茶 (第一财经 2025-03-26)
- Mixue 9M2023 柠檬水 913M / 珍珠奶茶 326M servings (KrASIA 2024-01)
- 秋天的第一杯奶茶 late Sept 2020, 52 元, shops unprepared (CBNData 2020-09-27); hot search No.4 ~2.9亿 reads (36Kr snippet)
- CCFA×美团 2023: 53% of new launches in 13–<20 元; 58.3% delivery volume in that band (赢商网 2023-09-21)
- 珍珠奶茶 court: new beverage, not patentable (食力 2025-01-06); 皇茶→喜茶 2016 rename (name registered by others, copycats)
- 古茗 cold chain: 22 warehouses, >6万 m³, ~97% stores, 两日一配 (中国新闻网 2025-02-06)
- BANNED: 喜茶 invented 芝士奶盖; 秋天的第一杯奶茶 official buzzword / 50亿 reads; copy-lag / hit-decay data (none)

## Left
- nothing; DONE (final re-read after 22 if time)
