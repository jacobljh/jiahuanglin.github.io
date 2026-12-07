# Architect brief: phase 3 of the non-tech pass (2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. All paths below are relative to it.

You are the **architect** of one Chinese 通识 track: either a new track or a forced-chain re-chain of an existing one.
Your prompt names the track, and §8 below has its section. You design the track, gather its facts and build its kit,
then write two exemplar lessons. **You stop there.** The coordinator reviews your design and then launches the lesson
writers and reviewers. Do not launch writers yourself.

No Skill applies; ignore skill reminders. Your first action is a Read.

## 0. Context you need

- This is a large self-study site (`all_lessons/`, ~1,650 lessons). Its non-tech (通识) side was audited on 2026-12-06:
  `tools/nontech_audit/NONTECH_AUDIT_2026-12.md` (read §0, §1, §6) and the cluster reports in `tools/nontech_audit/reports/`
  (§8 says which report section is yours; read it in full). Phases 1 and 2 of the fix pass are done (`tools/nontech_audit/BOARD.md`).
- The user's standing request for every track: **"from first principles, apply linearized thinking, for educational
  purposes."** Each track is one forced chain. Every lesson exists because the previous lesson left a question that it
  cannot answer, and every section inside a lesson is forced by the one before.
- **The model kit is `tools/law_qa/`** (《法律的逻辑》, 21 lessons, built 2026-11). Clone its shape:
  `lessons.json` (single source of truth: parts, slugs, h1s, verbatim batons, siblings), `briefs/BIBLE.md`,
  `briefs/WRITER.md`, `briefs/REVIEW.md`, `briefs/RESEARCH.md`, `facts/FACTS_*.md`, `verify.js`, `index_meta.json`,
  `proto/`. Read `tools/law_qa/briefs/BIBLE.md` and `WRITER.md` in full before you design anything, and look at its
  exemplars `all_lessons/law/lessons/00_orientation.html` and `10_proof_standards.html`.
  The series index page is built by `python3 tools/econ_qa/build_index.py tools/<your_kit>` (read that script for what
  `index_meta.json` must hold).
- QA probes: `node tools/cooking_qa/kpi.js FILE click:ID set:ID=V chk:ID` (reads KPI text after actions) and
  `node tools/cooking_qa/layout.js FILE 320|700 [actions]` (canvas text out of bounds).

## 1. Your deliverables (in this order)

1. **Research → FACTS.** `tools/<kit>/facts/FACTS_<topic>.md`, one file per lesson range, under the rules of
   `tools/law_qa/briefs/RESEARCH.md` (copy and adapt it to `tools/<kit>/briefs/RESEARCH.md`): `[V]` = you opened the page
   and saw it; `[~]` = secondary, partial or disputed, with a 「建议教学措辞」 line; `## COULD NOT VERIFY` = banned from the
   lessons. Write as you go; a fact not yet in the file does not exist. Everything a writer will need goes in FACTS:
   numbers, dates, names, studies with year and venue, quotations (short), and, for the re-chains, a re-check of every
   factual claim the old lessons make that the new chain keeps.
   - You may run **at most 2 research subagents** (Agent tool, general-purpose). Give each a disjoint lesson range, the
     RESEARCH.md rules, its output file, and the line "do not spawn agents". You may also research yourself. Budget about
     40 fetches per researcher; prefer WebFetch of stable pages (Wikipedia en/zh, journal abstract pages, Pew, WHO,
     NIST/CODATA, SEP, Britannica) over WebSearch.
2. **`lessons.json`**: series name, dir, parts, every lesson (n, slug, h1), every baton verbatim
   (`in00`, `00-01`, …, `outNN`), siblings (name + dir for every track your lessons cite).
3. **`briefs/BIBLE.md`** with the law BIBLE's sections: §0 red lines (shared rules below plus your track's own),
   §1 engine (one verbatim paragraph) and throughlines, §2 chain table, §3 skeleton (with the self-check section, §2 below),
   §4 widget conventions and palette, §5 one spec per lesson (job, sections, the planned 「反直觉」, the widget model with
   formulas and presets, the FACTS pointer, which sibling lesson to cite rather than re-teach), §6 dedup red lines,
   §7 sibling lesson titles copied **exactly** from the files on disk, §8 QA.
4. **`briefs/WRITER.md` and `briefs/REVIEW.md`**: adapt law's. Keep: one file per writer, "do not spawn agents",
   FACTS-only, batons verbatim, prototype the widget in `proto/wNN.js`, verify before delivering, the final-report
   format, and the reviewer's A–F checklist. Add the self-check rules (§2) and your track's red lines.
5. **`verify.js`**: copy `tools/law_qa/verify.js` and adapt. It must check everything it checks for law, plus:
   - exactly one `<section class="self-check">` holding 2–3 `<details><summary>…</summary>…</details>`, placed before
     the 下一步 callout (before the footer in the finale);
   - for criminal_psychology and computational_mind only: every named study carries an evidence badge
     (`<span class="ev ev-a|b|c|d" data-k="…">`) as in `all_lessons/psychology/` (see `tools/psy_qa/` for the ledger and
     `all_lessons/psychology/lessons/style.css` for the classes);
   - drop law-only checks that do not fit your track.
   Run it on your exemplars; it must report 0 errors apart from links to lessons not yet written.
6. **`proto/spec_check*.js`**: prototype **every** widget model in node before the writers see it, and record in §5
   what the check showed. In earlier series this caught 5–6 broken specs per track: degenerate parameters,
   unreachable states, curves that never cross, formulas with a missing term. A spec you have not run is not a spec.
7. **`style.css`** for the track folder: copy `all_lessons/law/lessons/style.css`, give the track its own accent
   palette, and append the `.self-check` rules from `tools/nontech_audit/SELFCHECK_BRIEF.md` (and the `.ev` badge rules
   for the two psychology sidecars).
8. **Two exemplar lessons**, written by you to the full standard and passing verify:
   `00_orientation` (导览 mode) and one lesson in model-simulation mode (pick the lesson whose widget best shows the
   engine). Writers copy their house style, so they set the bar.
9. **`index_meta.json`** and the series index (`python3 tools/econ_qa/build_index.py tools/<kit>`); a hand-made index is
   fine if the script does not fit, but it must list every planned lesson by part.
10. **`tools/<kit>/REPORT.md`** (your hand-off):
    - the chain in one table, with the engine;
    - the design decisions that depart from the audit's draft chain, and why;
    - the FACTS files, with their `[V]`/`[~]`/COULD NOT VERIFY counts and anything a writer must not use;
    - **writer groups**: disjoint groups of 3–4 consecutive lessons, each with the FACTS file(s) it needs;
    - every link you want **into** your track from other tracks, and every link **out** of it to tracks being built in
      parallel (biology, physics and religion are being designed at the same time; do not link to them, list the links
      here and the coordinator adds them);
    - for re-chains: `old_to_new.json` (old slug → new slug or `null` with the reason) and `moves_pending.json` in the
      `tools/consolidate/moves/` format (`[{"from": "<track>/lessons/<old>.html", "to": "<track>/lessons/<new>.html", "why": "…"}]`);
    - open questions for the coordinator.

Finish with a final reply of one paragraph: where everything is, the chain in one line, the counts, and what you need
the coordinator to decide.

## 2. Rules every phase-3 lesson follows (put them in your BIBLE §0 and §3)

- Chinese, `lang="zh-CN"`, second person, short plain sentences. A term's first use gives the Chinese name plus the
  English (「自然选择（natural selection）」). Concrete case first, abstraction second.
- **Pronoun-neutral:** never 他/她/他们/她们 for a person (「其他」「他人」 are fine). Use a name, a role
  (「研究者」「嫌疑人」「信徒」), 「对方」, or restructure. verify must error on them.
- No LaTeX. Math in Unicode with `<span class="math">` / `<p class="ascii">` and `<sub>/<sup>`. Math derived on the page
  needs no FACTS entry; empirical magnitudes do.
- House skeleton = law's §3: topnav → kicker → h1 → subtitle → `.chain` (baton in / 本课 / baton out → NN+1) →
  出处小注 → 本课路线 → 5–8 numbered sections including one 「X、动手：{widget}」 → 模型的边界 (callout warn) →
  回到主线 → 常见误解 (4–6) → 一句话带走 → **自测** → 下一步 → footer.lesson-nav → script → `<!-- reviewed:v1 -->`.
- **自测** (self-check), right before 下一步:
  ```html
  <section class="self-check"><h2>自测</h2>
  <details><summary>question</summary><p>answer</p></details>
  …
  </section>
  ```
  2–3 questions that make the reader *use* the lesson: compute, predict what changes, apply it to a new case, or explain
  why. At least one predict-or-apply question. Answers give the reasoning in 1–3 sentences, add no new facts, and every
  number in them is computed by script. Never a recall question.
- One 「反直觉」 per lesson: said early, reproduced by the widget, confirmed in 「你会看到」.
- **One widget per lesson**, one `<canvas>`, ids prefixed `wNN-`, vanilla JS IIFE with `var`, no `Math.random`/`Date`
  (use a seeded LCG), DPR-aware, stacks vertically under 560 px, no rotated canvas text, all text inside the canvas at
  320 px, 3–5 KPIs, 2–4 presets that highlight when active. It must **compute** the model, not animate a picture. Every
  widget number quoted in prose is labelled 示意 and equals what kpi.js reads.
- Cross-references: inside the track `第 NN 课《exact h1》` or `第 NN 课` with 0-based file numbers (the step pill shows
  N+1; prose never does). Other tracks: `<a href="../../<track>/lessons/<file>">《Track》第 NN 课《exact h1》</a>`, with the
  title copied from the file, never from memory. Cite a sibling instead of re-teaching it (§6 of your BIBLE).
- 22–45 KB per lesson. Every `<div class="callout…">` closes with `</div>`.

## 3. House rules for you and for every agent you start

- Machine rule (16 GB Mac; put this in every brief you write): heavy checks (a full test suite, full lint, typecheck,
  builds, the EPUB build) go through `bash /Users/jacob/Github/TheBlindBot/bin/heavy-run.sh <command>`, one per call; never
  background or parallel them. `node tools/<kit>/verify.js <one file>`, kpi.js and layout.js on one file are light and
  need no lock.
- **Do not start `python3 -m http.server`, a browser, or headless Chrome.** The node probes are enough.
- Write only inside `tools/<kit>/`, your track's folder (for re-chains: the staging folder named in §8), and your
  scratch scripts. Do not edit the master index `all_lessons/index.html`, other tracks, `tools/epub/`,
  `tools/consolidate/` or any other kit. Anything outside your files goes in REPORT.md for the coordinator.
- Do not commit. Do not run `apply_moves.py`.

## 4. Neutrality, safety and evidence (all tracks)

- Separate 实然 from 应然: what is the case / what the evidence shows, versus what anyone ought to do or believe.
- Contested findings get both sides with their evidence and a graded strength; never stronger than FACTS.
- No real private individuals. Named public figures and historical people only with FACTS backing.
- Health and medicine: say "not medical advice" where a lesson touches treatment; do not hedge settled science into
  false balance (vaccines work; evolution happened; the Earth is ~4.5 billion years old).
- Where a track touches China, Taiwan, Tibet, Xinjiang or other politically contested matters, follow the neutrality
  rules in `tools/world_qa/briefs/BIBLE.md` §0, or leave the topic out.

## 5. Engines and chains

§8 gives each track an engine draft and a chain draft taken from the audit. They are **drafts**: improve them. Test
every seam by asking "does the previous lesson leave exactly this question open, and could the reader not answer it
yet?" If a lesson is not forced, move it, merge it or cut it. Keep the track near the size given; say in REPORT.md
why you changed it.

## 6. Library facts you will need

- Upstream math: `all_lessons/math/lessons/07_derivative.html`, `08_integral_ftc.html`, `08b_exp_log.html`,
  `10_probability.html`, `10b_variance_poisson.html`, `11_linear_algebra.html`, `12_groups_symmetry.html`.
- **math Part II is being split out in parallel** into a new track `all_lessons/ml_math/lessons/` 《机器学习的数学》:
  `math/lessons/NN_<slug>.html` (NN = 19…43) becomes `ml_math/lessons/MM_<slug>.html` with MM = NN − 19 and the same slug
  after the number (e.g. `19_learning_problem` → `00_learning_problem`, `33_information_theory` → `14_information_theory`,
  `41_attention_transformer` → `22_attention_transformer`). Link to the new paths; they will exist when your writers finish.
  Lesson h1s stay the same, so copy the h1 from the current math file.
- Track names as shown to readers: read each track's `lessons/index.html` `<h1>` or its card in `all_lessons/index.html`.

## 7. Coordinator

Report problems in REPORT.md and in your final reply. The coordinator owns the master index, reading paths, EPUB plan,
moves, banners and every cross-track link edit.

## 8. Track sections

### 8.1 《生命的逻辑》 biology (new) · kit `tools/bio_qa/` · folder `all_lessons/biology/lessons/` · about 20 lessons

- Audit: `reports/science.md` §6 "Missing tracks" B, and `NONTECH_AUDIT_2026-12.md` §1 row C and §6.
- **Engine draft:** things that copy themselves with small errors, competing for limited matter and energy, get
  selected: replication + variation + selection, running on an energy flow far from equilibrium.
- **Chain draft:** 00 why living things look designed · 01 life as a far-from-equilibrium network (from chemistry 14)
  · 02 cells, and why they are small (surface/volume) · 03 metabolism and ATP (photosynthesis, respiration) · 04 DNA →
  RNA → protein · 05 gene regulation · 06 mutation · 07 inheritance (Mendel, diploidy) · 08 natural selection
  (exponential growth + variation; math 08b) · 09 drift and population genetics (math 10b) · 10 species and the tree of
  life · 11 origin of life and LUCA · 12 multicellularity and development · 13 ecology and energy pyramids · 14 sex,
  coevolution and the Red Queen · 15 immunity · 16 microbes and epidemics (R₀) · 17 nerves and behaviour (hand to
  psychology and computational_mind) · 18 human evolution (hand to anthropology 13 and history 01) · 19 finale.
  Test the order: e.g. is "origin of life" better right after 04–06, once replication is understood? Does heritability
  and what genes do / do not determine (a top misconception) need a lesson?
- Upstream: `chemistry/lessons/14_chemistry_of_life.html` (read it: it currently hands straight to history), chemistry
  08 (entropy and spontaneity), energy 02, math 08b and 10b. Downstream: psychology 11 (hardware), 16 (development),
  24 (persons, heritability); anthropology 12 (race), 13 (human origins); history 01; training; cooking and beverages
  (fermentation, yeast). Read their titles from disk.
- Red lines: evolution, common descent and deep time are settled; say so plainly, without mocking anyone's faith.
  Human variation: no ranking of groups; heritability is a population statistic, not a per-person share (and is not
  "genetic destiny"). Not medical advice. Epidemic numbers only from FACTS, dated.
- Good widget candidates: surface/volume vs cell size; Wright–Fisher drift vs selection (seeded); selection with
  exponential growth; SIR with R₀ and herd-immunity threshold 1 − 1/R₀; Lotka–Volterra; trophic 10% pyramid; Red Queen
  host–parasite cycles; Hardy–Weinberg; a codon-reading toy.

### 8.2 《物理的逻辑》 physics (new) · kit `tools/phys_qa/` · folder `all_lessons/physics/lessons/` · about 18 lessons

- Audit: `reports/science.md` §6 "Missing tracks" A, and `NONTECH_AUDIT_2026-12.md` §1 row B and §6.
- **Engine draft:** a few quantities are conserved because the laws do not change (energy ⇐ time symmetry, momentum ⇐
  space symmetry, angular momentum ⇐ rotation symmetry; charge). A force is the rate of change of momentum. Bulk behaviour
  is the statistics of very many particles.
- **Chain draft:** 00 why a thrown ball arcs · 01 units, estimation, dimensional analysis · 02 motion and acceleration
  (math 07/08) · 03 Newton's laws · 04 momentum (collisions, rockets) · 05 work and energy · 06 rotation and angular
  momentum (the sports kinetic chain) · 07 oscillation and resonance · 08 waves and sound · 09 pressure and fluids
  (buoyancy, lift, ball spin) · 10 temperature as molecular motion · 11 entropy and engines · 12 charge and fields ·
  13 circuits, magnetism, induction · 14 light as an EM wave, optics · 15 light as quanta, spectra · 16 solids and
  semiconductors · 17 Noether finale: symmetry ⇒ conservation. Test it: should Noether's idea arrive early (at 04/05, so
  the engine is used, not revealed at the end) with the finale as its full statement? Gravity/orbits?
- Owners and dedup (read these lessons and decide; record in §6): `cosmos` 02 (mechanics history), 03 (electromagnetism
  and light), 04–05 (relativity), 08 (quantum); `chemistry` 02–03 (atom, quantised shells), 08 (entropy and
  spontaneity); `energy` 01 (energy quality, Carnot), 06 (grid/electricity), 11 (solar cells); `sports_logic` 08 (kinetic
  chain); `baseball` 04 (hitting physics); `f1`; the `*_play` kinetic-chain lessons. Physics owns the principles;
  cosmos keeps astrophysics and relativity; chemistry keeps chemical applications. Where physics and chemistry 08 both
  touch entropy, decide who owns the statistical definition and say so in REPORT.md.
- Red lines: physics is math-heavy, so the reader is a 通识 learner who did math Part I: derive, do not assert, but keep
  algebra light and always give the number. Historical claims (who discovered what, when) only from FACTS.
- Good widget candidates: projectile with and without drag; elastic/inelastic collisions with momentum and KE bars;
  rocket equation; driven damped oscillator resonance curve; superposition and standing waves; Bernoulli/Magnus;
  Maxwell–Boltzmann speeds vs temperature; Carnot efficiency; RC circuit; induction; photoelectric threshold; band gap and
  doping; Noether: a Lagrangian with and without a symmetry, the conserved quantity drifting when the symmetry breaks.

### 8.3 《宗教的逻辑》 religion (new) · kit `tools/rel_qa/` · folder `all_lessons/religion/lessons/` · about 18 lessons

- Audit: `reports/humanities.md` §7 "Missing tracks and lessons", and `NONTECH_AUDIT_2026-12.md` §1 row D and §6.
- **Engine draft (an outsider's analytical lens, said to be one):** religion as costly, credible commitment that scales
  trust beyond kin and acquaintance — shared beliefs about unseen agents, ritual that is costly to fake, and communities
  that police both. The engine explains *how religions spread and hold together*; it does not judge whether any religion
  is true, and every lesson keeps that line visible (as law keeps 实然/应然).
- **The track must also say what the traditions actually teach, in their own terms:** Hindu traditions, Buddhism,
  Judaism, Christianity, Islam, Confucianism (and the debate over whether it is a religion), Daoism, Chinese folk
  religion; plus secularisation and its debates, religion and violence (balanced evidence), new religious movements.
- Science to cover, each graded for strength: cognitive science of religion (agency detection, minimally
  counterintuitive concepts, error-management), costly signalling (Sosis on communes; Irons), CREDs (Henrich),
  moralising "big gods" and the Seshat controversy (check the 2019 *Nature* paper's retraction status), strict churches
  and religious markets (Iannaccone; Stark & Finke) and their critics, secularisation (Norris & Inglehart; Pew's
  2010–2020 global landscape report).
- Siblings to cite, not re-teach: anthropology 10 (religion & ritual), 11 (rites of passage); history 06 (axial age),
  09 (universal religions & Silk Road); philosophy 16 (god & evil); psychology (agency, social); regimes, world_regions
  and liu_zhongjing where they touch religion and the state. Read their titles from disk.
- **Red lines (strict):** neutrality between religions and between religion and non-religion; describe each tradition
  the way its adherents and mainstream scholarship describe it, with internal diversity; no ranking, no truth verdicts,
  no mockery, no apologetics; insider meaning and outsider models kept apart; no images of prophets; no blame for
  current conflicts; state policy only as verifiable procedure (e.g. a constitution's article), never evaluated; follow
  `tools/world_qa/briefs/BIBLE.md` §0 for China/Taiwan/Tibet/Xinjiang or leave them out. Population numbers only from
  FACTS with source and year.
- Good widget candidates: error-management (cost of a missed predator vs a false alarm → over-detection); a club-good
  model of strictness (free riders vs costly requirements; Iannaccone); cooperation vs group size with and without a
  watching agent; a costly-signal separating equilibrium; cohort replacement in secularisation; a religious-market
  concentration toy.

### 8.4 《犯罪心理学的逻辑》 criminal_psychology (re-chain) · kit `tools/crim_qa/` · staging folder `all_lessons/criminal_psychology_next/lessons/` · about 20 lessons

- Audit: `reports/mind.md` §4 (in full) and Cluster §A–D. Read all 16 current lessons in `all_lessons/criminal_psychology/lessons/`
  (phase 1 fixed some errors; check each audit item again against the current text and FACTS).
- Build the new chain in the **staging folder** (same depth, so `../../psychology/...` links work). The coordinator
  swaps it into place and applies redirects later. Keep old slugs where a lesson survives at a similar position;
  otherwise give new slugs and map them in `old_to_new.json` / `moves_pending.json`.
- **Engine (audit):** every step of a case is a noisy test of a rare event; what it says depends on the base rate, the
  test's discrimination (d′), and a threshold the law chooses by pricing false positives against false negatives. Keep
  「把恶翻译成行为——但翻译不是宽恕」 as the stance. "Understanding vs blame" becomes the threshold question.
- **Add lessons:** a base-rate / d′ / threshold lesson early (so the track stops borrowing it from reconnaissance 02–03;
  cite recon as the companion); victims and the dark figure of crime; place and opportunity (situational prevention,
  hot spots, the age–crime curve); online crime, fraud and radicalisation.
- **Fix:** every content item in `reports/mind.md` §4.3 (mental illness and violence per Fazel 2009; confidence–accuracy
  per Wixted & Wells 2017, matching psychology 05; MAOA graded contested; polygraph per NRC 2003 plus the Concealed
  Information Test; the garbled profiling sentence; the 06/07 confession contradiction). Insanity and jury lessons gain
  China (《刑法》第 18 条; 人民陪审员) next to the US and others, from FACTS.
- **Evidence badges** A–D on every named study, consistent with psychology's ledger (`tools/psy_qa/ledger.py`,
  `errata_guard.py`); each lesson opens with a 「先读」 link to the psychology (or law, recon) lesson it applies and does
  not re-teach it (owner table in `reports/mind.md` §4.7). Law owns deterrence theory (law 08).
- Red lines: no operational guidance for committing a crime or evading investigation; no real private individuals; famous
  cases only from FACTS, without sensational detail; no glamorising offenders; pronoun-neutral throughout (the old track
  has ~237 generic 他).

### 8.5 《计算心智》 computational_mind (re-chain) · kit `tools/cm_qa/` · staging folder `all_lessons/computational_mind_next/lessons/` · about 12 lessons

- Audit: `reports/mind.md` §3 (in full) and Cluster §B. Read all 13 current lessons.
- **Role:** the bridge from `psychology` (evidence-first, no equations) to the tech tracks. Each lesson keeps the maths
  plus an "ML mirror" and ends by handing to a named tech lesson: `world_models`, `reinforcement_learning`,
  `rl_for_llms`, `llm_from_scratch`, `generative_continuous`, `interview_questions/deep_learning`, and the new
  `ml_math` (§6). Copy their titles from disk.
- **Engine:** the brain as holding a generative model, predicting its input and learning from prediction error —
  presented as a strong, *graded hypothesis*, consistent with psychology's grades (e.g. psychology 12 grades
  「多巴胺只是误差」 C).
- **Chain changes (audit):** add efficient coding / information (Barlow) and Bayesian decision theory; move
  consciousness late and shrink it (philosophy 09–10 own the hard problem; psychology 04/23 the evidence); psychiatry
  leans on psychology 25 and keeps only parameter fitting; add LLM–brain alignment evidence to the language lesson;
  fix the stale cross-references and claims (§3.3–3.4: pretraining vs post-training RL, COGITATE 2025, the 2025 Nature
  Neuroscience IIT comment, speech BCIs 2023–24, Othello-GPT world-model debate as contested).
- Evidence badges A–D as in psychology. Self-checks may include small calculations.
- Red lines: claims about brains graded; claims about AI systems dated and sourced (no model-version hype); no
  medical advice in the psychiatry lesson.
