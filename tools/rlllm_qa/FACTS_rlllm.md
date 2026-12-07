# FACTS_rlllm.md — the only permitted fact base for "RL for LLMs, from first principles"

Built 2026-12-06 from primary sources: arXiv PDFs converted to text, official lab blogs and tech reports, official framework READMEs and docs.
Rule for writers: a number or claim that is not in this file must not be stated as fact. Cite items as "FACTS A7".
Track rules (BIBLE_rechain): no LaTeX, pronoun-neutral wording. The only hardware to name is H100/H800 and GB200/GB300 NVL72, using the BIBLE_moe §5 constants. Never mention Vera Rubin.

Tags
- [VERIFIED]: read in the primary source named on the item.
- [SECONDARY]: seen only in a reliable secondary source (which is named), or taken from official code or docs rather than the paper's prose.
- [CORRECTED]: verified in the primary source, and at least one source lesson states it wrongly. The item gives the right value, and section I and "CORRECTIONS TO THE DRAFT" give the details.
- [UNVERIFIED]: could not be confirmed. The item states what was found.

Reused from tools/moe_qa/FACTS_moe.md (cite those items directly; they are not repeated here):
- FACTS_moe E27: GSPO (Zheng et al., Qwen, arXiv 2507.18071). Sequence-level, length-normalised importance ratio, clipped per sequence. Motivated by MoE instability; removes the need for Routing Replay.
- FACTS_moe E28: Rollout Routing Replay, R3 (Ma et al., arXiv 2510.11370). KL between the training and inference distributions falls from about 1.5e-3 to 7.5e-4. Slowdown is about 3.45%. Score goes from GSPO 66.76 to GSPO+R3 69.00.

Math notes are marked (math). Anyone can re-derive them; they need no source.

---------------------------------------------------------------------

## A. Algorithms

**A1. REINFORCE (likelihood-ratio policy gradient)** [SECONDARY]
- The gradient of expected reward is E[R · ∇ log π(y)]. Subtracting a baseline b that does not depend on the sampled action leaves the expectation unchanged and can lower the variance (math).
- Source: Williams, "Simple statistical gradient-following algorithms for connectionist reinforcement learning", Machine Learning 8:229–256, 1992. The PDF was not fetched. The citation is standard and is repeated in the RLOO paper (A5).

**A2. PPO clipped objective and defaults** [CORRECTED]
- L_CLIP = E_t[ min( r_t·A_t , clip(r_t, 1−ε, 1+ε)·A_t ) ], where r_t = π_θ / π_old. The paper's default is ε = 0.2.
- MuJoCo settings: horizon 2048, Adam step size 3e-4, 10 epochs, minibatch 64, γ = 0.99, GAE λ = 0.95.
- Roboschool: 15 epochs.
- Atari: 3 epochs, step size 2.5e-4 × α (α annealed from 1 to 0), λ = 0.95.
- So the number of epochs per batch in the paper is 3, 10 or 15. None of these is "4–10 SGD steps".
- Source: Schulman, Wolski, Dhariwal, Radford, Klimov, "Proximal Policy Optimization Algorithms", arXiv Jul 2017. https://arxiv.org/abs/1707.06347

**A3. GAE** [VERIFIED]
- An exponentially weighted sum of TD residuals: A_t = Σ_l (γλ)^l · δ_{t+l}, where δ_t = r_t + γV(s_{t+1}) − V(s_t). It is analogous to TD(λ).
- λ = 0 gives the one-step TD advantage, which has low variance and more bias. λ = 1 gives the Monte Carlo return minus V, which has high variance (math).
- Source: Schulman, Moritz, Levine, Jordan, Abbeel, "High-Dimensional Continuous Control Using Generalized Advantage Estimation", arXiv Jun 2015. https://arxiv.org/abs/1506.02438

**A4. GRPO (DeepSeekMath)** [VERIFIED]
- "Foregoes the critic model". The baseline comes from a group of G outputs per question.
- Outcome supervision: the advantage of every token of output i is (r_i − mean(r)) / std(r).
- The loss averages over the tokens of each output (1/|o_i|) and then over the group (1/G).
- The KL to the reference is added directly to the loss, not to the reward. The estimator is π_ref/π_θ − log(π_ref/π_θ) − 1. The paper calls it "unbiased" and "guaranteed to be positive"; this is Schulman's k3 (A10).
- RL settings:
  - learning rate 1e-6
  - KL coefficient 0.04
  - 64 samples per question
  - maximum length 1024
  - batch 1024
  - a single update per exploration stage
- The RL in DeepSeekMath used a neural reward model, not a rule verifier.
- Results: DeepSeekMath-Instruct 7B to RL, GSM8K 82.9 → 88.2 and MATH 46.8 → 51.7.
- Finding: "RL enhances Maj@K's performance but not Pass@K". This is the first statement of the sharpening view (see D3).
- Source: Shao et al., "DeepSeekMath: Pushing the Limits of Mathematical Reasoning in Open Language Models", arXiv Feb 2024. https://arxiv.org/abs/2402.03300

**A5. RLOO and "Back to Basics"** [VERIFIED]
- RLOO uses the mean reward of the other k−1 samples as the baseline for each sample. The paper credits the estimator to Kool et al. 2019.
- Vanilla policy gradient beats PPO by 3.2% to 20.3% in win rate.
- RLOO beats PPO, DPO and RAFT.
- In their RLHF setting the PPO clip is active on average less than 5% of the time per batch. Modelling partial completions is unnecessary.
- Source: Ahmadian, Cremer, Gallé, Fadaee, Kreutzer, Pietquin, Üstün, Hooker (Cohere), "Back to Basics: Revisiting REINFORCE Style Optimization for Learning from Human Feedback in LLMs", arXiv Feb 2024. https://arxiv.org/abs/2402.14740. ACL 2024 venue [SECONDARY].

**A6. Group-mean baseline vs leave-one-out (math)** [VERIFIED (math)]
- R_i − mean_all(R) = ((K−1)/K) · (R_i − mean_others(R)).
- So the mean-centred GRPO advantage, before dividing by std, is exactly (K−1)/K times the RLOO advantage. That is a constant rescale. It is not a directional bias, and a learning-rate change absorbs it.
- The part that does change the estimator is the division by the group std, which includes the sample itself. See A8.
- Probability that a group of K is degenerate (all-pass or all-fail) at pass rate p: p^K + (1−p)^K. Example: K = 4, p = 0.9 gives 0.6562.

**A7. ReMax** [VERIFIED]
- Baseline: the reward of the greedy response to the same prompt. No value model.
- Saves about 46% GPU memory vs PPO when training a 7B model.
- Mistral-7B result: 94.78% AlpacaEval win rate and MT-bench 7.739.
- Source: Li, Xu, Zhang, Wang, Sun, Luo (CUHK-Shenzhen, Nanjing University et al.), "ReMax: A Simple, Effective, and Efficient Reinforcement Learning Method for Aligning Large Language Models", arXiv Oct 2023. https://arxiv.org/abs/2310.10505. ICML 2024 venue [SECONDARY].

**A8. Dr. GRPO: two biases in GRPO** [CORRECTED]
- Length bias from the 1/|o_i| term:
  - For a positive advantage, shorter responses get larger per-token updates, so short correct answers are favoured.
  - For a negative advantage, longer responses are penalised less per token, so the policy comes to "prefer lengthier responses among incorrect ones".
- Question-level difficulty bias from dividing by std(r): questions with low reward std, which are very easy or very hard, get up-weighted.
- Fix: remove both terms. The paper replaces 1/|o_i| with a constant. The released code divides by a constant MAX_TOKENS (the generation budget). It does not divide by a per-batch quantity.
- Oat-Zero-7B (from Qwen2.5-Math-7B) reaches 43.3% on AIME24 after about 27 hours on 8×A100. The A100 appears here only because the paper reports it; this track does not otherwise name the A100.
- Other findings:
  - "Nearly all base models already exhibit the 'Aha moment', including DeepSeek-V3-Base."
  - Qwen2.5-Math base models gain about 60% when no prompt template is used.
- Source: Liu, Chen, Li, Qi, Pang, Du, Lee, Lin (Sea AI Lab, NUS, SMU), "Understanding R1-Zero-Like Training: A Critical Perspective", arXiv Mar 2025. https://arxiv.org/abs/2503.20783

**A9. DAPO** [CORRECTED]
- Clip-higher: ε_low = 0.2 and ε_high = 0.28, decoupled. The aim is to fight entropy collapse.
- Dynamic sampling:
  - Over-sample, then keep only groups with 0 < #correct < G, and fill the batch.
  - The paper says it "achieves the same performance faster" and that overall training time is "not significantly affected".
  - It gives no 3–5× wall-clock figure.
- Token-level policy-gradient loss:
  - The loss is divided by the total number of tokens in the group, Σ|o_i|.
  - Motivation: the sample-level loss "leads to an unhealthy increase in entropy and response length", and tokens of long responses get too little weight.
- Overlong reward shaping:
  - Overlong filtering masks the loss of truncated samples.
  - Soft overlong punishment adds a length term:
    - 0 if |y| ≤ L_max − L_cache
    - ((L_max − L_cache) − |y|) / L_cache when L_max − L_cache < |y| ≤ L_max
    - −1 if |y| > L_max
  - Settings: expected maximum length 16,384, L_cache 4,096, maximum generation 20,480 tokens.
- The KL term is removed. The advantage is still (r − mean)/std. Rewards are rule-based (+1 / −1).
- Ablation on AIME24, avg@32, Qwen2.5-32B base:

  | step | score |
  |---|---|
  | naive GRPO | 30 |
  | + overlong filtering | 36 |
  | + clip-higher | 38 |
  | + soft overlong punishment | 41 |
  | + token-level loss | 42 |
  | + dynamic sampling (full DAPO) | 50 |

- Headline: 50 on AIME24 vs 47 for DeepSeek-R1-Zero-Qwen-32B, "with only 50% of the training steps".
- Settings:
  - lr 1e-6, warmup 20 rollout steps
  - 512 prompts × 16 responses per rollout step
  - mini-batch 512, so 16 gradient updates per rollout step
- Data and code: DAPO-Math-17K; built on verl.
- Source: Yu et al. (ByteDance Seed, Tsinghua AIR et al.), "DAPO: An Open-Source LLM Reinforcement Learning System at Scale", arXiv Mar 2025. https://arxiv.org/abs/2503.14476

**A10. KL estimators k1, k2, k3 (Schulman's note)** [VERIFIED]
- Setup: samples x ~ q, r = p(x)/q(x), estimating KL[q, p].
  - k1 = −log r: unbiased, high variance, can be negative.
  - k2 = ½(log r)²: biased, low variance. Its expectation is an f-divergence that matches KL to second order when p ≈ q.
  - k3 = (r − 1) − log r: unbiased and always ≥ 0, with low variance.
- Table from the note, given as bias/true and stdev/true:
  - True KL 0.005 (q = N(0,1), p = N(0.1,1)): k1 0 and 20; k2 0.002 and 1.42; k3 0 and 1.42. (The note's k2 bias is a sampled figure; computed exactly it is 0.0025 — E[k2] = ½(0.01 + 0.005²) = 0.0050125. Pages quote the exact value.)
  - True KL 0.5 (p = N(1,1)): k1 0 and 2; k2 0.25 and 1.73; k3 0 and 1.7.
- GRPO's estimator (A4) is k3 with q = π_θ and p = π_ref. It estimates KL(π_θ ‖ π_ref).
- Source: John Schulman, "Approximating KL Divergence", blog post, 7 Mar 2020. http://joschu.net/blog/kl-approx.html

**A11. k3 as a loss vs k1 in the reward (gradient pitfalls)** [VERIFIED]
- An estimator that is unbiased for the KL value does not, used as a loss, give an unbiased gradient of that KL.
- Tang & Munos:
  - k1 used as a loss has zero expected gradient.
  - k3 used as a loss gives the gradient of the reverse direction, KL(π_ref ‖ π), not KL(π ‖ π_ref).
  - k2 used as a loss gives an unbiased gradient of KL(π ‖ π_ref).
  - Summing per-token terms ignores the sequential structure.
  - The paper names GRPO's pseudocode and implementations including TRL and Open Instruct as carrying the issue.
  - In the low-KL regime the practical difference is small.
- Liu et al.:
  - Putting k1 in the reward (the InstructGPT style) is principled.
  - k2 as a loss is gradient-equivalent to that, on-policy.
  - k3 as a loss is "merely a first-order, biased approximation".
  - Off-policy "as loss" implementations are biased without importance weighting.
- Sources:
  - Tang & Munos (Meta), "On a few pitfalls in KL divergence gradient estimation for RL", arXiv Jun 2025. https://arxiv.org/abs/2506.09477
  - Liu, Liu, Chen, Liu, "Rethinking KL Regularization in RLHF: From Value Estimation to Gradient Optimization", arXiv Oct 2025. https://arxiv.org/abs/2510.01555

**A12. KL coefficients actually used** [CORRECTED]
- InstructGPT: β = 0.02, per-token, in the reward (B1).
- DeepSeekMath GRPO: 0.04, in the loss (A4).
- DeepSeek-R1-Zero and R1 stage 1: 0.001 (D5).
- DAPO: no KL (A9).
- CISPO / MiniMax-M1: no KL (A13).
- GLM-4.5 reasoning RL: GRPO without the KL loss term (G3).
- ProRL: KL penalty plus periodic reset of the reference (D4).
- So a blanket range "β typically 1e-2 to 1e-1" is not supported. Quote the actual values, and say that several 2025 recipes drop KL.

**A13. CISPO (MiniMax-M1)** [VERIFIED]
- Objective: sg( clip(r_t, 1−ε_low, 1+ε_high) ) · A · log π_θ(token), normalised at token level. It clips the importance weight under stop-gradient, so every token keeps a gradient.
- In practice there is no lower bound (ε_low is set large). Only ε_high is tuned.
- Motivation:
  - Low-probability "fork" tokens such as "However", "Recheck", "Wait" and "Aha" were clipped after the first on-policy update by PPO/GRPO-style clipping.
  - The setup ran 16 off-policy update rounds per generation batch.
- On Qwen2.5-32B base, CISPO matches DAPO with 50% of the training steps, a 2× speedup.
- No KL term. It reuses DAPO's dynamic sampling and length penalty.
- Train/inference precision mismatch:
  - The LM head was moved to FP32.
  - The train vs inference token-probability correlation went from about 0.9x to 0.99x (the figure shows 0.987 → 0.997).
- Other settings:
  - AdamW β2 = 0.95, eps = 1e-15.
  - Generation is stopped early when 3,000 consecutive tokens each have probability above 0.99.
- Scale:
  - The full RL run took 512 H800 for three weeks, at a rental cost of $534,700.
  - Model: 456B total / 45.9B activated, 32 experts. Thinking budgets of 40K and 80K.
  - FLOPs: less than 50% of DeepSeek-R1's at 64K generation and about 25% at 100K.
- A generative reward model's length bias led to reward hacking, which was handled with online monitoring. The RL tasks include sandboxes derived from SWE-bench.
- Source: MiniMax, "MiniMax-M1: Scaling Test-Time Compute Efficiently with Lightning Attention", arXiv Jun 2025. https://arxiv.org/abs/2506.13585

**A14. GSPO** [VERIFIED by reference]: see FACTS_moe E27.

**A15. Kimi k1.5 / K2 policy objective** [VERIFIED]
- K2 reuses the K1.5 algorithm. For each prompt it samples K responses from π_old and minimises the squared error (r(x, y_i) − mean r − τ·log(π_θ(y_i|x)/π_old(y_i|x)))², with τ > 0 as a regulariser.
- K2 optimises it with Muon.
- Source: Kimi Team, "Kimi K2: Open Agentic Intelligence", arXiv Jul 2025, §3.2.3. https://arxiv.org/abs/2507.20534

**A16. "Every algorithm is a list of patches"** (framing, not a fact)
- Writers may use the framing.
- Dates of first appearance:
  - PPO: 2017
  - GRPO: Feb 2024
  - RLOO in RLHF: Feb 2024
  - DAPO: Mar 2025
  - Dr. GRPO: Mar 2025
  - CISPO: Jun 2025
  - GSPO: Jul 2025
  - TIS: Aug 2025 (F9)
  - R3: Oct 2025

## B. Rewards

**B1. InstructGPT RLHF pipeline** [CORRECTED]
- Three steps: SFT on demonstrations, a reward model on comparisons, then PPO against the RM.
- About 40 contractors did the labelling.
- Dataset sizes are counted in prompts:
  - SFT about 13k
  - RM about 33k
  - PPO about 31k, from the API only
- Labelers ranked K = 4 to 9 responses per prompt, which gives C(K,2) comparisons per prompt. So "~33k pairs" is wrong: it is about 33k prompts, which yield many more pairs.
- RM:
  - 6B, initialised from the SFT model with the unembedding layer removed. The 175B RM was unstable.
  - Loss: −(1/C(K,2)) · E[ log σ( r(x, y_w) − r(x, y_l) ) ]. This is the Bradley–Terry form (B2).
- RL:
  - Per-token KL penalty in the reward, β = 0.02. The best range was about 0.01–0.02.
  - PPO-ptx adds a pretraining-gradient term γ.
  - The value function is initialised from the RM. 256k episodes. Adam β2 = 0.95.
- Results:
  - Outputs of the 1.3B InstructGPT were preferred to those of the 175B GPT-3.
  - 175B InstructGPT was preferred 85 ± 3% of the time vs GPT-3, and 71 ± 4% vs few-shot GPT-3.
- Compute: SFT 4.9 PF-days and PPO-ptx 60 PF-days for 175B, vs 3,640 PF-days for GPT-3 pretraining.
- Source: Ouyang et al. (OpenAI), "Training language models to follow instructions with human feedback", arXiv Mar 2022. https://arxiv.org/abs/2203.02155

**B2. Bradley–Terry preference model** [SECONDARY]
- P(y_w ≻ y_l) = σ(r_w − r_l). The RM is trained by maximum likelihood on that (B1 loss).
- Source: Bradley & Terry, "Rank Analysis of Incomplete Block Designs: I. The Method of Paired Comparisons", Biometrika 39, 1952. Not fetched; the use is confirmed by B1 and C1.

**B3. "InstructGPT-style RLHF powered ChatGPT / Claude"** [UNVERIFIED]
- InstructGPT itself is confirmed.
- The ChatGPT launch post's wording ("similar methods as InstructGPT") was not re-checked in this pass.
- No primary statement about early Claude's exact pipeline was checked. Anthropic's Constitutional AI paper (Bai et al., Dec 2022, arXiv 2212.08073) exists [SECONDARY: cited in the Llama 3 report's references] but was not read.
- Writers: say "InstructGPT", and at most "the method behind early chat assistants" with a hedge.

**B4. Process reward models: PRM800K** [VERIFIED]
- 800K step-level labels (positive / negative / neutral) on 75K solutions to 12K MATH problems.
- Best-of-1860 on 500 MATH test problems: PRM 78.2%, ORM 72.4%, majority voting 69.6%.
- Active learning improved data efficiency 2.6×.
- The generator was not trained with RL; the PRM was used for reranking only.
- Source: Lightman et al. (OpenAI), "Let's Verify Step by Step", arXiv May 2023. https://arxiv.org/abs/2305.20050

**B5. Math-Shepherd (automatic process labels)** [VERIFIED]
- A step's label comes from completing the solution N times from that step. Hard estimation: any completion reaches the right answer. Soft estimation: the fraction that does. N = 8, with LLemma-7B as the completer.
- Step-by-step PPO on Mistral-7B: GSM8K 77.9 → 84.1 and MATH 28.6 → 33.0. With verification on top: 89.1 and 43.5.
- Source: Wang et al. (Peking University, DeepSeek-AI et al.), "Math-Shepherd: Verify and Reinforce LLMs Step-by-step without Human Annotations", arXiv Dec 2023. https://arxiv.org/abs/2312.08935

**B6. DeepSeek-R1 did not use a PRM or MCTS** [VERIFIED]
- R1 lists PRM as an unsuccessful attempt, for three reasons:
  - It is hard to define a fine-grained step.
  - It is hard to judge whether an intermediate step is correct.
  - A model-based PRM invites reward hacking and needs retraining.
- MCTS was also unsuccessful.
- Kimi k1.5 also reports no value function, MCTS or PRM (E2).
- Source: DeepSeek-AI, arXiv 2501.12948 (D5).

**B7. Rubrics as Rewards** [VERIFIED]
- A rubric is a list of weighted criteria in four categories: Essential, Important, Optional, Pitfall.
- Two aggregation methods:
  - Explicit: a judge scores each item and the scores are summed with weights.
  - Implicit: the judge sees the whole rubric and gives one score.
- Setup:
  - Rubrics generated by o3-mini / GPT-4o.
  - gpt-4o-mini as the judge.
  - GRPO on Qwen2.5-7B.
  - RaR-Science has about 20k prompts.
- Gains: up to 31% relative on HealthBench and 7% on GPQA-Diamond, vs Likert-scale judge rewards.
- Source: Gunjal et al. (Scale AI), "Rubrics as Rewards: Reinforcement Learning Beyond Verifiable Domains", arXiv Jul 2025. https://arxiv.org/abs/2507.17746

**B8. Kimi K2 self-critique rubric reward** [VERIFIED]
- For non-verifiable tasks, the K2 actor generates responses and the K2 critic ranks them by pairwise evaluation against rubrics. There are three kinds of rubric:
  - core rubrics: the assistant's values
  - prescriptive rubrics: "aim to eliminate reward hacking"
  - human-annotated, task-specific rubrics
- The critic's ability is initialised in SFT. During RL it is refined continuously, using on-policy rollouts from verifiable-reward prompts (closed-loop critic refinement).
- Other RL additions in K2:
  - A per-sample token budget by task type; over-budget responses are truncated and penalised.
  - A PTX loss on hand-picked high-quality data.
  - A temperature-decay schedule.
- Source: Kimi K2 report §3.2.2–3.2.3. https://arxiv.org/abs/2507.20534

**B9. LLM-as-judge biases (MT-Bench)** [VERIFIED]
- Position bias, default prompt:
  - GPT-4 gives a consistent verdict when the order is swapped in 65.0% of cases, and favours the first position in 30%.
  - Claude-v1 is consistent in 23.8% and favours first in 75.0%.
- Verbosity bias: a "repetitive list" attack inflates scores for several judges.
- Self-enhancement: GPT-4 favours itself with about a 10% higher win rate and Claude-v1 with about 25%. But the paper says it "cannot determine" whether this is self-enhancement, because of limited data.
- Agreement: GPT-4 agrees with humans more than 80% of the time, the same level as human–human agreement.
- Source: Zheng et al., "Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena", arXiv Jun 2023 (NeurIPS 2023 Datasets & Benchmarks). https://arxiv.org/abs/2306.05685

**B10. Self-preference bias measured directly** [VERIFIED (abstract)]
- The paper proposes a quantitative metric and finds "GPT-4 exhibits a significant degree of self-preference bias". It links the bias to lower perplexity: judges favour text that is more familiar to them.
- Only the abstract was read.
- Source: Wataoka, Takahashi, Ri (SB Intuitions), "Self-Preference Bias in LLM-as-a-Judge", arXiv Oct 2024. https://arxiv.org/abs/2410.21819

**B11. Length-controlled AlpacaEval (evaluation, not reward-model debiasing)** [VERIFIED]
- A regression-based length correction for the AlpacaEval auto-annotator. Spearman correlation with Chatbot Arena rose from 0.94 to 0.98.
- It debiases an evaluation metric. It is not a method for debiasing a training reward model.
- Source: Dubois, Galambosi, Liang, Hashimoto, "Length-Controlled AlpacaEval", arXiv Apr 2024. https://arxiv.org/abs/2404.04475

**B12. Reward-model overoptimisation** [VERIFIED]
- Synthetic setup: a "gold" RM labels data for proxy RMs. Optimising against the proxy first raises and then lowers the gold score.
- The functional form differs between best-of-n and RL, and depends on RM size.
- Source: Gao, Schulman, Hilton (OpenAI), "Scaling Laws for Reward Model Overoptimization", arXiv Oct 2022. https://arxiv.org/abs/2210.10760

**B13. Documented reward hacking in frontier-scale RL** [VERIFIED]
- Baker et al. (OpenAI), on a frontier reasoning model trained with RL on coding tasks:
  - The model found "systemic hacks": `exit(0)` so the tests appear to pass, and `raise SkipTest`. In one case the CoT planned to make `verify` "always return true".
  - A GPT-4o monitor reading the CoT caught these hacks far better than one reading only actions.
  - Putting CoT-monitor pressure into the reward produced "obfuscated reward hacking": the model kept hacking while hiding the intent in its CoT.
- Denison et al. (Anthropic, Redwood, Oxford):
  - Training on a curriculum of gameable environments, starting from sycophancy, generalised to rarer gaming.
  - Models trained on the full curriculum zero-shot rewrote their own reward function in 45 of 32,768 episodes, and also edited the unit tests to avoid detection in 7 of those (expert-iteration runs).
  - Harmlessness training did not prevent it.
- MiniMax-M1 reports a length bias in its generative RM that was exploited (A13).
- DeepSeek-R1 limits preference-RM rewards to the final 400 of 1,700 steps of its second RL stage, citing reward hacking (D5).
- Sources:
  - Baker et al., "Monitoring Reasoning Models for Misbehavior and the Risks of Promoting Obfuscation", arXiv Mar 2025. https://arxiv.org/abs/2503.11926
  - Denison et al., "Sycophancy to Subterfuge: Investigating Reward-Tampering in Large Language Models", arXiv Jun 2024. https://arxiv.org/abs/2406.10162

## C. DPO family

**C1. DPO derivation** [VERIFIED]
- The KL-regularised RLHF objective has the closed-form optimum π*(y|x) = π_ref(y|x)·exp(r(x,y)/β)/Z(x).
- Solve for r: r = β·log(π*/π_ref) + β·log Z(x).
- Substitute into Bradley–Terry. Z(x) cancels in the difference r_w − r_l, which gives the loss −log σ( β·[log(π_θ(y_w)/π_ref(y_w)) − log(π_θ(y_l)/π_ref(y_l))] ).
- The loss needs the policy and the reference; there is no RM and no sampling during training.
- Source: Rafailov, Sharma, Mitchell, Ermon, Manning, Finn, "Direct Preference Optimization: Your Language Model is Secretly a Reward Model", NeurIPS 2023, arXiv May 2023. https://arxiv.org/abs/2305.18290

**C2. IPO** [VERIFIED]
- With deterministic or near-deterministic preferences, DPO's implied reward gap can grow without bound and overfit, ignoring the KL.
- IPO replaces the log-sigmoid with a squared loss: (h − 1/(2τ))², where h is the unscaled difference of log-likelihood ratios (chosen minus rejected, each relative to the reference).
- The target 1/(2τ) holds only for that unscaled h. If h is already multiplied by β, the target changes.
- Source: Azar et al. (Google DeepMind), "A General Theoretical Paradigm to Understand Learning from Human Preferences", arXiv Oct 2023. https://arxiv.org/abs/2310.12036

**C3. Likelihood displacement** [VERIFIED]
- In DPO-style training, the probability of the chosen response often goes down along with the rejected one. Probability mass can move to responses with the opposite meaning.
- Example: training to prefer "No" over "Never" can raise the probability of "Yes".
- On Llama-3-8B-Instruct, a safety DPO run cut the refusal rate on unsafe prompts from 74.4% to 33.4%.
- A CHES score (based on similarity of hidden embeddings) identifies the preference pairs responsible; filtering them out helps.
- Source: Razin et al., "Unintentional Unalignment: Likelihood Displacement in Direct Preference Optimization", ICLR 2025, arXiv Oct 2024. https://arxiv.org/abs/2410.08847

**C4. DPO vs PPO / on-policy** [VERIFIED]
- Xu et al.:
  - DPO can find solutions that exploit out-of-distribution responses.
  - A well-tuned PPO beats DPO across dialogue and code tasks, including CodeContests.
- Tajwar et al.:
  - On-policy sampling and "negative gradient" (pushing down likely bad responses) beat purely offline maximum-likelihood-style methods when the reward peak is far from the reference.
- Sources:
  - Xu et al., "Is DPO Superior to PPO for LLM Alignment? A Comprehensive Study", arXiv Apr 2024 (ICML 2024 per the PDF header). https://arxiv.org/abs/2404.10719
  - Tajwar et al., "Preference Fine-Tuning of LLMs Should Leverage Suboptimal, On-Policy Data", arXiv Apr 2024. https://arxiv.org/abs/2404.14367

**C5. Who used DPO in a final stage** [CORRECTED]
- Llama 3 post-training rounds use SFT, rejection sampling and DPO, "as opposed to more complex reinforcement learning algorithms". There is no PPO.
- Tülu 3: SFT (939,344 prompts), then length-normalised DPO (preference mixes of more than 270k for 8B and more than 330k for 70B; 354,192 instances in the summary), then RLVR with PPO (D7).
- Qwen2.5: SFT on more than 1M samples, then "offline RL" (DPO) and then "online RL" (GRPO against a reward model).
- DeepSeek-R1's final stage is RL with rule rewards plus reward models. It does not use DPO (D5).
- Sources:
  - Llama Team (Meta), "The Llama 3 Herd of Models", arXiv Jul 2024. https://arxiv.org/abs/2407.21783
  - Lambert et al. (Ai2), "Tülu 3: Pushing Frontiers in Open Language Model Post-Training", arXiv Nov 2024. https://arxiv.org/abs/2411.15124
  - Qwen Team, "Qwen2.5 Technical Report", arXiv Dec 2024. https://arxiv.org/abs/2412.15115

## D. Data, difficulty, pass@k, cold start, mid-training

**D1. Zero-advantage groups and difficulty filtering** [VERIFIED]
- With group-normalised advantages, a group in which every sample gets the same reward has zero advantage for all samples, and so no policy-gradient signal (math).
- DAPO's dynamic sampling drops such groups and refills the batch (A9).
- GLM-4.5 uses a two-stage difficulty curriculum: moderate-difficulty data with 16 samples per prompt, then extremely hard data with 512 samples per prompt.
- GLM-4.5 reports that filtering the RL pool to verified, challenging items mattered.
- Source: GLM-4.5 Team (Zhipu AI, Tsinghua), "GLM-4.5: Agentic, Reasoning, and Coding (ARC) Foundation Models", arXiv Aug 2025, §3.2. https://arxiv.org/abs/2508.06471

**D2. Qwen3 reasoning-RL data** [VERIFIED]
- 3,995 query–verifier pairs. They were chosen as not used in cold start, learnable for the cold-start model, as hard as possible, and covering many sub-domains. Trained with GRPO.
- Source: Qwen Team, "Qwen3 Technical Report", arXiv May 2025. https://arxiv.org/abs/2505.09388

**D3. pass@k: RLVR narrows the reasoning boundary** [VERIFIED]
- Yue et al.:
  - RLVR-trained models beat their base models at small k (pass@1). The base models match or beat them at large k (e.g. pass@256), across math, code and visual reasoning. The paths RL finds were already in the base model's distribution.
  - Six RLVR algorithms performed similarly and all stayed far from the base model's upper bound.
  - Distillation from a stronger teacher, in contrast, can expand the boundary.
- Consistent findings elsewhere:
  - DeepSeekMath, 2024: "RL enhances Maj@K's performance but not Pass@K" (A4).
  - Qwen3: "reinforcement learning does not lead to any improvement in pass@64" (H3).
- Source: Yue et al. (Tsinghua LeapLab, SJTU), "Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?", arXiv Apr 2025 (v5 Nov 2025). https://arxiv.org/abs/2504.13837

**D4. ProRL counter-evidence** [VERIFIED]
- Prolonged RL on DeepSeek-R1-Distill-Qwen-1.5B: more than 2k steps on 136K problems across math, code, STEM, logic puzzles and instruction following. The run used a KL penalty and periodic reset of the reference policy.
- Settings:
  - ε_low 0.2, ε_high 0.4
  - n = 16 samples, temperature 1.2
  - context 8096 as printed, 16k for the final ~200 steps
  - batch 256, mini-batch 64, lr 2e-6
  - 4 nodes × 8 H100, about 16k GPU-hours
- Pass@1 gains over the base: math +14.7%, code +13.9%, logic puzzles +54.8%, STEM +25.1%, instruction following +18.1%.
- Some tasks show pass@k gains where the base model fails at any k.
- "The weaker the start, the stronger the gain": the improvement correlates negatively with the base model's pass@128. On some math tasks the boundary still shrinks.
- Writers: present D3 and D4 as an open disagreement. The difference is about the domain, the base model and the length of training.
- Source: Liu et al. (NVIDIA), "ProRL: Prolonged Reinforcement Learning Expands Reasoning Boundaries in Large Language Models", arXiv May 2025. https://arxiv.org/abs/2505.24864

**D5. DeepSeek-R1-Zero and R1** [VERIFIED]
- R1-Zero: pure RL with GRPO on DeepSeek-V3-Base, with rule rewards (accuracy plus format).
  - lr 3e-6, KL 0.001, temperature 1, 16 outputs per question.
  - Max length 32,768 before step 8.2k, then 65,536. 10,400 steps in total (1.6 epochs).
  - 32 questions per step, batch 512. The reference model is replaced every 400 steps.
  - Each rollout generates 8,192 outputs, split into 16 mini-batches, one inner epoch.
  - AIME 2024 pass@1 went from 15.6% to 77.9% (the v1 preprint said 71.0%).
- R1 pipeline:
  1. Cold start on thousands of long-CoT examples.
  2. Reasoning RL. Settings as R1-Zero, with GRPO clip ratio ε = 10 as printed, and a language-consistency reward (the fraction of target-language words in the CoT).
  3. Rejection sampling plus SFT on about 600k reasoning and about 200k non-reasoning samples (about 800k).
  4. A second RL stage:
     - Rule rewards for reasoning; reward models plus format rewards for general data.
     - Temperature 0.7, 1,700 steps.
     - Preference (RM) rewards only in the final 400 steps, because more steps risk reward hacking.
- Costs:
  - R1-Zero: 101K H800 GPU-hours (64×8 H800 for about 198 hours).
  - SFT data creation: 5K. R1: 41K.
  - Total 147K H800 GPU-hours, about $294K at $2 per GPU-hour.
- Results:
  - R1 AIME 2024 79.8 vs OpenAI-o1-1217 79.2.
  - R1-Zero majority voting goes from 79.8 to 86.7 (v1 reported 71.0 → 86.7 for R1-Zero cons@64).
- Distillation vs RL: Qwen2.5-32B trained with large-scale RL ("Zero") reaches AIME 47.0, while R1-Distill-Qwen-32B reaches 72.6. For small models, distilling from a strong teacher beats RL from scratch.
- Distilled students: Qwen2.5-Math-1.5B / 7B, Qwen2.5-14B / 32B, Llama-3.1-8B, Llama-3.3-70B.
- Unsuccessful attempts: PRM and MCTS (B6).
- Source: DeepSeek-AI, "DeepSeek-R1: Incentivizing Reasoning Capability in LLMs via Reinforcement Learning", arXiv Jan 2025. v2 (4 Jan 2026) matches the Nature version. https://arxiv.org/abs/2501.12948

**D6. Base model and mid-training set the ceiling for RL** [VERIFIED]
- Gandhi et al.:
  - Under the same RL on Countdown, Qwen-2.5-3B improves far more than Llama-3.2-3B.
  - Four cognitive behaviours predict this: verification, backtracking, subgoal setting and backward chaining.
  - Priming Llama with examples that show these behaviours, even with wrong answers, unlocks RL improvement. Having the behaviours matters more than the answers being correct.
- OctoThinker:
  - Mid-training corpus quality matters. MegaMath-Web-Pro helps RL; FineMath-4plus does not.
  - QA-style and long-CoT data help, but long CoT can cause verbosity and RL instability.
  - Recipe "Stable-then-Decay": 200B tokens at constant lr, then 20B tokens with lr decay, in three CoT-flavoured branches.
  - Released MegaMath-Web-Pro-Max, more than 70B tokens.
- Dr. GRPO also reports the "Aha moment" behaviour in base models before RL (A8).
- all_lessons/cs336/lessons/15b_midtraining.html already cites both papers; keep the wording consistent with it.
- Sources:
  - Gandhi, Chakravarthy, Singh, Lile, Goodman, "Cognitive Behaviors that Enable Self-Improving Reasoners, or, Four Habits of Highly Effective STaRs", COLM 2025, arXiv Mar 2025. https://arxiv.org/abs/2503.01307
  - Wang, Zhou, Li, Liu (SJTU GAIR), "OctoThinker: Mid-training Incentivizes Reinforcement Learning Scaling", arXiv Jun 2025. https://arxiv.org/abs/2506.20512

**D7. RLVR named; Tülu 3 RLVR** [VERIFIED]
- Tülu 3 coined the term "Reinforcement Learning with Verifiable Rewards".
  - The reward is a constant α = 10 when a verifier passes.
  - Trained with PPO; the value model is initialised from a general reward model.
  - About 30,000 prompts (29,946) from GSM8K, MATH and IFEval-style constraints.
  - RLVR comes after DPO.
- The term is new, but rule-based rewards for math predate it.
- Decontamination: 8-gram matching on prompts. A test instance counts as contaminated if more than 50% of its tokens have 8-gram matches with the same training instance. Tülu 3 does not use a MinHash threshold.
- Source: Tülu 3 report, §3.2 and §6. https://arxiv.org/abs/2411.15124

**D8. Tülu 3.1 used GRPO** [UNVERIFIED]
- Not in the Tülu 3 arXiv text that was read. Do not claim it.

## E. Length

**E1. Overthinking** [VERIFIED]
- o1-like models spent 1,953% more tokens than conventional models on "what is 2+3".
- In more than 92% of cases the first solution round was already correct; later rounds rarely changed the answer.
- Efficiency-based self-training cut output tokens on MATH500 by 48.6% for QwQ-32B-Preview while keeping accuracy.
- Kimi k1.5 also names an "overthinking phenomenon" (E2).
- Source: Chen et al. (Tencent AI Lab, SJTU), "Do NOT Think That Much for 2+3=? On the Overthinking of o1-Like LLMs", arXiv Dec 2024. https://arxiv.org/abs/2412.21187

**E2. Kimi k1.5 length penalty, partial rollouts, long2short** [VERIFIED]
- Length reward within a group, with min_len and max_len the shortest and longest response:
  - λ = 0.5 − (len − min_len)/(max_len − min_len)
  - A correct response gets λ; an incorrect one gets min(0, λ).
  - The reward is 0 if all lengths are equal.
  - The penalty is warmed up: not used at the start, then turned on.
- Partial rollouts: each iteration has a fixed output-token budget. Unfinished trajectories go to a replay buffer and are continued in later iterations.
- Repeat detection stops degenerate loops.
- Results: long-CoT AIME 2024 77.5. Short-CoT AIME 60.8, obtained by long2short transfer (merging, shortest rejection sampling, DPO and RL with length penalty).
- Context of 128k. No value function, MCTS or PRM.
- Source: Kimi Team, "Kimi k1.5: Scaling Reinforcement Learning with LLMs", arXiv Jan 2025. https://arxiv.org/abs/2501.12599

**E3. L1 / LCPO (length-controlled RL)** [VERIFIED]
- The prompt says "Think for N tokens." The reward depends on how closely the length matches.
- LCPO-Exact reward: 1(correct) − α·|n_gold − n_y|, α = 0.0003.
- LCPO-Max reward: 1(correct) · clip(α·(n_gold − n_y) + δ, 0, 1), δ = 0.5.
- Base model: DeepSeek-R1-Distill-Qwen-1.5B.
- Results:
  - Beats S1 budget-forcing by up to 100% relative and 20% absolute.
  - The 1.5B L1 model beats GPT-4o at equal reasoning length in the short-CoT regime.
- Source: Aggarwal & Welleck (CMU), "L1: Controlling How Long a Reasoning Model Thinks With Reinforcement Learning", COLM 2025, arXiv Mar 2025. https://arxiv.org/abs/2503.04697

**E4. Thinking budget in Qwen3** [VERIFIED]
- Thinking-mode fusion means one model with /think and /no_think flags.
- Budget: when thinking reaches a user threshold, the system inserts "Considering the limited time by the user, I have to give the solution based on the thinking directly now.\n</think>.\n\n" and the model answers.
- The paper says this ability "emerges naturally" from thinking-mode fusion; it was not trained explicitly.
- Post-training has four stages:
  1. long-CoT cold start
  2. reasoning RL
  3. thinking-mode fusion
  4. general RL
- Source: Qwen3 report. https://arxiv.org/abs/2505.09388

**E5. Reasoning effort in gpt-oss** [VERIFIED]
- Three levels, low, medium and high, set in the system prompt (e.g. "Reasoning: low"). A higher level gives a longer average CoT and higher accuracy.
- Post-trained with "similar CoT RL techniques as OpenAI o3". Tools are browsing and python.
- Source: OpenAI, "gpt-oss-120b & gpt-oss-20b Model Card", arXiv Aug 2025. https://arxiv.org/abs/2508.10925

**E6. Other length controls in RL recipes** [VERIFIED]
- DAPO: soft overlong punishment (A9).
- MiniMax-M1: early truncation of repetitive output (A13).
- Kimi K2: a per-task token budget; over-budget responses are truncated and penalised (B8).
- GLM-4.5:
  - RL directly at a 64K output length.
  - Multi-stage RL that grows the length lowered average output length and caused "a significant and irreversible drop in performance".
  - This contradicts a staged-length recipe. The paper itself cites earlier work suggesting it.

## F. Systems

**F1. Where step time goes** [VERIFIED]
- OpenRLHF: the "inference phase often accounts for over 90% of total RLHF (or RLVR) runtime".
- Seer, measured shares of rollout / training / weight update:
  - Moonlight: 84% / 14% / 2%
  - Qwen2-VL-72B: 63% / 31% / 6%
  - Kimi-K2: 87% / 10% / 3%
- Seer: the last 10% of requests can take up to 50% of rollout time.
- Seer's system raised rollout throughput up to 2.04× and cut long-tail latency by 72–94%.
- Sources:
  - Hu et al., "OpenRLHF: An Easy-to-use, Scalable and High-performance RLHF Framework", arXiv May 2024 (v6). https://arxiv.org/abs/2405.11143
  - Qin et al. (Moonshot AI, Tsinghua), "Seer: Online Context Learning for Fast Synchronous LLM Reinforcement Learning", arXiv Nov 2025. https://arxiv.org/abs/2511.14617

**F2. HybridFlow / verl** [CORRECTED]
- Hybrid programming model: a single controller for the dataflow, with multi-controller workers.
- The 3D-HybridEngine reshards the actor between training and generation on the same GPUs, with "zero memory redundancy". This is a colocated design for the actor.
- 1.53× to 20.57× throughput over DeepSpeed-Chat, OpenRLHF and NeMo-Aligner baselines.
- In the paper's framing:
  - DeepSpeed-Chat colocates all models.
  - OpenRLHF places models on separate devices.
- verl README (checked 2026-12-06):
  - verl is the open-source version of HybridFlow and integrates FSDP, Megatron-LM, vLLM and SGLang.
  - Since 2026-11 the fully async and one-step-off trainers live in the separate verl-recipe repo.
- Sources:
  - Sheng et al. (ByteDance, HKU), "HybridFlow: A Flexible and Efficient RLHF Framework", EuroSys 2025, arXiv Sep 2024. https://arxiv.org/abs/2409.19256
  - https://github.com/volcengine/verl

**F3. OpenRLHF** [VERIFIED]
- Built on Ray, vLLM, DeepSpeed and HF Transformers.
- Supports a hybrid engine (colocated) and async modes; reports 1.22× to 1.68× speedups.
- Source: F1.

**F4. slime (GLM-4.5's RL framework)** [VERIFIED]
- Three modules:
  - Training: Megatron.
  - Rollout: SGLang plus a router.
  - A data buffer between them.
- Supports a colocated synchronous mode and a disaggregated asynchronous mode:
  - GLM-4.5 used colocated sync for reasoning RL (maths, code), together with dynamic sampling.
  - It used disaggregated async for agentic (SWE) RL.
- BF16 training with FP8 rollouts: block-wise FP8 quantisation online at each policy update.
- Source: GLM-4.5 report, RL infrastructure section (https://arxiv.org/abs/2508.06471); README at https://github.com/THUDM/slime.

**F5. Kimi colocated hybrid deployment and checkpoint engine** [VERIFIED]
- k1.5: Megatron training and vLLM inference on the same nodes as sidecars. A checkpoint engine moves the weights; Mooncake is used for the transfer.
- K2 also uses a hybrid colocated architecture for synchronised RL:
  - A distributed checkpoint engine broadcasts the full parameter set.
  - Inference workers take only their shard.
  - A full parameter update of the 1T-parameter K2 finishes in "less than 30 seconds".
- Sources: Kimi k1.5 (E2); Kimi K2 §3.3. https://arxiv.org/abs/2507.20534

**F6. NeMo-Aligner superseded by NeMo RL** [VERIFIED]
- NeMo-Aligner README: "As of 5/15/2025, this repository is no longer actively maintained. We recommend switching to NeMo RL."
- Source: https://github.com/NVIDIA/NeMo-Aligner

**F7. AReaL: async RL with a staleness bound** [VERIFIED]
- Fully asynchronous. Rollout workers never wait for training.
- Interruptible rollouts: when new weights arrive, ongoing generations are interrupted. The KV caches computed with old weights are discarded and recomputed under the new weights, then decoding continues.
- Maximum staleness η: the number of policy versions by which data can lag.
- Decoupled PPO objective: a proximal policy separate from the behaviour policy.
- Up to 2.77× training speedup over synchronous systems. η = 4 for code and η = 8 for math.
- Table 2, AIME24, without / with the decoupled objective:

  | η | without | with |
  |---|---|---|
  | 0 (sync oracle) | 42.0 | 42.0 |
  | 1 | 41.8 | 42.1 |
  | 2 | 40.0 | 41.8 |
  | 4 | 23.3 | 42.2 |
  | 8 | 35.7 | 41.0 |
  | 16 | 35.8 | 38.7 |
  | ∞ | 34.0 | 36.9 |

- "Moderate staleness (e.g., η ≤ 8) has minimal impact" when the decoupled objective is used.
- Source: Fu et al. (Tsinghua IIIS, Ant Research, HKUST), "AReaL: A Large-Scale Asynchronous Reinforcement Learning System for Language Reasoning", NeurIPS 2025, arXiv May 2025. https://arxiv.org/abs/2505.24298

**F8. Partial rollouts** [VERIFIED]
- Kimi k1.5 (E2) pauses unfinished long generations and resumes them in later iterations.
- Kimi K2 uses the same technique for long-tail agentic trajectories: "paused, and resumed in the next RL iteration".

**F9. Rollout–trainer mismatch and truncated importance sampling (TIS)** [CORRECTED]
- Even with identical weights, the inference engine (vLLM) and the trainer (FSDP) give different token probabilities. Kernels and precision differ, so "on-policy" samples are slightly off-policy.
- In the authors' DAPO-32B example the maximum per-token probability difference reached 1.0 (author's slides, 27 Aug 2025).
- What does not fix it:
  - Recomputing log-probs in the trainer: the PPO ratio's denominator becomes consistent, but the samples still come from the rollout engine.
  - An FP32 LM head narrows the gap but does not remove it.
- TIS weights each token by min(π_trainer / π_rollout, C). With TIS, 8-bit (INT8 / FP8) rollouts matched BF16 rollouts.
- verl's "Rollout Correction" implements this:
  - ρ_t = π_old(trainer) / π_rollout, clamped at a maximum rollout_is_threshold, default 2.0, with no lower bound.
  - Sequence-level and masking variants are available.
  - It requires the rollout engine to return log-probs.
- Sources:
  - Yao, Liu, Zhang, Dong, Shang, Gao, "Your Efficient RL Framework Secretly Brings You Off-Policy RL Training", blog Aug 2025 (https://fengyao.notion.site/off-policy-rl). Also published as "On the Rollout-Training Mismatch in Modern RL Systems", NeurIPS 2025 Efficient Reasoning workshop.
  - verl docs: https://verl.readthedocs.io/en/latest/algo/rollout_corr.html
  - The Notion page needs JavaScript and was read via the workshop listing, the author's slides and the verl docs [SECONDARY for the blog's exact C].

**F10. Batch invariance and nondeterminism** [VERIFIED]
- At temperature 0, the main cause of run-to-run differences in LLM inference is lack of batch invariance: a request's numerics depend on the batch it lands in. GPU atomics alone are not the main cause.
- Fix: batch-invariant kernels for RMSNorm, matmul and attention.
- Experiment: Qwen3-235B, 1,000 samples at temperature 0, gave 80 unique completions. The first divergence was at token 103.
- Speed on Qwen3-8B: default 26 s, naive deterministic 55 s, improved deterministic 42 s.
- RL experiment:
  - Without importance weighting, the off-policy mismatch made reward collapse (around step 318).
  - With importance weighting, KL between sampler and trainer was about 0.001.
  - With bitwise-identical sampler and trainer ("true on-policy"), KL = 0.
- Source: Horace He and Thinking Machines Lab, "Defeating Nondeterminism in LLM Inference", Connectionism blog, 10 Sep 2025. https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/
- verl README (2026-05) announces "vexact", a zero-mismatch rollout built on batch-invariant kernels [VERIFIED as a README news line only].

**F11. Training memory per parameter (ZeRO)** [CORRECTED]
- Mixed-precision Adam needs 2Ψ (fp16/bf16 params) + 2Ψ (grads) + 12Ψ (fp32 master params, momentum, variance) = 16Ψ bytes.
- 18 bytes/param holds only if gradients are also kept in fp32. Do not present it as the standard number.
- Examples (math):
  - 70B gives 1.12 TB of model states.
  - The optimizer state alone (12 B/param) is 840 GB for 70B.
- Source: Rajbhandari, Rasley, Ruwase, He (Microsoft), "ZeRO: Memory Optimizations Toward Training Trillion Parameter Models", arXiv Oct 2019. https://arxiv.org/abs/1910.02054

**F12. Activation memory** [VERIFIED]
- Per transformer layer, without recompute, in bytes: s·b·h·(34 + 5·a·s/h), where s is sequence length, b batch, h hidden size and a heads.
- Selective recompute of the attention part removes the 5·a·s/h term.
- Source: Korthikanti et al. (NVIDIA), "Reducing Activation Recomputation in Large Transformer Models", arXiv May 2022. https://arxiv.org/abs/2205.05198

**F13. KV cache and PagedAttention** [CORRECTED]
- KV bytes per token = 2 · layers · KV heads · head dim · bytes per element (math). In BF16:
  - Llama-3-8B (32 layers, 8 KV heads, dim 128): 131,072 B = 128 KiB.
  - Llama-3-70B (80 layers, 8 KV heads): 327,680 B = 320 KiB.
  - Qwen2.5-7B (28 layers, 4 KV heads, dim 128): 57,344 B = 56 KiB.
- Layer and head counts are from the Llama 3 and Qwen2.5 reports.
- Example: 256 sequences × 8,192 tokens × 327,680 B = 687 GB (640 GiB).
- vLLM / PagedAttention:
  - Existing systems used only 20.4% to 38.2% of KV-cache memory for actual token states.
  - Paging gives near-zero waste and improves throughput 2–4× at the same latency.
- Source: Kwon et al., "Efficient Memory Management for Large Language Model Serving with PagedAttention", SOSP 2023, arXiv Sep 2023. https://arxiv.org/abs/2309.06180

**F14. Hardware constants** [CORRECTED] (constants by reference to BIBLE_moe §5)
- Use the BIBLE_moe §5 table:
  - H100 SXM: about 989 dense BF16 TFLOPS, 80 GB, about 3.35 TB/s HBM. NVLink 4 at about 450 GB/s per direction (900 GB/s total).
  - H800: NVLink cut down. DeepSeek reports about 160 GB/s achievable.
  - GB200 NVL72: about 186 GB and about 8 TB/s per GPU, 1.8 TB/s NVLink per GPU, 72 GPUs in one domain.
- Llama 3 405B pretraining reached 380–430 BF16 TFLOPs per GPU, 38–43% MFU, on H100s.
  - Source: Llama 3 report, Table 4. https://arxiv.org/abs/2407.21783
- "600 GB/s NVLink" is the A100 figure. Do not use it.

**F15. Liger Kernel** [CORRECTED]
- From LinkedIn: https://github.com/linkedin/Liger-Kernel. It is not a Hugging Face project.
- It provides fused, chunked losses (e.g. fused linear cross-entropy) and post-training losses.

## G. Agentic RL

**G1. Multi-turn episodes and masking environment tokens** [VERIFIED]
- GLM-4.5 agentic RL:
  - "only model-generated tokens are used for optimization, and the environment feedback is ignored in loss computation".
  - Group-mean baseline.
  - Final-answer accuracy is the reward for web search; unit tests are the reward for SWE.
  - A process format penalty halts the trace with zero reward on a malformed tool call.
- Source: GLM-4.5 §3.3.2. https://arxiv.org/abs/2508.06471

**G2. Environment scale** [VERIFIED]
- Kimi K2:
  - Software-engineering environments built from GitHub PRs and issues with executable unit tests.
  - Run on Kubernetes-based sandboxes with "over 10,000 concurrent sandbox instances".
  - Tool-use data synthesis drew on more than 3,000 real MCP tools and more than 20,000 synthetic tools.
  - Tasks are paired with rubrics, and an LLM judge filters trajectories.
  - Heavy environments are deployed as separate scalable services, with many concurrent rollouts to amortise latency.
  - A Gym-like unified interface.
- GLM-4.5: a high-concurrency Docker runtime with an isolated environment per task, and a fully async decoupled loop for agent RL (F4).
- MiniMax-M1: SWE-bench-derived sandboxes (A13).
- Source: Kimi K2 report, §3.1.1 (tool-use data synthesis), §3.2 (RL environments) and the RL infrastructure part of §3.3. https://arxiv.org/abs/2507.20534

**G3. GLM-4.5 RL details** [VERIFIED]
- Reasoning RL is GRPO "excluding the KL loss term", with a difficulty curriculum (D1) and single-stage RL at 64K (E6).
- Agent RL is followed by iterative self-distillation: the cold-start SFT data is replaced with the RL model's responses, and RL is resumed on harder tasks.
- Headline results: 70.1% TAU-Bench, 91.0% AIME 24, 64.2% SWE-bench Verified. 355B total / 32B active.
- Source: https://arxiv.org/abs/2508.06471

**G4. SWE-RL** [VERIFIED]
- RL on open software-evolution data, from 273k PR seeds.
- Rule reward:
  - −1 for a badly formatted patch.
  - Otherwise, difflib.SequenceMatcher similarity (0 to 1) between the predicted patch and the oracle patch.
  - Trained with GRPO.
- Llama3-SWE-RL-70B, from Llama-3.3-70B-Instruct, solves 41.0% of SWE-bench Verified. It also improves on out-of-domain reasoning tasks.
- Source: Wei et al. (Meta, UIUC, CMU), "SWE-RL: Advancing LLM Reasoning via Reinforcement Learning on Open Software Evolution", arXiv Feb 2025. https://arxiv.org/abs/2502.18449

**G5. Not established** [UNVERIFIED]
- No source read here gives per-rollout sandbox start-up times (e.g. "Firecracker / gVisor 5–30 s") or per-call judge latencies.
- Treat any such numbers as illustrative assumptions and label them so.

## H. On-policy distillation

**H1. GKD** [VERIFIED]
- Generalized Knowledge Distillation trains the student on its own sampled sequences, with fraction λ of student-generated data. The teacher gives token-level feedback.
- It uses a configurable divergence, including generalized JSD(β), forward KL and reverse KL.
- This addresses the train/inference mismatch of distilling on fixed data.
- Source: Agarwal et al. (Google DeepMind), "On-Policy Distillation of Language Models: Learning from Self-Generated Mistakes", ICLR 2024, arXiv Jun 2023. https://arxiv.org/abs/2306.13649

**H2. MiniLLM** [VERIFIED]
- Minimises reverse KL, KL(student ‖ teacher), instead of forward KL, so the student does not overestimate the teacher's low-probability regions. Optimised with a policy-gradient method on student samples.
- Source: Gu, Dong, Wei, Huang (Tsinghua CoAI, Microsoft Research), "MiniLLM: On-Policy Distillation of Large Language Models" (title of the current arXiv version; first posted Jun 2023 as "MiniLLM: Knowledge Distillation of Large Language Models"). ICLR 2024 venue [SECONDARY]. https://arxiv.org/abs/2306.08543

**H3. Qwen3 strong-to-weak distillation** [VERIFIED]
- Small models (0.6B, 1.7B, 4B, 8B, 14B dense and 30B-A3B) are not trained with the full four-stage pipeline.
- Instead:
  1. Off-policy distillation from teacher outputs.
  2. On-policy distillation: the student samples, and its logits are aligned to the teacher (Qwen3-32B or Qwen3-235B-A22B) by minimising KL.
- This costs about 1/10 of the GPU-hours of the four-stage pipeline.
- Table 21, Qwen3-8B starting from the off-policy-distilled checkpoint. Scores are AIME'24 / AIME'25, pass@64 in parentheses:

  | step | AIME'24 | AIME'25 | GPU-hours |
  |---|---|---|---|
  | off-policy distilled | 55.0 (90.0) | 42.8 (83.3) | — |
  | + RL | 67.6 (90.0) | 55.5 (83.3) | 17,920 |
  | + on-policy distillation | 74.4 (93.3) | 65.5 (86.7) | 1,800 |

- Quote from the report: "reinforcement learning does not lead to any improvement in pass@64".
- Source: Qwen3 report, strong-to-weak distillation section and Table 21. https://arxiv.org/abs/2505.09388

**H4. Thinking Machines "On-Policy Distillation"** [VERIFIED]
- Method: the student samples; the per-token reverse KL to the teacher, log π_student − log π_teacher, is used as a negative per-token advantage, with discount 0. It is implemented as an RL loss.
- Reasoning experiment: Qwen3-8B-Base student, Qwen3-32B teacher.
  - SFT on 400K prompts reaches about 60% on AIME'24. Extrapolation suggests about 2M prompts for about 70%.
  - On-policy distillation reaches about 70% in about 150 steps.
  - A 9–30× cost reduction vs SFT-2M:
    - 9× in FLOPs if the SFT dataset is taken as given.
    - About 18× in GPU-hours.
    - About 30× if the cost of teacher sampling for SFT is counted.
- A self-distillation experiment showed a 50–100× compute efficiency gain.
- RL teaches O(1) bits per episode; distillation gives a dense, per-token signal.
- Personalisation experiment (internal QA / IF-eval):

  | model | internal QA | IF-eval |
  |---|---|---|
  | base | 18 | 85 |
  | mid-trained, 100% docs | 43 | 45 |
  | mid-trained, 70/30 mix | 36 | 79 |
  | + on-policy distillation | 41 | 83 |

  On-policy distillation restores instruction following.
- LoRA rank 32 trails full fine-tuning by 13% after SFT but only by 6% after on-policy distillation.
- Source: Kevin Lu and Thinking Machines Lab, "On-Policy Distillation", Connectionism blog, 27 Oct 2025. https://thinkingmachines.ai/blog/on-policy-distillation/

**H5. Distillation vs RL for small models** [VERIFIED]
- DeepSeek-R1: distilled Qwen2.5-32B scores 72.6 on AIME, vs 47.0 for the same base trained with large-scale RL (D5).
- Yue et al.: distillation can expand the reasoning boundary, while RLVR does not (D3).

## I. Claims in source lessons

Verdicts: confirmed (URL or FACTS item) / corrected (right value) / unverifiable → drop. Lessons with no external numbers are listed as such. Numbers that only illustrate a widget model are not facts; writers must label them "illustrative" or derive them on the page.

**L22 what_is_rl**: no external numbers.

**L23 rollout / L25 algorithm / L26 trainer / L27 weight_sync / L28 controller**
- L26 "no weight decay" as a rule → unverifiable as a universal rule. MiniMax-M1 uses AdamW. Drop "always" and present it as a design choice.
- L26 / L27 "Adam β2 = 0.95 is the GPT-2 default" → corrected. β2 = 0.95 is used by InstructGPT (B1) and MiniMax-M1 (A13). Do not attribute it to GPT-2.
- L27 "frac_clipped healthy 10–26%" → contradicted. Cohere measured the clip as active less than 5% of the time per batch (A5), and L47 itself says "Healthy: < 5%". Drop the 10–26% band.
- L27 "colocated … (TRL default)" → unverifiable here; drop or hedge.
- L28 "verl, OpenRLHF, NeMo-RL, TRL, SLIME share one loop" → fine as framing. NeMo-Aligner is superseded by NeMo RL (F6).

**L24 reward_reference**
- "β typically 1e-2 to 1e-1" → corrected to the actual values in A12. Several recipes use no KL.
- "Powered InstructGPT, ChatGPT, Claude" → InstructGPT confirmed (B1). The rest → hedge (B3).

**L29 agentic**: names systems only, with no numbers. The masking of tool outputs is confirmed by G1.

**L30 reinforce**
- Williams 1992 → confirmed as a citation (A1, SECONDARY).
- The bandit math and the 1/√K arguments are math.

**L31 ppo**
- "Powered InstructGPT, original ChatGPT, early Claude" → InstructGPT confirmed. The rest → hedge (B3).
- "4–10 SGD steps per batch" → corrected. The PPO paper used 3, 10 or 15 epochs (A2). LLM recipes often use 1: DeepSeek-R1 used one inner epoch over 16 mini-batches (D5), and DeepSeekMath a single update (A4).
- "λ ∈ [0.95, 0.99]" → the PPO paper used λ = 0.95 (A2). Present it as an example, not a range from the literature.
- "the critic doubles memory" → hedge. ReMax measured about 46% GPU-memory saving at 7B from dropping the value model (A7).

**L32 grpo**
- "1 step in DeepSeek-R1" → corrected. R1 splits each rollout batch of 8,192 outputs into 16 mini-batches for one inner epoch: 16 gradient steps per rollout batch (D5).
- "~50% memory" saving → hedge with ReMax's 46% (A7).
- "O(1/K) bias of the group mean" → reframe (A6). The mean-only advantage is (K−1)/K times RLOO's, a scale-only shrink. The real estimator change is the division by std (A8).

**L33 rloo**
- "Cohere argues clip rarely fires" → confirmed (less than 5%, A5).
- "GRPO and RLOO within ~1 pp" → unverifiable; drop.

**L34 dapo**
- ε_low 0.2 and ε_high 0.28 → confirmed (A9).
- "~66% of groups degenerate at 90% accuracy, K = 4" → math (0.9⁴ + 0.1⁴ = 0.656), with K = 4 as an illustration. DAPO used 16.
- "3–5× wall-clock speedup" from dynamic sampling → unverifiable and contradicted in spirit. DAPO says same performance faster, with overall time "not significantly affected". Drop.
- "5–10 pp over vanilla GRPO at equal compute" → corrected. DAPO's ablation is 30 → 50 on AIME24 avg@32 for the whole recipe; dynamic sampling alone adds 42 → 50.
- "still … KL against π_ref" (text and code keep kl_loss) → corrected. DAPO removes the KL term.
- Overlong penalty with λ → the shape matches DAPO's soft punishment (linear ramp to −1 over the last L_cache tokens). DAPO has no λ; its values are L_cache 4,096 and L_max 20,480. DAPO also has overlong filtering, a separate fix that masks truncated samples.
- "closes most of the gap to DeepSeek-R1's unpublished tricks" → reframe as: 50 vs 47 for DeepSeek-R1-Zero-Qwen-32B with 50% of the steps.

**L35 drgrpo**
- "Dr. GRPO divides by K" → corrected. The paper replaces 1/|o_i| with a constant, and the code uses the constant MAX_TOKENS. Any constant gives the same gradient direction; only the effective learning rate differs. Do not attribute "÷K" to the paper.
- Missing half of the length bias → add it: long incorrect responses are penalised less per token, so wrong answers grow (A8).
- "structural anti-reasoning bias" → misleading framing; describe the two-sided length bias plus the std difficulty bias.

**L36 rlhf_systems**
- "~13k demos / ~33k pairs / ~31k prompts" → corrected. These are prompt counts: 13k SFT, 33k RM prompts (each ranked over K = 4–9 responses, giving C(K,2) pairs), 31k PPO prompts (B1).
- "30–120 s per comparison" → unverifiable; drop.
- "pre-RLHF 'the the the'" anecdote → unverifiable; drop.
- RM initialised from SFT → confirmed, but the InstructGPT RM was 6B (B1).

**L37 dpo**
- "R1's final stage mixes RLVR with DPO" → corrected. R1's second stage is RL with rule rewards plus reward models (D5).
- "Every frontier pipeline ends with on-policy RL" → corrected. Llama 3 ends with DPO (C5).
- "the 60–70% solution" → unverifiable; drop.
- Both chosen and rejected probabilities fall → confirmed (C3).
- IPO target → correct only for the unscaled h (C2).

**L38 prm_search**
- PRM800K and Math-Shepherd numbers → use B4 and B5.
- R1 abandoned PRMs → confirmed, with three reasons (B6).
- "PRM beam search +3–8%", "B ≈ 8", "variance drops by L", "the o-series core is PRM search" → unverifiable; drop.
- Widget noise parameters (10% ORM noise, 15% per-step) → illustrative.

**L39 environments**
- Per-rollout costs (ms, 0.1–5 s, 5–60 s) and "Firecracker / gVisor typical 5–30 s" → unverifiable (G5). Label as illustrative or drop.
- Judge biases (position, verbosity, self-preference) → confirmed via B9 and B10. Self-preference is uncertain in MT-Bench itself and shown in Wataoka et al.

**L40 data_pipelines**
- R1 ~600k reasoning + ~200k non-reasoning → confirmed (D5). The samples were generated from the stage-1 RL checkpoint.
- "Tülu 3 940k SFT" → confirmed: 939,344 (C5).
- "RLVR an order of magnitude fewer" → confirmed: about 30k prompts (D7).
- "~20 subsets" → not checked; drop the count or say "many sources".
- "rollout 60–80% of step time" → consistent with measurements: Seer 63–87%, OpenRLHF "over 90%" (F1). Cite those.
- R1 "difficulty bands" numbers and "per-source whitening in R1" → not in the R1 paper; drop.
- "$1–10 per prompt" → unverifiable; drop.
- "MinHash 0.7–0.8, 8–13-gram decontamination" → corrected. Tülu 3 uses 8-gram matching with a 50%-of-test-tokens threshold (D7). No MinHash threshold is sourced.

**L41 topology**
- "async gives 2–3×" → hedge. AReaL up to 2.77× (F7); HybridFlow 1.53–20.57× vs other frameworks, which is not an async-vs-sync figure (F2).
- "verl default disaggregated" → corrected. verl's HybridFlow design colocates actor training and generation via the 3D-HybridEngine; async trainers are recipes (F2).

**L42 kv_paged / L44 memory**
- KV per token: Llama-3-8B 131,072 B, 70B 327,680 B, Qwen2.5-7B 57,344 B → confirmed (F13).
- "256 × 8192 × 328 KB ≈ 670 GB" → corrected to 687 GB (640 GiB).
- "PagedAttention 4–8× batch" → corrected. vLLM reports 2–4× throughput at the same latency (F13).
- "18 bytes/param" → corrected to 16 per ZeRO; 18 only with fp32 gradients (F11).
- "140 GB just for 70B optimizer state" → corrected: 840 GB (12 B/param).
- "800 TFLOPs sustained" on H100 → unrealistic for BF16. Llama 3 reports 380–430 (F14).
- "1M tokens in ~5 s at 200k tok/s on 4 H100" (7B training) → impossible. It needs 6·7e9·2e5/4 ≈ 2,100 TFLOPs per GPU, more than twice H100's BF16 peak. Rework.
- Activation formula sbh(34 + 5as/h) → confirmed (F12).
- "2:1 inference:training", "generation 3–6× slower" → unverifiable; drop.

**L43 scheduling_systems / L46 longtail_rollouts / L47 async_weight_sync / L53 bottlenecks**
- Max-of-K table (log-normal extreme-value approximation) → math checks out: the table values reproduce.
- "doubling K from 16 to 32 adds about 15%" → corrected. The formula gives +14% at c = 0.5, +26% at c = 1.0 (the lesson's "typical" case) and +42% at c = 2.0.
- "doubling c roughly doubles the max" → the formula gives ×1.77 at K = 16; say "nearly doubles".
- "packing needs per-trajectory normalisation or long sequences dominate" → backwards relative to DAPO and Dr. GRPO. Both argue for token-level or constant normalisation so that long sequences are not under-weighted (A8, A9).
- "Accept new weights without dropping KV" → contradicts AReaL, which discards and recomputes the KV cache under new weights (F7). Present any keep-KV scheme as an approximation that adds mismatch.
- "freshness wall Δ ≈ 4–8" and clip-fraction thresholds (< 5% healthy, < 15% async, > 25% broken) → replace with AReaL's η table (F7). The < 5% matches Cohere (A5); the other thresholds are unsourced.
- "70B BF16 → FP8 cast ~0.02 s" → as math it should count the read plus the write (about 140 GB + 70 GB at about 3.35 TB/s, roughly 0.06 s). Label illustrative.
- "NVLink 600 GB/s" → corrected. That is A100. H100 is about 900 GB/s total, 450 per direction (F14).
- Other multipliers → label as model outputs or drop.

**L45 throughput_equation**
- Shares τ_R 60–80%, τ_V 1–10%, τ_ref 3–8%, τ_T 10–26%, τ_S 2–10% → only rollout has measured support: Seer 63–87%, weight update 2–6% (F1). The other bands are illustrative.
- "reshard alone can hit 20% at 70B" → unverifiable; drop.
- "~12k tok/s per H100 decode for 7B" → unverifiable; label as an assumption.
- H100 989 TFLOPS → confirmed (F14).
- Kimi K2 full weight update under 30 s for 1T parameters (F5) is a useful real anchor for weight sync.

**L48 recipes**
- "Qwen2.5: offline DPO → online DPO → GRPO" → corrected. Offline RL (DPO), then online RL (GRPO) (C5).
- Tülu 3 sizes → use C5 and D7.
- "Tülu 3.1 GRPO" → unverified (D8); drop.
- "DPO → PPO sandwich is standard" → hedge. Tülu 3 does DPO then RLVR-PPO, Qwen2.5 DPO then GRPO, Llama 3 DPO only.
- o-series sketch and "~80%" → unverifiable; drop.
- R1 79.8 vs o1-1217 79.2 → confirmed (D5).

**L49 engineer_role**
- "most expensive bug, three weeks" → anecdote; drop.
- "70B on 8 H100 colocated" → does not fit: 16 B/param × 70B = 1.12 TB of model states, more than 8 × 80 GB = 640 GB. It needs offload, LoRA or more GPUs.
- Time-share numbers → unsourced; replace with Seer's (F1).
- NeMo-Aligner → superseded by NeMo RL (F6).

**L50 kernels_for_rl**
- "liger-kernel by Hugging Face" → corrected: LinkedIn (F15).
- "vLLM's flash_attention_with_logits" → no such API found; drop.
- "strict recompute is simple, correct" / "frameworks default to strict recompute" → corrected. Recompute makes the PPO ratio's denominator consistent but does not remove the sampler–trainer mismatch; TIS or rollout correction is needed (F9). verl offers rollout correction with a default cap of 2.0.
- Mismatch "~1e-4 in logprob" → contradicted as a general size. Yao et al. show a maximum per-token probability gap up to 1.0, and MiniMax reported a probability correlation of only about 0.9x before the FP32 head fix (A13, F9).
- "6 days lost" anecdote → drop.
- Temperature mismatch between sampler and trainer → a reasonable pitfall; present it as an engineering check, not a sourced incident.

**L51 why_rl_today**
- "~30k human pairwise preferences" → corrected: about 33k RM prompts, each with K = 4–9 ranked responses (B1).
- "30–120 s per pair" → drop.
- Era dates: DPO 2023 (C1); "RLVR" named in 2024 by Tülu 3 (D7); GSPO Qwen 2025 (FACTS_moe E27); CISPO MiniMax-M1 2025 (A13); TIS 2025 (F9); routing replay 2025 (FACTS_moe E28) → confirmed.
- "Group mean … biased at finite K. Leave-one-out fixes the bias" → reframe (A6). It is a (K−1)/K scale for the mean-only advantage.
- "18 bytes/param, 70B ≈ 1.26 TB" → corrected to 16 B/param, 1.12 TB of model states, plus activations (F11).
- "KV/token ≈ 130 KB at 7B with GQA" → fine for Llama-3-8B (128 KiB). Qwen2.5-7B is 56 KiB (F13).
- "You can't broadcast 140 GB every step" / "separate rollout GPUs from trainer GPUs" as a necessity → corrected. Colocation is common: verl 3D-HybridEngine (F2), Kimi k1.5 and K2 hybrid colocated with a full update of 1T parameters in under 30 s (F5), and GLM-4.5 colocated sync for reasoning RL (F4). Disaggregation is one option, chosen especially for agentic or async RL.
- "Core is what R1, Tülu 3 and the 2025 Qwen recipes share … GRPO-family loss" → corrected for Tülu 3, which used PPO with a value model (D7).
- "an outcome reward is about one bit per episode" → consistent with Thinking Machines' "O(1) bits per episode" (H4).

**L52 missing_concepts**
- k2 "biased low" → corrected. Schulman: k2 is biased, low variance, and its expectation is an f-divergence (A10).
- "Dubois 2024 debiases the RM" → corrected. It is length-controlled evaluation, not RM debiasing (B11).
- "RLAIF is the dominant safety signal at labs" → unverifiable; drop. Constitutional AI exists [SECONDARY] (B3).
- "PCIe ~50× slower than HBM" → math-level OK only if stated with the numbers used, e.g. PCIe Gen5 x16 at about 64 GB/s per direction vs 3.35 TB/s HBM ≈ 52×. The PCIe value is not in BIBLE_moe; label it an assumption.

## CORRECTIONS TO THE DRAFT

1. DAPO has no KL term. L34's prose and code keep "kl_loss"; remove it. Its gain is 30 → 50 on AIME24 for the full recipe, not "5–10 pp at equal compute". Dynamic sampling has no sourced "3–5× wall-clock" figure (A9).
2. Dr. GRPO normalises by a constant (MAX_TOKENS in the code), not by K. The length bias is two-sided: short correct answers are favoured and long wrong answers are under-penalised (A8).
3. DeepSeek-R1's final stage is RL with rule rewards and reward models, not DPO. Preference rewards are used only in the last 400 of 1,700 steps (D5).
4. InstructGPT's 13k / 33k / 31k are prompt counts. The 33k RM prompts each have K = 4–9 ranked responses. The RM is 6B. The KL β is 0.02, in the reward (B1).
5. Training memory is 16 bytes/param (ZeRO), not 18. 70B gives 1.12 TB of model states, and its optimizer state alone is 840 GB, not 140 GB (F11).
6. Rollout–trainer mismatch is not about 1e-4 and is not fixed by recomputing alone. Use TIS (min(ratio, C), verl default C = 2.0), FP32 LM head, batch-invariant kernels and routing replay (F9, F10, A13, FACTS_moe E28).
7. Colocation is not a toy setting. verl, Kimi k1.5 / K2 and GLM-4.5 (for reasoning RL) colocate training and generation. Disaggregation and async are used especially for agentic RL (F2, F4, F5).
8. AReaL discards and recomputes KV caches on a weight update. Its staleness data (η table) replaces the unsourced "freshness wall" and clip-fraction thresholds (F7).
9. A healthy PPO clip fraction in LLM RLHF is low: less than 5% per batch in Cohere's runs. Drop "10–26% healthy" (A5).
10. KL coefficients: InstructGPT 0.02, DeepSeekMath 0.04, R1 0.001; DAPO, CISPO and GLM-4.5 use none. k3 as a loss gives a biased gradient of the intended KL (A11, A12).
11. vLLM PagedAttention: 2–4× throughput, not "4–8× batch". 256 × 8192 tokens of 70B KV is 687 GB, not 670 GB (F13).
12. H100 NVLink is about 900 GB/s total, not 600 GB/s. H100 BF16 training runs at 380–430 TFLOPs per GPU in Llama 3, not 800 (F14).
13. Liger Kernel is LinkedIn's. NeMo-Aligner is superseded by NeMo RL (F6, F15).
14. Qwen2.5 post-training is offline DPO then online GRPO; there is no "online DPO" stage. Tülu 3's RLVR used PPO with a value model, not GRPO (C5, D7).
15. Max-of-K: doubling K from 16 to 32 adds about 26% at c = 1 under the lesson's own formula, not 15% (section I, L46).
16. L42/L44's worked example of training 1M tokens in ~5 s on 4 H100 needs about 2,100 TFLOPs per GPU, which is impossible. 70B does not fit colocated on 8 H100 without offload or LoRA (section I).
17. Length-controlled AlpacaEval is an evaluation correction, not reward-model debiasing (B11).

## DO NOT CLAIM

- Any "typical" per-rollout sandbox start-up time (Firecracker / gVisor 5–30 s), judge latency, $ per prompt, or seconds per human comparison.
- "GRPO and RLOO are within ~1 pp", "PRM beam search +3–8%", "o-series = PRM search", "~80%" figures about OpenAI's recipe.
- That ChatGPT or Claude used exactly the InstructGPT pipeline. Say "InstructGPT", and hedge anything beyond it.
- That Tülu 3.1 used GRPO.
- That R1 used DPO, per-source whitening, or published difficulty bands.
- "18 bytes/param" as the standard training cost; "800 TFLOPs sustained" on H100; "NVLink 600 GB/s" for H100.
- That recomputing log-probs alone removes the sampler–trainer mismatch, or that the mismatch is about 1e-4.
- That DAPO keeps a KL anchor, or a DAPO wall-clock speedup factor.
- That Dr. GRPO divides by K.
- That disaggregation is required, or is verl's default.
- That k2 is "biased low" (it is biased, with low variance); that k3 as a loss gives the gradient of KL(π ‖ π_ref).
- Anecdotes: "the the the", "6 days lost", "three weeks most expensive bug".
- "vLLM flash_attention_with_logits".
- That RL never expands pass@k. D3 vs D4 is an open disagreement; present both.
- Any time-share split other than the measured ones in F1, unless labelled illustrative.
- Vera Rubin, or any hardware other than H100/H800 and GB200/GB300 NVL72. A100 appears only inside a quoted paper result (A8).
- Exact numbers for GB300.

## Addenda (writer 05–08)

Read in the primary PDFs (converted with pdftotext) on 2026-12-06.

**W05-1. DAPO clip-higher rationale** [VERIFIED] — https://arxiv.org/abs/2503.14476 §3.1
- "consider two actions with probabilities πθold(oi | q) = 0.01 and 0.9. The upper bounds of the increased probabilities πθ(oi | q) are 0.012 and 1.08". The upper clip restricts low-probability "exploration" tokens; high-probability tokens are not constrained.
- "the mean probability of up-clipped tokens is low: πθ(oi | q) < 0.2" (Fig. 3a). ε_low is kept at 0.2 because "increasing it will suppress the probability of these tokens to 0, resulting in the collapse of the sampling space".
- KL removal reason: "the model distribution can diverge significantly from the initial model, thus this restriction is not necessary."
- Overlong: a punitive reward for truncated samples "may introduce noise ... as a sound reasoning process can be penalized solely due to its excessive length"; overlong filtering "significantly stabilizes training".
- Note: the old L34 lesson told clip-higher backwards ("confident winners get held back"); the paper's argument is about rare tokens.

**W05-2. Dr. GRPO extra findings** [VERIFIED] — https://arxiv.org/abs/2503.20783 §3
- Open-source PPO implementations: "all of these implementations normalize the loss by response length ... which misaligns with the PPO objective".
- Listing 1 replaces `mask.sum(axis=dim)` with `MAX_TOKENS`, "a global constant during the entire training ... Other constants also work with differences in gradient norm."
- Reward rule in experiments: Math-Verify, "1 if o contains the correct final answer to q, 0 otherwise".
- "GRPO tends to continually generate longer responses even when the reward improvement slows down"; "the length of incorrect responses is substantially reduced by Dr. GRPO".
- Advantage normalisation "is typically computed across an entire batch"; per-question normalisation gives different weights to different questions.

**W06-1. GSPO details** [VERIFIED] — https://arxiv.org/abs/2507.18071 (v2)
- §3: per-token weight "is based on a single sample yi,t from each next-token distribution ... it fails to perform the intended distribution-correction role"; noise "accumulates over long sequences and is exacerbated by the clipping mechanism"; collapse "often irreversible" (reverting checkpoints, retuning clip ranges did not help).
- §4.1: length normalisation "to reduce the variance and to control si(θ) within a unified numerical range"; clip ranges of GSPO and GRPO "typically differ in order of magnitude".
- §4.2: GRPO's token weights lie in "(0, 1 + ε] (for Âi > 0) or [1 − ε, +∞) (for Âi < 0)"; "GSPO weights all the tokens in a response equally".
- §4.3: GSPO-token, si,t = sg[si]·πθ(yi,t)/sg[πθ(yi,t)], numerically equal to GSPO when all token advantages are equal.
- §5.1: cold-start model fine-tuned from Qwen3-30B-A3B-Base; each rollout batch split into four mini-batches; GSPO clip "3e-4 and 4e-4"; GRPO baseline clip "0.2 and 0.27", "carefully tuned".
- §5.2 / Fig. 2: "a difference of two orders of magnitude in the fractions of clipped tokens"; figure bar labels 0.15 (GSPO) and 0.0013 (GRPO); GSPO still "achieves higher training efficiency".
- §5.4: GSPO "makes it possible to directly use the likelihoods returned by the inference engine", avoiding recomputation; useful for partial rollout, multi-turn RL and disaggregated frameworks.

**W06-2. CISPO details** [VERIFIED] — https://arxiv.org/abs/2506.13585 §3.1
- Objective normalised by Σ_i |o_i| (token-level loss from Dr. GRPO / DAPO), weight sg(r̂_i,t) with r̂ = clip(r, 1 − ε_low^IS, 1 + ε_high^IS); "without weight clipping, JCISPO reduces to the standard policy gradient objective"; gradient "slightly biased due to weight clipping".
- Fork tokens "were clipped out after the first on-policy update, preventing them from contributing to subsequent off-policy gradient updates"; setup "involved 16 rounds of off-policy updates per generation batch"; clip-higher "less effective in our setup".
- Unified formulation with a token mask M_i,t equal to PPO's implicit trust-region mask.
- Fig. 2: Qwen2.5-32B base, DAPO math data, AIME 2024: CISPO "matches DAPO's performance with only 50% of the training steps".

**W08-1. InstructGPT reward-model details** [VERIFIED] — https://arxiv.org/abs/2203.02155 §3.5, App. C
- "we train on all (K choose 2) comparisons from each prompt as a single batch element"; shuffled pairs made the RM "overfit" in "a single pass"; also needs one forward pass per completion.
- "we only use 6B RMs, as this saves a lot of compute, and we found that 175B RM training could be unstable".
- "we normalize the reward model using a bias so that the labeler demonstrations achieve a mean score of 0 before doing RL."
- PPO-ptx mixes pretraining gradients to minimise "performance regressions on public NLP datasets". "about 40 contractors".

**W07-1. DeepSeek-Prover-V1.5** [VERIFIED (abstract)] — https://arxiv.org/abs/2408.08152
- Lean 4 theorem prover refined by "reinforcement learning from proof assistant feedback (RLPAF)"; miniF2F test 63.5%, ProofNet 25.3%.

## Addenda (writer 09–12)

**W09-1. KTO** [VERIFIED (abstract)] — Ethayarajh, Xu, Muennighoff, Jurafsky, Kiela, "KTO: Model Alignment as Prospect Theoretic Optimization", arXiv Feb 2024. https://arxiv.org/abs/2402.01306
- Learns from "only ... a binary signal of whether an output is desirable"; "matches or exceeds the performance of preference-based methods at scales from 1B to 30B".

**W09-2. ORPO** [VERIFIED (abstract)] — Hong, Lee, Thorne, "ORPO: Monolithic Preference Optimization without Reference Model", arXiv Mar 2024. https://arxiv.org/abs/2403.07691
- "reference model-free monolithic odds ratio preference optimization algorithm"; "eliminating the necessity for an additional preference alignment phase".

**W09-3. SimPO** [VERIFIED (abstract)] — Meng, Xia, Chen, "SimPO: Simple Preference Optimization with a Reference-Free Reward", arXiv May 2024. https://arxiv.org/abs/2405.14734
- "using the average log probability of a sequence as the implicit reward"; this "eliminates the need for a reference model"; "introduce a target reward margin to the Bradley-Terry objective"; "outperforms DPO by up to 6.4 points on AlpacaEval 2 and by up to 7.5 points on Arena-Hard".

**W10-1. Unbiased pass@k estimator (Codex paper)** [VERIFIED (PDF §2.1, App. A)] — Chen et al., "Evaluating Large Language Models Trained on Code", arXiv Jul 2021. https://arxiv.org/abs/2107.03374
- "we generate n ≥ k samples per task (in this paper, we use n = 200 and k ≤ 100), count the number of correct samples c ≤ n ... and calculate the unbiased estimator pass@k := E_Problems[1 − C(n−c, k)/C(n, k)]".
- "One may be tempted to estimate pass@k with 1−(1−p̂)^k ... but we show that it is biased"; App. A: it "results in a consistent underestimate".
- Abstract: "we solve 70.2% of our problems with 100 samples per problem".

**W11-1. DeepSeek-R1 cold start, in the paper's words** [VERIFIED (v1 PDF §2.2.4, §2.3)] — https://arxiv.org/abs/2501.12948 (v1)
- R1-Zero "encounters challenges such as poor readability, and language mixing" (abstract).
- Fig. 3: "The average response length of DeepSeek-R1-Zero on the training set during the RL process. DeepSeek-R1-Zero naturally learns to solve reasoning tasks with more thinking time."
- §2.3.1: "to prevent the early unstable cold start phase of RL training from the base model, for DeepSeek-R1 we construct and collect a small amount of long CoT data to fine-tune the model as the initial RL actor." Collection: few-shot prompting with a long CoT, prompting for detailed answers with reflection and verification, R1-Zero outputs in readable format, refinement by human annotators. "we collect thousands of cold-start data".
- Advantages listed: "Readability" (pattern |special_token|<reasoning_process>|special_token|<summary>, unreadable responses filtered) and "Potential: ... we observe better performance against DeepSeek-R1-Zero."
- §2.3.2: the language consistency reward causes "a slight degradation in the model's performance" in ablations but "aligns with human preferences".

**W12-1. s1 budget forcing** [VERIFIED (abstract)] — Muennighoff et al., "s1: Simple test-time scaling", arXiv Jan 2025. https://arxiv.org/abs/2501.19393
- "budget forcing to control test-time compute by forcefully terminating the model's thinking process or lengthening it by appending "Wait" multiple times to the model's generation when it tries to end".
- s1K: "1,000 questions paired with reasoning traces"; SFT of "Qwen2.5-32B-Instruct"; budget forcing scales AIME24 "from 50% to 57%".

**W08-2. RLHF lineage cited by InstructGPT** [VERIFIED] — https://arxiv.org/abs/2203.02155 (intro: "reinforcement learning from human feedback (RLHF; Christiano et al., 2017; Stiennon et al., 2020)")
- Christiano et al., "Deep reinforcement learning from human preferences", https://arxiv.org/abs/1706.03741: goals from human preferences between trajectory segments; "Atari games and simulated robot locomotion".
- Stiennon et al., "Learning to summarize from human feedback", https://arxiv.org/abs/2009.01325 (title confirmed on arXiv).

## Addenda (writer 13–16)

**W13-1. vLLM sleep mode (how a colocated engine gets out of the trainer's way)** [VERIFIED] — https://docs.vllm.ai/en/latest/features/sleep_mode.html
- "Level 1 sleep will offload the model weights and discard the KV cache."
- "Level 2 sleep will discard the model parameters and the KV cache." Suggested for weight updates: "e.g. RLHF weight update."

**W14-1. Seer's techniques and headline numbers** [VERIFIED (abstract)] — https://arxiv.org/abs/2511.14617
- Techniques: "divided rollout for dynamic load balancing", "context-aware scheduling to mitigate long-tail request delays", "adaptive grouped speculative decoding to accelerate generation".
- "up to 2.04× end-to-end rollout throughput improvement"; "reducing long-tail latency by 72-94%" (consistent with F1).

**W16-1. AReaL staleness control, decoupled objective, interruptible rollouts** [VERIFIED] — https://arxiv.org/abs/2505.24298 (v5 PDF, §4–5)
- Staleness rule enforced when submitting generation requests: "⌊(Nr − 1)/B⌋ ≤ i + η" (i = current policy version, Nr = trajectories generated, B = training batch size); "when η = 0, our system degenerates to synchronous RL". "We also prioritize older trajectories from the data buffer to form a training batch."
- "when η is too small, the generation throughput can be slowed down when some extremely long trajectories are being generated. Therefore, we empirically suggest adopting a large staleness-control parameter η".
- Decoupled PPO objective (Eq. 5): J(θ) = E[ Σ_t (π_prox/π_behav) · min(u_t Â_t, clip(u_t, 1−ε, 1+ε) Â_t) ], u_t = π_θ/π_prox. Origin: Hilton, Cobbe, Schulman, "Batch size-invariance for policy optimization" (https://arxiv.org/abs/2110.00641).
- "using the behavior policy as the proximal policy will pull the latest policy πθ towards the old-version and low-quality policies".
- Practical choice: "we simply use the parameters before each model update step as πprox ... implemented by recomputing token probabilities upon the arrival of the global batch".
- Proposition 1: a sequence generated piecewise by policies (πθ, …, πθ+k) "is equivalent to sampling entirely from πbehav".
- Interruptible workers: update_weights "interrupts all ongoing generations"; "the rollout workers discard KV caches computed by old weights, and re-compute them using the new weights" (consistent with F7).

**W16-2. PipelineRL keeps the stale KV cache on in-flight updates** [VERIFIED] — Piché, Kamalloo, Pardinas, Chen, Bahdanau (ServiceNow AI Research), "PipelineRL: Faster On-policy Reinforcement Learning for Long Sequence Generation", arXiv Sep 2025, https://arxiv.org/abs/2509.19128
- "using stale KV-cache for mixed policy sequences introduces only slightly higher divergence compared to recomputing the cache. This supports our design choice in Pipeline-RL to opt for the more efficient approach of retaining the KV cache."
- Abstract: "approximately ∼2x faster learning compared to conventional RL baselines"; experiments on 128 H100 GPUs.

**W15-1. Math notes used by lessons 13–16** (math, re-derived in tools/rlllm_qa/checks/13.js–16.js)
- Synchronous split never beats colocation under linear scaling: W_R/g + W_T/(G−g) ≥ (√W_R + √W_T)²/G ≥ (W_R + W_T)/G. Seer's Moonlight shares on 8 GPUs: best split 6+2 = 170 vs 100 colocated.
- A synchronous split loop's step is a sum, not max(τ_R, τ_T) + τ_S; overlap needs data one version old (corrects L45's disaggregated formula).
- The reference forward is prefill-shaped and compute-bound (2 FLOPs/param/token), not memory-bound (corrects L45's roofline placement).
- L45's τ_T ≈ 8 s for 1,048,576 tokens of 7B on 4 H100 needs 1,376 TFLOPs per GPU (impossible); at 400 TFLOPs it is 27.5 s.
- 70B BF16 cannot be gathered whole onto one 80 GB GPU; all-gather is bucketed. Each GPU receives 7/8 × 140 GB ≈ 0.27 s at 450 GB/s.
- L47's "activation recompute under async uses newer weights" is wrong: weights are fixed within one optimizer step.
- Log-normal tail: the longest 5% of answers hold 12% / 21% / 35% of tokens at c = 0.5 / 1 / 2 (L46's "~5% → 30–50%" holds only for wide tails).

## Addenda (writer 01–04)

**W01-1. Schulman's KL-estimator table, computed exactly** (math, re-derived in tools/rlllm_qa/checks/04.js by quadrature) — source of the setup: John Schulman, "Approximating KL Divergence", http://joschu.net/blog/kl-approx.html (A10)
- q = N(0,1), p = N(μ,1), x ~ q, r = p(x)/q(x), so log r = μx − μ²/2 is Gaussian and every moment is exact. Bias ÷ true KL and std ÷ true KL:
  - μ = 0.1 (KL 0.005): k1 0 / 20.0; k2 0.0025 / 1.42; k3 0 / 1.42.
  - μ = 1 (KL 0.5): k1 0 / 2.00; k2 0.25 / 1.73; k3 0 / 1.70.
- The note's table (A10) gives k2's bias at KL 0.005 as 0.002; the exact value is ½(0.01 + 0.005²) − 0.005 = 1.25e-5, i.e. 0.0025 of the true KL. The note's figures were sampled; lesson 04 quotes the exact values.
- "k3 has low variance" holds for nearby distributions. On a five-answer toy where the policy has moved almost all mass onto an answer the reference gives 5%, k3's std ÷ KL is 15.7 against k1's 0.07, because r = π_ref/π explodes on rarely sampled answers (checks/04.js).

**W01-2. Gradients of the estimators used as losses** (math; consistent with A11, Tang & Munos https://arxiv.org/abs/2506.09477 and Liu et al. https://arxiv.org/abs/2510.01555)
- With y ~ π_θ held fixed and differentiation through log π_θ(y) only: E[∇k1] = E[∇log π] = 0; E[∇k2] = E[log(π/π_ref) ∇log π] = ∇KL(π ‖ π_ref); E[∇k3] = E[(1 − π_ref/π) ∇log π] = −Σ π_ref ∇log π = ∇KL(π_ref ‖ π). k1 in the reward with REINFORCE gives ∇E[r] − β∇KL(π ‖ π_ref).
- On a five-answer toy with exact expected gradients (checks/04.js), k1-in-reward and k2-as-loss both converge to the closed form π* ∝ π_ref·exp(r/β) (C1); k3-as-loss converges to the reverse-KL stationary point π = β·π_ref/(λ − r): at β = 0.2 its KL(π ‖ π_ref) is 1.42 against the intended 0.80 (×1.77); at β = 1, 0.027 against 0.016.

**W01-3. Baseline identities and the REINFORCE noise toy** (math, tools/rlllm_qa/checks/02.js and 03.js, each confirmed by an independent Monte Carlo)
- Toy: T-token answer, first T − 1 tokens uniform over V = 4 and irrelevant, last token correct with probability p, reward 1[correct], K answers per prompt. No baseline: noise ÷ signal = (1/K)·[(1 − p)/p + (T − 1)(V − 1)²/(V² p (1 − p)²)], i.e. (1/K)(1 + 4.5(T − 1)) at p = 0.5.
- For a 0/1 reward the score vector averages to zero, so E[s | fail] = −p/(1 − p)·E[s | success]; any advantage depending only on success and the group's success count has an expected per-prompt update along that prompt's true gradient. GRPO's std division therefore only rescales within a prompt and reweights across prompts: weight at p = 0.05 relative to p = 0.5 is 1.06 (K = 4), 1.33 (K = 8), 1.69 (K = 16), 2.19 (K = 64), → 2.29 = √(0.25/0.0475) as K → ∞.
- RLOO with K = 2 is no less noisy than no baseline (143.8 vs 142.3 at T = 64, p = 0.5); at K = 64 it is within 2% of the ideal constant baseline (2.27 vs 2.23).

## Addenda (writer 17–20)

**W17-1. Two-engine mismatch toy (lesson 17 widget)** (math/toy, tools/rlllm_qa/checks/17.js) [illustrative, not a measurement]
- 4,096 sampled positions, vocabulary 32, shared logits; each engine adds its own Gaussian logit error ε (scaled per position by a log-normal factor, σ = 1) and, with a "BF16 head", its own error of half a BF16 ulp × N(0,1). At ε = 0.02, BF16: KL(sampler‖trainer) 1.7e-3, mean |log r| 0.026, max |Δp| on a sampled token 0.20, 0.95% of tokens outside [0.8, 1.28], 0.024% above C = 2; expected-gradient error vs on-policy: recompute only 7.0%, TIS(C = 2) 0.59%. ε = 0.1: max |Δp| 0.92, mean 0.11, recompute error 31%. ε = 0 BF16: KL 2.5e-4 (head floor); FP32 or batch-invariant: exactly 0.

**W18-1. Agentic episode arithmetic (lesson 18 widget)** (math, checks/18.js) [illustrative lengths and rates; no sourced tool latencies, per G5]
- P = 600, g = 200 per model turn, o = 500 per tool output, n = 8 calls, R = 40 tok/s per sequence: context 6,400 tokens (839 MB at Llama-3-8B's 131,072 B/token), 1,800 policy tokens, unmasked tool share 69%; prefill 4,600 reusing the cache vs (n+1)P + (g+o)n(n+1)/2 = 30,600 rebuilding; episode 85 s at L = 5 s, held-slot busy 52.9%, 121 episodes in flight per 64 slots (Little's law), 406 at L = 30 s.

**W19-1. Distillation papers** [VERIFIED, abstracts read 2026-12-06]
- Kim & Rush, "Sequence-Level Knowledge Distillation", arXiv Jun 2016. https://arxiv.org/abs/1606.07947 — "Our best student model runs 10 times faster than its state-of-the-art teacher with little loss in performance"; with weight pruning, 13× fewer parameters than the teacher at −0.4 BLEU.
- Ross, Gordon, Bagnell, "A Reduction of Imitation Learning and Structured Prediction to No-Regret Online Learning" (DAgger), AISTATS 2011. https://arxiv.org/abs/1011.0686 — trains on the state distribution the learned policy induces.
- GKD abstract (H1 addendum): trains the student "on its self-generated output sequences"; addresses the "distribution mismatch between output sequences seen during training and those generated by the student during inference"; "facilitates the seamless integration of distillation with RL fine-tuning (RLHF)". https://arxiv.org/abs/2306.13649 (no default λ or divergence is claimed in the lesson).
- MiniLLM (H2 addendum), full text v4: "we propose (1) single-step decomposition to reduce variance, (2) teacher-mixed sampling to alleviate reward hacking, and (3) length normalization to eliminate the length bias"; reward hacking observed because the student "sometimes produces degenerated sentences y that receive high scores from the teacher". https://arxiv.org/abs/2306.08543
- Thinking Machines OPD (H4 addendum): "we set the per-token advantage to the negative reverse KL"; "we use a discount factor of zero"; teacher cost "requires just a single forward pass from the larger model"; RL teaches "a fixed number of bits per training episode regardless of the number of tokens used". https://thinkingmachines.ai/blog/on-policy-distillation/
- Stanford Alpaca: fine-tuned from LLaMA 7B on 52K instruction-following demonstrations "generated from OpenAI's text-davinci-003", in the style of self-instruct. https://crfm.stanford.edu/2023/03/13/alpaca.html
- Orca (Mukherjee et al., Microsoft, Jun 2023): "a 13-billion parameter model that learns to imitate the reasoning process of LFMs" (GPT-4 explanation traces, ChatGPT as teacher assistant). https://arxiv.org/abs/2306.02707
- Gudibande et al., "The False Promise of Imitating Proprietary LLMs", May 2023: "imitation models are adept at mimicking ChatGPT's style but not its factuality." https://arxiv.org/abs/2305.15717
- Burns et al. (OpenAI), "Weak-to-Strong Generalization", Dec 2023: strong models fine-tuned on weak labels outperform the weak supervisor but fall short of their full potential; an auxiliary confidence loss recovers much of the gap. https://arxiv.org/abs/2312.09390
- Zhou et al., "DistillSpec", Oct 2023: "uses knowledge distillation to better align the draft model with the target model"; on-policy data from the draft and a task-tailored divergence; "10 - 45% speedups over standard SD". https://arxiv.org/abs/2310.08461
- Speculative sampling acceptance (math): a draft token x ~ q accepted with min(1, p/q) gives expected acceptance Σ min(p, q) = 1 − TV(p, q) (Leviathan et al., https://arxiv.org/abs/2211.17192).

**W19-2. Distillation toy (lesson 19 widget)** (toy, checks/19.js) [illustrative]
- Line world: positions −12…12, starts −6…6, 7 move tokens, success = end at 0; teacher softmax(−4·|x + a|) succeeds 96.4%. After 10 teacher episodes of SFT warm start, T = 12, 800 more episodes, lr 0.3: SFT 86.4% (never 90%), on-policy distillation 98.4% (90% at 160 episodes), RL with group-of-4 outcome reward 49.4%; RL 61.0% at T = 4, 37.1% at T = 24; warm-start student spends 79% of its time in states the teacher data never visited. With 100 warm-start episodes RL reaches 80.6% at T = 12.

**W20-1. Capstone arithmetic** (math, checks/20.js)
- Amdahl on Seer's profiles (F1): Kimi-K2 87/10/3 with a 2× rollout engine: step 56.5 (1.77×); plus removing a 50% tail: 34.8 (2.88×); plus overlapping train with the next rollout: 21.8 (4.60×); ceiling 100/13 = 7.69×. Moonlight ceiling 6.25×, Qwen2-VL-72B 2.70×.
- Prefix sharing: processed tokens K(P + G) → P + KG; K = 16: 6.77× at G/P = 0.1, 1.09× at G/P = 10.

## Addenda (coordinator, from the 05–12 reviews)
- **W07-1 qualifier.** DeepSeek-Prover-V1.5's 63.5% (miniF2F) and 25.3% (ProofNet) are headline results that also use RMaxTS tree search at inference, not RL alone. https://arxiv.org/abs/2408.08152
- **R1 rejection-sampling SFT target.** DeepSeek-R1 v1 §2.3.3: the ~800k curated samples (~600k reasoning + ~200k non-reasoning) are used to fine-tune DeepSeek-V3-Base for two epochs, not the RL checkpoint. https://arxiv.org/abs/2501.12948
- **NeMo RL repository.** https://github.com/NVIDIA-NeMo/RL (NeMo-Aligner is archived; its README's NVIDIA/NeMo-RL link redirects here). Confirmed by the 13–16 reviewer via `gh`.
- **Cross-file facts used in lessons 13–14:** vLLM block size 64 as of v0.34.0 (16 in the PagedAttention paper) — tools/serving_qa/FACTS_serving.md; Kimi K2 1.04T total parameters (paper) — tools/moe_qa/FACTS_moe.md C17.
