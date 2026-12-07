# 12_presidential_parliamentary — writer notes

## Status: started — read BIBLE, lessons.json, exemplars 00/03, FACTS_democracy C1–C5 + CNV + teaching notes. 11 not written yet.

## Plan
- Model: same 96-month shock path (storm + LCG noise), approval a_t with mean reversion; parl: <35 for 3 months -> falls, reset to honeymoon;
  both systems elect at 48/96 (isolates the confidence mechanism); pres: midterm 24/72 a<45 -> divided -> deadlock months to next election;
  crisis = pres months a<25. Polarization lowers recovery target/rate and honeymoon (no ad-hoc threshold change).
- Cheibub confounding: prose trade-table with 示意 numbers (not widget).

## Model (final, proto tools/regimes_qa/proto/w12.js) — changes vs BIBLE spec
- Spec left the approval process unspecified ("deterministic shock path") and gave parliament no scheduled election -> I made BOTH
  systems elect at t=48 so the ONLY difference is the confidence rule (clean comparison).
- a_t = clamp(a + r(F−a) − 0.10 + amp·shock_t), F = 54−18·pol, r = 0.12(1−0.5pol), honeymoon H = 56−8pol.
  shock = −4.2·exp(−((t−19)/7)²) storm − 2.5·exp(−((t−80)/4)²) scandal + 0.7·LCG(seed 12, mean removed).
- Polarization acts ONLY through approval dynamics (lower ceiling, slower recovery, smaller honeymoon) — no ad-hoc threshold change;
  deadlock odds rise because midterm approval falls. (Spec: "lowers floor recovery and raises deadlock odds" — satisfied.)
- Added predictability KPI: average government lifetime 议会/总统 (96/#govs vs 48) so the trade-off is two-sided
  (parl wins on mismatch, pres wins on predictability). Cheibub confounding shown in a prose 示意 table, not in the widget.
- Proto checks: crisis/gridlock/presLow monotone non-decreasing in amp and pol over the whole slider grid (0 violations); approval 3–58.
## Preset numbers (proto)
- calm amp .2 pol .1: all 0, life 48/48
- default amp 1 pol .3: fall @19; parl low 3; life 32; pres low 17; dead 24 (24–47); crisis 7 (20–26)
- polar amp 1 pol .9: falls @16,21,28,79; 6 govs, life 16; parl low 12; pres low 53; dead 48; crisis 28
- amp 2.0 pol .3: falls 4, crisis 18

## Status: DONE — verify errors=0 (only "13 planned" warning), 41.9 KB; kpi numbers match hint/prose; layout 320/700 0 OOB in all states;
   headless-Chrome shots at 330px and 760px looked at (KPI values shortened to "32 / 48" so they don't wrap at 330px).
- Fact tightening pass: trimmed Mainwaring reason glosses to FACTS wording; removed unverified "president's role shrinks in cohabitation";
  Linz "not just the opponents" attributed to the theoretical volume; impeachment successions stated per case.
## Facts wanted but not in FACTS
- France Fifth Republic founding year (1958) — not in FACTS, omitted. Any statement that cohabitation stopped after 2002 / why — omitted.
- Named parliamentary examples beyond Denmark (Tsebelis contrast) — UK etc. not classified in FACTS; avoided.
- PACL counts (14 parl / 24 pres fell, "28% / 52%") ambiguous base — used expected life + annual failure probability instead.
