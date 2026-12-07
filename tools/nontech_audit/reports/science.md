# Audit report: science cluster (2026-12-06)

Tracks: `math` (44), `cosmos` (16), `chemistry` (15), `energy` (18), `geography` (15). 108 lesson pages.

Method: I extracted the text of every lesson and read the 线性回顾 / 留下的问题 / 下一步 seams of all 108. I read the
orientation, the densest lesson and the last lesson of each track in full, and spot-checked numbers and claims elsewhere.
I ran `node tools/chain/dom_probe.js` on each track. To separate real widget bugs from the probe's determinism rule, I
re-ran the failing pages in a scratch copy of the probe that has a seeded `Math.random`. For the energy track I ran
`tools/energy_qa/verify.js` through the heavy-run lock (see the addendum). I web-checked the
dated facts that matter most. No lesson, index or tool file was edited.

Widget note for every track: dom_probe fails pages for four reasons, and they mean different things.
- **Math.random / Date**: an EPUB determinism rule. The widget works in a browser but captures differently each run.
- **"no range slider with an id"**: only matters to the EPUB builder.
- **"never draws to its canvas"**: a false positive for SVG or DOM widgets.
- **TypeError**: a real defect, *unless* it only follows a Math.random failure.

With a seeded RNG, every TypeError in this cluster disappeared: math 13/24/36 and geography 11 ran clean apart from the
slider-id warning. The `clientX` errors on math 04/20/21/25/37 come from the probe's synthetic mouse event, which has no
coordinates. That is a probe artifact. **No real runtime bug was found in this cluster.**

---

## 1. math — 数学的逻辑 (44)

**Engine.** 「危机 → 发明 → 新危机」 ("数学是一连串被逼出来的发明；确定性是建出来的"). It is stated in 00 and recapped in
15 and 43. It is used well in 00–18: every seam names the wall that the next invention climbs. But it is a *narrative
pattern*, not a set of premises you can derive from. From 19 on, the track silently switches to a second engine:
"learning = minimise a loss over data" (19 → 43). That engine is a good one, and it actually generates 20–42.
- **Better engine for a 通识 math track:** "Keep the old rules; extend the objects until the operation always works
  (closure), then ask what can and cannot be proved or computed." This is the principle 02 already states:
  「新数的运算规则…被'保住旧规律'逼出来」. Make it explicit, because it drives ℕ→ℂ, the limits, the axioms, the groups and
  Gödel.
- **Better engine for the second half:** state 19's loss-minimisation framing as Part II's own engine instead of
  pretending it is the same crisis chain.

**Chain.** Seams are present and mostly forced. Breaks and misorders:
- 11 → 12 (`12_groups_symmetry`) is a break. "We built many structures, can structure itself be studied?" is a pivot,
  not a forced problem. Groups also arrive *after* linear algebra but are never used later except as a name in 40.
- 12 → 13 is weak. "在群与结构里，我们一次次撞见无穷集合" is a pretext. Cantor follows more naturally from 03 (ℝ) or from 06
  (limits).
- 15 → 16/17/18 is a break the track itself admits: 「数学还欠着三块现代地基没补」. Topology (16) is used later only as a
  word ("流形"). Measure theory (17) is placed after Gödel but underpins 10's probability.
- Concepts taught twice: probability and Bayes (10 ↔ 29/32); vectors and matrices (11 ↔ 20–22); PCA (23 ↔ 36); law of
  large numbers (10 ↔ 34). This is planned spiralling, but 10/11 are then not used for eight lessons.
- Missing link: **exponentials and logarithms** are never taught. Yet e, log and doubling are used in 31/33 (log-likelihood,
  entropy), in chemistry 09/10/11 (e^(−Eₐ/RT), ln K, pH = −log), energy 11/15 (learning curves, S-curves), cosmos 13
  (exponential inflation, 2⁹⁰ ≈ 10²⁷) and geography 13 (ΔT ∝ ln(C/280)).
- Missing link: **variance, sample size and the Poisson distribution**. The sports tracks need them. Variance appears only
  in 29 as a parameter of the Gaussian, and Poisson appears nowhere.
- Suggested order:
  - Part I (通识): 00–09, 10 (probability) + new 10b (variance, √n, Poisson), new 06b or 08b (exp/log/e), then 13–15
    (Cantor → Russell → Gödel), then 18 (Turing). Move 11 to the start of Part II.
  - Optional appendix: 12 (groups), 16 (topology), 17 (measure).
  - Part II (ML math): 11, 19–43.

**The missing `12_probability.html` (sports links).** Fourteen links in twelve sports files point to
`../../math/lessons/12_probability.html`, which does not exist:
- `golf/lessons/05_strokes_gained.html`
- `baseball/lessons/04_hitting_physics.html`, `05_run_expectancy.html`, `11_obp_woba.html`, `15_synthesis.html` (×2)
- `soccer/lessons/03_low_scoring.html`, `11_xg.html`, `21_synthesis.html`
- `basketball/lessons/11_four_factors.html`, `15_synthesis.html` (×2)
- `hockey/lessons/02_low_scoring.html`, `12_xg_analytics.html`

The link text is inconsistent as well: 「第 12 课 · 概率」, 「第 13 课（概率）」, 「概率与泊松见…第 12 课」.
- **Point them to `../../math/lessons/10_probability.html`**, titled 《与不确定性讲道理：概率》, and call it 第 10 课. That
  lesson covers expectation, the law of large numbers and small-sample noise (「收敛是大数的特权，不是小数的义务」). This fully
  serves the expected-value links (golf 05, baseball 05/11, soccer 11, basketball 11, hockey 12).
- **A lesson is missing** for the variance links. These are 「低均值 → 高方差 → 弱者有机会」 (soccer 03/21, hockey 02),
  「概率与泊松」 and 「样本越多 → 运气越被平均」 (baseball 15). Math never teaches Poisson, variance-of-a-mean or √n. Add
  `10b_variance_poisson` ("运气有多大：方差、样本量与泊松"). It is forced by 10's 「小样本天生波动大」 and forces 11 (many
  variables at once). Until it exists, the variance links should also go to 10.
- Root cause: pages show a 1-based badge (`10_probability` displays 「第 11 课 / 共 44 课」), while prose uses 0-based file
  numbers. Pick one convention library-wide.

**Correctness.**

| File | Quoted phrase | What is true | Source |
|---|---|---|---|
| `15_godel_incompleteness` | 「系统证明了一句假命题。一个会证明假命题的系统是不自洽的」 | Proving a false arithmetic sentence does not make a system inconsistent. PA + ¬Con(PA) is consistent yet proves a false Σ₁ sentence. Gödel's original proof needs ω-consistency; Rosser's 1936 variant needs only consistency. | SEP, "Gödel's Incompleteness Theorems", §2.3 and §2.5 |
| `15_godel_incompleteness` | 「完备和自洽，你只能选一个。任何强到能做算术的自洽系统…」 | The theorems need an *effectively axiomatised* (recursively enumerable) system. "True arithmetic" is complete and consistent but not effectively axiomatised. Add the condition. | same |
| `12_groups_symmetry`, `index` | 「数学第一次证明'某件事做不到'」 | False by the track's own lesson 03: the irrationality of √2 is an impossibility proof from about the 5th century BCE. The general quintic was also shown unsolvable by Ruffini (1799) and Abel (1824) before Galois; 12 itself names Abel 1824. | Abel 1824; lesson 03 |
| `43_synthesis` | 「softmax 来自第 33 课」 | softmax is introduced in 29 (`29_random_variables`); 33 does not contain it. | grep of the track |
| `01_counting_proof` | 「画出了 38 课的全图」 | The track has 44 lessons. | 00 |
| `15_godel_incompleteness` | 「前十八课，一个引擎」 | This is lesson 15, so the count is stale. | — |
| `24_high_dim_geometry` (closing) | 「一个样本是一个点（19），点张成子空间（20），变换有主轴（21），高维能被压扁（22），而高维本身怪相重重（23）」 | Each number is off by one after a renumber (20 inner product, 21 subspaces, 22 eigen, 23 SVD, 24 high-dim). | file list |
| `28_convex_optimization` (closing) | 「梯度（24）、反向传播（25）、梯度下降（26），又用凸性（27）」 | Should be 25, 26, 27, 28. | file list |
| `00`, `03`, `43` | the Hippasus drowning, told as 「传说」 | It is labelled as legend, which is acceptable. No change needed. | — |

**Staleness.** Low. The ML half names no model versions. 40's AlexNet 2012 is history.
`43_synthesis`: 「学完这些就能直接做出 ChatGPT 了」 is fine as an example.

**Widgets.** No real bugs (see the note above).
- EPUB-determinism failures (Math.random): 10, 13, 19, 23, 24, 28, 29, 30, 31, 32, 34, 35, 36.
- DOM-only widgets (no canvas, which is fine): 00, 03, 14, 15, 26, 43.
- `24_high_dim_geometry`: the first slider `#w23-d` "changes nothing visible" only because the seeded run failed first.
  It works with an RNG.
- Pedagogy: the widgets teach their lessons. `10_probability`'s coin-flip convergence is the right demo, but it should
  also show the band shrinking like 1/√n. That would serve the sports links.

**Teaching quality.**
- No self-checks or exercises in any of the 44 lessons (one weak hit). Each lesson has only a 「常见误解」 box. For a math
  track this is the largest teaching gap: add 2–3 graded problems with folded answers per lesson.
- Mixing: `43_synthesis` 「却仍能对新句子work」 (English word mid-sentence).
- Gendered pronouns for unspecified people: `14_set_theory_paradox` 「某村只有一位理发师，他立下一条铁律」; and
  `30_multivariate_gaussian` 「知道一个人很高，你就会预期他偏重」. Named historical figures are fine.
- Jargon: 「ω」-free Gödel is fine. 17 uses σ-代数 densely without a worked example of a non-measurable set beyond Vitali
  in prose. A table would help.

**Overlaps.**
- `math/10` and `32` ↔ psychology (Bayes, 10 files) and `computational_mind/01_bayesian_brain`. Math should own Bayes'
  theorem; the others should link to math 10.
- `math/19–43` ↔ the tech tracks (`llm_from_scratch`, `gpt_mini`, `generative_continuous`, `reinforcement_learning`).
  None of them links into math 19–43 (grep found zero links), so the ML half is orphaned from the readers who need it.
- `math/15` ↔ `philosophy` (one mention). Math owns it.

**Gaps.**
- `exp_log`: e, compounding, doubling time, log scales. Forced by 08 (the area under 1/x) and by 「为什么复利会爆炸」; it
  forces 09/10.
- `10b_variance_poisson`: described above.
- `differential_equations`: "change determines the future" (Newton's law, decay, growth, oscillation). Forced by
  07/08; it forces 10 (randomness as the alternative to determinism). Physics, energy and cosmos all need it.
- `graphs_networks` (optional): Euler's bridges to networks. It serves geography 11 and economics.

**Verdict: update (structural).** Split the track.
- Part I stays 通识 「数学的逻辑」: 00–10, the two new lessons, 13–15 and 18, with 11, 12, 16 and 17 as an optional
  appendix.
- Part II (11, 19–43) moves to the tech reading path as 「机器学习的数学」, linked from the ML tracks.
- Fix the Gödel and Galois statements, the renumber references, pronouns and the sports links.
- Effort: about 12 lessons edited, 2–3 new, plus index and nav for the split.

---

## 2. cosmos — 宇宙简史 (16)

**Engine.** 「夜空是黑的 ⇒ 宇宙不可能既无限又永恒又静止」 (Olbers' paradox), with 哥白尼原则 as the method. It is stated
and well used through 07, where the paradox is resolved. After 07 the engine is spent. Lessons 08–15 are driven by local
questions (where elements come from, what black holes are), not by the engine. It is a hook, not an engine.
- **Better engine:** 「引力只会吸 vs. 压力（热压 → 简并压 → 无）在一个膨胀、冷却的背景上拉锯」, plus 「光速有限」. This one
  premise derives:
  - star formation and the main sequence (gravity vs thermal pressure);
  - white dwarfs and neutron stars (vs degeneracy pressure, from 08);
  - black holes (pressure loses);
  - structure formation and CMB acoustic ripples (gravity vs radiation pressure);
  - the fate of the universe (gravity vs dark energy).

  Olbers can stay as the hook.

**Chain.** Seams are clean in 00–12. Issues:
- 12 → 13 is a break. 13's recap is about Hawking radiation, but its real driver is 「更早的伏笔（第 07 课）」, the three
  cracks in the hot Big Bang. Inflation answers 07, and dark energy answers 06.
- Misorder: inflation's seeds use 08 (quantum fluctuations), so it cannot sit right after 07.
- Suggested order: 00–09, then 13a (inflation, horizon and flatness, seeds), 10, 11, 12, 13b (dark matter, dark energy,
  fate; dark matter needs 02's rotation curves), 14, 15. This splits 13 in two.
- Stale cross-references, renumber remnants after 03 was inserted:
  - `07_big_bang_cmb` 「留到第 12、14 课再碰它」 (twice) should be 13 and 15.
  - `10_stellar_life` 「→ 黑洞（第 10、11 课）」 should be 11 and 12.
  - `15_unification` 「黑洞中心与霍金辐射（第 10、11 课）」 should be 11 and 12, and 「这是第 06、12 课的开放问题」 should be
    07 and 13.
  - `01_where_are_we` 「边界在第 5、6 课才讲清」 should be 06 and 07.
  - `00_orientation` says 「第 07 课会讲清」 and 「第 05–06 课详谈」 for the same topic.

**Correctness.**

| File | Quoted phrase | What is true | Source |
|---|---|---|---|
| `00_orientation` vs `01_where_are_we` | 「约 2 万亿（2 × 10¹²）个星系」 vs 「装着上千亿个星系」 | The two lessons contradict each other. The 2-trillion figure (Conselice et al. 2016) was revised down to "hundreds of billions" by the New Horizons cosmic-optical-background measurements. Use "数千亿（估计在变）". | Lauer et al. 2021, ApJ 906:77; NASA release Jan 2021 **(verify the exact range)** |
| `13_origin_fate` | 「四条独立的证据」 | Three headings follow (rotation curves, lensing, clusters+CMB). | file |
| `13_origin_fate` | 「目前所有观测…最倾向持续加速 → 热寂」 | See staleness: DESI DR2. | — |
| `07_big_bang_cmb` / `13` / `15` | 北极以北 / 比南极更南 / 南极以南 | Three wordings of one analogy. Harmonise. | — |

The physics checks were fine: Carnot-free; 1/H₀ ≈ 140 亿年; T_CMB 2.725 K; Hawking T ≈ 10⁻⁸ K and lifetime ~10⁶⁷ yr for
one solar mass; 5/27/68 (Planck 2018); LIGO 2015, EHT 2019/2022, Nobel 2017/2020.

**Staleness (Dec 2026).**
- `13_origin_fate` treats dark energy as the cosmological constant with 「最倾向…热寂」. DESI DR2 (March 2025) reports
  evolving dark energy preferred over ΛCDM at 2.8–4.2σ depending on the supernova sample. This is contested: a critical
  review traces part of it to low-z SNe. The lesson should present w(z) as a live question; it affects the fate table.
  Sources: [DESI DR2 II, arXiv:2503.14738](https://arxiv.org/pdf/2503.14738);
  [critical review, arXiv:2512.10585](https://arxiv.org/html/2512.10585v2).
- `06_expanding_universe`: 「H₀ ≈ 70 km/s/Mpc」 with no mention of the Hubble tension (about 67 from the CMB vs about
  73 from Cepheids/SNe). It is the biggest open measurement problem in the field, and a perfect "forced" open question.
  **(verify the current values)**
- `11_black_holes`: the GW section stops at 2015/2017. The GW catalogue now holds hundreds of events, and LIGO's
  GW250114 (2025) tested Hawking's area theorem — a natural bridge to 12. **(verify)**
- `12_hawking_radiation`: 「信息佯谬…至今没有公认的解」 is still true. Consider one line on the 2019 Page-curve/"islands"
  progress. **(verify the wording)**

**Widgets.** 14/17 pages clean. `14_arrow_of_time` fails only the Math.random rule and is fine with an RNG.
`11_black_holes` has no slider id (EPUB only). The widgets match their lessons; the Olbers sight-line widget in 00 is
excellent.

**Teaching quality.**
- No self-checks; there are 「常见误解」 boxes in all 16.
- Hypothetical people gendered: `04_special_relativity` 「哥哥乘飞船…弟弟」. Use 「双胞胎甲/乙」.
- 「《时间简史》对应第 N 章」 boxes in every lesson tie the track to one 1988 book. Fine as homage, but they date the
  framing.

**Overlaps.**
- `cosmos/08_uncertainty` + `09_particles_forces` ↔ `chemistry/02_inside_the_atom` + `03_electron_shells`. Both teach
  quantisation. Owner: chemistry for orbitals and shells, cosmos for the uncertainty principle and the vacuum. Cross-link.
- `cosmos/14_arrow_of_time` ↔ `energy/01_thermodynamics` ↔ `chemistry/08_energy_and_spontaneity` (entropy three times).
  The energy BIBLE already dedups. Owner: chemistry 08 for the definition of entropy, cosmos 14 for the arrow.
- `cosmos/10_stellar_life` ↔ `chemistry/00`, `14` (星尘). Fine, cross-linked.
- cosmos 02–05 and 08 are the library's only physics. See the physics-track gap in the cluster section.

**Gaps.**
- `13a` (split, see Chain).
- Optional `planets_and_life`: how planets form, exoplanets, the habitable zone. Forced by 10 (heavy elements exist)
  and forces chemistry 00 (what those atoms do).

**Verdict: update.** Fix the cross-references, split or reorder 13, and add DESI, the Hubble tension and the galaxy
count. Effort: about 7 lessons.

---

## 3. chemistry — 物质为什么会变 (15)

**Engine.** 「一切化学变化，都是守恒的原子在重新组合；重组的方向由能量与熵决定，速度由路径（能垒）决定。」 It is stated in 00,
used in every lesson, and recapped well in 14. This is the strongest engine in the cluster.
- **A sharper version:** "Electrons go where the free energy is lowest (Coulomb's law + quantisation + Pauli); the
  barrier sets the speed." It would make 05–07 derivations from one force rather than three topics.

**Chain.** Textbook order, and genuinely forced: conservation → atom → structure → shells → table → bonds → shape →
intermolecular forces → ΔG → rate → equilibrium → proton transfer → electron transfer → carbon → life. No breaks.
- Minor: 01 → 02 uses periodicity as the motive for inner structure, but the table itself is explained only in 04. That
  is acceptable, and acknowledged.
- 13 → 14 jumps from "molecules" to "self-replicating life" without cells or evolution. That is a gap, not a break.

**Correctness.**

| File | Quoted phrase | What is true | Source |
|---|---|---|---|
| `14_chemistry_of_life` (prose and widget readout 「碱基对中的氢键总数」) | 「G、C 越多，氢键总数越大，这条双链就越'结实'…这正是富含 G–C 的 DNA 熔点更高的微观原因…宏观性质被分子间力（氢键的多寡）决定」 | GC-rich DNA is more stable mainly because of stronger **base stacking**, not the extra hydrogen bond. Base pairing contributes little to duplex stability. | Yakovchuk, Protozanova & Frank-Kamenetskii 2006, *Nucleic Acids Res.* 34:564 |
| `00_orientation` | 「区区 18 克水里，水分子的数目就比全宇宙的恒星还多」 | 6.0 × 10²³ against 10²²–10²⁴ stars; with cosmos 00's own numbers it is 2 × 10¹² × 10¹¹ = 2 × 10²³. Not robust. Use "一杯水（250 g, ~8 × 10²⁴）". | **(verify)** |
| `00_orientation`, `14` | 「未来的《人类简史》」 | History exists (`history`, 《人类与文明简史》). The wording is stale, and the title differs. | master index |

Spot checks passed:
- 1 mol = 6.022 × 10²³; atom ~10⁻¹⁰ m; nucleus ~10⁻¹⁵ m; mₑ/mₚ ≈ 1/1836.
- K_w = 1.0 × 10⁻¹⁴ at 25 °C; the 10 °C ⇒ 2–4× rule of thumb; Haber ΔH ≈ −92 kJ/mol.
- H₂O 104.5°; Meselson–Stahl 1958.

**Staleness.** Negligible: no dated market or policy facts.

**Widgets.**
- 7/16 pages clean.
- `06_molecular_shape` and `13_carbon_organic` are SVG widgets; the "no draw" failure is a false positive.
- Seven pages lack a slider id (EPUB only).
- `14_chemistry_of_life`'s base-pair widget teaches the hydrogen-bond misconception above. Relabel it "配对规则 + 氢键数"
  and drop the stability inference, or add a stacking readout.

**Teaching quality.**
- No self-checks. Worked numbers are good (pH, K, ΔG).
- 11 uses −log₁₀ without math support (see the math exp/log gap).
- Pronouns are fine.

**Overlaps.**
- `chemistry/08` ↔ `energy/01` (owner: chemistry 08 for ΔG and entropy; energy cites it, good).
- `chemistry/12` ↔ `energy/12_storage` (owner: chemistry 12 for electrochemistry; energy cites it).
- `chemistry/07` and `13` ↔ the `cooking` and `beverages` tracks (water and hydrogen bonds; Maillard; emulsions).
  Chemistry should own the mechanism; cooking and beverages should link to chemistry 07 and 13.

**Gaps.**
- `nuclear_chemistry` (optional): isotopes, radioactivity, half-life. Forced by 00's 「元素的转变属于核反应，是另一回事」;
  it forces energy 10.
- The big gap is biology (cluster section). 14 currently hands straight to history, skipping cells and evolution.

**Verdict: keep (minor fixes).** Fix the DNA stability claim and the widget, the 18 g line, the history title, and add
an exp/log link. Effort: 2–3 lessons.

---

## 4. energy — 能源的逻辑 (18, 2026-10 forced chain, kit `tools/energy_qa/`)

**Engine.** 「能量不会消失，只会变旧…每一个能源问题，最后都落在三个数上：多集中（密度），净剩多少（转换与净能量），能不能在要用的时间和地点出现（平衡）」.
It is stated verbatim, echoed in every 回到主线, and actually used. Three throughlines are traced across lessons
(density 02→03→04→10→11→14; conversion and net energy 01→03→05→13; balance 06→07→12→16). This is the right engine; no
change.

**Chain.** Batons are verbatim and enforced by verify.js. No breaks. One soft spot:
- 08 → 09: 「按账面算…漏了一项：烟囱里飘走的东西」 makes carbon an accounting add-on to LCOE. 09 then becomes the pivot
  of Part 4. It works.
- Optional: 13 (electrification) could precede 11/12, so that "how much clean electricity do we need" is set before
  "how to make and store it". The current order is defensible.

**Correctness.** Numbers are sourced inline, with year and source as BIBLE §0 requires. Spot checks passed:
- Carnot limits: 100 °C/30 °C ⇒ 19%; 300 °C ⇒ 47%.
- Newcomen ≤ 0.5% → Watt ~2%.
- 1 kWh = 3.6 MJ; 12 g C → 44 g CO₂.

No errors found in what I read: 00, 01, 09, 12 in part, 16 and 17 in full, plus spot checks of 02, 03, 04, 07, 10 and 11.

**Staleness (Dec 2026).** The track was written in October 2026 and is the most current in the library. But six things
moved in the last two to five months, and one big event is under-used.

| File | Phrase | Current fact | Source |
|---|---|---|---|
| `16_energy_power` (also `04_oil`, `17_finale`) | The Hormuz section uses 2024 flows (「每天约 2,000 万桶」) and 1973 as 「断供的原型」. The 2026 crisis appears only as one clause: 「2026 年 3 月 11 日宣布的第六次…应对中东冲突造成的供应中断」. | The Middle East conflict that began 28 Feb 2026 cut Hormuz exports to <10% of pre-conflict levels. The IEA called it the largest supply disruption in history and released 400 mb. Cumulative Gulf losses exceeded 1 bn barrels by May. **This is the live proof of the lesson's 流量依赖 principle and should be its lead case.** Current status of the strait in December: **(verify)**. | [IEA stock release](https://iea.org/news/iea-member-countries-to-carry-out-largest-ever-oil-stock-release-amid-market-disruptions-from-middle-east-conflict); [IEA commentary](https://www.iea.org/commentaries/how-global-oil-supplies-have-readjusted-to-help-fill-the-huge-gap-left-by-the-strait-of-hormuz-shock); [OGJ](https://www.ogj.com/general-interest/economics-markets/news/55363530/iea-middle-east-war-triggers-the-largest-supply-disruption-in-history) |
| `09_carbon` | 「据《全球碳收支 2025》…2025 年化石排放预计约 381 亿吨，再创纪录」; budget 「自 2026 年初起算…1,300–1,700 亿吨」, 「只够约 3–4 年」 | Global Carbon Budget 2026 (10 Nov 2026): 2025 fossil emissions were 38.4 Gt. 2026 is projected at 38.2 Gt (**−0.4%, the first projected fall**, oil −1.9% because of the Iran conflict). Total CO₂ is a record 43.3 Gt. The 1.5 °C budget is about 150 Gt from the start of 2027 (under 4 years). | [Carbon Brief](https://www.carbonbrief.org/analysis-fossil-fuel-co2-emissions-set-to-dip-in-2026-as-iran-conflict-hits-oil-use); [Enerdata](https://www.enerdata.net/publications/daily-energy-news/global-carbon-budget-projects-04-decline-global-fossil-co2-emissions-2026.html) |
| `09_carbon` | 「2024 年是有记录以来最热的一年…2025 年约高 1.43 °C」 | WMO provisional (Nov 2026): Jan–Sep 2026 at 1.47 ± 0.13 °C, one of the four warmest years; the final ranking comes in March 2027. The lesson's 2024 statement still holds for now. | [WMO COP31 update](https://wmo.int/resources/publication-series/state-of-climate-update-cop/state-of-climate-update-cop31) |
| `12_storage` | 「锂电池组的加权平均价格…2025 年降到约 108 美元的历史低点；其中用于电网储能的电池组 2025 年约 70 美元」 | BNEF Dec 2026: pack prices **rose** 5% to $117/kWh (only the second rise since 2010). Stationary storage racks rose 23% to $89. China averages $88. | [Energy-Storage.news](https://www.energy-storage.news/battery-pack-prices-rise-for-only-second-time-on-record-as-bnef-reports-5-increase-in-2026/) |
| `08_lcoe` | 「Lazard 第 18 版（2025 年 6 月）」 | Lazard LCOE+ 2026 (v19.0, July 2026): every technology's costs rose (capital costs, rates, tariffs); renewables are still the cheapest new build; storage costs rose. | [Lazard release](https://lazard.com/global-newsroom/lazard-releases-2026-levelized-cost-of-energyplus-report-pr/); [Utility Dive](https://utilitydive.com/news/renewables-remain-cheapest-lcoe-rising-lazard/825443/) |
| `11_solar_wind` | the learning-curve calculator and 「也不能无限外推」 | The BNEF and Lazard 2026 reversals are the perfect worked counter-example: the curve tracks cumulative volume *net of input-price shocks*. Add a "2026: prices went up" box. | as above |

Other dated lines that need a yearly refresh rather than an error fix: the EI Statistical Review 2026 (2025 data; next
edition June 2027), IEA GEVO 2026, EU gas shares (Q2 2026), and the World Nuclear Association count (October 2026).

**Widgets.** dom_probe passes 18/18 lesson pages (only `index.html` "fails", which is expected). The widgets are
deterministic models whose readouts are labelled 示意, and each teaches its lesson's number. 12's "一周的电" and 17's news
converter are exemplary.

**Kit verifier** (`node tools/energy_qa/verify.js`, run through heavy-run.sh): see the addendum at the end of this
report.

**Teaching quality.**
- Best in the cluster: it has worked numbers (energy 00's 「你的一天能量账」, 08's calculator), boxes on the limits of
  each model, consistent 中文＋English on first use, and pronoun-neutral prose (enforced; 2 hits of 他 are named people).
- Self-checks are still thin (4/18). Add a 「先猜再看」 prompt per lesson; the baton questions already suggest them.

**Overlaps.**
- `energy/09_carbon` (§六 外部性与碳价) ↔ `economics/08_externalities`. Energy predates economics. Economics 08
  correctly defers the physics to energy 09, but energy 09 re-teaches the externality, Pigou and cap-and-trade
  mechanism without linking back. Owner: economics 08 for the mechanism, energy 09 for the physical budget and the
  carbon-price numbers. Add one link and cut energy 09 §六 to the numbers.
- `energy/11` learning curve ↔ `economics/21_growth` (which cites energy). Fine.
- `energy/16_energy_power` ↔ `geography/11_cities_networks` + `12_geopolitics_resources` (chokepoints) ↔
  `world_regions/12_arabia_gulf` ↔ `regimes/04_revenue` (resource curse). Energy already cites geography 12 and regimes
  04. Owners: geography 11 for chokepoint geometry, energy 16 for energy flows, world_regions for country detail.
- `energy/09` ↔ `geography/13_humans_remake_earth`. The figures conflict: geography says 1.1–1.2 °C and 420 ppm; energy
  says 1.37 °C and 425.6 ppm (see geography). Owners: geography 13 for the radiative mechanism, energy 09 for the
  numbers. Geography should cite energy 09.

**Gaps.**
- `hydrogen_and_fuels` (optional, or fold into 14): electrolysis, round-trip losses, where hydrogen is worth it. Forced
  by 12's 「把电变成氢…每存一度要丢掉一大半」; it forces 14.
- Nothing else is missing for a 通识 energy track.

**Verdict: update** (staleness, not structure). Rewrite 16 §一–四 around the 2026 Hormuz shock and echo it in 04 and
17. Refresh 09 (GCB 2026, WMO 2026), 12 (BNEF 2026), 08 (Lazard v19) and 11 (the reversal box). Link 09 to economics 08.
Update FACTS first, as BIBLE §0 requires: facts only from the FACTS files. Effort: 6–7 lessons plus FACTS.

---

## 5. geography — 地理的逻辑 (15)

**Engine.** 「这是一个倾斜着、自转着、被太阳不均匀加热、内部还在发热的球」, giving two engines (sun: 冷热与干湿; interior
heat: 高低与轮廓). It is stated in 00, used rigorously through 09, and the human half (10–13) derives from the stacked
maps. This is an excellent first-principles engine. Keep it.

**Chain.** Clean seams.
- 07 → 08 switches engines, but announces the switch (「太阳一概管不着」). Fine.
- Misorder: 05 (orographic rain and rain shadows) uses mountains whose origin is taught only in 08. Acceptable, because
  mountains are observed givens, but 08 could be moved before 05: tectonics needs no climate.
- 12 → 13 (「箭头要掉头了」) is forced.
- 12 is the lesson that least earns its place: Mahan, Mackinder and borders are a different subject (see Overlaps).

**Correctness.**

| File | Quoted phrase | What is true | Source |
|---|---|---|---|
| `00_orientation` | 「伦敦在北纬约 51°，比中国最北的漠河还靠北」 | False. Mohe lies about 52°10′–53°33′N (China's northernmost point is about 53.5°N). London at 51.5°N is *south* of Mohe. Use 「比哈尔滨（约 45.8°N）还靠北约 6°」 or 「和漠河差不多纬度」. | Mohe county gazetteer; any atlas |
| `04_ocean_currents` (prose and toggle widget) | 「那多出来的二十多度热量，是谁送来的？是北大西洋暖流」; 「北大西洋暖流把西欧的'地理纬度'硬生生改写」 | Overstated. Most of the London–Labrador winter contrast comes from prevailing westerlies carrying ocean-moderated maritime air, plus atmospheric heat transport. Ocean heat transport by the Gulf Stream/NAD is a minority contributor. The question is debated, so present it as "westerlies + ocean together". | Seager et al. 2002, *QJRMS* 128:2563 ("Is the Gulf Stream responsible for Europe's mild winters?"); **(verify the current consensus wording)** |
| `00_orientation` | 「全世界的大沙漠，几乎都排在…南北纬 30°」 | It says 「几乎」, and 05/06 cover the Gobi and Taklamakan (rain shadow, continentality). Fine. | — |
| `13_humans_remake_earth` widget | equilibrium ΔT = 3·ln(420/280)/ln2 ≈ 1.75 °C, shown beside the prose 「已升高约 1.1–1.2°C」 | The widget computes equilibrium warming; the prose quotes transient warming. It mentions lags, but the readout should be labelled 「平衡升温（长期）」 so the two numbers don't look contradictory. | — |

**Staleness (Dec 2026).**
- `13_humans_remake_earth` and `14_synthesis`: 「约 420 ppm」 and 「全球均温较工业化前已升高约 1.1–1.2°C」. These are
  roughly 2020 figures. Current values: CO₂ about 425–426 ppm (2025); human-induced warming about 1.37 °C (2025,
  Indicators of Global Climate Change); WMO provisional Jan–Sep 2026 at 1.47 °C. Harmonise with energy 09.
  Source: [WMO COP31](https://wmo.int/resources/publication-series/state-of-climate-update-cop/state-of-climate-update-cop31).
- `00_orientation` and `10_where_people_live`: 「八十亿人（2023 年世界人口约 80 亿）」. That is about 8.2–8.3 bn in 2026
  per UN WPP 2024. **(verify)**
- `11_cities_networks` and `12_geopolitics_resources`: the chokepoint example is 「2021 年一艘货轮在苏伊士运河横了六天」.
  The Red Sea/Bab-el-Mandeb diversions (2023–25) and the 2026 Hormuz shutdown are far stronger current evidence for
  「节点即权力」. Cite energy 16 for the oil numbers.

**Widgets.**
- 8/16 pages clean.
- `11_cities_networks` fails only the Math.random rule; with an RNG it is clean.
- `00_orientation` is a DOM widget (false positive). Seven pages lack a slider id (EPUB only).
- `04`'s "关掉暖流" toggle reinforces the overstated Gulf Stream claim.

**Teaching quality.**
- No self-checks or worked examples (0/15). This is the weakest in the cluster on practice.
  - 01's cos(天顶角) law begs a worked example ("how much less sun per m² at 40°N in December?").
  - 02's f = 2Ω·sinφ does too.
- Pronouns are mostly named people.

**Overlaps.**
- `geography/12_geopolitics_resources` (海权/陆权, 心脏地带, 边界) ↔ `world_regions/01_the_hand`, `02_the_plays`,
  `03_the_board` (borders, 「地理发牌，历史出牌」). World_regions mentions geography in 18 files and links its lessons 03, 05, 06 and 08 most often;
  geography links to neither world_regions nor energy. Owners: world_regions for geopolitics and borders; geography for
  physical geography and generic location mechanisms (10–11).
- `geography/11` chokepoint table ↔ `energy/16` ↔ `world_regions` (Hormuz and Malacca in 5–7 files). Owner:
  geography 11 for the geometry.
- `geography/13` ↔ `energy/09` (CO₂ and warming). Owner: geography 13 for the radiation balance, energy 09 for the
  numbers. Numbers must match.
- `geography/13` ↔ `history/16_modern_world` (大加速). Fine.

**Gaps.**
- `weather_systems`: fronts, mid-latitude cyclones, tropical cyclones. Forced by 03's 「中纬度天气系统（锋面、温带气旋）」
  mentioned in passing; it forces 05.
- `deep_time_climate`: ice ages, Milankovitch, sea-level change. Forced by 07 (biomes follow climate, but climate moved);
  it forces 13 (human change measured against natural change, and the misconception 「气候确实自然起伏过」 needs it).
- `hazards` (optional): earthquakes, volcanoes, floods as engine outputs. Forced by 08 and 09; it forces 10 (why people
  still live there).

**Verdict: update.**
- Fix the London/Mohe error, the Gulf Stream framing and its widget, and the 13/14 climate numbers.
- Refresh the chokepoint examples.
- Merge 12's geopolitics into a slim 「资源与咽喉」 lesson that hands geopolitics to world_regions, and cross-link
  world_regions and energy.
- Optionally add `deep_time_climate`.
- Effort: 6 lessons, plus 1–2 new.

---

## 6. Cluster: consolidation, overlaps, reading order, missing tracks

### Overlap map (owner in bold)

| Topic | Files | Owner and action |
|---|---|---|
| Entropy and the second law | chemistry 08, energy 01, cosmos 14 | **chemistry 08** (definition); energy 01 keeps Carnot and quality; cosmos 14 keeps the arrow. Already mostly cross-linked. |
| Quantisation and atomic structure | cosmos 08–09, chemistry 02–03 | **chemistry 02–03**; cosmos 08 keeps uncertainty and the vacuum. Add links both ways. |
| CO₂, greenhouse, warming | geography 13, energy 09, chemistry (none) | **geography 13** for the mechanism; **energy 09** for the numbers. Harmonise to GCB 2026 / WMO 2026. |
| Externality, carbon price | energy 09 §六, economics 08 | **economics 08**. Energy 09 links and keeps only the numbers. |
| Chokepoints, Hormuz | geography 11–12, energy 16, world_regions (12 and others) | **geography 11** (geometry); **energy 16** (energy flows, the 2026 shock); world_regions (states). |
| Geopolitics, borders | geography 12, world_regions 01–03 | **world_regions**. Shrink geography 12. |
| Probability and Bayes | math 10/32, psychology (10 files), computational_mind 01, sports | **math 10** (and the new 10b). Others link to it. |
| ML math | math 19–43, llm_from_scratch, gpt_mini, generative_continuous, RL | Move math 19–43 into the tech reading path as its prerequisite; today it is linked from nowhere. |

### Reading order across the cluster
Recommended: **math Part I (00–10, plus exp/log and variance) → cosmos → chemistry → geography → energy.**

I would swap the brief's suggested energy → geography so that geography comes before energy:
- energy's BIBLE dedups *to* geography 12 and 13 (chokepoints, humans remaking Earth);
- energy 02 and 11 build on solar irradiance per m², which is geography 01's cos(天顶角) law;
- energy 09's budget presupposes geography 13's radiation-balance mechanism;
- geography needs only cosmos (a rotating, tilted sphere lit by the sun) and a little chemistry (water's heat capacity,
  hydrogen bonds).

Math 12–18 (groups, Cantor → Gödel, topology, measure, Turing) can be read any time after math 10. Math 19–43 belongs
to the tech path.

If the two proposed tracks are built: math I → **physics** → cosmos → chemistry → **biology** → geography → energy, then
on to history, economics and psychology.

### Missing tracks for a first-principles 通识 curriculum

**A. 《物理的逻辑》 (physics), about 18 lessons — needed.** Today physics is scattered:
- mechanics only as history in cosmos 02;
- electromagnetism in cosmos 03 and energy 06;
- thermodynamics in energy 01 and chemistry 08;
- quantum mechanics in cosmos 08.

Nobody teaches momentum, oscillation, waves, fluids or circuits, which the sports tracks (kinetic chains, ball flight)
and energy assume.
- **Engine:** "A few quantities are conserved because the laws don't change (energy ⇐ time symmetry, momentum ⇐ space
  symmetry, angular momentum ⇐ rotation symmetry, charge). Forces are rates of change of momentum. Bulk behaviour is
  statistics of many particles."
- **Chain**, each forced by the last:
  - 00 why a thrown ball arcs;
  - 01 units, estimation, dimensional analysis;
  - 02 motion and acceleration (cites math 07/08);
  - 03 Newton's laws;
  - 04 momentum (collisions, rockets);
  - 05 work and energy;
  - 06 rotation and angular momentum (the sports kinetic chain);
  - 07 oscillation and resonance;
  - 08 waves and sound;
  - 09 pressure and fluids (buoyancy, lift, ball spin);
  - 10 temperature as molecular motion;
  - 11 entropy and engines (hand to energy 01);
  - 12 charge and fields;
  - 13 circuits, magnetism and induction (hand to energy 06);
  - 14 light as an EM wave, optics;
  - 15 light as quanta, spectra (hand to chemistry 03 and cosmos 08);
  - 16 solids and semiconductors (why silicon solar cells and chips work; hand to energy 11);
  - 17 Noether finale: symmetry ⇒ conservation.
- Once it exists, cosmos 02–05 and 08 can cite it and shrink toward astrophysics.

**B. 《生命的逻辑》 (biology), about 20 lessons — needed.** chemistry 14 ends 「生命不是活力，而是…化学反应网络」 and hands
directly to 《人类简史》. Cells, genes, evolution and ecology are never taught. Psychology, computational_mind,
anthropology (13 human origins) and history all assume them.
- **Engine:** "Replicators that copy with small errors, competing for limited energy and matter, get selected:
  *replication + variation + selection, running on an energy flow far from equilibrium.*"
- **Chain:**
  - 00 why living things look designed;
  - 01 life as a far-from-equilibrium network (cites chemistry 14);
  - 02 cells and why they are small (surface/volume);
  - 03 metabolism and ATP: photosynthesis and respiration (cites energy 02);
  - 04 DNA → RNA → protein;
  - 05 gene regulation (one genome, many cell types);
  - 06 mutation;
  - 07 inheritance (Mendel, diploidy);
  - 08 natural selection (exponential growth + variation; cites math exp/log);
  - 09 drift and population genetics (cites math 10b);
  - 10 species and the tree of life;
  - 11 origin of life and LUCA;
  - 12 multicellularity and development;
  - 13 ecology and energy pyramids (cites geography 07);
  - 14 sex, coevolution and the Red Queen;
  - 15 immunity (self vs non-self);
  - 16 microbes and epidemics (R₀, exponential growth);
  - 17 nerves and behaviour (hand to psychology and computational_mind);
  - 18 human evolution (hand to anthropology 13 and history 01);
  - 19 finale.

**C. Statistics.** Do not make a separate track: add math 10b, plus a 「数据会骗人」 lesson (sampling bias, regression to
the mean, correlation ≠ causation) at the end of math Part I. Psychology's regression-to-the-mean lesson can then link
to it.

---

## 7. Top 10 changes, ranked by educational value per unit of effort

1. **Fix the 14 sports links** (12 files) from `math/lessons/12_probability.html` to `10_probability.html`, with uniform
   link text 《数学的逻辑》第 10 课《与不确定性讲道理：概率》. A mechanical edit that removes broken prerequisites from 5
   tracks.
2. **Energy 16 (+ 04, 17): lead with the 2026 Hormuz shock** as the worked case of 「燃料依赖是流量依赖」 (<10% of flows,
   the 400 mb release, the largest disruption on record). 1–3 lessons plus FACTS. It turns the lesson's own first
   principle into the year's biggest news.
3. **Energy 12 / 11 / 08: the 2026 price reversal.** BNEF packs rose 5% to $117/kWh (stationary +23% to $89), and
   Lazard v19 costs rose. Replace 「历史低点」 and add a 「学习曲线也会倒退」 box. 3 lessons; it teaches the limits of the
   model.
4. **Math: add 「指数与对数」.** One new lesson that unlocks chemistry 09–11, energy 11/15, cosmos 13 and geography 13.
5. **Math: add 10b 「运气有多大：方差、样本量与泊松」.** One new lesson that completes the sports prerequisite chain and the
   「低均值→高方差」 links.
6. **Geography factual fixes:** London/Mohe (00), the Gulf Stream framing and widget (04), and the climate numbers in
   13/14, harmonised with energy 09. 4 lessons.
7. **Energy 09: refresh to Global Carbon Budget 2026** (2025 = 38.4 Gt; 2026 projected −0.4%; 150 Gt left for 1.5 °C
   from 2027) and WMO 2026. Link economics 08 for the externality mechanism. 1 lesson plus FACTS.
8. **Chemistry 14: correct the DNA-stability claim** (stacking, not hydrogen-bond count) and relabel the widget. 1 lesson.
9. **Math 15 and 12: correct the Gödel conditions** (effective axiomatisation; consistency vs soundness / ω-consistency)
   and the 「第一次证明做不到」 claim. 2 lessons.
10. **Cross-reference sweep** (script plus review): math 01/15/24/28/43 and cosmos 00/01/07/10/15 stale lesson numbers.
    Then cosmos 13: DESI DR2 and the Hubble tension in 06. About 10 lessons, mostly mechanical.

Larger follow-ons, in order:
- split math (Part II to the tech path);
- build 《生命的逻辑》;
- build 《物理的逻辑》;
- add self-checks to math, cosmos, chemistry and geography;
- slim geography 12 into world_regions.

---

## Addendum: energy kit verifier

Not run to completion. `node tools/energy_qa/verify.js` was queued through `heavy-run.sh` at 19:50. About ten heavy jobs
from other sessions were ahead of it, mostly `npm run typecheck`. After 25 minutes it had not reached the lock, so I
cancelled it rather than hold the queue. The light check did run: `dom_probe.js` passes all 18 energy lesson pages,
with zero Math.random or TypeError failures. To finish the check later, run:
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh node tools/energy_qa/verify.js`. Expect warnings, not errors,
until FACTS and the lessons are refreshed for the staleness items above.

Scratch for this audit: `/private/tmp/claude-501/s/393037397943/scratchpad/sci/` (text extracts, the seeded-RNG probe
`probe_rand.js` is in the parent scratch folder). Note: other auditors share that scratch folder and overwrote my first
extraction script, so I re-extracted into `sci/`.
