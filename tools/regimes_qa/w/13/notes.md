# 13 notes — 否决者：为什么有的国家改不动

Status log (append):
- read BIBLE §0–§8, lessons.json, exemplars 00/03, 14 opening (14 subtitle already says 「门越多、守门的人立场相距越远……越改不动」, and 「规则之内」 vs rules changing). 12 not written yet.
- FACTS_democracy §D read + COULD NOT VERIFY + teaching notes.
  Usable: Tsebelis 1995 BJPS def (quote OK), 1 VP for Westminster/dominant/single-party minority; multiple for coalitions/presidential/federal;
  main proposition (number, lack of congruence, cohesion); consequences (judicial/bureaucratic independence, govt instability);
  US vs Denmark contrast; McGann & Latner 2013 critique; winset/absorption = [~] plain language, no quotes;
  Lijphart 1999/2012 (36 democracies 1945–2010), consensus traits, "kinder, gentler", PR 19/19; majoritarian traits list;
  two dimensions [~] phrasing only; consociationalism 1968/1977 "mutual veto"; Anderson & Guillory 1997;
  D3 cloture 1917 2/3, 1975 3/5, 2013 52–48, 2017 52–48, reconciliation, Jan 2022 52–48; EU QMV 55%/65%/4 states + unanimity fields;
  Swiss 100k/18m, 50k/100d, double majority, ~4/yr, >550 since 1848 (NOT "8 cantons", NOT turnout);
  Bundesrat 69, 3–6, en bloc, 35, approval vs objection bills;
  D4 Riker 1964 [~] bargain phrasing; Stepan 1999 coming-together/holding-together; Weingast 1995 + MQW five conditions (argument); Ziblatt 2008.
- Banned: Tsebelis verbatim winset/absorption; Lijphart ten variables as quoted list; Riker verbatim.

## Widget model
(see tools/regimes_qa/proto/w13.js)
v1 (spec literal) problems, measured on 140x140 grid:
 (a) even placement starting at top is NOT monotone in n (n=2 puts a player next to SQ, n=3 doesn't: 0.2%→1.9% at d=1, rho=.5)
 (b) n=1 on the circle → its winset GROWS with rho (spread is meaningless for one player)
 (c) SQ=(0,-0.55d) with rho≤0.8 → SQ inside hull almost everywhere → 0%
 (d) centre toggle: never changes anything for n≥2, always for n=1 → no "where matters" contrast
v2 (used):
 - n=1 sits AT centre; n≥2 evenly on circle radius rho, angles -90+180/n+360i/n (SQ faces an edge midpoint)
 - SQ=(0,-s), s slider 0.10–0.90 (= d directly); rho 0.05–0.60
 - extras: centre (0,0) → absorbed exactly (convexity: |x-C|²-|SQ-C|² is linear in C); side (0.8,-0.1) → outside hull, shrinks
 - checks over s∈[.15,.9], rho∈[.05,.6], n 1..6: 0 n-monotonicity, 0 rho-monotonicity, 0 centre-absorption violations
 - KPIs: 否决者数, 赢集面积, 是只有一个否决者时的, 最远能改多远 (max |x-SQ| in winset), 被吸收的否决者 (hull test, last-added first)
 - n=1 baseline at centre ⇒ ratio ≤100% always (centre ∈ hull of any n≥2 set)
Numbers (s=.6): default n3 rho.3 = 8.3% (29% of 28.3%), reach .89; n1..6 = 28.3 16.0 8.3 6.3 5.7 5.4; reach 1.20/.89/.66 (n1/3/6)
 rho .6 → 1.6%; s .1 → 0; +centre 8.3 (abs 1); +side 6.4; n5+side → 1 base player absorbed
 presets: p1 n1 28.3; p2 n2 rho.25 17.3; p3 n3 rho.4 5.1; p4 n5 rho.45 1.4

## Status: DONE (2026-10-13)
- all_lessons/regimes/lessons/13_veto_players.html written; verify errors=0 warnings=0; ~44.8 KB
- kpi.js: hint sequence verified (8.3/28.3/29%; n1..6 28.3→5.4; rho.6 1.6; s.1 0; reset+mid 8.3 abs1; side 6.4; n5+side abs1; reach 1.20/.89/.66)
- layout.js 320/380/559/560/700/900 over 14–21 states: 0 out-of-bounds
- lesson 12 now exists: its 下一步 promises courts + "parliamentary government instability ↔ many veto players" + plane figure + absorption → all covered (court = logical application of the definition, not a FACTS claim)
- facts wanted, not in FACTS (written around): Tsebelis's own list of courts as veto players; number of EU member states; any country's Lijphart scores; Tsebelis's verbatim winset/absorption wording
