# REPORT — 《计算心智》 forced-chain re-chain (architect hand-off 2026-12-07; saved by the coordinator from the final reply)

Staging `all_lessons/computational_mind_next/lessons/` (exemplars 00_orientation, 04_rl_dopamine, index, style). Live
track untouched. Kit `tools/cm_qa/`.

## Chain (13 lessons, 5 parts; engine verbatim in BIBLE §1, graded A–D)
00 导览：把「大脑在猜」写成能被驳倒的计算 (Bayesian Occam → math 10) · 01 感知是推断 (cue combination → ml_math 13) ·
02 高效编码 NEW (histogram equalisation → ml_math 14) · 03 预测编码 (→ world_models 02, generative_continuous 19) ·
04 奖赏预测误差：多巴胺与 TD (→ RL 05, rl_for_llms 01) · 05 贝叶斯决策 NEW (→ DL interview 09) · 06 无模型与有模型
(→ world_models 09) · 07 表征 (→ llm_from_scratch 02) · 08 大脑与人工网络 (→ DL interview 01) · 09 语言与大模型
(→ llm_from_scratch 09, rl_for_llms 01) · 10 计算精神病学 (→ ml_math 12) · 11 神经解码与脑机接口 (→ generative_continuous 18)
· 12 收官：意识，与这台推断机的边界 (→ philosophy 10).

## Departures
13 lessons (efficient coding + Bayesian decision added; free energy → graded C box in 03; consciousness → finale).
Psychiatry = parameter fitting only (psych 25 owns disorders; not medical advice). psych 12 owns RW/Kamin/Schultz/ANCCR;
cm 04 owns time (TD, Amo 2022). Stale fixes: pretraining vs post-training (banned 「训练目标从头到尾只有一个」); COGITATE
2025 B only for "preregistered predictions failed"; IIT critics 「原则上不可检验」 (「未经检验」 banned); speech BCIs
single-participant, 62 and 78 wpm not chained; Othello-GPT probe B, general world-model claim C.
Prototype fixes: W06 planning charged per decision (habit wins stable 2812 vs 9600; planning wins moving goal 20750 vs
6240); W12 θ 0.7 ignition at c* 0.412; W00 slider capped at 40 (sharp theory still loses, taught); W09 corpus pronoun-neutral.

## FACTS: 191 [V] / 12 [~] / 24 [def] / 52 CNV; GRADES.json 67 keys (A8 B36 C22 D1; 9 reused from psychology, no conflicts)
orientation_rl 00,04 · inference 01–03 · decision 05–06 · machines 07–09 · applications 10–12.
Banned: Trommershäuser 2003 N/radius/time limit; Barlow 1961 / Attneave 1954 beyond bibliography; Gregory as hollow-mask
source; Constantinescu bird example; Tang 2023 beyond abstract; Chile 2021 neurorights; bare MindEye2 「40 倍」; 160 wpm
as measurement; TD-Gammon strength; Schultz 1997 55–80%.

## Writer groups
A 01–03 (inference) · B 05–06 (decision; revised W06 in spec_check2) · C 07–09 (machines; dated AI facts; W09 corpus
verbatim) · D 10–12 (applications; red lines §0.4).

## Links (coordinator)
Inbound to fix at swap: psychology 00:96, 03:156 → 01 (new title); psychology 03:156, 10:137 → 03_predictive_coding;
psychology 12:76 → 04 (new title); psychology 12:152, 13:119 → 06_model_based; psychology 25:63, 26:175 → 10 (new title);
philosophy 10:76 → 09_language_llm, 12_looking_back; master index card (13 rows). Suggested new: psych 11→02, psych 06→05,
psych 21→09, RL 05 & world_models 02/09 → cm.
Out (later): biology neuron lesson ← 02, 07; physics entropy ← 02 and 03's free-energy box.
Moves: moves_pending.json (7: 02→03, 03_free_energy→03, 05→06, 06→07, 07→08, 08→09, 09_consciousness→12); old_to_new.json.

## Coordinator decisions (2026-12-07)
13 lessons accepted. Swap after all lessons pass review. ml_math landed → `pending` dropped from lessons.json siblings.
