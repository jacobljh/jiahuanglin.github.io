# 09_succession — writer notes

## Status
- [x] read BIBLE, lessons.json (batons 08-09 / 09-10), exemplars 00/03, 10 opening, FACTS §H (+E, G, CNV, teaching notes)
- [x] proto tools/regimes_qa/proto/w09.js
- [x] write lesson (36 KB)
- [x] verify errors=0 (1 planned-file warning), kpi numbers match hint+prose, layout 320/700 0 OOB

## Facts usable (FACTS_foundations_autocracy §H)
- Kokkonen & Sundell 2014 APSR: 961 monarchs, 42 European states, 1000–1800; fewer deposed under primogeniture; similar in remaining absolute monarchies; appointed heir threat vs primogeniture heir can wait.
- Frantz & Stein 2017 CPS: institutionalised succession rules protect vs coups; elites "more to gain with patience than with plotting"; hamper coordination; IV regression.
- Olson 1993: short horizons + uncertainty of succession -> rarely good econ performance for more than a generation.
- USSR: Brezhnev d. 10 Nov 1982; Andropov GS 12 Nov 1982, d. 9 Feb 1984 aged 69; Chernenko GS 13 Feb 1984 (aged 72), d. 10 Mar 1985; Gorbachev elected 11 Mar 1985.
- Syria 2000; fall of Assad 8 Dec 2024. North Korea 1994/2011. Azerbaijan 2003.
- PRC: 1982 Art.79 two consecutive terms; 11 Mar 2018 amendment 2,958/2/3 (1 invalid); other posts kept. Svolik 2012 snapshot "regular and institutionalized".
- GWF: dictatorships persist after the dictator's fall ~half the time (about 45% of leader changes -> regime change).
- Tullock: only the book title verified -> DO NOT attribute content; omit.
- No facts on retirement norms / collective leadership specifics -> qualitative only.

## Model changes vs BIBLE spec (proto/w09.js)
- Spec as written: Y = max(2,85−a)·0.6 → 1.2 yr for anyone 82+, and crisis 0.6(1−h)² → 0 at h=1. Result: for old rulers
  the minimum total risk → 0.3% (a strong heir "solves both") — contradicts the teaching point.
- Fix 1: crisis floor: P_crisis = 0.10 + 0.50(1−h)² (a personally designated heir's title dies with the designator).
- Fix 2: smoother remaining-years curve Y = 3 + 0.011(95−a)² (36 yr at 40, 16.5 at 60, 5.5 at 80, 3.3 at 90).
- Fix 3: rule toggle cuts BOTH terms: crisis ×0.35 (spec) and heir's annual hazard ×0.5 (Kokkonen–Sundell: a
  primogeniture heir can wait; Frantz–Stein: patience beats plotting).
- Checks: h* non-decreasing in age; min achievable risk w/o rule ≥ 12% at every age; rule lowers min risk at every age.
- Key numbers (age 60): h=0 → 60%; h=0.9 → 43% (coup 36% / crisis 11%); h*=0.54 → 32%; rule: h*=0.42 → 14%.
  age 50: h*=0.36; age 80: h*=0.90 (15%).
