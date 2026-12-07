#!/usr/bin/env python3
"""Remaps every link and sentence OUTSIDE the series that pointed at the 7 old synthetic_vision lessons (or described the old series) to the 12-lesson rewrite.

    python3 tools/chain/syn_notes/remap_inbound.py            dry run: checks that every old string is found exactly once, writes nothing
    python3 tools/chain/syn_notes/remap_inbound.py --apply    writes the files

Run --apply at swap time (after synthetic_vision_new -> synthetic_vision).  Pairs are exact strings (checked with count == 1 per file), so a page edited since 2026-10-06 shows up as a mismatch, not as a silent miss.
The old lessons: 01 data_generating_process, 02 sim_ready_scenes_scenarios, 03 sensor_measurement_models (LiDAR, ToF, cameras), 04 labels_sync_provenance_qa, 05 blender_image_model_pipeline,
06 sim2real_hybrid_training, 07 world_model_trajectories_evaluation.  The new 03 is about the CAMERA only, so the LiDAR / sweep references are dropped, not retargeted."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3] / "all_lessons"
APPLY = "--apply" in sys.argv

SV = "../synthetic_vision/"
R = {
    "world_models/16_evaluation_failures_capstone.html": [
        (f'<a href="{SV}07_world_model_trajectories_evaluation.html">Synthetic Vision · 07 World-model trajectories and evaluation</a> (the closed-loop harness)',
         f'<a href="{SV}11_what_braking_changes.html">Synthetic Vision · 11 What braking changes</a> (the closed-loop harness)'),
    ],
    "world_models/30_training_side_eval.html": [
        (f'<a href="{SV}07_world_model_trajectories_evaluation.html">synthetic_vision/07</a> owns the closed-loop evaluation harness in full',
         f'<a href="{SV}11_what_braking_changes.html">synthetic_vision/11</a> owns the closed-loop evaluation harness in full'),
    ],
    "world_models/27_data_mixture.html": [
        (f'and why <a href="{SV}06_sim2real_hybrid_training.html">synthetic_vision/06</a> exists to answer it properly rather than by feel.',
         f'and why <a href="{SV}10_a_little_reality.html">synthetic_vision/10</a> exists to answer it properly rather than by feel.'),
        (f'<a href="{SV}06_sim2real_hybrid_training.html">synthetic_vision/06</a> builds this as a transfer contract with an explicit label-preservation gate; adopt it wholesale rather than reinventing it.',
         f'<a href="{SV}10_a_little_reality.html">synthetic_vision/10</a> prices it in frames (grading is the largest bill, paid in real frames the model never trains on) and <a href="{SV}09_replay_checks_and_leaks.html">synthetic_vision/09</a> builds the split that keeps synthetic frames out of it; adopt both rather than reinventing them.'),
        ("as in synthetic_vision/06's transfer contract with its label-preservation gate. (§4)",
         "split by lineage as in synthetic_vision/09 and priced as in synthetic_vision/10. (§4)"),
    ],
    "world_models/02_partial_observability_beliefs.html": [
        (f'<a href="{SV}03_sensor_measurement_models.html">Synthetic Vision · 03 Sensor measurement models</a> (where a noise model like R comes from)',
         f'<a href="{SV}03_the_camera_is_a_measurement.html">Synthetic Vision · 03 The camera is a measurement</a> (where a noise model like R comes from)'),
    ],
    "world_models/17_two_seats_one_tuple.html": [
        ('<span class="n">synthetic_vision/01–06</span>', '<span class="n">synthetic_vision/01–10</span>'),
        ('<span class="n">synthetic_vision/07</span>', '<span class="n">synthetic_vision/11–12</span>'),
    ],
    "world_models/index.html": [
        (f'<a href="{SV}index.html">Synthetic Vision</a> owns the sim data-generating process and the closed-loop evaluation harness (07).',
         f'<a href="{SV}index.html">Synthetic Vision</a> owns the sim data-generating process and the closed-loop evaluation harness (11).'),
    ],
    "world_models/29_distillation_realtime.html": [
        (f'where <a href="{SV}index.html">synthetic_vision</a> generates trajectories in batch with no deadline',
         f'where <a href="{SV}index.html">synthetic_vision</a> generates frames and episodes in batch with no deadline'),
    ],
    "robot_model_training/11_simulation_gap.html": [
        (f'<a href="{SV}06_sim2real_hybrid_training.html">Synthetic Vision · 06 Sim-to-real and hybrid training</a> (the same gap for rendered images)',
         f'<a href="{SV}02_where_the_gap_lives.html">Synthetic Vision · 02 Where the gap lives</a> (the same gap for rendered images, priced stage by stage)'),
    ],
    "computer_vision_3d/02_a_second_ray.html": [
        (f' and <a href="{SV}03_sensor_measurement_models.html">Synthetic Vision · 03 Sensor measurement models</a> (time-of-flight and LiDAR returns).</p>', '.</p>'),
    ],
    "computer_vision_3d/04_pose_by_agreement_icp.html": [
        (f', <a href="{SV}03_sensor_measurement_models.html">Synthetic Vision · 03 Sensor measurement models</a> (how a LiDAR makes noisy ranges).</p>', '.</p>'),
    ],
    "computer_vision_3d/12_networks_for_3d.html": [
        (f' and <a href="{SV}03_sensor_measurement_models.html">Synthetic Vision · 03 Sensor measurement models</a> (where a sweep\'s noise comes from).</p>', '.</p>'),
    ],
    "computer_vision_3d/11_when_views_run_out_priors.html": [
        (f'<a href="{SV}01_data_generating_process.html">Synthetic Vision · 01 The data-generating process</a> (where a stack of training scenes can come from)',
         f'<a href="{SV}01_free_labels_and_the_wall.html">Synthetic Vision · 01 Free labels, and the wall</a> (training scenes a program draws, and what they cannot teach)'),
    ],
    "computer_graphics/index.html": [
        ('to turn a scene and renderer into calibrated sensor trajectories, synchronized truth, and sim-to-real evidence.',
         'to ask what a model learns from the images a renderer draws, and how to find out whether it learned the street or only the program.'),
        ('，把场景和渲染器变成经过校准的传感器轨迹、同步真值与 sim-to-real 证据。',
         '，看模型从程序画出的图像里到底学到了什么，以及如何判断它学到的是真实街道还是程序本身。'),
    ],
    "computer_vision/index.html": [
        ('when the task is to build controlled, synchronized training trajectories from a 3D engine and prove they transfer to real decisions.',
         'when the task is to train a model on images a program draws and find out whether it learned the street or only the program.'),
        ('若任务是从 3D 引擎构建可控、同步的训练轨迹，并证明它们能迁移到真实决策，',
         '若任务是用程序生成的图像训练模型，并判断它学到的是真实街道还是程序本身，'),
    ],
    "computer_vision/07_training_cv_models.html": [
        ('See the <a href="../synthetic_vision/index.html">Synthetic Vision</a> track for the full engine-to-dataset loop.',
         'See the <a href="../synthetic_vision/index.html">Synthetic Vision</a> track for what such data is worth and how to price its gap.'),
        ('完整的引擎到数据集闭环见<a href="../synthetic_vision/index.html">合成视觉</a>课程。',
         '这类数据值多少、差距如何计价，见<a href="../synthetic_vision/index.html">合成视觉</a>课程。'),
    ],
}

bad = 0
out = {}
for rel, pairs in R.items():
    path = ROOT / rel
    text = path.read_text(encoding="utf-8")
    for old, new in pairs:
        n = text.count(old)
        if n != 1:
            bad += 1
            print(f"MISMATCH ({n}) {rel}: {old[:90]}")
            continue
        text = text.replace(old, new)
    out[path] = text
if bad:
    print(f"{bad} mismatches; nothing written")
    sys.exit(1)
if APPLY:
    for path, text in out.items():
        path.write_text(text, encoding="utf-8")
print("applied" if APPLY else "dry run OK", f"{sum(len(v) for v in R.values())} replacements in {len(R)} files" + ("" if APPLY else " (nothing written)"))
