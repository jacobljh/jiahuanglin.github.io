# 11_electoral_systems — writer notes

## Status: DONE (verify errors=0, 0 warnings; 45,049 B; kpi checked; layout 320/560/700 = 0 OOB in all states; headless-Chrome shots looked at)

## Plan
- Widget 计票机: 100 base districts × 5 parties, national shares A34 B30 C16 D14 E6 fixed by IPF (raking) so national totals are exact.
- Model change vs spec: ONE district-magnitude slider M ∈ {1,2,4,5,10,20,25,50,100} (blocks of M consecutive base districts, D'Hondt in each) —
  M=1 = FPTP (D'Hondt with 1 seat = plurality), M=5 = spec's 多选区, M=100 = national PR. Presets = the spec's three buttons.
- Added: C concentration slider (same 16%, spread vs concentrated) and strategic-voting slider (Duverger psychological effect /
  Cox M+1: voters of parties ranked below M+1 in their district desert to viable ones in proportion).
- Facts: FACTS_democracy B1–B8 only. Cases: UK 2024 (B7), Canada 2025 Bloc vs NDP (B8), NZ 1993/96 (B6), UK 2015 UKIP/SNP, thresholds (B5).

## Proto results (floor FL=0.03, AMP 0.25, NOISE 0.12; M set {1,2,5,10,20,50,100})
- M=1 sincere κ=1: seats A58 B22 C20 D0 E0, ENPv 3.93, ENPs 2.35, LSq 21.1, dENP 3.24
- M=2: A39 B43 C18 (B becomes largest: same votes, other winner) | M=5: 37/32/15/16/0 LSq 5.2 | M=100: 34/30/16/14/6 LSq 0.0
- M=100 T=7%: E out → 36/32/17/15/0, LSq 4.8 ; T=5% E stays
- κ=0 (C spread) M=1: 59/41/0/0/0 ENPs 1.94 ; +w=100%: votes 53.1/46.9 ENPv 1.99 LSq 5.9
- κ=1 M=1 w=100%: votes 43.6/42.0/14.5/0/0 ENPv 2.58 dENP 1.88 seats unchanged (C keeps 20) = Canada/India pattern
- M≥4: strategic slider does nothing (M+1 ≥ 5 parties) — say it's because there are only 5 parties, NOT Cox's claim (CNV bans "M≈5").

## Shipped widget numbers (kpi.js-confirmed; canvas seat texts probed)
- default M=1: A58 B22 C20 D0 E0 | ENPv 3.93 ENPs 2.35 LSq 21.1 dENP 3.24
- M=100: 34/30/16/14/6 LSq 0.0 ; T=5% unchanged ; T=7% E out → A36, ENPs 3.53, LSq 4.8
- M=5: 37/32/15/16/0 LSq 5.2 ; M=2: A39 B43 (largest party flips)
- κ=0: 59/41/0/0/0 ENPs 1.94 ; +w=100%: ENPv 1.99 ; κ=1 w=100%: ENPv 2.58 dENP 1.88, C keeps 20
- KPI "big" shows e.g. "A 58 席 过半" (short, so it fits a 4-col tile)

## Facts wanted but not in FACTS
- US House uses FPTP (not stated in FACTS) — not claimed; only its LSq 2012 value used.
- Riker's first name; whether NDA "formed the government"; whether D66/PVV were the top-2 by VOTES — all written around.
- Gerrymandering / district-drawing facts, Chile's 2-member system (would illustrate the M=2 flip) — none; M=2 flip is presented as model-only.
- Any real-world magnitude where strategic voting stops (CNV bans Cox "M≈5"); prose says the widget's M≥4 inertness is just "only 5 parties".
