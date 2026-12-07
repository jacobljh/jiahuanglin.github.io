#!/usr/bin/env python3
"""One-off for the swap robot_model_training_new/embodied_training_data_new -> final names: retarget the deep links that other tracks
hold into the OLD robot / embodied lessons.  Usage: remap_inbound.py [--apply]   (default: dry run; every old fragment must occur exactly once)."""
import sys
from pathlib import Path
R = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons')
APPLY = '--apply' in sys.argv
E = 'embodied_training_data'; B = 'robot_model_training'
EDITS = {
 'world_models/13_objects_and_interactions.html': [
  (f'href="../{E}/07_action_labels_are_currency.html">Embodied Training Data · 07 Action labels are currency</a>',
   f'href="../{E}/02_prices_and_the_ledger.html">Embodied Training Data · 02 What an hour costs: prices and the ledger</a>')],
 'world_models/06_long_horizon_rollouts.html': [
  (f'href="../{B}/05_fixing_the_distribution.html">Robot Model Training · 05 Fix the distribution, not the loss</a>',
   f'href="../{B}/03_labels_on_your_own_states.html">Robot Model Training · 03 Labels on your own states: DAgger and corrections</a>')],
 'world_models/15_bodies_contact_language.html': [
  (f'href="../{E}/08_contact_and_force.html">Embodied Training Data · 08</a>', f'href="../{E}/02_prices_and_the_ledger.html">Embodied Training Data · 02</a>'),
  (f'href="../{B}/08_contact_force_and_touch.html">Robot Model Training · 08 What cameras cannot see</a>',
   f'href="../{B}/10_what_cameras_cannot_see.html">Robot Model Training · 10 What cameras cannot see: contact and force</a>'),
  (f'href="../{E}/08_contact_and_force.html">Embodied Training Data · 08 Contact and force: the dearest bits</a>',
   f'href="../{E}/02_prices_and_the_ledger.html">Embodied Training Data · 02 What an hour costs: prices and the ledger</a>')],
 'world_models/14_latent_actions_interactive.html': [
  (f'href="../{B}/07_learning_from_actionless_video.html">Robot Model Training · 07 Learning from video of other bodies</a>',
   f'href="../{B}/09_watching_video.html">Robot Model Training · 09 Watching: learning from video without actions</a>')],
 'world_models/16_evaluation_failures_capstone.html': [
  (f'href="../{B}/13_evaluation_you_can_afford.html">Robot Model Training · 13 Evaluation you can afford</a>',
   f'href="../{B}/15_evaluation_you_can_afford.html">Robot Model Training · 15 Evaluation you can afford</a>')],
 'world_models/05_stochastic_futures_uncertainty.html': [
  (f'href="../{B}/03_multimodality_and_chunking.html">Robot Model Training · 03 Averaging two good plans</a>',
   f'href="../{B}/04_people_are_not_functions.html">Robot Model Training · 04 People are not functions: distributions over actions</a>')],
 'world_model_training/06_inferring_the_actions.html': [
  (f'href="../{B}/07_learning_from_actionless_video.html">robot_model_training/07</a>', f'href="../{B}/09_watching_video.html">robot_model_training/09</a>'),
  (f'href="../{B}/06_cross_embodiment.html">robot_model_training/06</a>', f'href="../{B}/08_other_bodies.html">robot_model_training/08</a>'),
  (f'href="../{E}/11_quality_dedup_collapse.html">embodied_training_data/11</a>', f'href="../{E}/07_effective_hours.html">embodied_training_data/07</a>')],
 'world_model_training/12_distillation_realtime.html': [
  (f'href="../{B}/11_architecture_of_a_robot_model.html"', f'href="../{B}/13_anatomy_two_clocks.html"')],
}
import json, re
BAT = json.load(open('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/tools/chain/batons_rob.json'))['batons']['S00-01']
def wmt14(s):
    """World Model Training 14: 'Where this points next' ends on the robot track's opening baton; the footer's next link goes to robot lesson 1."""
    pat = re.compile(r'(<h2>Where this points next</h2>\s*)<p>Two directions from here.*?</p>', re.S)
    if len(pat.findall(s)) != 1: return s, 'WMT/14 paragraph not found exactly once'
    para = ('<p>Two tracks follow, and they are one relay. <a href="../robot_model_training/index.html">robot_model_training</a> takes the actor\'s seat: the inverse map, the policy that authors its own test set, '
            'and why behaviour cloning fails as <span class="math">O(\u03b5T\u00b2)</span>. <a href="../embodied_training_data/index.html">embodied_training_data</a> takes the ledger: what all of this actually eats, '
            'ranked two ways that disagree, with the arithmetic that answers "which corpus is the real consumer" honestly.</p>\n<p>' + BAT + '</p>')
    s = pat.sub(lambda m: m.group(1) + para, s)
    old = '<a class="next" href="../robot_model_training/index.html"><span class="dir">Next track \u2192</span><span class="ttl">Training a robot model</span></a>'
    if s.count(old) != 1: return s, 'WMT/14 footer link not found exactly once'
    s = s.replace(old, '<a class="next" href="../robot_model_training/01_the_policy_contract.html"><span class="dir">Next track \u2192</span><span class="ttl">Training a robot model \u00b7 01 Copy a person who knows</span></a>')
    return s, None
bad = 0
f = R / 'world_model_training/14_capstone_recipe.html'; t = f.read_text(encoding='utf-8'); t2, err = wmt14(t)
if err: print('PROBLEM', err); bad += 1
elif APPLY: f.write_text(t2, encoding='utf-8')
for rel, pairs in EDITS.items():
    p = R / rel; s = p.read_text(encoding='utf-8')
    for old, new in pairs:
        n = s.count(old)
        if n != 1:
            print(f'PROBLEM {rel}: {n} occurrences of {old[:90]!r}'); bad += 1; continue
        s = s.replace(old, new)
    if APPLY and not bad: p.write_text(s, encoding='utf-8')
print('dry run' if not APPLY else 'applied', '-', 'problems:', bad, '- files:', len(EDITS) + 1, '- edits:', sum(len(v) for v in EDITS.values()) + 2)
