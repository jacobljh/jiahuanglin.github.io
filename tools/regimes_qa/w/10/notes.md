# 10_losers_consent — writer notes

## Status: DONE (verify errors=0; kpi checked; layout 320/700 = 0 OOB in all states; headless-Chrome shots looked at)

## Model change vs BIBLE §5 spec
- Spec: fight = q/(1-β) − C (one-time absolute C), β fixed 0.9. Proto (tools/regimes_qa/proto/w10.js) shows it is degenerate:
  at q = 0.35 the fight region is ~4% of the (σ,p) plane at C = 0 and ~0% at C ≥ 1; and with β variable the one-time C is
  diluted by patience, so "more patient → accepts more" REVERSES in the corner (σ=1, p=.05, C=1: β .7 认账, .8/.9 掀桌, .95 认账).
- Fix: fighting permanently destroys a FRACTION c of the pie: fight = q(1−c)/(1−β). Per-period ("折合每届") values:
  comply L̄ = 1/2 − (σ−1/2)·g, g = (1−β)/(1−β+2βp);  fight F̄ = q(1−c).  L̄ rises with β and p, F̄ independent of β → monotone.
- Added β slider (看重未来), KPI σ* = 1/2 + (1/2 − F̄)/g (赢家最多能拿), KPI 认账区 share on a 101×91 grid.
- Defaults σ .9, p .1, q .45, c .2, β .8 (all 示意). Presets set all five sliders:
  赢家通吃·掀桌便宜 (.95,.08,.45,.1,.8) → 掀桌 22.6 vs 40.5; 赢家通吃·掀桌很贵 (c .6) → 认账, 全拿也认; 给输家留底·轮流坐庄 (.6,.4,.45,.1,.8) → 认账 47.6 vs 40.5.

## Numbers quoted in hint/prose (kpi.js-confirmed)
- default 27.8% vs 36.0% 掀桌, σ* 75.2%, area 81.4%
- σ→0.75: 36.1 vs 36.0 认账; p→0.3: 38.2 认账
- c→.4 area 96.0, c→.6 99.7; β→.9 area 94.9, β→.95 99.5
- q .45→.6: area 81.4% → 13.2% ("八成多缩到一成多")

## Facts wanted but not in FACTS
- Any verbatim Huntington wording (paraphrased only, per CNV); Przeworski 2005's actual utility/conflict-cost mechanism (only abstract) —
  so "richer = higher c" is flagged as a hand-put model assumption.
- Any data on patience/time horizons and democratic survival — none; β is presented as the model's own knob.
