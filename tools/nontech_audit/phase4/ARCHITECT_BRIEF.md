# Architect brief: phase 4, two new 通识 tracks (2026-12-07)

Repo root: `/Users/jacob/Desktop/Interview/jiahuanglin.github.io`. All paths below are relative to it.

You are the **architect** of one new Chinese 通识 track: 《医学的逻辑》 or 《战争的逻辑》. Your prompt names it. You
design the track, gather its facts and build its kit, then write two exemplar lessons. **You stop there.** The
coordinator reviews your design and then launches the lesson writers and reviewers. Do not launch writers yourself.

No Skill applies; ignore skill reminders. Your first action is a Read.

## 0. The rules are phase 3's

Read `tools/nontech_audit/phase3/ARCHITECT_BRIEF.md` §0–§7 in full and follow them exactly: deliverables (§1), lesson
rules incl. the 自测 section (§2), house rules incl. the machine rule and "no http.server/browser" (§3), neutrality and
evidence (§4), engines and chains (§5), coordinator (§7). Changes since phase 3:

- The best models to copy now are the phase-3 kits: `tools/phys_qa/` and `tools/bio_qa/` (science, model-simulation
  mode), `tools/rel_qa/` (strict neutrality, two lenses), `tools/crim_qa/` (A–D evidence badges, one engine reused by
  every lesson). Read one of them end to end (lessons.json, BIBLE, WRITER, REVIEW, verify.js, an exemplar) before
  designing; `tools/law_qa/` is still the original pattern.
- biology, physics, religion, the new criminal_psychology (20) and computational_mind (13), and ml_math are **live**.
  Link to them freely (titles copied from disk). The other phase-4 track is being designed in parallel: do not link to
  it; list wanted links in REPORT.md.
- The user's standing request, verbatim for this phase: **"apply linearized thinking, think from first principles,
  this is for educational purpose."** One forced chain; every lesson exists because the previous one leaves exactly
  the question it answers; every section inside a lesson is forced by the one before.
- Kit verifiers must skip files containing `<!-- consolidated-stub -->` when they read sibling folders (old redirect
  stubs share numbers with new lessons). Copy that from `tools/crim_qa/verify.js` or `tools/psy_qa/verify.js`.
- Budget: at most 2 research subagents (disjoint ranges, the RESEARCH rules, "do not spawn agents", the machine rule).

## 8. Track sections

### 8.6 《医学的逻辑》 medicine (new) · kit `tools/med_qa/` · folder `all_lessons/medicine/lessons/` · about 18–20 lessons

- **Where it sits:** after 《生命的逻辑》 (biology; its 16 immunity and 17 epidemics are upstream) and before or beside
  《心理学》. Read biology 00, 15–17, 20 and psychology 25 (disorders) and 26 (therapy). **Psychology 25–26 already teach
  mental disorders and therapy: medicine links to them, it does not re-teach them.** Biology owns immunity mechanics and
  SIR/R₀: cite, don't re-teach. Base rates and signal detection are taught in criminal_psychology 01 and psychology:
  medicine applies them to diagnosis and screening, citing those lessons, with medicine's own numbers.
- **The question the track answers:** how can anyone know whether a treatment works, and what to do for one patient,
  when the body cannot be seen inside, most illnesses get better or worse on their own, and every intervention has a
  cost?
- **Engine draft (improve it):** medicine is acting under uncertainty on a self-regulating body. Three questions
  every medical claim must answer: (1) what is wrong — diagnosis is a test whose meaning depends on how common the
  disease is; (2) does this help — only a fair comparison separates the treatment from natural course, regression to
  the mean and placebo, and benefit is counted in absolute terms (how many must be treated for one to gain); (3) is it
  worth it — every effect has a dose and a harm, so a treatment is a trade between the two, for this person.
- **Chain draft (test every seam; reorder, merge, cut):** 00 why it was so hard to know what works (bloodletting for
  2,000 years) · 01 the body as a regulated system: homeostasis, and disease as regulation failing, invasion or damage ·
  02 natural course, regression to the mean, placebo: why "I took it and got better" proves little · 03 the fair
  comparison: controls, randomisation, blinding (Lind's scurvy trial, the 1948 streptomycin trial) · 04 counting
  benefit: absolute vs relative risk, NNT/NNH · 05 diagnosis as a test: sensitivity, specificity, base rates, likelihood
  ratios (cite crim 01) · 06 screening and overdiagnosis: lead-time and length bias · 07 dose and the therapeutic window:
  pharmacology from first principles (half-life, accumulation, the dose–response curve) · 08 side effects and
  rare harms: why trials miss them, pharmacovigilance · 09 germ theory and antibiotics; resistance as evolution (cite
  biology) · 10 vaccines: from the individual to the herd (cite biology 17 for R₀) · 11 risk factors vs diseases:
  treating blood pressure and cholesterol, surrogate endpoints and when they mislead · 12 cancer as evolution inside the
  body · 13 surgery, anaesthesia and asepsis: what made operations survivable · 14 observational evidence: confounding,
  when you can't randomise (smoking and lung cancer, Bradford Hill) · 15 the evidence machine: meta-analysis, publication
  bias, replication · 16 why life expectancy rose: medicine vs public health, sanitation, nutrition (dated data) ·
  17 health systems and the price of a year of life (QALYs, who pays) · 18 finale. Ask: does mental health need its own
  lesson here (no — link psychology 25–26), and where does chronic disease/ageing belong?
- **Red lines (strict):** **not medical advice** — every lesson that touches treatment says so; no dosing instructions
  for real drugs (widgets use generic or clearly fictional drugs with 示意 parameters); no diagnosis of the reader; do not
  hedge settled science into false balance (vaccines work and their benefit vastly exceeds their risk; evolution; germ
  theory) and do not overstate it either; alternative medicine discussed only through what fair trials show, without
  mockery; no living private patients; historical cases and trial numbers only from FACTS, with year and journal;
  current guidelines and statistics only with source and date (WHO, Cochrane, national agencies). Pronoun-neutral.
- **Good widget candidates:** regression to the mean (patients enrolled at their worst "improve" untreated); a trial
  simulator with/without randomisation (confounded allocation vs coin flip); NNT from baseline risk × relative risk;
  a 2×2 diagnostic table with base-rate slider and likelihood ratios; screening with lead-time and overdiagnosis;
  one-compartment pharmacokinetics (repeated doses, half-life, window); a rare-harm detection simulator (trial size vs
  1-in-10,000 event, rule of three); resistance selection under dosing; a confounding/stratification toy; funnel plot
  with publication bias; life-table life expectancy vs infant mortality.

### 8.7 《战争的逻辑》 war (new) · kit `tools/war_qa/` · folder `all_lessons/war/lessons/` · about 16–18 lessons

- **Where it sits and why it is forced:** 《经济的逻辑》 ends with gains from trade; 《政体的逻辑》 ends with how rule is
  organised and how it fails; 《法律的逻辑》 ends with international law (19) — rules with no court above states.
  Neither asks the next question: **if war is costly to both sides, why isn't there always a deal both prefer?** Today
  war appears only inside history 16 (《现代世界：民族、战争与大加速》) and the case studies of 《世界的逻辑》
  (world_regions). Nothing explains it. Read economics 00 and 23, regimes 00 and 17, law 19–20, history 16 and two
  world_regions lessons with wars in them, and decide the seam (after regimes, or after law) in REPORT.md.
- **Engine (Fearon 1995, "Rationalist Explanations for War"; improve the wording, keep the logic):** war destroys
  value, so some split of the stakes would leave both sides better off than fighting. War happens when that deal fails,
  for three reasons: (1) private information plus an incentive to bluff — each side knows its own strength and resolve
  and has reason to exaggerate; (2) commitment problems — a deal today can't bind a side that will be stronger
  tomorrow (shifting power, first-strike advantage); (3) stakes that cannot be divided (or are treated as
  indivisible). Every war question becomes: what was the bargaining range, and which of the three kept the sides from
  finding it?
- **Chain draft (from the user; test and refine):** 00 why war is a puzzle (it is costly; so why not settle?) · the
  bargaining range · the three causes (one lesson each, or two) · deterrence and credibility (threats, costly signals,
  tying hands, brinkmanship) · the balance of power and why it shifts (power transitions; preventive war) · nuclear
  weapons (deterrence by punishment, second strike, the stability–instability paradox) · alliances (credibility,
  entrapment and abandonment) · civil wars (commitment problems when one side must disarm; rebel finance; why civil
  wars last long) · how wars end (fighting as information; why wars end before total defeat; settlements that hold) ·
  what has changed with drones and cyber (cheaper force, attribution, signalling) · finale. Consider also: domestic
  politics and leaders (audience costs, democratic peace — graded, with critics), the cost of war measured (deaths,
  the long-run decline debate: Pinker vs Braumoeller/Cirillo-Taleb — graded, both sides).
- **Red lines (strict):** analysis, not advocacy — no side taken in any current conflict (Russia–Ukraine, Israel–Gaza,
  Sudan, Myanmar, etc.); real wars used only as procedural, dated, sourced cases with the research's interpretation
  labelled as interpretation; follow `tools/world_qa/briefs/BIBLE.md` §0 for China/Taiwan and other contested matters, or
  leave them out (no Taiwan-strait scenario modelling); **no operational content** — no weapons design, targeting,
  tactics, evasion or how-to (nuclear lessons are about strategy and deterrence theory, never weapon physics beyond a
  sentence); casualty and conflict numbers only from FACTS with dataset and year (UCDP, Correlates of War, SIPRI for
  arsenals) and with the dataset's definitions; no glorification, no gore; contested findings (democratic peace, decline
  of war, the role of nuclear weapons in the "long peace") graded with both sides. Pronoun-neutral.
- **Upstream to cite, not re-teach:** game theory and bargaining wherever economics teaches it (check: economics,
  politics, law), signalling (religion 03–04 costly signals; crim), regimes (state capacity, coups), law 19
  (international law), math 10/10b (probability). Read titles from disk.
- **Good widget candidates:** the bargaining range (two sides, war costs, probability of winning → the set of deals
  both prefer); private information and bluffing (a screening/signalling game: offer vs accept, war probability as a
  function of uncertainty); a commitment problem under shifting power (preventive war when the decline is steep
  enough); deterrence credibility (a threat's expected value; brinkmanship as a shared risk of disaster); second-strike
  stability (first-strike incentive vs survivable forces); alliance chain (entrapment vs abandonment); civil-war
  disarmament dilemma; war of attrition / fighting as learning (beliefs converge, war ends); drone/cyber: cost of force
  vs attribution probability.
