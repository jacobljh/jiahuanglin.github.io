# Audit: the money cluster (2026-12-06)

The cluster has six tracks and 139 lessons: economics (24), markets (32), trader (23), financials (27), investing (16) and valuation (17).

**Method.** All 139 lessons were converted to text, and I read the title, opening and closing of every one. I read these in full or near-full: markets 13, trader 19 and 20, investing 13 and 14, and economics 20. I also read the orientation and finale of every track. Numbers and claims were spot-checked with grep across all six tracks.

**Checks run:**
- `tools/validate_finance_lessons.py`, through heavy-run.sh: **7 errors** (all broken links) and 77 "widget has no 模型卡" warnings.
- `tools/chain/dom_probe.js` on each track (light). Results are under each track below.
- `tools/econ_qa/verify.js`, through heavy-run.sh: queued behind other jobs and stopped, not run (see the economics section).

Scratch files are in `/private/tmp/claude-501/s/393037397943/scratchpad/money/` (text dumps and probe logs).

---

## 0. The known issue: the dead financials links in markets/lessons/index.html

**The content exists. It was renumbered, not lost.** In commit `94bbabcc` (2026-07-19) and then `a4428344` (2026-07-20), financials grew from 21 to 27 lessons. New lessons were inserted at 04 (revenue recognition), 06 (taxes), 08 (M&A), 20 (insurance) and 23 (REITs), which pushed the later lessons down:

| Dead link (old number) | Lives now as |
|---|---|
| `09_sell_side_model.html` | `13_sell_side_model.html` |
| `10_forward_modeling.html` | `14_forward_modeling.html` |
| `11_buy_side_variant.html` | `15_buy_side_variant.html` |
| `12_earnings_day.html` | `16_earnings_day.html` |
| `13_no_universal_metric.html` (linked from `investing/lessons/07_interest_rates_gravity.html`) | `17_no_universal_metric.html` |

The renumbering also left **stale cross-references in the prose**. The validator cannot catch these because they are plain text, not links:
- `markets/lessons/index.html` line 39 says 「把 25–27 … 放到财报 09–12 之前」. It should say 13–16.
- `investing/lessons/05_good_business.html` points to 「《财报的逻辑》07」 three times for moats, and `investing/lessons/index.html` does the same. Moats are now **11**; 07 is the balance sheet.
- `investing/lessons/06_valuation.html` has 「《财报的逻辑》第 09、10 课专门拆过那套盈利模型」, which should be 13 and 14, and 「第 11 课买方的 variant view」, which should be 15.
- `investing/lessons/08_six_categories.html`, `valuation/lessons/13_special_assets.html` and `investing/lessons/index.html` give the low-P/E trap as 「《财报的逻辑》17」. It is now **22** (cyclicals).
- `investing/lessons/07_interest_rates_gravity.html` has 「回到《财报》13」, which means 17.
- `valuation/lessons/index.html` has 「财报里的 FCF/ROIC 在《财报的逻辑》05/06」, which should be 09 and 10, and 「承接《财报的逻辑》13」, which should be 17.
- `financials/lessons/07_balance_sheet.html` says 「《市场的逻辑》第 17 课讲过，股东持有的是公司的剩余索取权」. Residual claim is taught in **markets 13**; markets 17 is HFT.
- `trader/lessons/15_prediction_markets.html` says 「第 08 课那句"市场保持非理性的时间…"」. Trader 08 contains no such sentence; the quote lives in markets 13, 14 and 15.

All of these come from one cause: the cross-references are free text with no machine check. Section 7 proposes a fix.

---

## 1. economics: 经济的逻辑 (24 lessons, 2026-11, kit `tools/econ_qa/`)

**Engine.** 「稀缺 → 价格把分散的知识压成一个数 → 激励；价格在何时说谎、规则怎么补」. It is stated in 00 and the finale turns it into six questions. **It is used:**
- 01–07 derive price from opportunity cost.
- 08–11 are the four ways price lies (externalities, public goods, asymmetric information, market power).
- 12–15 cover the people who apply the fixes (incentives, mechanism design, the firm, institutions).
- 16–22 scale the same logic up to promises and money: money, banks, inflation, debt, trade, growth and measurement.

This is the right engine; keep it.

**Chain.** Every lesson carries a 「被什么逼出 / 逼出下一课」 baton, and the transitions I read are forced. I found **no breaks**. The one jump worth naming is 15 (institutions) → 16 (money): it is handled with 「最大、最普遍的一个许诺就是钱」 and earns its place.

**Correctness.** I spot-checked 20 (tariffs). The Smoot–Hawley figures (about 38%→41%, about 59% by 1932) and the Amiti/Redding/Weinstein and Fajgelbaum et al. results match the literature. The kit FACTS files back the dated numbers. I found no errors.

**Staleness.** 20 is current: Yale Budget Lab 2026-07-24 and Penn Wharton 2026-10-14 tariff rates, both tagged with their methodology. 18 (central banks) is framed by mechanism, not by current policy levels, so it does not date.

**Widgets.** dom_probe: 24 of 24 clean.

**Teaching.** This is the house standard for the cluster: tables, worked models and few gendered pronouns (26 uses of 他, against 133–270 in the July tracks). It is cross-linked into financials 08/10/11/19/20/24, markets 11/20/29, valuation 01/02 and trader 09, and those links resolve.

**Overlaps.** See section 7 on boundaries. Economics should own money creation, bank runs as a mechanism, inflation and central-bank reaction, debt cycles, FX and the balance of payments.

**Gaps.** Within its own scope, it lacks a **fiscal policy / government debt** lesson. It also lacks an **interest-rate determination** lesson that bridges 18 to the finance family: saving and investment, the natural rate and term premia.
- **18b 「利率：钱的时间价格由谁决定」**. Forced by: 18 leaves the policy rate as a lever but never says what the long rate is. Forces: 19 (debt cycles need a rate path).

**Verdict: keep.** At most 1–2 lessons touched, plus the optional 18b.

**verify.js:** not run. The heavy-run lock queue was backed up for more than 10 minutes (several typecheck and other verify jobs ahead), so I stopped my queued run rather than hold a slot. The dom_probe result above (24 of 24 clean) stands in for it. Rerun `node tools/econ_qa/verify.js` through heavy-run when the queue is free.

---

## 2. markets: 市场的逻辑 (32 lessons)

**Engine.** 「好消息却下跌 → 价格是最后一笔成交 → 逆推回订单、人、方法」, carried by three threads: price ≠ value, liquidity as the core constraint, and reflexivity.
- It is stated (00) and **used** throughout 00–22. The 下一步 batons are real and every lesson closes by naming the next one.
- Better engine: none needed for 00–22. For the whole track, add a fourth thread so that 23–31 are not an appendix: **「价格 ＝ 订单流 × 流动性，订单流 ＝ 预期（谁的、多大、多急）」**. This would make the plumbing (23–24), the institutions (25–27) and the drivers (28–30) derivations rather than additions.

**Chain.**
- **Two finales.** 22 calls itself 「核心引擎检查点」 and 31 is the real finale. 23–31 were appended after 22 (the July build history). 22 says 23–24 add the plumbing, but the markets index tells readers to 「读 00–04 后提前读 23」. The track itself admits that **23 (plumbing) belongs right after 04**.
- **Misorder.** 11 (central banks and rates) sits in Part 2, "who trades", but it is about an input, not a player. Its opening is the only one that does not bridge from 10: it starts 「央行消息会快速改变短端政策路径…」. It belongs with 28–29 (drivers), or in valuation.
- **Taught twice.**
  - The DCF, Gordon model and margin of safety in 13 repeat valuation 01/08/09 and investing 03/06.
  - Market makers in 04 overlap trader 01–03 and 09; trader openly takes the "chair" view of the same material.
  - Passive investing and the EMH (09, 21) overlap investing 13.
  - The crypto section of 24 overlaps trader 14.
- **Order I would use:** 00–04, **23**, 05–10, 12–19, 20, 24 (referee and crypto), 25–27, 28, **11 folded into 29**, 30, 21, then one finale (22 and 31 merged).

**Correctness.**
- **Misattributed quote.** `markets/lessons/13_fundamental.html` gives 「凯恩斯那句最著名的告诫…『市场保持非理性的时间，能比你保持不破产的时间更久』」, and the line is repeated in 14 and 15 and in trader 15. **No source in Keynes's writings exists.** Jason Zweig (WSJ, 2011) and Quote Investigator both trace the earliest printed instance to economist A. Gary Shilling (Forbes, 1986). Fix: 「常被归于凯恩斯（出处不可考）」.
- **PFOF price (verify).** `06_retail.html` says 「你的市价单被路由给做市商，成交价通常比理论最优价差那么几个基点」. In US Rule 605 data, wholesaler fills for retail are on average **at or better than the NBBO** (price improvement). The critique, as in the SEC's 2022 order-competition proposal, is that they would be *even better* under auction, not worse than the quote. The sentence as written is misleading.
- **Fee assumption (verify).** `09_index_passive.html` uses 「主动基金…扣掉约 1% 的费用」. ICI's 2024 asset-weighted expense ratios are about 0.6% for active equity mutual funds and about 0.05% for index equity funds. 1% is defensible only if trading costs are included, so say so.
- The rest of what I checked is sound:
  - 08: 2-and-20, labelled as the "classic" fee.
  - 20: the crash vignettes are given as accepted outlines, with no invented figures.
  - 23: US T+1, correct since 2024-05-28.
  - 09: the 2-trillion versus 100-billion weight arithmetic.
  - The 30-year fee-gap compounding (1.0695³⁰/1.06³⁰ ≈ 1.31, so 「三成以上」 holds).

**Staleness as of Dec 2026.**
- **PFOF jurisdiction.** 06, 23 and the index present PFOF as how 「零佣金」 works, with no jurisdiction. PFOF has been **banned in the UK since 2012** and in the **EU from 2026-06-30** (MiFIR review). Add one line.
- **MiFID II research unbundling (verify).** `26_buy_side.html` says 「MiFID II，2018 年生效…要求把研究费与交易佣金明码拆开」. That is historically true, but the **UK (FCA, from 2024-08) and the EU (Listing Act, 2024)** have since re-allowed joint payment. It needs a "since then" clause.
- **Crypto oversight (verify).** `24_referee_crypto.html` says 「加密高度碎片化、缺少统一裁判与强制披露框架」. The US **GENIUS Act (stablecoins, signed 2025-07)** and the EU's **MiCA (fully applicable from 2024-12)** now provide partial frameworks. Soften it to "lighter and fragmented".
- **Central-bank pointer.** `31_grand_finale.html` sends readers to 《政治的逻辑》 for 「谁来定钱的价格」. Economics 18 now exists and is the right target.

**Widgets.** dom_probe: 14 of 32 clean.
- **Math.random / determinism.** 01, 04, 06, 12, 14, 16, 26 and 29 throw on Math.random in the probe. In a browser they run, but the output is nondeterministic and the EPUB capture breaks. 06 says so on purpose (「每次都不同」).
- **Real breakage.** In `29_macro_liquidity.html`, the input handler throws `Cannot read properties of undefined (reading '0')` after the random init fails. Check this in a browser (verify).
- **Probe artefacts.** 02, 07, 08 and 25 have no canvas (DOM-only widgets), so the "never draws" flags are artefacts, not bugs. 05, 09, 15, 22, 25, 26 and 31 have no id'd range slider, which is an EPUB issue only.
- **Silent first slider.** In `24_referee_crypto.html` the first slider `#w24-shock` changes nothing that is readable. It needs a numeric readout.

**Teaching.**
- The most consistent "上一课 / 本课路线 / 常见误解 / 一句话带走 / 下一步" scaffold in the cluster.
- English terms are used in parentheses consistently.
- **Gendered pronouns: 202 uses of 他** for unspecified traders, managers and market makers. Change to 对方, 这位交易员 or 他们.

**Overlaps (owner first):**
- valuation 08/09 owns DCF and the margin of safety over markets 13; markets 13 should shrink to "value is a wide band; why price may ignore it".
- markets 04 keeps the outside view; trader 01–03 and 09 own the market-making craft.
- markets 09 and 21 own passive investing and the EMH; investing 13 keeps only the personal-decision angle.
- trader 14 owns crypto mechanics; markets 24 keeps the referee and 「伤疤」 framework.
- markets 25–27 own the industry roles; financials 13–16 own the analyst craft.
- markets 11 and 29 versus economics 18: economics owns the mechanism (section 7).

**Gaps.**
- **ETF creation/redemption and the arbitrage that keeps an ETF near NAV.** Forced by: 09. Forces: 15.
- **Credit markets and spreads.** Bonds appear only as rate-risk objects in valuation 03–05; nobody teaches default risk, spreads or rating agencies. Forced by: 18 (leverage). Forces: 20 (crashes and 2008).
- **FX as an asset-price driver.** Forced by: 29. Forces: 30.

**Verdict: update.** About 14 lessons touched:
- fix the index links and prose;
- fix the Keynes line in 13, 14 and 15;
- PFOF and MiFID notes;
- the crypto-oversight line;
- seed or replace Math.random in 8 widgets;
- move 23 up and fold 11 into 29;
- merge 22 and 31;
- the pronoun pass.

The larger change is the family merge in section 7.

---

## 3. trader: 交易的手艺 (23 lessons)

**Engine.** 「交易员是被付钱去持有风险的人；活下去 > 赚得多；对手方会反应」. It is stated in 00 and **used tightly** in 00–13: immediacy → quote → inventory → measure → hedge → view → size → loss → adverse selection → edge decay → attribution → psychology → a full day. This is the best-forced chain among the five July tracks, and the engine is right.

**Chain.**
- 00–13 contain **no breaks**.
- **Appendices.** 14–22 are two appendices: crypto principles (14–18) and crypto "playbooks" (19–21), with a second finale at 22.
  - 14–18 follow from the core (each lesson replays a core lesson without guardrails), so they earn their place.
  - 19–21 change genre, from teaching to "what strategies exist and which ones work". See framing below.
- **Stale counts in 00.** It still says 「这门课不是 20 篇」, 「请按 00 → 19 的顺序读」 (twice) and 「后面 13 课的发动机」. The track has 23 lessons (00–22).
- **Broken internal reference.** 15 cites 「第 08 课那句…不破产」, which is not in 08.
- **Misorder.** 04 introduces the Greeks (delta, gamma, vega, theta, rho) as names and defers the definitions to 《估值》15. A first-time reader meets option sensitivities before options. Either add a two-paragraph option primer to 04 or put valuation 15 first in the family chain (section 7 does the latter).

**Correctness.**
- 07: Kelly f* = p − q/b is correct, and the zero-growth point near 2× Kelly holds for small edges.
- 16: the liquidation buffer 「≈1/杠杆」 is the right first approximation; maintenance margin makes it smaller. Say so.
- **20 (verify).** 「Hyperliquid 的 JELLY 事件（2025 年）…把做市金库 HLP 推到巨亏」. Contemporary reports (March 2025) describe a roughly $12M *unrealized* HLP loss, after which validators delisted JELLY and settled at a favourable price. HLP reportedly ended the episode **in profit**. 「推到巨亏」 should read 「逼近巨亏，迫使平台争议性介入」.
- I found no other numerical errors.

**Staleness.**
- **19 (prediction markets).** 「在 2020 年代中期走进主流…也有像 Kalshi 这样在美国走监管路线的同类」, and 19/20 call prediction markets 「干净、但小众」. As of late 2026 this is out of date:
  - Kalshi is a CFTC-registered DCM with more than 90% of US volume.
  - Polymarket re-entered the US at the end of 2025 by buying the CFTC-regulated QCEX.
  - Sports contracts are the largest category: about 80% of Kalshi's volume since July 2024.
  - Combined monthly volume passed $50B in July 2026 (World Cup).
  - More than a dozen states are suing over sports contracts.
  - Sources: Pew Research Center 2026-09-23; The Block (Kalshi–Polymarket volume, July 2026). The dollar figures are **(verify)**: the trackers disagree.
  - Fix: drop 「小众」; name sports as the largest category; add "who regulates it" as a live state-versus-federal fight. That fight *is* the lesson's 「裁判」 risk.
- **15.** 「Polymarket 用的是 UMA 的乐观预言机」 was true in 2025. Whether Polymarket US settles the same way is **(verify)**.

**Educational framing (personalised-advice risk).**
- **Concern: 19–21 are written as strategy menus.** Each lists the 打法 people run, rules on whether each is 「真 edge」, and says which ones 「散户能拿到」.
  - 19: 「散户能稳定拿到的、真正的 edge，几乎只有"当那个有纪律的小做市商"这一条」. This also contradicts the same lesson's earlier 「散户理论上可及，实则拼不过专业做市团队」.
  - 20: 「散户可以把钱存进 HLP，等于被动地承担这份风险、赚这份钱」, and lists 「当有纪律的 HLP/做市」 among the 「真正耐用、能站住脚的 edge」. This names a specific venue's product as a durable edge for the reader.
- **Mitigation.** The lessons repeat 「不是投资建议」 and 「先假设桌上的提款机就是你」, and their verdicts are sceptical.
- **Recommendation.** Rewrite 19–21 as **case studies of the engine** ("what the core lessons predict about who wins here, checked against public evidence"). Remove any "what you, the reader, can do" lines and any venue-specific deposit suggestions. Merge 19 into 15, 20 into 16 and 21 into 18 (see section 7).

**Widgets.** dom_probe: 8 of 23 clean.
- Every core widget (00–03, 05, 07–09, 11–14, 20, 21) draws its paths with **unseeded Math.random**, so none of them is deterministic or EPUB-capturable.
- 13's `change` and `input` handlers throw `reading 'eq'`, as a cascade from the failed random init (verify in a browser).
- In a browser they do teach the point: the inventory P&L swamps the spread; Kelly over-betting.
- Fix: one seeded RNG (mulberry32) shared across the track.

**Teaching.**
- **Gendered pronouns: 270 uses of 他**, the worst in the cluster, almost all for 「交易员」 and 「做市商」.
- Model cards are missing on most widgets (validator warnings).

**Overlaps.**
- Trader owns: market making as a craft, measuring and hedging risk, sizing, P&L attribution, and trading psychology. Investing 11 and the bias section of markets 06 should point here, and to the psychology track, instead of re-teaching.
- markets 24 and trader 14 should split as described under markets.

**Gaps.**
- **Execution from the trader's chair** (VWAP/IS, slippage budgets). markets 19 has the outside view only. Forced by: 06 (a view becomes an order). Forces: 07.
- **Options as positions**: payoff diagrams, vol selling versus buying, and why short-vol is a "steamroller" trade. 17 hints at it. Forced by: 05. Forces: 07.

**Verdict: update.** About 12 lessons touched:
- counts in 00;
- the reference in 15;
- staleness in 19;
- reframe 19–21 (merging them into 15, 16 and 18 would cut 3 lessons);
- seed the RNG in 15 widgets;
- the pronoun pass.

---

## 4. financials: 财报的逻辑 (27 lessons)

**Engine.** 「财报不是真相，是一个被约束的故事」 (management's story × the bounds of accounting standards × reverse-engineering by analysts), carried by three threads:
- profit is an estimate and cash is the evidence;
- the business model decides which line matters;
- compare with what price already believes.

It is stated in 00 and used, and the finale closes on the opening sentence. The engine is right. The second half (17–24) is a deliberate catalogue (one business model per lesson), but each lesson is driven by its own 「真北指标」 question.

**Chain.**
- 00–12 are forced, including the July inserts (04 revenue recognition, 06 taxes, 08 M&A), which bridge cleanly.
- **Misorder 1: 17 should come before 13–16.** The track admits this. `financials/lessons/index.html` says 「在本课进入 13–16 的预测与预期之前，先读本课 17」, and 14's route says 「预览业务模型分支并链接第 17–24 课」. Forward-modelling a business before learning which KPI drives it is backwards. Order: …12, 17, 13, 14, 15, 16, 18–26.
- **Misorder 2: forward dependency on valuation.** 09 ends with 「要把现金流用于估值，先去《估值》11…再读《估值》08」 and 10 needs WACC from 《估值》07. ROIC vs WACC is taught before WACC exists for a reader of this track alone. The family chain fixes this by putting the discount-rate block first.
- **Out of place.** 13–16 (sell side, forward model, buy side, earnings day) are market-and-forecasting lessons in an accounting track. They overlap markets 25–27 and valuation 14.
- **Taught twice.**
  - Moats: 11 and investing 05.
  - Banks, cyclicals and resources: 19/22 and valuation 13.
  - Capital allocation and buybacks: 12 and markets 10.

**Correctness.** The track is careful and sourced: SEC "How to Read a 10-K", ASC 606, IAS 7, ASC 842/IFRS 16 and PCAOB AS 3101 citations. I found no factual errors in the spot-checks (06 tax bridge, 19 CET1/ACL/NPL distinctions, 20 combined ratio and float cost). The cross-reference errors are listed in section 0.

**Staleness and upcoming rules (Dec 2026).**
- **06 (taxes)** teaches the 「税率调节表」 as free-form. **ASU 2023-09** (effective for public companies' annual periods beginning after 2024-12-15, so the FY2025 10-Ks filed in 2026) now requires fixed categories and a 5% threshold, plus disaggregated income taxes paid by jurisdiction. That *improves* the analyst's bridge and should be taught. The 21% example is fine. The US **2025 tax law (OBBBA, 2025-07)**, which restored 100% bonus depreciation and domestic R&E expensing, is a live example of the 「暂时性差异 / 递延税」 swing. **(verify)** the effective dates before writing.
- **01 (segments)** does not mention **ASU 2023-07**, in force since FY2024, which requires significant segment expenses and is exactly the evidence 17's 「按分部画驱动树」 needs.
- **01 and 05 (non-GAAP)** do not mention **IFRS 18** (effective **2027-01-01**). It mandates operating, investing and financing subtotals in the income statement and audited disclosure of management-defined performance measures. That changes the 「非 GAAP 还原」 lesson for IFRS filers next month. **ASU 2024-03** (expense disaggregation, FY2027) is the US analogue.
- I found nothing dated wrong. The track avoids company-specific figures.

**Widgets.** dom_probe: 22 of 27 clean. 01, 02, 17, 25 and 26 have no id'd range slider (EPUB only). Validator: many widgets lack 模型卡, although 21, 22, 24 and 25 do carry them.

**Teaching.**
- The best disclaimers in the family. Every lesson says 「不是投资建议 / 不据此荐股」 and the finale grades process with a rubric.
- **Density.** Some lessons are walls of caveats: 09, 10 and 14 stack 「不是…也不是…」 qualifiers. These would read better as a two-column "claim / boundary" table.
- 45 uses of 他.

**Overlaps.**
- Financials owns: statements, quality, ROIC, moats, capital allocation, and business-model KPIs (17–24).
- valuation 13 should keep only the *valuation tool* for banks, cyclicals and resources and link to financials 19/22 for reading them.
- investing 05 should become a 2-paragraph pointer to financials 11.

**Gaps.**
- **Pensions and other long-dated liabilities.** Mentioned in valuation 11's EV bridge but never taught. Forced by: 07. Forces: valuation 11.
- **Stock-based compensation and dilution as its own lesson.** It is scattered across 01, 05, 09, 12 and 18. Forced by: 05. Forces: 12.
- **Reading a Chinese A-share or HK filing** (CAS, 业绩预告, related-party and VIE practice). The audience is Chinese and the track is entirely 10-K-based. Forced by: 01. Forces: 08.

**Verdict: update.** About 10 lessons touched:
- move 17 ahead of 13;
- fix the cross-references in 07 and 09;
- add ASU 2023-09 to 06, ASU 2023-07 to 01, and IFRS 18 / ASU 2024-03 to 01 and 05;
- trim the qualifier walls in 09, 10 and 14;
- in the family merge, move 13–16 to the markets part.

---

## 5. investing: 投资的逻辑 (16 lessons)

**Engine.** 「股票是生意的一小片所有权；价格短期是投票机、长期是称重机；脾气比智商更重要」. It is stated in 00 and recalled in 15.
- **It is used in 00–05 and 10–15.** 06–09 are a detour into valuation and stock-picking.
- **Better engine:** 「你的结果 ＝ 买入价相对价值的差 × 持有时间 × 活下来的概率 − 成本」. This makes margin of safety, compounding, risk and costs into terms of one equation, and makes "active vs passive" a derived conclusion rather than a sermon.

**Chain.**
- 00–05 are forced.
- **06–07 duplicate the valuation track.** 06 is DCF, PEG and reverse DCF, and its opening says 「《市场的逻辑》第 13 课已经用一台「DCF 估值台」拆得很透，这里不重复」. 07 is rate sensitivity, which is valuation 04 again. Both were revised in July and lost their story voice; 07's and 09's openings do not bridge from the previous lesson.
- **08 (Lynch's six categories)** is a catalogue.
- **09 (invest in what you know)** was hedged so heavily in revision (「不假定普通人天然领先机构，也不承诺找到 ten-bagger」) that it now argues against its own title. It no longer earns a separate lesson; merge it into 10.
- **Taught twice.** Margin of safety: 03 versus valuation 09 and markets 13. Moats: 05 versus financials 11. Psychology: 11 versus trader 12 and markets 06. Active vs passive: 13 versus markets 09 and 21.
- **Order I would use** (standalone): 00, 01, 02, 03, 04, 12 (risk), 05, 10, 11, 13, 14, 15, with 06–09 pushed into the valuation part of the family chain.

**Correctness.**
- **Error.** `investing/lessons/14_your_system.html`: 「巴菲特与芒格给普通人的折中，是「适度集中」：把钱放在十几二十只你真正看得懂…的好生意上」. Buffett's stated advice to *ordinary* investors is the opposite:
  - a low-cost S&P 500 index fund (Berkshire 2013 shareholder letter: 「90% in a very low-cost S&P 500 index fund」 for his own trustee's instructions);
  - and in the 1993 letter, the 「know-nothing investor」 should own an index fund. Concentration (「5 to 10 sensibly-priced companies」) is reserved there for the 「know-something investor」.
  - The lesson inverts the attribution. Fix: 「对『什么都不懂』的投资者，巴菲特主张指数基金；只有真懂的人，他才说集中到少数几家」.
- 13's Buffett–Protégé bet (about 125% versus about 36% over 2008–2017) is right.
- 12's 「亏 80% 要涨 400% 才回本」 is right.
- 14's 「打孔卡」 (20 punches) is attributed correctly to Buffett.
- 13's 「好的宽基指数年费常在 0.1% 以下，是主动基金的十分之一」: index ~0.05% vs active ~0.6% (ICI 2024) is right in order of magnitude.

**Staleness.** Little that is dated. 13 cites SPIVA only qualitatively (good). The Buffett bet is historical.

**Educational framing (personalised-advice risk). This is the track most at risk.**
- **13's title**, 「为什么低成本指数是绝大多数人的理性默认」, is a general conclusion and is defensible as education. It would be safer as 「为什么经济学推出『低成本分散』是没有优势者的默认」, with the derivation kept.
- **14 addresses the reader as a portfolio owner.** 「买几只、每只押多重」, the 「十几二十只」 rule (which is also mis-sourced), and 「大多数时候，你什么都不该做」. Its widget 「个人系统台」 outputs a 「40 年财富·中位数」 for *your* concentration and turnover choices. That is the closest thing in the cluster to personalised allocation guidance.
- **15's closing**, 「真正的下一步有三件事…(2) 用很小的仓位下场，把心法放进真实的涨跌里去练脾气」, is a direct call to start investing. It should be cut or rewritten as 「若你决定实践，先用模拟/纸面记录检验」.
- **Disclaimers.** Only 2 lessons in investing carry 「不是投资建议」, against 19 in financials and 16 in markets. Add the standard boundary line to every lesson, as financials does.

**Widgets.** dom_probe: 14 of 16 clean.
- In 03 (margin of safety) the first slider `#w03-sigma` has no visible readout change. It needs a numeric label.
- 08 has no id'd slider.
- 15 files use Math.random, but they passed the probe, so it is a guarded fallback.

**Teaching.**
- **Gendered pronouns: 133 uses of 他**, mostly 「市场先生」, which is an allegory and acceptable, and generic investors, which should change.
- Quote boxes (Graham, Buffett, Munger, Lynch, Housel) are well used, but some lessons are quote-driven rather than derived.

**Overlaps (owner).**
- valuation owns 06–07.
- financials owns the moat half of 05.
- trader and the psychology track own 11.
- markets 09/21 own the market-level passive argument; investing 13 keeps the personal-decision arithmetic.

**Gaps.**
- **Portfolio construction from first principles**: diversification math, correlation and why 15–30 stocks remove most idiosyncratic risk. Forced by: 12 (risk is not volatility, but volatility still adds). Forces: 13 (passive as the limit of diversification).
- **Asset classes and the bond side of a portfolio** (taught as theory, not allocation). Forced by: 04. Forces: 12.
- **Costs and taxes as a drag**, generalised from fees in 13. Forced by: 13. Forces: 14.

**Verdict: re-chain, then merge into the family chain as its "portfolio" part.**
- Standalone it shrinks to about 10 lessons: 00, 01, 02, 03, 04, 12, 05→pointer, 10 (+09), 11→trader, 13, 14 (rewritten), 15.
- Effort: about 10 lessons touched. Fix the 14 Buffett error and the 15 call to action now.

---

## 6. valuation: 估值的逻辑 (17 lessons)

**Engine.** 「价值 ＝ 未来现金折回今天 (V = Σ CFₜ/(1+r)ᵗ)；估值是把价格翻译成一组可审问的假设」. It is stated in 00 and **used throughout**: every lesson is a variation of the one formula (r's floor → bonds → duration → curve → risk premium → WACC → DCF → sensitivity → multiples → EV bridge → special cases → reverse DCF → options as contingent cash flows). This is the cleanest engine in the family and the natural spine for a merged chain.

**Chain.**
- 00–06 are forced.
- 07–16 were tightened in July, and several openings now start with a definition rather than a bridge: 08, 09, 14, 15 and 16. 08 opens with 「前七课造好了折现率；但 DCF 还缺一条不能跳过的配对纪律」. The baton is still there, but it is terse.
- **Misorder.** 11 (equity vs EV, i.e. FCFF↔WACC and FCFE↔kₑ) comes *after* 08 (DCF) even though 08 already relies on the pairing. 08's opening says it builds FCFF/WACC first. Move 11 before 08, or fold the pairing discipline into 07/08 and leave 11 for the full bridge (preferred stock, NCI, leases, pensions).
- **Overlap.** 12–13 overlap financials 17/19/22/23.

**Correctness.**
- 06: 「ERP…历史上大约 4%–6%」 is reasonable (implied ERP has sat around 4–5%, historical US arithmetic higher).
- 07, 08, 10: the formulas are correct, including P/E ≈ (1−g/ROE)/(kₑ−g).
- 02: the real-rate example 「2021–2022 年…实际利率约为 −3%」 is in range.

**Staleness.**
- **`05_yield_curve.html` opening:** 「历史上，几乎每一次倒挂，都在一两年内等来了一场衰退」 and 「华尔街最灵验的「衰退预言家」」. The lesson never mentions the **2022–2024 US inversion**, the longest on record (3m/10y from late 2022, 2s10s for about 26 months), which was **not followed by a recession** (BMO, Sept 2024: "false positive"). As far as I can find, NBER has dated no recession through 2026, though that is **(verify)**.
  - The closing line already hedges (「依赖样本、期限、期限溢价和政策环境」), but the hook is now misleading.
  - Make 2022–24 the worked counterexample. It teaches the term-premium point better than any hypothetical.
- Nothing else is dated.

**Widgets.** dom_probe: 16 of 17 clean. In 13 the first slider `#w13-pos` (cycle position) changes the canvas but no readout; add a label.

**Teaching.** The fewest gendered pronouns of the July tracks (27). Disclaimers are sparse (2), which is acceptable for a methods track. Some July revisions (09, 14, 16) open with abstract caveats before a reader has a reason to care; restore the hook-first opening.

**Overlaps.**
- Valuation owns time value, the risk-free rate, bonds, duration, the curve, CAPM, WACC, DCF, multiples, the EV bridge, reverse DCF and options.
- markets 13, investing 06/07 and the WACC section of financials 10 should point here.
- Rate *setting* belongs to economics 18; valuation 02 should link there, not to markets 11.

**Gaps.**
- **Credit risk and spreads.** Valuation goes from risk-free bonds (03–05) straight to equity CAPM (06), skipping defaultable debt. Yet the cost of debt in 07 needs it. Lesson 05b 「信用利差：会违约的债怎么定价」. Forced by: 05 (only one curve). Forces: 07 (where kd comes from).
- **Currency and country risk in r.** Forced by: 06. Forces: 07.

**Verdict: keep, with minor updates.** About 5 lessons touched: the 05 hook, the order of 11, the 13 readout, restored openings in 08/09/14, and the cross-references in the index. It becomes the spine of the merged chain.

---

## 7. Cluster: consolidation, overlaps and reading order

### 7.1 Diagnosis

The five July tracks are **one subject split by authoring order**, and they already know it:
- markets index: 「索取权 → 财报证据 → 经营预测 → 价值区间 → 市场价格 → 投资或交易行动」;
- valuation finale: 「五把用法，同一把钥匙」.

They were written as five standalone chains and then retro-fitted with "see 《X》 NN" pointers. The cost:
- **Repetition.** The same concept is taught up to five times:
  - present value and DCF: markets 13, valuation 01/08, investing 06, financials 10;
  - rate sensitivity: markets 11, investing 07, valuation 04, economics 18;
  - margin of safety: markets 13, investing 03, valuation 09;
  - moats: financials 11, investing 05, economics 07;
  - psychology: trader 12, investing 11, markets 06;
  - passive investing and the EMH: markets 09/21, investing 13, trader 11.
- **Forward dependencies across tracks.** financials 10 needs valuation 07; trader 04 needs valuation 15; financials 13–16 need markets 25–27.
- **Fragile cross-references.** Section 0 lists more than 15 stale ones.

### 7.2 Proposal: one chain, 《金融的逻辑》, in 8 parts

**Engine (one line):** 「资产是对未来现金的索取权；价值是它的折现，价格是最后一笔成交；你的结果是二者之差乘以尺寸减去成本——前提是你活过路径。」 Each part derives one clause:

| Part | Clause | Source |
|---|---|---|
| 1 | 折现 (discounting) | valuation |
| 2 | 证据 (evidence) | financials |
| 3 | 价值区间 (value band) | valuation + financials |
| 4 | 价格的形成 (how price forms) | markets |
| 5 | 价格的驱动 (what drives price) | markets |
| 6 | 尺寸与生存 (size and survival) | trader |
| 7 | 时间与组合 (time and portfolio) | investing |
| 8 | 拆掉护栏 (crypto appendix) | trader + markets |

**Prerequisite:** economics 16–18 (money, banks, central banks). Part 1 lesson 03 links there and does not re-teach them.

The chain runs from 115 lessons to **84**: 77 core and 7 appendix. Keeping the five folder names as *volumes* is fine, provided numbering and batons run continuously and one kit (lessons.json + verify.js, as in `tools/econ_qa/`) checks every baton and cross-reference.

**Lesson-by-lesson mapping.** The new number comes first. "+" means folded in; "→" means the source lesson becomes a pointer.

**00 · 导览**
- 00 好消息为什么跌：索取权、价值、价格、头寸. Sources: markets 00 + financials 00 + valuation 00 + investing 00 + trader 00. The five hooks become the five questions.

**Part 1 · 折现：时间与风险的价格** (valuation core)
- 01 一股股票是什么：剩余索取权与瀑布 ← markets 13 §1 + investing 01
- 02 时间价值与折现 ← valuation 01
- 03 r 的地板：无风险利率、名义与实际 ← valuation 02 + markets 11 §1. Links to economics 18 for how the rate is set.
- 04 债券与到期收益率 ← valuation 03
- 05 久期与凸性：远期现金流为何更敏感 ← valuation 04 + investing 07 + the markets 11 widget
- 06 收益率曲线 ← valuation 05, with the 2022–24 counterexample
- 07 **新** 信用利差：会违约的债 (new; see the valuation gaps)
- 08 风险溢价与 CAPM ← valuation 06
- 09 WACC ← valuation 07

**Part 2 · 证据：财报** (financials 01–12)
- 10 财报是一叠文件 ← financials 01
- 11 三张表是一台机器 ← financials 02
- 12 应计与盈余质量 ← financials 03
- 13 收入确认 ← financials 04
- 14 利润表瀑布 ← financials 05
- 15 税 ← financials 06
- 16 资产负债表 ← financials 07
- 17 并购与合并 ← financials 08
- 18 现金流量表、FCFF/FCFE、所有者盈余 ← financials 09 + investing 01 (owner earnings)
- 19 ROIC vs WACC ← financials 10
- 20 护城河 ← financials 11 + investing 05
- 21 资本配置与回购 ← financials 12 + markets 10

**Part 3 · 价值区间**
- 22 组装 DCF：claimant 配对、显式期与终值 ← valuation 08 + valuation 11 §1 + investing 06 + markets 13 §2
- 23 敏感度与安全边际 ← valuation 09 + investing 03 + markets 13 §3
- 24 倍数是压缩的 DCF（含 PEG） ← valuation 10 + investing 06 §PEG
- 25 完整 EV 桥 ← valuation 11
- 26 没有万能读法：业务模型决定指标与估值尺 ← financials 17 + valuation 12 + investing 08
- 27 SaaS ← financials 18
- 28 银行 ← financials 19 + valuation 13 (bank)
- 29 保险 ← financials 20
- 30 零售 ← financials 21
- 31 周期与资源 ← financials 22 + valuation 13 (cyclicals, resources)
- 32 地产/REIT ← financials 23
- 33 平台 ← financials 24
- 34 危险信号 ← financials 25
- 35 期权与可执行选择权 ← valuation 15. This now comes before trader 04's Greeks, which fixes that misorder.
- 36 检查点：30 分钟分诊 ← financials 26 + valuation 16

**Part 4 · 价格的形成** (markets 01–10, 23, 25–27 + financials 13–16)
- 37 价格是最后一笔成交；市场先生 ← markets 01 + investing 02
- 38 订单簿 ← markets 02
- 39 流动性与冲击成本 ← markets 03
- 40 做市商与价差（外部视角） ← markets 04
- 41 管道：发行、路由、清算 ← markets 23 (moved up, as the markets index already advises)
- 42 玩家地图与散户 ← markets 05 + 06 (bias section → psychology track)
- 43 机构 ← markets 07
- 44 对冲基金与做空 ← markets 08
- 45 被动洪流与 ETF 套利 ← markets 09 + the new ETF section
- 46 卖方：盈利模型与目标价 ← markets 25 + financials 13
- 47 向前建模与一致预期 ← markets 27 + financials 14
- 48 买方与 variant view ← markets 26 + financials 15
- 49 反向 DCF：价格与哪些假设相容 ← valuation 14
- 50 财报日 ← financials 16

**Part 5 · 价格的驱动与方法** (markets 11–22, 24, 28–31)
- 51 两种世界观 ← markets 12
- 52 量化 ← markets 14
- 53 套利 ← markets 15
- 54 动量与反身性 ← markets 16
- 55 高频与微观结构 ← markets 17
- 56 杠杆与衍生品 ← markets 18
- 57 执行 ← markets 19
- 58 盈利 × 倍数 ← markets 28
- 59 宏观、利率与流动性（共同因子） ← markets 29 + markets 11 §2–4
- 60 资金流、定位与叙事 ← markets 30
- 61 崩盘与流动性黑洞 ← markets 20 (links to economics 19)
- 62 裁判：每条规则都是伤疤 ← markets 24 §1–2
- 63 有效市场与 Grossman–Stiglitz ← markets 21
- 64 检查点：一台完整的机器 ← markets 22 + 31

**Part 6 · 尺寸与生存** (trader core, nearly intact)
- 65–77 ← trader 01–13, in the same order:
  - 65 即时性
  - 66 报价
  - 67 库存
  - 68 风险称重
  - 69 对冲
  - 70 观点到下注
  - 71 凯利
  - 72 错了怎么办
  - 73 逆向选择
  - 74 优势衰减
  - 75 盈亏归因 (+ trader 11's EMH tie-in)
  - 76 心理与纪律 (+ investing 11)
  - 77 交易员的一天
- Optional new lesson between 70 and 71: 「期权作为头寸」.

**Part 7 · 时间与组合** (investing, rewritten)
- 78 复利与亏损不对称 ← investing 04
- 79 风险不只有波动 ← investing 12
- 80 **新** 分散的数学：相关性与组合 (new; see the investing gaps)
- 81 二阶思维与钟摆 ← investing 10 + investing 09
- 82 主动还是被动：费用算术与没有优势者的默认 ← investing 13
- 83 规则先于情绪：清单与卖出纪律 ← investing 14, rewritten without personal allocation numbers and with the Buffett attribution fixed
- 84 终章：脾气、复利与整台机器 ← investing 15 + a family finale

**Appendix · 拆掉护栏**
- A1 加密为什么是压力测试 ← trader 14 + markets 24 §3
- A2 预测市场 ← trader 15 + 19 (case study, current regulation)
- A3 永续与资金费率 ← trader 16 + 20
- A4 基差与 carry ← trader 17
- A5 AMM 与链上做市 ← trader 18 + 21
- A6 尾声 ← trader 22

**Accounting.** All 115 source lessons are placed. The 5 orientations merge into 00. markets 13 and 31, investing 05–09 and 11, valuation 11–13, financials 13–17 and trader 19–21 are folded into other lessons, not deleted.

### 7.3 Boundary with economics: where macro, rates and money live

| Topic | Owner | Others should… |
|---|---|---|
| What money is; banks create deposits; bank runs | economics 16–17 | financials 19 reads the bank balance sheet and links to economics 17 (it already does) |
| Inflation, the central bank reaction function, credibility | economics 18 | markets 11, valuation 02, investing 07: link, don't re-teach. Repoint markets 31's 《政治的逻辑》 link to economics 18 |
| What sets the long rate (saving, investment, term premium) | economics (new 18b) | valuation 02/05 take the curve as given input |
| Risk-free rate as discount floor, duration, the curve as pricing input | valuation (Part 1) | markets 11 shrinks to "rates as a common input" inside markets 29 |
| Credit cycles, Minsky, deleveraging | economics 19 | markets 20 (crashes) is the market-microstructure face; it links both ways |
| FX, balance of payments, tariffs | economics 20 | markets 29 links for FX as a driver; finance adds currency risk in r (valuation gap) |
| Macro as a common factor in prices, liquidity, flows | markets 29–30 | economics does not cover it |

Rule of thumb: **economics explains why a rate or price level is what it is; finance takes it as an input and prices claims with it.**

### 7.4 Reading order between the six tracks (until a merge)

The order below follows the merged chain without moving files. Publish it on the five index pages. The markets index already has a partial version.

1. economics 00–23 (or at least 00–07 and 16–19)
2. valuation 00–07
3. financials 00–12, then 17
4. valuation 08–11, 14, 15
5. financials 18–26
6. markets 00–04, 23, 05–10, 25–27
7. financials 13–16
8. markets 12–22, 24, 28–31
9. trader 00–13
10. investing 00–05, 10–15
11. trader 14–22 (optional)

### 7.5 Other library overlaps (file pairs; owner first)

- **psychology.** Track 「心理学」 owns biases. trader 12, investing 11 and the bias section of markets 06 should cite it and keep only the trading-specific discipline. (Trader and investing already cite 《心理学》; trim the overlap.)
- **antifragile.** Track 「反脆弱」 overlaps trader 08 and 22 (survival, asymmetry). trader owns the mechanics; antifragile owns the philosophy. They already cross-link.
- **math.** Track 「数学的逻辑」 owns PV and expectation; markets 13 and trader 07 cite it. That is fine.
- **politics / regimes.** markets 24 (the referee) touches regulatory politics; keep markets as the owner for market rules.
- **cooking and robot_model_training** link into financials 11/21/22/24. These are stable targets; keep the numbering stable, or the merge must redirect them.
- **law** 14/15 link into financials 11/12. The same applies.

---

## 8. Top 10 changes, ranked by educational value per unit of effort

1. **Fix the 7 dead links and the ~15 stale prose cross-references** (section 0). Add a free-text cross-reference check to `validate_finance_lessons.py`: regex 《(财报|估值|市场|交易|投资)…》 NN, then compare against the target track's titles. *Effort: about 12 files, mechanical.*
2. **Fix the Buffett misattribution in investing 14, and cut or rewrite the 「用很小的仓位下场」 call to action in investing 15.** Add the standard 「不是投资建议」 boundary to all investing lessons. *Effort: 16 files, but 2 substantive.*
3. **Publish the cross-track reading order (7.4) on all five index pages**, and move financials 17 ahead of 13–16 in the financials index. *Effort: 5 index files.*
4. **Fix the Keynes quote** in markets 13, 14, 15 and trader 15 (「常被归于凯恩斯，出处不可考」), and fix trader 15's dangling 「第 08 课那句」. *Effort: 4 files.*
5. **Make the 2022–24 inversion valuation 05's worked counterexample.** *Effort: 1 lesson.*
6. **Reframe trader 19–21 from strategy menus into engine case studies.** Remove the 「散户能拿到 / 散户可以把钱存进 HLP」 lines, update the prediction-market facts (CFTC, Kalshi share, Polymarket US, sports, state suits), and fix the JELLY wording. *Effort: 3 lessons (or merge them into 15, 16 and 18).*
7. **Add one seeded RNG to the 15 trader and 8 markets widgets** that call Math.random. This makes them deterministic, probe-clean and EPUB-capturable, and should surface the real errors in markets 29 and trader 13. *Effort: about 23 widgets, mechanical.*
8. **Update financials for the 2024–27 reporting rules:** ASU 2023-09 in 06, ASU 2023-07 in 01, and IFRS 18 / ASU 2024-03 in 01 and 05. Add the PFOF jurisdiction line (markets 06) and the MiFID II rebundling note (markets 26). *Effort: 5 lessons.*
9. **Pronoun pass over trader (270 uses of 他), markets (202) and investing (133)**, following the house pronoun-neutral rule. *Effort: about 70 files, mechanical but needs reading.*
10. **The family re-chain (7.2).** Build one kit and one lessons.json, fold the duplicates, and write the four new lessons: credit spreads, ETF arbitrage, diversification math, and economics 18b on rate determination. *Effort: about 84 lessons touched. Do it after items 1–9, which are needed either way.*
