#!/usr/bin/env python3
"""Rebuilds the body of the lesson-11 page from the saved head/widget/foot pieces (w11/pieces/) and the compact prose below.
Numbers are placeholders; fill.py writes the oracle's values.  Run: python3 assemble_page.py"""
from pathlib import Path
HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
page = ROOT / "all_lessons" / "synthetic_vision_new" / "11_what_braking_changes.html"
PIECES = HERE / "pieces"
head = (PIECES / "head.html").read_text(encoding="utf-8")
widget = (PIECES / "widget.html").read_text(encoding="utf-8")
foot = (PIECES / "foot.html").read_text(encoding="utf-8")

def n(key, ph="0.0"):
    return f'<span data-n="{key}">{ph}</span>'
M = lambda s: f'<span class="math">{s}</span>'

# ═════════ 1 ═════════
s1 = f'''<h2>1 · From a frame to an episode</h2>

<p>The exam asks one question of one frame: is the pedestrian found, at a threshold that lets a tenth of the pedestrian-free frames alarm? For the stored detector of Lesson 6's exact-stage program (the street's scene, light and camera; seed 1) the miss rate is {n('ex_bbba')}% over the exam's pedestrians and {n('emerge_bbba')}% over those who step out from behind the van. The shuttle asks a different question: it drives, the camera records ten frames a second, a rule turns scores into a decision to brake, the brake takes time to act, and the outcome is a collision with a speed, or a stop with a margin in metres. One number per frame cannot say how that ends.</p>

<p>An <strong>episode</strong> is a step-out followed until the shuttle's front reaches the pedestrian or the shuttle stops. The pedestrian starts hidden at the van's shadow edge, as in Lesson 6's forced step-out, at depth {M('z')}, and walks toward the lane at speed {M('u')}. The camera sits at the shuttle's front and moves at speed {M('v')}; the van and the clutter stand still, so frame {M('k')} is the street seen from {M('v·t<sub>k</sub>')} metres further on, with the pedestrian {M('u·t<sub>k</sub>')} metres further left, the light unchanged and a fresh draw of sensor noise. The detector scores each frame, an alarm is a score above the exam's threshold, and the <strong>policy</strong> brakes once two of the last three frames have alarmed. The rest is mechanics, and these are the lab's assumptions, not facts about any vehicle: {M('v')} = 7 m/s (25 km/h); a deceleration {M('a')} = 3 m/s² once the brake acts (gentle: the UK Highway Code's stopping-distance table implies about 6.5 m/s² for a car); a latency {M('τ')} = 0.4 s from decision to brake; a shuttle 2 m wide; a pedestrian who walks at {M('u')} = 1.4 m/s. A <strong>collision</strong> is the front reaching the pedestrian's near surface while the pedestrian is within a metre, plus their radius, of the centre line.</p>

<p>The stopping distance has two terms, the distance covered before the brake acts and the braking distance (from {M('v² = 2·a·s')}):</p>

<p class="math block">d = v·τ + v² / (2a) = {n('dstop_react','0.00')} + {n('dstop_brake','0.00')} = {n('dstop','0.00')} m</p>

<p>A pedestrian at depth {M('z')} (near surface {M('z − r')}, {M('r')} about 0.25 m) can be stopped short of only if the brake is commanded by the <strong>deadline</strong> {M('t* = (z − r − d) / v')}. At 10 m it is {n('dl_10','0.00')} s: no decision, by any detector, stops the shuttle short of the pedestrian. At 14, 22 and 30 m the deadlines are {n('dl_14','0.00')}, {n('dl_22','0.00')} and {n('dl_30','0.00')} s after the step-out. The speed was chosen so that this arithmetic bites where Lesson 6's rare case lives: over the first 400 natural step-outs a shuttle that never brakes collides in {n('reg_coast_5')}%, {n('reg_coast_7')}% and {n('reg_coast_8')}% at 5, 7 and 8 m/s (stopping distances {n('reg_dstop_5')}, {n('reg_dstop_7')} and {n('reg_dstop_8')} m), and the natural detector's policy leaves {n('reg_pol_5')}%, {n('reg_pol_7')}% and {n('reg_pol_8')}%. At 7 m/s the stopping distance sits at the edge of Lesson 6's closest step-outs, those nearer than 12 m. Stratify the step-outs by distance in the bands of Lessons 5 and 6 (12, 16 and 22 m), and take the natural detector through 1,000 of them, 250 per band, each band weighted by how often the street draws it (Lesson 6's {M('p/q')} again):</p>

<table>
<thead><tr><th>Step-out distance</th><th>Share of the street's step-outs</th><th>Mean deadline</th><th>The detector decides at</th><th>Collisions with the policy</th></tr></thead>
<tbody>
<tr><td>closer than 12 m (case R)</td><td>{n('pbin_0')}%</td><td>{n('dlmean_0','0.00')} s</td><td>{n('tdet_0','0.00')} s</td><td>{n('col_nat_0')}%</td></tr>
<tr><td>12 to 16 m</td><td>{n('pbin_1')}%</td><td>{n('dlmean_1','0.00')} s</td><td>{n('tdet_1','0.00')} s</td><td>{n('col_nat_1')}%</td></tr>
<tr><td>16 to 22 m</td><td>{n('pbin_2')}%</td><td>{n('dlmean_2','0.00')} s</td><td>{n('tdet_2','0.00')} s</td><td>{n('col_nat_2')}%</td></tr>
<tr><td>22 m and beyond</td><td>{n('pbin_3')}%</td><td>{n('dlmean_3','0.00')} s</td><td>{n('tdet_3','0.00')} s</td><td>{n('col_nat_3')}%</td></tr>
</tbody>
</table>

<p>The exam said the detector misses {n('ex_bbba')}% of pedestrians, frame by frame. The loop says {n('col_nat')}% of the step-outs the street produces end in a collision, and shows where. In the closest band the deadline is below zero and nothing can be done; in the next the detector decides at about the deadline (a slack, deadline minus decision, of {n('slack_1','0.00')} s) and {n('col_nat_1')}% still collide; from 16 m on the slack is {n('slack_2','0.00')} s or more and the collisions fall away. What decides is <em>when</em> the detector decides, which no frame carries.</p>

<p>One choice remains, the threshold. The exam's lets one pedestrian-free frame in ten alarm, an alarm every second at ten frames a second; two alarms among three frames turn that into a decision on {n('fr_pfalse_2_2_3','0')}% of 3.5-second pedestrian-free approaches (300, drawn the same way), {n('fr_false_2_2_3')} false brakes a minute, and {n('fr_col_2_2_3')}% of 1,000 natural step-outs still collide (against {n('col_nat')}% above: two samples of one rate, whose standard error at 1,000 episodes is {n('nat_se')} points). A stricter threshold brakes falsely less and collides more: at 3% false alarms per frame, {n('fr_false_1_2_3')} false brakes a minute and {n('fr_col_1_2_3','0')}% collisions; at 1%, {n('fr_false_0_2_3')} a minute, once in {n('fr_gap_0_2_3','0')} s, and {n('fr_col_0_2_3','0')}% collisions, against {n('crn_pb_act','0')}% if the shuttle never braked. No setting is a shuttle anyone would ride; the detector of this lab is a teaching detector, and the loop is how that shows. We keep the exam's threshold and the two-of-three rule so that every number of the series stays comparable, and say what they cost. Every detector below gets its own exam threshold, the same false-alarm rate, so none of them buys safety by braking more.</p>

'''

# ═════════ 2 ═════════
s2 = f'''<h2>2 · What a log of human driving contains</h2>

<p>The tempting route to a consequence is the data a fleet already holds: camera frames of human-driven shuttles, what the driver did, how the encounter ended. Compare the collisions of the logged step-outs in which the driver braked with those in which the driver did not. The lab can build such a log, and so can say what is wrong with it. Its driver has a personal threshold on how big a step-out must look to register, between 6 and 27 px² of silhouette (27 px² is the smallest silhouette of any step-out nearer than 12 m, so everyone sees those). A driver who registers the pedestrian brakes 0.7 s after the first frame in which 6 px² of the pedestrian show, the exam's own rule for a pedestrian who counts (the UK Highway Code's stopping-distance table implies a thinking time of about 0.67 s); one who does not, coasts. Who brakes depends on how big the step-out looks, that on how far away it is, and how far away it is also decides how it ends. That is confounding.</p>

<p>A pencil version first. Near step-outs are 30% of the street, far ones 70%; drivers brake in 90% of the near and 20% of the far. A collision follows with probability 0.5 (braked, near), 0.9 (unbraked, near), 0.02 (braked, far) and 0.10 (unbraked, far). Pooled, braked episodes collide in {n('toy_braked')}% and unbraked ones in {n('toy_unbraked')}%: braking looks harmful, by {n('toy_naive','+0.0')} points. Inside each kind it changes collisions by {n('toy_near','0')} points near and {n('toy_far','0')} far, and by {n('toy_truth')} over the street: the pooled contrast compared near with far.</p>

<p>Now the lab's log: 4,000 natural step-outs driven by this driver, each with its true outcome and, because the program can also run the road not taken, the outcome of the other action.</p>

<table>
<thead><tr><th>Step-out distance</th><th>Braked</th><th>Collisions: braked</th><th>not braked</th><th>The log's contrast, points</th><th>The program's, points</th></tr></thead>
<tbody>
<tr><td>closer than 12 m</td><td>{n('log_braked_0','0')}%</td><td>{n('log_colB_0','0')}%</td><td>none to compare</td><td>none</td><td>{n('log_truth_0','+0')}</td></tr>
<tr><td>12 to 16 m</td><td>{n('log_braked_1','0')}%</td><td>{n('log_colB_1','0')}%</td><td>{n('log_colN_1','0')}%</td><td>{n('log_est_1','0')}</td><td>{n('log_truth_1','0')}</td></tr>
<tr><td>16 to 22 m</td><td>{n('log_braked_2','0')}%</td><td>{n('log_colB_2','0')}%</td><td>{n('log_colN_2','0')}%</td><td>{n('log_est_2','0')}</td><td>{n('log_truth_2','0')}</td></tr>
<tr><td>22 m and beyond</td><td>{n('log_braked_3','0')}%</td><td>{n('log_colB_3','0')}%</td><td>{n('log_colN_3','0')}%</td><td>{n('log_est_3','0')}</td><td>{n('log_truth_3','0')}</td></tr>
<tr><td><strong>all, pooled</strong></td><td>{n('log_braked_share','0')}%</td><td>{n('log_naive_braked','0')}%</td><td>{n('log_naive_unbraked','0')}%</td><td>{n('log_naive')}</td><td>{n('log_truth')}</td></tr>
</tbody>
</table>

<p>The program's column is the effect of everyone braking this way against nobody braking. Three things go wrong with the log. <strong>The pooled contrast is {n('log_factor','0')} times too small</strong> ({n('log_naive')} points against {n('log_truth')}): the unbraked episodes are the far ones, where fewer collisions happen whatever anyone does. <strong>Stratifying by distance repairs it only where both kinds of episode exist</strong> ({n('log_est_1','0')} and {n('log_est_2','0')} points against {n('log_truth_1','0')} and {n('log_truth_2','0')}), and only because the drivers' choices here depend on nothing but how big the step-out looks; a project cannot check that, since a log never says what else the driver was looking at. <strong>For the closest step-outs there is nothing to repair.</strong> Every driver brakes there, so the log holds no episode without braking, and no adjustment can invent one: the probability of the other action is zero (Rosenbaum and Rubin, 1983, require it strictly between 0 and 1 at every value of the covariates; Lesson 6's point again, no weight repairs a case with probability zero). The program shows what the log cannot: braking changed collisions there by {n('log_truth_0','+0')} points, since the slower shuttle arrives as some pedestrians reach the lane, and cut the impact speed from {n('log_vC_0')} to {n('log_vB_0')} m/s.</p>

<div class="callout road"><div class="label">Road not taken · reweight the log</div>Weight each logged episode by one over the probability that this driver braked in that kind of situation (Lesson 6's density ratio, applied to an action). It removes the confounding in expectation wherever both actions had a positive chance, which is the stratified answer again; it is undefined where the chance was zero, here the closest band, and where it was small, here the far band with {n('log_braked_3','0')}% braked, a few episodes carry the estimate. Off-policy evaluation (Precup, Sutton and Singh, 2000; Jiang and Li, 2016) refines the weights, not the missing episode.</div>
'''

# ═════════ 3 ═════════
s3 = f'''<h2>3 · Running both branches</h2>

<p>The program holds what the log lacks: the situation. A seed fixes the scene, the light, the pedestrian's speed and the noise of every frame (the determinism of Lesson 9's replay), so the program can run one situation twice, differing in one thing, the action at the decision: the shuttle brakes as the policy decides, or never brakes. The decision is final, so no frame after it is rendered and each branch's outcome is the kinematics of §1 in closed form. Subtract the outcomes and the result is a number for this situation, {M('d')} = (collision with braking) − (collision without): −1 if braking saved the pedestrian, 0 if it changed nothing, +1 if it caused the collision. Averaged band by band over the street's step-outs it is the effect of braking. For the natural detector:</p>

<table>
<thead><tr><th>Step-out distance</th><th>Collisions: never braking</th><th>with the policy</th><th>Saved</th><th>Caused</th></tr></thead>
<tbody>
<tr><td>closer than 12 m</td><td>{n('coast_0')}%</td><td>{n('col_nat_0')}%</td><td>{n('sv_0')}%</td><td>{n('cs_0')}%</td></tr>
<tr><td>12 to 16 m</td><td>{n('coast_1')}%</td><td>{n('col_nat_1')}%</td><td>{n('sv_1')}%</td><td>{n('cs_1')}%</td></tr>
<tr><td>16 to 22 m</td><td>{n('coast_2')}%</td><td>{n('col_nat_2')}%</td><td>{n('sv_2')}%</td><td>{n('cs_2')}%</td></tr>
<tr><td>22 m and beyond</td><td>{n('coast_3')}%</td><td>{n('col_nat_3')}%</td><td>{n('sv_3')}%</td><td>{n('cs_3')}%</td></tr>
<tr><td><strong>the street</strong></td><td>{n('coast_all')}%</td><td>{n('col_nat')}%</td><td>{n('sv_all')}%</td><td>{n('cs_all')}%</td></tr>
</tbody>
</table>

<p>Braking prevents {n('sv_all')} collisions in a hundred step-outs and causes {n('cs_all')}. In the closest band it prevents and causes as many ({n('sv_0')}% each): the shuttle that brakes arrives later, so a few pedestrians who would have been struck are clear and a few who would have been clear are in the way. What braking buys there is speed, {n('vcoast_0')} to {n('vnat_0')} m/s at impact, {n('ecut_0','0')}% less kinetic energy.</p>

<p>Lesson 6 left a number open: how much more a miss in the closest band should count than a miss elsewhere (its {M('c')}, which the exam sets to 1). The loop prices it. In collisions avoided per step-out the policy buys {n('price_0','0.00')} in the closest band and a mean of {n('price_els_col','0.00')} in the others, so {M('c')} = {n('c_col')}; in kinetic energy at impact ({M('v²/2')} per kilogram, a plain proxy for severity) it buys {n('price_en_0','0')} J/kg against {n('price_els_en','0')}, so {M('c')} = {n('c_en')}. The geometry sets a floor: the ideal detector, which decides the moment 6 px² of the pedestrian show, still collides in {n('col_ideal_0')}% of the closest band and in none beyond ({n('col_ideal')}% over the street), and of the {n('room_all')} points between it and the natural detector {n('room_share_1','0')}% are in the band from 12 to 16 m, where the mean deadline is {n('dlmean_1','0.00')} s and the detector decides at its edge.</p>
'''

# ═════════ 4 ═════════
s4 = f'''<h2>4 · Sharing the random numbers</h2>

<p>The detectors of Lesson 6 differ in their training sets and nothing else. Does the oversampled one collide less than the natural one? Estimate each rate from {M('n')} episodes, {M('X<sub>i</sub>')} and {M('Y<sub>i</sub>')} being 1 for a collision. The variance of the difference of the two means follows from the definition of variance (the identity behind common random numbers, analysed by Glasserman and Yao, 1992):</p>

<p class="math block">Var(X̄ − Ȳ) = [ Var X + Var Y − 2·Cov(X, Y) ] / n</p>

<p>Two separate campaigns, on different situations, have {M('Cov')} = 0. If both detectors are run on <em>the same</em> situations, a hard step-out is hard for both, the outcomes move together, {M('Cov')} &gt; 0, and the variance falls by the factor {M('k = (Var X + Var Y) / (Var X + Var Y − 2 Cov)')}, which for equal variances is {M('1/(1 − ρ)')}, with {M('ρ')} the correlation of the outcomes. What is shared is the situation (scene, light, walking speed) and the sensor noise of frame {M('k')}, drawn from a stream keyed by the seed and the frame index, not consumed in order: with one stream per episode, a branch that stops early would shift every later draw and the two branches would be strangers after the first difference. Measured on the 1,000 natural situations:</p>

<table>
<thead><tr><th>Pair, same situations (difference to resolve)</th><th>Correlation of outcomes</th><th>Variance ratio {M('k')}</th><th>Episodes needed (95%): separate campaigns</th><th>shared numbers</th></tr></thead>
<tbody>
<tr><td>braking against never braking, natural detector ({n('crn_delta_act','0')} points)</td><td>{n('crn_rho_act','0.00')}</td><td>{n('crn_k_act')}</td><td>{n('crn_n_ind_act','0')}</td><td>{n('crn_n_crn_act','0')}</td></tr>
<tr><td>natural against oversampled (25%) detector ({n('crn_delta_det','0')} points)</td><td>{n('crn_rho_det','0.00')}</td><td>{n('crn_k_det')}</td><td>{n('crn_n_ind_det','0,000')}</td><td>{n('crn_n_crn_det','000')}</td></tr>
<tr><td>natural against naive detector ({n('crn_delta_naive','0')} points)</td><td>{n('crn_rho_naive','0.00')}</td><td>{n('crn_k_naive')}</td><td>{n('crn_n_ind_naive','0,000')}</td><td>{n('crn_n_crn_naive','0,000')}</td></tr>
</tbody>
</table>

<p>The episodes needed solve {M("1.96·√(Var of one episode's difference / n) = ")}the stated difference. Sharing pays in proportion to how alike the arms are. The natural and the oversampled detector end differently in only {n('crn_discord_det')}% of the situations ({M('ρ')} = {n('crn_rho_det','0.00')}), so the shared comparison needs {n('crn_k_det')} times fewer episodes (a bootstrap over the situations gives {n('boot_k_det')}: {M('k')} has a sampling error of its own); a detector against a very different one, or an action against none, share little ({M('k')} = {n('crn_k_naive')} and {n('crn_k_act')}). The identity also says where sharing fails: it hurts when the arms respond to the shared randomness in opposite directions, {M('Cov')} &lt; 0, which none of these pairs does.</p>

'''

# ═════════ what to try ═════════
try_ = ('<p><strong>What to try.</strong> (1) Set the distance to 10 m: the detector decides at ' + n('wf_10_0_bbba_dec') + ' s against a deadline of ' + n('wf_10_0_bbba_dl', '0.00') + ' s, the margin is ' + n('wf_10_0_bbba_mg') + ' m, and braking only cuts the impact from ' + n('wf_10_0_bbba_cv') + ' to ' + n('wf_10_0_bbba_bv') + ' m/s (this pedestrian\'s radius is under §1\'s 0.25 m). '
 '(2) At 14 m, the opening view, it decides at ' + n('wf_14_0_bbba_dec') + ' s against a deadline of ' + n('wf_14_0_bbba_dl', '0.00') + ' s: a margin of ' + n('wf_14_0_bbba_mg') + ' m and a collision at ' + n('wf_14_0_bbba_bv') + ' m/s, where never braking hits at ' + n('wf_14_0_bbba_cv') + '. '
 '(3) At 20 m the natural detector decides at ' + n('wf_20_0_bbba_dec') + ' s and stops ' + n('wf_20_0_bbba_bm') + ' m short, the naive one at ' + n('wf_20_0_aaaa_dec') + ' s and ' + n('wf_20_0_aaaa_bm') + ' m short; never braking passes clear, since the pedestrian has crossed. '
 '(4) Natural against oversampled, box ticked then unticked: the spread of the 20-episode estimate goes from ' + n('w_sdS_det') + ' to ' + n('w_sdI_det') + ' points, a variance ratio of ' + n('w_ratio_det') + '; braking against never braking gives ' + n('w_sdS_act') + ' and ' + n('w_sdI_act') + ' (' + n('w_ratio_act') + '), natural against naive ' + n('w_sdS_naive') + ' and ' + n('w_sdI_naive') + ' (' + n('w_ratio_naive') + '), near §4\'s ' + M('k') + '. The dashed line is the value over all 1,000: ' + n('crn_d_det', '+0.0') + ', ' + n('crn_d_act') + ' and ' + n('crn_d_naive') + ' points.</p>\n\n')

# ═════════ 5 ═════════
def row5(label, key):
    return f'<tr><td>{label}</td><td>{n("tb_ex_" + key)}%</td><td>{n("tb_det_" + key, "0")}%</td><td>{n("tb_mar_" + key)} m</td><td>{n("tb_col_" + key)}%</td></tr>'
s5 = ('<h2>5 · The stopping margin, and what the exam cannot see</h2>\n\n'
 f'<p>The <strong>stopping margin</strong> of a decision at time {M("t<sub>d</sub>")} is {M("M = z − r − v·t<sub>d</sub> − d = v·(t* − t<sub>d</sub>)")}: the room left, in metres, when the shuttle has stopped, negative if it could not. It does not depend on how the pedestrian walks, so it ranks detectors in a unit the stopping distance understands. Five detectors, each at its own exam threshold, on the same 1,000 situations:</p>\n\n'
 '<table>\n<thead><tr><th>Detector (trained on)</th><th>Exam: frames missed</th><th>Decides before the arrival</th><th>Mean stopping margin</th><th>Step-outs that collide</th></tr></thead>\n<tbody>\n'
 + '\n'.join([row5('natural (street scene, light, camera)', 'bbba'), row5('oversampled 25% on case R (Lesson 6)', 'q25u'), row5('oversampled 50%', 'q50u'), row5('program scene, street light and camera', 'abba'), row5('the naive program', 'aaaa')])
 + '\n</tbody>\n</table>\n\n'
 f'<p>Over all eleven detectors (the eight programs of Lesson 2 and the three oversampled ones of Lesson 6) the rank correlation (Spearman, 1904) with the collision rate is {n("sp_exam", "0.00")} for the exam, {n("sp_det", "0.00")} for the share of step-outs decided before the arrival and {n("sp_margin", "0.00")} for the mean margin. The measures part where detectors are close, and where no frame measure can see.</p>\n\n'
 f'<p><strong>Close detectors.</strong> The oversampled detectors differ from the natural one only in how much of their training went to case R; the exam charges the 25% and 50% ones {n("exd_q25u")} and {n("exd_q50u")} points of frame misses. Paired on the same situations, the 25% detector\'s collisions differ from the natural detector\'s by {n("cd_q25u", "+0.0")} ± {n("cd_q25u_se")} points ({n("cz_q25u")} standard errors) and its mean margin by {n("md_q25u", "0.00")} ± {n("mse_q25u", "0.00")} m ({n("mz_q25u")}); the 50% one\'s by {n("cd_q50u", "+0.0")} ± {n("cd_q50u_se")} points ({n("cz_q50u")}) and {n("md_q50u", "0.00")} ± {n("mse_q50u", "0.00")} m ({n("mz_q50u")}). A thousand episodes of collisions cannot separate the 25% detector from the natural one and the margin does: a collision is a coin, the margin a length, and the same episodes carry more in a length.</p>\n\n'
 f'<p><strong>The decision rule.</strong> The exam is a number per frame, so it cannot depend on the rule that turns frames into a decision. One detector, one threshold, one exam number ({n("ex_bbba")}%), three rules: brake on one alarm, collisions {n("fr_col_2_1_1")}% with {n("fr_false_2_1_1")} false brakes a minute; two of three, {n("fr_col_2_2_3")}% and {n("fr_false_2_2_3")}; three of five, {n("fr_col_2_3_5")}% and {n("fr_false_2_3_5")}. The same detector spans {n("fr_span")} points of collisions on a choice the exam does not see.</p>\n\n'
 f'<p><strong>Runs of misses.</strong> Over the {n("cm_frames", "0,000")} frames of the 1,000 step-outs in which the pedestrian counts (6 px² showing) the detector misses {n("cm_miss")}%. A frame it misses is followed by another miss {n("cm_next_given_miss")}% of the time, against {n("cm_next_given_hit")}% after a frame it finds; the first three such frames are all misses in {n("cm_all_3")}% of the step-outs, where independent misses at the same rate would give {n("cm_ind_3")}%. What makes a frame hard, how much of the pedestrian is hidden and how far away they are, persists to the next frame, so two alarms among three arrive later than independence promises, and no test set of single frames holds the neighbours that would show it. Codevilla and colleagues (2018) report that offline error is not necessarily correlated with driving quality.</p>\n\n'
 f'<div class="callout road"><div class="label">Road not taken · count the step-outs it decides in time</div>The share of step-outs in which the detector decides before the arrival is a per-episode measure in the shuttle\'s own unit, and needs no kinematics. It saturates: the program-scene detector decides in {n("tb_det_abba", "0")}% of the step-outs and the 50% oversampled one in {n("tb_det_q50u", "0")}%, which puts the first ahead by {n("ab_det_d", "+0.0")} ± {n("ab_det_se")} points; yet their collisions differ by {n("ab_col_d", "+0.0")} ± {n("ab_col_se")} points against the first ({n("ab_col_z")} standard errors) and their margins by {n("ab_mar_d", "0.00")} ± {n("ab_mar_se", "0.00")} m ({n("ab_mar_z")}). The margin measures how early, not whether.</div>\n')

# ═════════ 6 ═════════
def row6(label, b):
    return f'<tr><td>{label}</td><td>{n(f"w_prog_{b}")}%</td><td>{n(f"w_street_{b}")}%</td><td>{n(f"w_diff_{b}", "+0.0")} ± {n(f"w_se_{b}")}</td></tr>'
s6 = ('<h2>6 · The same detector in two worlds</h2>\n\n'
 f'<p>Every number so far belongs to a world the lab wrote: a pedestrian who walks at exactly {n("w_speed_mean_prog")} m/s, a shuttle with the numbers of §1. The street a project will drive is not that world, and only the lab can run both (a lab privilege: a project can observe the street only by driving it). Keep the detector, the shuttle, the scenes, the light, the camera and the seeds, and change one assumption: let the pedestrian\'s speed vary from step-out to step-out, uniform between {n("w_speed_lo")} and {n("w_speed_hi")} m/s, which keeps the {n("w_speed_mean_street")} m/s mean. The same {n("w_n", "0,000")} situations (750 per band), the natural detector, shared numbers:</p>\n\n'
 '<table>\n<thead><tr><th>Step-out distance</th><th>Collisions in the program\'s world</th><th>in the street\'s</th><th>Difference ± standard error, points</th></tr></thead>\n<tbody>\n'
 + '\n'.join([row6('closer than 12 m', 0), row6('12 to 16 m', 1), row6('16 to 22 m', 2), row6('22 m and beyond', 3),
            ])
 + '\n</tbody>\n</table>\n\n'
 f'<p>Weighted over the street the two worlds differ by {n("w_diff_all", "+0.0")} ± {n("w_se_all")} points: small, and made of large parts that cancel. With one walking speed the pedestrian is in the lane in a sharp window; with a spread, the slow ones are still in the lane when a shuttle arrives from far (the farthest band\'s collisions without braking rise from {n("w_coast_prog_3")}% to {n("w_coast_street_3")}%) and the fast ones have left it before one arrives from near (the closest band\'s fall from {n("w_coast_prog_0")}% to {n("w_coast_street_0")}%). The loop was exact, and its answer for the closest band moved by {n("w_gap_0")} points when one assumption changed and the mean did not.</p>\n\n'
 f'<p>What would it take to see that on the street? Telling {n("w_street_all")}% from {n("w_prog_all")}% at 95% confidence takes about {n("w_need_real", "0,000")} step-outs; telling the closest band\'s {n("w_street_0")}% from {n("w_prog_0")}% takes {n("w_need_R", "0")} step-outs in that band, which at {n("pbin_0")}% of step-outs is about {n("w_need_R_all", "000")} in all. These are counts of step-outs; how much driving that is, no lab can say.</p>\n\n')

limit = ('<div class="callout limit"><div class="label">What this lesson did not do</div>It did not make the pedestrian real: the figure is a cylinder that walks at one speed, or in §6 at a speed from a range the lab chose, and whether real pedestrians step out like that is no question a lab can answer (Lesson 12). The shuttle\'s speed, deceleration and latency are assumptions; change them and every collision rate changes. No policy is learned and nothing is planned: the rule is fixed, because the lesson measures a decision\'s consequence rather than choosing one.</div>\n\n')

cards = [
 ('47% of frames missed, so 47% of step-outs end badly.', f'The exam counts frames; the outcome depends on when two alarms land against a deadline: {n("col_nat")}% collide, and the closest step-outs end badly whatever the detector does (§1).'),
 ('The braked episodes collided more, so braking hurts.', f'Drivers brake where the step-out looks big, which is near, where collisions are likely anyway: the toy\'s pooled {n("toy_naive", "+0.0")} points hide {n("toy_near", "0")} and {n("toy_far", "0")} (§2).'),
 ('Common random numbers always cut the variance.', f'By 1/(1 − ρ) when the arms move together ({n("crn_k_det")} here, {n("crn_k_act")} for braking against not braking), and not at all if the response flips sign; key the noise by (seed, frame) (§4).'),
 ('A better exam score is a safer shuttle.', f'The exam charges oversampling {n("exd_q25u")} and {n("exd_q50u")} points that the loop bills at {n("cd_q25u")} and {n("cd_q50u")}, and cannot see the decision rule (§5).'),
 ('The simulator\'s collision rate is the street\'s.', f'One assumption moved, the mean kept: the closest band moved {n("w_gap_0")} points (§6).'),
]
cards_html = '<h2>Common mistakes / failure modes</h2>\n<div class="topic-grid">\n' + ''.join(f'  <div class="topic-card"><div class="k">"{k}"</div><div class="v">{v}</div></div>\n' for k, v in cards) + '</div>\n\n'

checkpoint = ('<h2>Checkpoint exercise</h2>\n<div class="callout"><div class="label">Try it</div>A shuttle drives at 10 m/s, brakes at 4 m/s² and needs 0.5 s from the decision to the brake acting. A pedestrian stands in its lane 25 m ahead (near surface 24.75 m). (a) What are its stopping distance and its deadline? (b) The detector decides 0.9 s after the pedestrian appears: is there a collision, and at what speed? (c) The outcomes of two detectors across situations correlate at 0.9 and have equal variances: how many times fewer episodes does a shared comparison need? '
 '<em>Answer: (a) d = 10·0.5 + 10²/8 = ' + n('ck_d') + ' m, and the deadline is (24.75 − 17.5)/10 = ' + n('ck_dl', '0.000') + ' s. (b) The decision is ' + n('ck_late', '0.000') + ' s late: the margin is 24.75 − 10·0.9 − 17.5 = ' + n('ck_m', '0.00') + ' m, so there is a collision, at the speed left after braking over the last 10.75 m: √(100 − 2·4·10.75) = ' + n('ck_v') + ' m/s. (c) 1/(1 − 0.9) = ' + n('ck_k', '0') + ' times.</em></div>\n\n')

nxt = ('<h2>Where this points next</h2>\n<p>This lesson gave the program a closed loop whose answers are exact for each situation and quiet across a campaign: ' + n('col_nat') + '% of the natural step-outs end in a collision with the policy against ' + n('coast_all') + '% without braking, and a comparison of two detectors that needs ' + n('crn_n_ind_det', '0,000') + ' independent episodes needs ' + n('crn_n_crn_det', '000') + ' with shared numbers. They are answers about the program. The same detector collides in ' + n('w_prog_0') + '% of the closest step-outs in the program\'s world and ' + n('w_street_0') + '% in a street whose pedestrians walk at speeds between ' + n('w_speed_lo') + ' and ' + n('w_speed_hi') + ' m/s with the same mean; the lab can run both, a project can run only the street, and a difference of ' + n('w_gap_all') + ' points overall would take about ' + n('w_need_real', '0,000') + ' step-outs to see. What would count as proof that the system is safe on the real street, and how much real driving does that proof cost?</p>\n\n')

takeaway = ('<div class="callout ok"><div class="label">Takeaway</div>\nAn episode turns the exam\'s frame scores into the shuttle\'s outcome, a collision with a speed or a stop with a margin in metres, decided by when the detector decides against a deadline set by speed, deceleration and latency. A log of human driving cannot say what braking changes: drivers brake where collisions are likely anyway, and for the closest step-outs nobody did not brake. A program can run both branches of one situation exactly, and sharing the random numbers between branches or detectors turns a difference of noisy rates into a quiet one, by 1/(1 − ρ) for equal variances (' + n('crn_k_det') + ' here). The frame exam does not see the decision rule or the order of the frames; the stopping margin does. All of it holds inside the program\'s world, and moving one assumption of that world moved the closest band by ' + n('w_gap_0') + ' points.\n</div>\n\n')

prompts = [
 ('A detector misses ' + n('ex_bbba', '0') + '% of pedestrians in a frame-level test. How many step-outs does a shuttle running it hit?', '§1', 'The exam cannot say: collisions depend on when the decision rule fires against a deadline; here ' + n('col_nat') + '% of natural step-outs collide'),
 ('Logged human drives show more collisions among braked episodes than unbraked ones. Does braking hurt?', '§2', 'Not from that contrast: drivers brake where the pedestrian looks big, which is where collisions are likely anyway; compare within strata and check that both actions occur in each'),
 ('How do you measure the effect of an action in a simulator, where a log cannot?', '§3', 'Run the same situation twice from the same random numbers, differing only in the action, and average the differences within strata weighted by the street\'s frequencies'),
 ('Two detectors differ by 2 points of collision rate. How many episodes resolve that, and what changes if they share random numbers?', '§4', 'Var(X̄ − Ȳ) = (Var X + Var Y − 2 Cov)/n; at a correlation of ' + n('crn_rho_det', '0.00') + ' a shared comparison needs ' + n('crn_n_crn_det', '000') + ' episodes instead of ' + n('crn_n_ind_det', '0,000')),
 ('Why can a per-frame exam not rank two detectors for a closed-loop job?', '§5', 'It sees neither the decision rule nor the runs of misses; the margin, a length not a coin, separates detectors that collision counts cannot'),
 ('Your simulator says the system collides in ' + n('w_prog_all') + '% of step-outs. What may you conclude about the road?', '§6', 'Only about the simulator: one changed assumption, with the same mean, moves the closest band by ' + n('w_gap_0') + ' points, and the street\'s own rate has to be measured on the street'),
]
prompts_html = '<h2>Interview prompts</h2>\n<ul class="prompt-list">\n' + ''.join(f'<li>{q} <em>({s} — {a}.)</em></li>\n' for q, s, a in prompts) + '</ul>\n\n'

body = s1 + '\n' + s2 + '\n' + s3 + '\n' + s4 + widget + try_ + s5 + '\n' + s6 + limit + cards_html + checkpoint + nxt + takeaway + prompts_html
out = head + body + foot
page.write_text(out, encoding="utf-8")
print("page", len(out.encode("utf-8")), "bytes")
