#!/usr/bin/env python3
"""linkcheck.py [dir ...]: every relative href/src in the given lesson dirs (default: the robot and data series and the nine files whose links were remapped) must resolve.
Prints dangling links; exit 1 if any.  (Anchors and absolute/external URLs are ignored.)"""
import re, sys
from pathlib import Path
R = Path('/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons')
targets = sys.argv[1:] or ['robot_model_training', 'embodied_training_data']
files = []
for t in targets: files += sorted((R / t).glob('*.html'))
if not sys.argv[1:]:
    for rel in ['world_models/13_objects_and_interactions.html', 'world_models/06_long_horizon_rollouts.html', 'world_models/15_bodies_contact_language.html', 'world_models/14_latent_actions_interactive.html',
                'world_models/16_evaluation_failures_capstone.html', 'world_models/05_stochastic_futures_uncertainty.html', 'world_models/index.html', 'world_model_training/06_inferring_the_actions.html',
                'world_model_training/12_distillation_realtime.html', 'world_model_training/14_capstone_recipe.html', 'world_model_training/index.html', 'world_model_training/00_two_seats_one_tuple.html',
                'synthetic_vision/07_world_model_trajectories_evaluation.html', 'reinforcement_learning/lessons/56_robotics_1.html', 'reinforcement_learning/lessons/57_robotics_2.html',
                'reinforcement_learning/lessons/58_robotics_3.html', 'reinforcement_learning/lessons/75_robotic_grasping.html', 'index.html']:
        files.append(R / rel)
bad = 0; n = 0
for f in files:
    s = f.read_text(encoding='utf-8')
    s = re.sub(r'<script\b[^>]*>.*?</script>', lambda m: re.sub(r'(?<![\w])(src)=', r'\1=', m.group(0)) if 'src=' in m.group(0)[:200] else '', s, flags=re.S)
    for m in re.finditer(r'(?:href|src)="([^"#?]+)(?:[#?][^"]*)?"', s):
        u = m.group(1)
        if re.match(r'^(https?:|mailto:|data:|//|/|javascript:)', u): continue
        n += 1
        p = (f.parent / u).resolve()
        if not p.exists():
            print(f'DANGLING {f.relative_to(R)}: {u}'); bad += 1
print(f'checked {n} relative links in {len(files)} files; dangling: {bad}')
sys.exit(1 if bad else 0)
