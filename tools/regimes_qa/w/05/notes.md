# 05_bureaucracy — writer notes

## Model change vs BIBLE §5 spec (proto: tools/regimes_qa/proto/w05.js)
- Spec: monitoring cost L·κ·m² off the top with κ = 0.08 → m* = 0.90 (slider cap) for L ≤ 3 and m* FALLS with L
  (0.86 at L=5, 0.63 at L=8): a corner solution plus a backwards lesson ("longer chains need less monitoring").
- Fix: inspectors are paid out of the money passing through each layer: per layer keep r = 1 − λ0(1−m) − κm², κ = 0.15.
  → m* = λ0/(2κ) = 0.50 (0.30 with rotation), interior and the same for any L; the GAIN from monitoring grows with L
  (+3.8 pts at L=1, +10.7 at L=5, ×1.41 at L=8).
- Added: the ruler sees the REPORT, real × (1+δ)^L. A ruler who maximises the reported number picks m ≈ 0.23
  (≈ 0.02 with rotation) — reports hide the leak, so monitoring looks worthless. Ties the two leaks together.
- Rotation (λ0 × 0.6, local effectiveness × 0.85) kept as spec. Pays only for long chains / weak monitoring:
  m=0 → from L=3; m=0.5 → from L=5; m ≥ 0.7 → never (L ≤ 8).
- KPI set (4): 真正落到基层 / 统治者看到的汇报 / 养监察者花掉 / 最优监督：算真账 / 只看汇报 ("0.50 / 0.23"); 失真倍数 is in the note.

## Numbers for hint/prose (L=5 default)
- m=0: real 44.4, seen 71.5 (×1.61), leak 55.6.  m=0.5: real 55.1, cost 15.0, seen 70.3.  m=0.9: real 48.0, cost 46.3.
- rot on, m=0, L=5: 53.0 (off 44.4). L=2, m=0: on 70.4 vs off 72.3. L=8 m=0: 27.2 → on 40.0.

## Facts wanted but not in FACTS
- Chinese names for Hongbin Li, Victor Shih, Mingxing Liu — not in FACTS; kept Latin names. Did not assert Li-An Zhou = 周黎安 (both appear in FACTS separately).
- Any number on how many officials / clerks a dynasty or state employed, or measured leakage rates — none; widget numbers are 示意 only.
- Why censors were low-rank (design rationale) — not in FACTS; written as 「可以这样理解」 reasoning.

## Status
- [x] html written (38 KB)  [x] verify errors=0 (1 warn: 06 not written yet)  [x] kpi: hint/prose numbers match  [x] layout 320/700 all states 0 OOB  [x] Chrome screenshots checked (wide + 340px)
