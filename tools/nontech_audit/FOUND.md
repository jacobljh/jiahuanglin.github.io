# Errors found by the phase-2 self-check writers (coordinator log)

**Fixed by the coordinator (2026-12-06):**
- history 01: the pair count now reads 「超过一万对（11,175 对）」.
- geography:
  - 03: Hadley cell height.
  - 05: two wrong lesson references, and the dry vs saturated adiabatic lapse rate.
  - 06: lesson reference, and western Europe's warmth credited to the westerlies (matches lesson 04).
  - 10: Canada vs Labrador.
- drinks:
  - 06: distillation is lesson 07.
  - 13: sparkling wine is lesson 08.
- film:
  - 15: character arc is lesson 10 (×2).
  - 02: the 180° line is in lesson 05.
  - 01: 48 Hz described as reaching the fusion threshold.
- training:
  - 15: four callouts closed with `</p>` instead of `</div>`.
  - 02: sleep and nutrition are lessons 08 and 09.
  - 06: progressive overload is lesson 02.
- reconnaissance:
  - 14: 与门, not 与非门.
  - 00: the reading order runs 00 → 19.

**Open: math part II (19–43) cross-references** (S1 report). These need reading, not a find-and-replace:
- 19: cross-entropy is lesson 33, not 34. 「答案上一课已经备好了」 about vectors refers to lesson 11.
- 21, 24 and 31 (including 31's 合龙 box): they say lesson 28 covers regularisation and uses it to build a convex bowl. Lesson 28 never mentions 正则.
- 34: the next-step numbers are off by one: 19+30 → 20+31, and 24/26/32 → 25/27/33.
- 35: the numbers in 一句话带走 are off by one (19/30/32/24、26 → 20/31/33/25/27).
- 37: the w·x projection is lesson 20, not 11.
- 41:
  - softmax is lesson 29, not 33;
  - residual connections are called an earlier method, but no earlier lesson covers them.
- 42: 「44 课」 should be 46.
- 27:
  - the w² example is not lesson 25's, which used w²+3b²;
  - the widget text overlaps: 「η ≥ 1 → 来回横跳；η > 1 → 发散」.
- 22: det = 0 meaning no inverse was lesson 11, not 「上一课」.

**Open: cosmos** (S2):
- 15: the 回望 chain labels are off by one after 02, because lesson 03 (electromagnetism) is missing from the list.
- 09 (minor): the nucleus is about 1/10¹² of the atom's volume, while chemistry 02 implies 10⁻¹⁵.

**Open: widgets with no id'd slider, flagged by dom_probe and present before phase 2:**
- anthropology 06;
- philosophy 13 (no canvas);
- geography 11;
- film 12;
- drinks 00;
- cooking 16;
- reconnaissance 07 and 13;
- psychology_play 02 (18 handler errors: null textContent in grade() and clearAll());
- math 10 and 15.
- antifragile 02: widget ids still use the `w07-` prefix (cosmetic; it works).

**Open: travel, left stale by the phase-1 reorder** (S7):
- 00:
  - 「14 篇」, 「00 → 13」 and 「后面 13 课」;
  - the 误解 says 「00 → 21」, but the track is 20 lessons, 00–19.
- 02: 「上一课提到的彗星号早期事故」, but lesson 01 never mentions the Comet.
- 04: 「100 城 … 枢纽辐射 ≈ 100 条（约 2N）」 contradicts itself.
- 16: its opening describes lesson 11 as 「上一课」.
- 17: 「回扣 L12」 should be L16.
- 18: its closing teaser promises an airline twin lesson, but the next lesson is 19.
- 19:
  - 「L15–L15」;
  - 「三场品牌横评」, but there is now one lesson;
  - its chain lists L07 after L18, the old order.

**Fixed by the fixer (2026-12-06):**
- math 19: cross-entropy now points to lesson 33; 「答案上一课已经备好了」 now credits lesson 11 (线性代数).
- math 21: no longer says lesson 28 covers regularisation; it now points to lessons 31 (MAP, the probability view) and 39 (generalisation).
- math 24: 「后面讲优化时还会专门登场」 now points to lessons 31 and 39.
- math 31: the route and the 「正则项的真身」 sentence cite only lesson 21. The 合龙 box no longer says lesson 28 built the convex bowl: it explains in place that λ‖θ‖² is itself a bowl, so adding it to a convex loss leaves one minimum (building on 28's 「局部最优即全局最优」).
- math 34: the next-step numbers are now 20+31 and 25/27/33.
- math 35: 一句话带走 now reads 第 20 / 31 / 33 / 25、27.
- math 37: the w·x projection is credited to lesson 20 (the dead link to 11 is gone).
- math 41: softmax in 误解 points to lesson 29. Residual connections are no longer called an earlier method; one sentence now introduces them in place, building on lesson 26's chain rule.
- math 42: 「44 课」 → 「46 课」.
- math 27: the example is now presented as lesson 25's bowl w²+3b² cut down to w². The widget hint reads η in 0.5–1 → oscillates but converges; η = 1 → oscillates forever; η > 1 → diverges.
- math 22: 「回想上一课」 → lesson 11's determinant (lesson 21's null space noted as the same idea).
- cosmos 15: the 回望 mini-flow now runs 00 → 15, with a new 02→03 / 03→04 step for electromagnetism. The heading, route, hint, button and paragraph text now say 00→15. The replay array gained 「03 电磁与光」, and the scale-label lesson numbers in the widget were shifted to match.
- cosmos 09: the nucleus is now 「体积约千万亿分之一，即 10⁻¹⁵」 (radius ratio 10⁻⁵, cubed). chemistry 02 already said 10⁻¹⁵ and is unchanged.
- travel 00: 14 篇 → 20 篇, 00 → 13 → 00 → 19, 后面 13 课 → 后面 19 课, 误解 00 → 21 → 00 → 19. The mini-flow and lesson-flow already matched the index.
- travel 02: the Comet reference now points to this lesson's own 背景小注 and names the 1954 fatigue break-ups.
- travel 04: 「≈ 100 条（约 2N）」 → 「≈ 100 条（约 N；分单双向数才是约 2N = 200）」.
- travel 16: the three passages that called lesson 11 「上一课」 now say 第 11 课. The 线性回顾, which really is about lesson 15, is unchanged.
- travel 17: 回扣 L12 → L16.
- travel 18: the 「孪生兄弟」 teaser now says the airline twin was already covered in lesson 07, and hands off to the 收官 question.
- travel 19: 「L15–L15 三场品牌横评」 → one lesson, L15 四种拧法 (背景小注, mini-flow, 回望 paragraph). L07 now sits after L06 in the 背景小注 and in the narrative chain. The 当家人 steps and the 暗线 now run L07 → L18. 「最后两步」 → the two chairs L07 and L18 (hint, widget text).
- Not fixed, outside the listed items: cosmos 04–15 `<title>` tags still carry the pre-insert numbers (e.g. 04_special_relativity's title says 「03 ·」). The step-pills and nav are correct.

**Note on dom_probe's "no range slider with an id"** (coordinator, after reading `tools/epub/render.py`): this is not an
e-book blocker. The builder always captures each canvas's default frame. It sweeps the first range input in the widget
whether or not it has an id. A click-only widget (finance 34, cooking 16, film 12 and others) still appears in the book,
as its default frame. Only widgets with no canvas lose their picture. No fix is needed for the slider-only cases.
