# 01_water — working notes
Status: WRITTEN + QA'd (verify errors=0; kpi checked; layout 320/700 + grid sweep 0 oob, 0 overlaps; no 他/她/九成五/LaTeX; facts re-checked).
Sections: 一 身体要多少水 / 二 渴是怎么来的 / 三 任何一杯都解渴 / 四 水不是空的 / 五 同一包茶换一种水 / 六 冲咖啡要什么水 / 七 动手 / 八 瓶上的字(+回到主线).
Widget w01: hardness 0-450 x alkalinity 0-300; presets pure(0,0) sca(68,40) soft tap(60,40) hard tap(300,220) cabrera(338,280).
 catechins = 164.6(1-f)+67.5f, f=min(1,alk/280); pH = 6.0(1-f)+7.1f; buffer = alk/(alk+40); film = 100*H*A/(450*300).
 KPI checks: pure 165/6.0; cab 68/7.1/-59%; sca 151/6.2/50%/film 2; hard tap 88/-46%/85%/49; sca+hard300 -> cat 151, film 9.
Deviation: box labelled 「SCA 较新的区间（转引）」 not "2018 版区间" (exact 2018 table is COULD-NOT-VERIFY; numbers via Bratthäll 2024).
Overlap probe (scratchpad overlap2.js) = layout.js variant that flags text-box collisions; point label has collision avoidance.
Left: nothing (unless lead review).
