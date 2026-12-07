# phys_qa REPORT (architect hand-off, 2026-12-07; saved by the coordinator from the architect's final reply)

Chain (19 lessons, 7 parts, 20 batons): 00 thrown ball → 01 units → 02 motion → 03 force = dp/dt → 04 momentum ⇐ space
symmetry → 05 energy ⇐ time symmetry → 06 angular momentum ⇐ rotation → 07 oscillation → 08 waves → 09 fluids →
10 temperature → 11 entropy → 12 charge & field → 13 circuits → 14 induction → 15 light → 16 photons → 17
semiconductors → 18 Noether finale. Exemplars: 00_orientation, 04_momentum (碰撞台).

## Departures from the audit draft
1. 19 lessons: circuits (13) and magnetism/induction (14) split.
2. Noether early: small derivations in 04/05/06; 18 states it in full, widget breaks each symmetry in turn.
3. Gravity/orbits cited to cosmos 02; 06 derives only Kepler II.
4. 11 = entropy + 3-line Carnot bound; plant numbers stay in energy 01.
5. 16 treats spectra only as photon energy = level gap.
6. Prototype fixes: 09 drag grows with spin; 17 n_i anchored to Ioffe 1e10, Si only; 16 work functions CRC; 00 best angle with air is a 40–43° band.

## FACTS (124 [V] / 24 [~] / 40 COULD NOT VERIFY)
mechanics 34/6/9 · waves_fluids 16/4/7 · heat_em 44/6/11 · light_solids_noether 30/8/13.
Banned/corrected: real reaction times/decelerations (only AASHTO 2.5 s / 3.4 m/s²); human power figures; 4184 J/kcal
(write ≈4.2 kJ); head-down skydiver speed; Saturn V mass; 308 rpm spin record (record 342); LEO Δv beyond 「约 9–10
km/s」; Tacoma Narrows as resonance (flutter); Broughton blamed on soldiers alone; Taipei 101 damper numbers;
equal-transit lift; Roberto Carlos date; Magnus demonstrated 1852, paper 1853; Ørsted lecture-accident myth; Leyden jar
details; Kirchhoff 1845; Joule 1841; exact visible-range limits; 42° rainbow; Abbe; Bloch; mobilities other than Si;
Lenard beyond "independent of intensity"; the 1935 Einstein letter on Noether as sole Einstein work (authorship disputed;
dated 1 May, printed 4 May 1935).

## Writer groups (00, 04 done)
W1 01–03 mechanics · W2 05–07 mechanics+waves_fluids · W3 08–10 waves_fluids+heat_em · W4 11–14 heat_em ·
W5 15–17 light_solids_noether · W6 18 alone (light_solids_noether + mechanics §04–06). Cross reviews.

## Links for the coordinator
Into physics: cosmos 02→03,04 · cosmos 03→14,15 · cosmos 08→16 · cosmos 14→11 · chemistry 02,03→16 · chemistry 08→11
(trim chem 08 entropy to recap+link; it keeps ΔG) · chemistry 09→10 · energy 01→05,11 · energy 06→13,14 · energy 11→17 ·
sports_logic 08→06 · baseball 04→04,09 · f1 03→09 · music 01→08 · golf_play 04, tennis_play 04→09 · geography 02→06 ·
training 07→05 · math 07/08/08b/10 → 02 / 02,04 / 04 / 10–11.
Out (later): biology (11 energy flow & life; 16 photosynthesis; 10 diffusion); ml_math (10–11 softmax/Boltzmann,
temperature, info entropy; 07 momentum in GD).
Reading path proposal: math I → physics → cosmos → chemistry → (biology) → geography → energy.

## Notes
Re-run `python3 tools/econ_qa/build_index.py tools/phys_qa` after writers (01–18 summaries written from specs).
04 draws contact forces in each cart's colour; writers may do likewise for named bodies.

## Coordinator decisions (2026-12-07)
19 lessons kept. Physics 11 owns the statistical definition of entropy; chemistry 08 trimmed to recap + link at
integration. Physics heads path B. Links above added at integration.
