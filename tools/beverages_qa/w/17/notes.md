# 17 · 瓶装饮品 — working notes

## Status: DONE (45.3 KB = 44 KiB)
- [x] verify errors=0 (only 18_claims planned-not-written warning)
- [x] kpi targets: 无糖绿茶 pH6 raw → 约 2.5 天 + 肉毒能长; +UHT no asep → 约 4.0 天 + 肉毒关没过; +asep → 一年以上, 风味 中(18); retort → 高(81); 柠檬茶 hot+benzoate → 一年以上, 低(2)
- [x] prose numbers kpi-checked: lemon benzoate-only 188 d; green +benzoate 2.7 vs 2.5 d; green cold 11 d (十来天); green pH 4.6 + hot → 一年以上
- [x] layout 320/700 × 16 states → 0 OOB (use bash script; zsh does not word-split $A)
- [x] greps: no 他/她 (fixed 2 Leistner 他), no 九成五, no LaTeX

## Decisions / deviations
- Added a 6th drink button 「速溶粉（冲之前）」 (aw 0.30) so the 水分 hurdle can light; spec listed 5 drinks.
- Added 「替我搭」 button (min flavour cost that passes 365 d @25 °C) instead of per-drink "industry practice" presets (no FACTS on what factories do).
- Flavour cost COMPUTED (cooking value, z_q 25 °C 示意) rather than fixed none/low/med/high table; gives hot 2 / UHT 14–18 / retort 72–81.
- UHT hold back-solved to F0 = 3 (not shown anywhere); hot-fill 88 °C × 1 min eq (code comment only, labelled model assumption).
- B (botulinum) no growth ≤10 °C (Japan rule alternative), aw < 0.94; Y aw gate 0.62–0.90.
- Drink pH defaults: coffee 5.0 (Rao&Fuller 4.85–5.13), OJ 3.8 (Reddy Tropicana 3.80), green 6.0 (Cabrera brewed soft water); lemon tea 3.0 & milk tea 6.5 = model settings (no bottled/milk-tea pH stated in prose).
- Did NOT cite Arizona/Lipton bottled-tea pH (lead banned bottled-tea pH).
- Ito En: only ingredient list claimed, not its process.
