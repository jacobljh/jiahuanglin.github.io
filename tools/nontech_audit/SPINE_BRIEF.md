# Writer brief: 《运动的逻辑》, the shared sports spine (phase 2, 2026-12)

Repo: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`.

## The problem
The nine sports tracks share one engine: 「每一种竞技，都是一套规则人为制造出来的稀缺；所有战术、位置、数据与审美，都只是
对那个稀缺的理性回应」. Five more ideas are re-derived in 3–7 tracks each, at different times, with different counts
(六项 / 七项 / 八项 / 九项).

You build the one shared track those tracks will link to. A second writer, later, trims the sport tracks down to links
into yours, so your lessons must be complete enough to be the reference.

## Read first
- `tools/nontech_audit/reports/team_sports.md`, section "Cluster: consolidation, overlaps, reading order" (the
  8-lesson chain and the duplication table);
- `tools/nontech_audit/reports/individual_sports.md`, section "Cluster: …" (the shared orientation and the
  kinetic-chain lesson, with its three physics errors);
- every source lesson those sections name, in full, before you write the lesson it feeds;
- `all_lessons/math/lessons/10b_variance_poisson.html` (lesson 01 builds on it; do not re-teach it);
- `all_lessons/psychology/lessons/` on regression to the mean (lesson 04 links there);
- `all_lessons/finance/` does not exist yet. For arbitrage, link `../../markets/lessons/15_arbitrage.html`; the
  coordinator re-points it when finance lands.

## What to build: `all_lessons/sports_logic/lessons/`
`index.html` and nine lessons, as one forced chain:

| File | Lesson | Draws on |
|---|---|---|
| `00_rules_make_scarcity.html` | 规则制造稀缺：九项运动，一张对照表 | every sport's 00 and finale |
| `01_poisson_variance.html` | 计数、泊松与方差：为什么低分运动爱爆冷 | soccer 03, hockey 02 |
| `02_pricing_states.html` | 给状态定价：期望分矩阵 | baseball 05, american_football 05, basketball's PPP |
| `03_ev_revolution.html` | 期望值革命：给每个事件定价 | soccer 11, hockey 12, basketball 11, baseball 11, american_football 11, tennis 11, golf 05, f1 11 |
| `04_luck_vs_skill.html` | 运气与实力：样本量、回归均值、传统统计为什么骗人 | baseball 10, hockey 10, tennis 10, golf 06 |
| `05_conservative_coaching.html` | 期望值决策与保守偏差：短打、第四档、撤门将 | baseball 06, american_football 06, hockey 13 |
| `06_arbitrage_disappears.html` | 套利会消失：Moneyball、Moreyball 与传球革命 | baseball 11/14, basketball 12, american_football 12, f1 12 (rules respond to optimisation) |
| `07_cap_spectrum.html` | 联盟经济学：从强制均势到自由市场 | the league-economics lesson of every sport |
| `08_kinetic_chain.html` | 附 · 动力链：速度怎样从地面一级级叠加到末端 | the seven ball `*_play` 00 lessons |

**Lesson 00 is the shared orientation:**
- the series engine;
- one table of all nine sports along the five axes: continuous ↔ discrete, team ↔ individual, adversarial ↔
  non-adversarial, human ↔ machine, plus snowboard's "you vs gravity";
- what each sport's currency is;
- the recommended reading order: soccer → hockey → basketball → baseball → american_football → tennis → golf → f1 →
  snowboard.

**Lesson 07 has a dated box of labour and cap facts**: NFL, NBA, NHL, MLB (the 2026 bargaining state), European
football and the individual tours.
- Confirm every fact with web search in a primary source (league, CBA or union text, or major outlet), dated
  「截至 2026 年 12 月」.
- Do not write an unconfirmed fact.

**Lesson 08 states the correct physics:**
- proximal segments generate and transfer energy, and distal segments express speed;
- force is not 「逐级放大」;
- the arm's contribution is not small and fixed;
- pronation is not the biggest source of serve speed;
- for accuracy-dominant tasks (a basketball shot, a soccer pass) the chain matters less.

Each lesson:
- the 「线性位置」 strip: `<div class="chain">` with three spans, 被什么逼出 / 本课 / 逼出下一课 (copy the markup
  and CSS from `all_lessons/economics/lessons/18b_long_rates.html` and its `style.css`);
- a source note;
- one deterministic canvas widget:
  - seeded LCG `seed=(seed*1103515245+12345)&0x7fffffff`;
  - no `Math.random`, no `Date`;
  - the first range slider has an `id`;
- 常见误解, then 一句话带走;
- a `<section class="self-check"><h2>自测</h2>` with 2–4 `<details><summary>question</summary><p>answer</p></details>`
  (use the move, not recall; answers add no new facts);
- a 下一步 callout and footer prev/next nav.

**Sport cases:** every lesson uses cases from at least three sports and ends with 「各项运动的那一格」: a short list
linking each sport lesson that applies the idea to its own game.

`index.html` lists the nine lessons with blurbs and says which sport lessons each one is the reference for.

## House rules
- Chinese, in the sports tracks' voice.
- No LaTeX, and no TODO, FACTS or BIBLE words in pages.
- Pronoun-neutral: no generic 他.
- Make `style.css` in your folder by importing `../../soccer/lessons/style.css` and adding the `.chain` and
  `.self-check` rules (see `all_lessons/finance/lessons/style.css` for both).

## Ownership
- **Yours:** `all_lessons/sports_logic/` and your scratch folder,
  `/private/tmp/claude-501/s/393037397943/scratchpad/spine/`.
- **Not yours:** every sport track (do not edit them; another writer trims them after you), the master index, and
  `tools/epub/`.
- If you need a change in a file you do not own, write `NEEDS <file>: <edit>` in your report.

## Checks (light)
- `node tools/chain/dom_probe.js` on every page;
- a relative-link check (every href and src resolves);
- read each lesson once, top to bottom.

Do not commit, start servers or browser tabs, or spawn sub-agents.

**Machine rule** (this Mac has 16 GB): run any heavy check through
`bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command> [args...]`, one per call, never in the background or
in parallel.

## Report (at most 50 lines)
- Per lesson:
  - what it draws on;
  - new facts with sources.
- Unconfirmed facts.
- **For the trim writer**, per sport: which sections or lessons are now duplicates of which spine lesson. This is the
  most important part of the report; be exact.
- Check results.
- `NEEDS` lines.
