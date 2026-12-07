#!/usr/bin/env python3
"""Turn the robot series index into the index of the merged 24-lesson series (hand-written parts only; gen_index.py fills the rest).
Reads the pre-merge snapshot of robot_model_training/index.html and writes the working-tree copy, so it can be re-run."""
from pathlib import Path

REPO = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io')
SP = Path('/private/tmp/claude-501/-Users-jacob-Desktop-Interview-jiahuanglin-github-io/50898575-d67d-444f-8734-07d44c797a48/scratchpad')
src = (SP / 'premerge/all_lessons/robot_model_training/index.html').read_text(encoding='utf-8')
dst = REPO / 'all_lessons/robot_model_training/index.html'


def once(t, old, new):
    c = t.count(old)
    if c != 1:
        raise SystemExit(f'expected exactly one occurrence, found {c}: {old[:90]!r}')
    return t.replace(old, new)


t = src
t = once(t, '<span class="step-pill">15 lessons · ~6h read</span>', '<span class="step-pill">24 lessons · ~10h read</span>')

t = once(t, "trains it in stages without erasing what it knew, and ends by pricing the evaluation that says whether any of it worked.</p>",
         "trains it in stages without erasing what it knew, and prices the evaluation that says whether any of it worked. "
         "The last nine lessons then put a unit and a price on everything the first fifteen asked for. They measure every source of data in one unit, "
         "the hours of your own robot's demonstrations that an hour of it replaces; price each; let the value of an hour fall as you buy; "
         "ask how long an hour keeps its value and whether a fleet of working robots pays for its supervision; spend a budget as a sequence of purchases; "
         "count effective hours instead of recorded ones; price moving the bits; and read the ledger to say what training a robot model eats the most.</p>")

t = once(t, "What did the controller learn, what did it not, and what data would fix it?\n</div>\n",
         "What did the controller learn, what did it not, and what data would fix it?\n</div>\n\n"
         "<div class=\"callout\">\n  <div class=\"label\">The question the second half answers</div>\n"
         "  You have a budget, one robot, and a choice among another laboratory's demonstrations on a different arm, a hundred thousand hours of video, a simulator, "
         "and a person watching your robot work. Which of them should the next dollar go to, and what would you have to know to say?\n</div>\n")

t = once(t, "residual reinforcement learning, sim-to-real) and wants to see why each exists. You need linear algebra, probability and the idea of training a model by gradient descent; "
            "the <a href=\"../world_models/index.html\">World Models</a> and <a href=\"../reinforcement_learning/lessons/00_orientation.html\">Reinforcement Learning</a> tracks are good company and neither is required. By the end you can say why cloning",
         "residual reinforcement learning, sim-to-real) and wants to see why each exists, and who may then have to decide what data a robot programme buys. "
         "You need linear algebra, probability and the idea of training a model by gradient descent; "
         "the <a href=\"../world_models/index.html\">World Models</a>, <a href=\"../reinforcement_learning/lessons/00_orientation.html\">Reinforcement Learning</a> and (for the last nine lessons) "
         "<a href=\"../financials/lessons/index.html\">Financials</a> tracks are good company and none is required. By the end of lesson 15 you can say why cloning")
t = once(t, "how a model with two clocks is built and trained; and how many trials it takes to know.\n</div>",
         "how a model with two clocks is built and trained; and how many trials it takes to know. "
         "By the end of lesson 24 you can say what an exchange rate between two data sources is and how to measure it; "
         "why the ranking by cost per recorded hour and the ranking by cost per useful hour disagree by orders of magnitude; how to buy under falling returns; "
         "which data keeps its value (capital, inventory) and what runs out (the supply of failures to correct); when a fleet becomes a flywheel; "
         "why a budget is spent as a sequence; how to count a dataset's effective size; and where the machine stalls on data it cannot read fast enough.\n</div>")

t = once(t, "and a policy can be compared at any state with the expert. <strong>(3)",
         "and a policy can be compared at any state with the expert. The value of data in the second half is measured on the same Bench, "
         "so an exchange rate is a computation and not an opinion. <strong>(3)")
t = once(t, "come from primary sources and are cited by name and year.\n</div>",
         "come from primary sources and are cited by name and year. <strong>(5) Prices are assumptions, and labelled as such.</strong> "
         "From lesson 17 on, each price enters through a visible table of assumptions that the widget lets you move. "
         "The Bench's exchange rates and curves teach the method and the shape of the answer (which way, which order of magnitude, where curves cross); "
         "real values depend on the task, the policy and the year, and the lessons say so.\n</div>")

i, j = t.index('<h2>The exam</h2>'), t.index('</ul>', t.index('<h2>The exam</h2>')) + len('</ul>')
exam = """<h2>The exam</h2>
<p>The first fifteen lessons are graded by one question asked in different ways: <strong>when the robot runs the policy, does the task get done, and how would we know?</strong> A copy error, a training loss and a validation curve each measure something else, and the first lessons are about the gap between them. The later ones are the moves forced by what a policy needs in order to close it. The last nine are graded by one formula: <strong>value per dollar = marginal value × exchange rate ÷ price</strong>. Each of those lessons measures or derives one factor of it, or one reason the factors change as you buy.</p>

<ul>
<li><strong>Copy a person.</strong> A controller from demonstrations, why it fails in the loop it creates, and the labels that repair it (lessons 1–3).</li>
<li><strong>What the data really is.</strong> People are not functions, so a policy outputs a distribution; a policy commits to a sequence; and the action carries its own feedback (lessons 4–6).</li>
<li><strong>Where more data comes from.</strong> How much is enough and of which kind: layouts, other bodies, video without actions, the force a camera does not see, and simulation (lessons 7–11).</li>
<li><strong>Beyond the demonstrator.</strong> A score as the only teacher, the anatomy of the model, the training recipe, and the evaluation that pays for it all (lessons 12–15).</li>
<li><strong>Value and price.</strong> Every source in one unit, then in dollars, and the two rankings that disagree (lessons 16–17).</li>
<li><strong>How value moves.</strong> Diminishing returns, a stock of corrections that keeps its value while its supply runs out, and a fleet that pays for its supervisors only above a success rate (lessons 18–20).</li>
<li><strong>Spending it.</strong> The allocation problem, the effective size of a dataset, the bill for moving the bits, and the honest answer (lessons 21–24).</li>
</ul>"""
t = t[:i] + exam + t[j:]

t = once(t, "the last row hands on to <a href=\"../embodied_training_data/index.html\">What the Training Eats</a>, which prices the data every lesson here has asked for.</p>",
         "the last row asks which prices will move and which gaps will not.</p>")

t = once(t, "If you have time only for the spine, read 01 → 02 → 03 → 04 → 06 → 07 → 12 → 15. Each lesson has one widget that runs its mechanism. "
            "To re-check every quoted number yourself, run <code>python3 tools/chain/validate_chain.py --series rob --all --oracles</code> from the repository root",
         "If you have time only for the spine, read 01 → 02 → 03 → 04 → 06 → 07 → 12 → 15 → 16 → 17 → 18 → 21 → 24. Each lesson has one widget that runs its mechanism; "
         "from lesson 16 on, each computes one line of the ledger. "
         "To re-check every quoted number yourself, run <code>python3 tools/chain/validate_chain.py --series rob --oracles</code> from the repository root")

i = t.index('<h2>Where this track sits</h2>')
j = t.index('</p>', i) + len('</p>')
sits = """<h2>Where this track sits</h2>
<p>Before it: <a href="../world_model_training/index.html">World Model Training</a> asks how a model of consequences is trained and ends on the question this track begins with. Beside it: <a href="../world_models/index.html">World Models</a> builds what a robot would plan with, <a href="../world_model_training/10_data_mixture.html">World Model Training · 10 Data mixture</a> asks the data question for a world model, <a href="../reinforcement_learning/lessons/17_imitation_irl.html">Reinforcement Learning · 17 Imitation and IRL</a>, <a href="../reinforcement_learning/lessons/19_offline_rl.html">19 Offline RL</a> and <a href="../reinforcement_learning/lessons/56_robotics_1.html">56 Robotics</a> cover the same problems from the decision-process side, <a href="../synthetic_vision/index.html">Synthetic Vision</a> covers the simulated data that lesson 11 asks for, <a href="../data_engineering/lessons/index.html">Data Engineering</a> and <a href="../data_intensive_systems/lessons/index.html">Data-Intensive Systems</a> cover the pipelines of lesson 23, and <a href="../financials/lessons/index.html">Financials</a> covers unit economics and discounting. After it: the index of <a href="../index.html">all lessons</a>.</p>"""
t = t[:i] + sits + t[j:]

dst.write_text(t, encoding='utf-8')
print('wrote', dst.relative_to(REPO), len(t), 'bytes')
