#!/usr/bin/env python3
"""Assemble all_lessons/synthetic_vision_new/04_same_scene_other_pixels.html: the prose below, widget.js, lines of l04_light.js, the batons of batons_syn.json.
Numbers are data-n placeholders (the digits of the placeholder fix the number of decimals); fillfacts.py sets them from the oracle's facts."""
import html, json, re
from pathlib import Path
HERE = Path(__file__).resolve().parent
REPO = HERE.parents[3]
LESSON = REPO / 'all_lessons' / 'synthetic_vision_new'
B = json.load(open(REPO / 'tools/chain/batons_syn.json'))['batons']
esc = lambda t: html.escape(t, quote=False)

DECIMALS = {}
def dec(spec, ph):
    for k in spec.split(): DECIMALS[k] = ph
dec('st_el_lo st_el_hi st_az blind_scenes blind_looks blind_maxdiff gain_capped cells prog_n prog_zmin prog_zmax prog_emerge prog_zlo_cfg prog_zhi_cfg est_used try_z try_zfar try_below_s1 try_missed_s1 try_cnr_near try_cnr_far '
    'logs_alarm_s0 logs_alarm_s15 cnr_mf_n cnr_mf_err probe_used sky_blue sky_grey sky_warm n_b1 n_b2 n_b3 n_b4 n_b5 hit_b1 hit_b2 hit_b3 hit_b4 hit_b5 n_below12 hit_below12 dimshare_15 fa_dim_15 fa_bright_15 '
    'street_cnr_med prog_cnr_med street_cnr_q05 prog_cnr_q05 ck_ideal', '0')
dec('st_lum_lo true_lo conf_G_A conf_G_B est_lo est_hi est_centre probe_ratio_med probe_ratio_q10 probe_ratio_q90 conf_road_ratio conf_wall_ratio z_alarm '
    'est_lo_n10 est_hi_n10 est_lo_n30 est_hi_n30 est_lo_n100 est_hi_n100 est_lo_n300 est_hi_n300 est_lo_n1000 est_hi_n1000 sd_hi_n10 sd_hi_n30 sd_hi_n100 sd_hi_n300 true_hi', '0.00')
dec('st_lum_hi', '1'); dec('ck_sigma_bright ck_sigma_dim', '0.0000')
def n(key, ph=None): return '<span data-n="%s">%s</span>' % (key, ph or DECIMALS.get(key, '0.0'))
n2 = lambda key: n(key, '0.00')

# ── the core-JS listing: real lines of the engine
src = (LESSON / 'l04_light.js').read_text().split('\n')
def block(pat, count):
    for i, l in enumerate(src):
        if l.strip().startswith(pat): return src[i:i + count]
    raise SystemExit('missing ' + pat)
core = block('L.uniformRange = function', 4) + block('L.read = function', 6) + [''] + block('var db = L.blur(d, cam.blur)', 3) + block('L.zAlarm = function', 1)
CORE = esc('\n'.join(core))

SW = ['0', '0.5', '1', '1.5', '2', '3']; sk = lambda s: s.replace('.', '')
ROWS = '\n'.join('<tr><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td><td>%s</td></tr>' % (
    s, n('sw_exam_' + sk(s)), n('sw_own_' + sk(s)), n('wl_exam_' + sk(s)), n('wl_own_' + sk(s)), n('shareall_' + sk(s))) for s in SW)

cards = [
 ('If the label does not depend on a factor, randomise it', 'Only what the learner is not already invariant to: the three bright looks are one look to this detector (no transfer misses more than %s%%), and the whole look\'s other nuisances add frames, not accuracy (§2, §5).' % n('xl_off_bright')),
 ('Wider is safer', 'Not once nuisances widen together: the whole look at width 2 has an exam of %s%% against %s%% at 0.5, and its own miss rate leaves %s%% for %s%% at 1.5 (§5).' % (n('wl_exam_2'), n('wl_exam_05'), n('wl_own_1'), n('wl_own_15'))),
 ('A pedestrian in the label is a pedestrian in the pixels', 'In dim light the noise swallows him: at width 1.5, %s%% of the pedestrians fall below the line and bright ones are missed %s%% of the time, not %s%% (§3).' % (n('shareall_15'), n('missb_pooled_15'), n('missb_own_15'))),
 ('Match every probe and the program matches the street', 'The road\'s statistic can be matched through the wrong cause: the exam is %s%% against %s%%, though the meter prefers it (§4, §6).' % (n('est_lsg'), n('est_lum'))),
]
CARDS = '\n'.join('  <div class="topic-card"><div class="k">"%s"</div><div class="v">%s</div></div>' % c for c in cards)
prompts = [
 ('What is a nuisance factor, and how does a learner come to depend on one?', '§1', 'a factor the label does not depend on; a learner fits whatever separates its training pictures, so a factor that never changes is as good a feature as the object'),
 ('How do you decide which nuisances to randomise?', '§2', 'train under one setting, grade under another on free labels; randomise those with a large off-diagonal miss rate'),
 ('Why can randomising a nuisance more widely make synthetic data worse?', '§3, §5', 'some frames hold a pedestrian the noise swallows, and the empty frames among them lift the alarm threshold for the rest'),
 ('How would you set the range of a lighting parameter without labelled real data?', '§4', 'read sky and road through the calibrated camera and take a robust range'),
 ('What can a sky-and-road probe not tell you?', '§4', 'the road level is a product of three causes; the sun\'s bearing and the clothes have no probe'),
 ('Why is the program\'s own error a stopping rule for widening, and the alarm rate on unlabelled frames not?', '§5', 'own error jumps when frames leave the pixels; the alarm rate keeps falling as the program looks more like the street'),
]
PROMPTS = '\n'.join('<li>%s <em>(%s: %s.)</em></li>' % p for p in prompts)

PAGE = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>04 · Same scene, other pixels | Synthetic Vision Data, from first principles</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">all_lessons</a><span class="crumb">/</span><a class="crumb-link" href="index.html">Synthetic Vision Data</a><span class="crumb">/</span><span class="crumb">04 · Same scene, other pixels</span><span class="step-pill">lesson 4 / 12</span></div></header>
<main>

<h1>Same scene, other pixels</h1>
<p class="subtitle">Lesson 3 gave the program the street's camera and took the miss rate from %(aaaa)s%% to %(aa_miss)s%%, but it still lights every frame with one sun at one brightness, while the street shows the same scenes at dusk, in glare and under cloud, and the label does not care. Which of the light's ten parameters must the detector see vary, and how far? Here one does, the brightness, because the camera turns light into noise; its range can be read from the sky of unlabelled frames. Widening the whole look past the street's range costs the program its own labels.</p>

<div class="callout source-note"><div class="label">The thesis, here</div>A nuisance is a factor the label does not depend on, and a learner becomes invariant to it only by being shown it vary. Which nuisances to show is measured on the program's own free labels; how far, by the range the world has, read from pixels of known content, and no wider: past a point the pedestrian leaves the pixels and the empty frames raise the alarm threshold for everyone.</div>

<div class="callout"><div class="label">Linear position</div><strong>Forced by:</strong> <span class="baton" data-seam="S03-04">@@S03-04@@</span><br><strong>New idea:</strong> <strong>a nuisance is a factor the label ignores, and invariance to it is bought by showing the learner the range the world has, no wider.</strong> Only the brightness moves this exam; its range, read from the sky, takes the miss rate from %(aa_miss)s%% to %(est_lum)s%%.<br><strong>Forces next:</strong> <span class="baton" data-seam="S04-05">@@S04-05@@</span></div>

<div class="callout"><div class="label">The plan</div>
Six moves: (1) one scene under many lights; (2) which lights the detector tells apart; (3) where a nuisance stops being one; (4) the street's range from unlabelled frames; (5) how wide; (6) the price against the exact program, and what is left.</div>

<h2>1 · One scene, many lights</h2>

<p>The program of Lesson 3 has the street's camera and the light of <code>SIM0</code>: a sun 55° high behind the camera, one brightness, a white van, bright shirts, a blue sky. The gap shows in the camera's exposure control: over 1,000 street logs its gain runs from %(gain_lo)s to its cap of 8 and sits at the cap in %(gain_capped)s%% of them; over the program's frames it runs from %(pg_lo)s to %(pg_hi)s, so the detector has never met a frame taken at the cap.</p>

<table>
<thead><tr><th>Group (parameters)</th><th>The program</th><th>The street</th></tr></thead>
<tbody>
<tr><td><strong>sun</strong> (elevation, bearing)</td><td>55°, behind the camera</td><td>%(st_el_lo)s°–%(st_el_hi)s°, within ±%(st_az)s°</td></tr>
<tr><td><strong>brightness</strong> (level, ambient)</td><td>1, 0.45</td><td>%(st_lum_lo)s to %(st_lum_hi)s (%(st_ratio)s-fold), 0.2–0.5</td></tr>
<tr><td><strong>colours</strong> (clothes, van, sky, road)</td><td>bright, white, blue, 0.3</td><td>any, any, 3 skies, 0.15–0.45</td></tr>
<tr><td><strong>textures</strong> (windows, stripes)</td><td>none, 0.2</td><td>0.3, 0.05–0.35</td></tr>
</tbody>
</table>

<p>None of the ten enters the label, a function of the scene and the pinhole: which pixels the pedestrian covers, how much of him shows, whether he counts. Draw %(blind_scenes)s scenes under %(blind_looks)s looks each: the masks of one scene agree to the last bit (largest difference %(blind_maxdiff)s), and so do labels and areas, while the pictures differ. All ten are <strong>nuisances</strong>, factors the label does not depend on, the setting of augmentation theory, which averages over transformations that keep the data distribution, and with it the label relation, approximately invariant (Chen, Dobriban and Lee, 2020).</p>

<p>A learner cannot be told which factors are nuisances. It fits whatever separates its training pictures, and if the light never changes, how this pedestrian looks in this light separates them as well as what a pedestrian is. Only a scene shown in other light says that the factor moves and the label does not, and every factor shown costs frames: which of the ten does the detector need?</p>

<h2>2 · Which lights the detector can tell apart</h2>

<p>Take four looks from the street's range, each a single point: <strong>noon</strong>, the program's own (sun 55° high behind the camera, ambient 0.45, brightness 1); <strong>low</strong> (15° high, 90° to the side, ambient 0.30, brightness 0.7); <strong>against</strong> (30° high, 150° round, nearly facing the camera, ambient 0.30, brightness 0.8); <strong>dim</strong> (noon's geometry at brightness 0.15). Train the fixed detector on 800 frames of one look and grade it on the program's frames of each, at the threshold that lets 10% of that look's empty frames alarm. Cells are miss rates in per cent; no street, no real label.</p>

<table>
<thead><tr><th>trained on \\ graded on</th><th>noon</th><th>low</th><th>against</th><th>dim</th></tr></thead>
<tbody>
%(MATRIX)s
</tbody>
</table>

<p>Read it by columns. Among the three bright looks no off-diagonal cell exceeds %(xl_off_bright)s%%, though the sun moved from behind the camera to the side and into the lens: to this detector they are one look. The dim look is another world: detectors trained on the bright looks miss %(xl_dim_from_bright_min)s to %(xl_dim_from_bright_max)s%% of its pedestrians, the dim-trained one at most %(xl_dim_off_max)s%% anywhere else, so transfer runs from hard light to easy and not back. Training on 200 frames of each look mends the dim column to %(xl_mixed_dim)s%% but costs %(xl_pay)s points against the specialist: the first sight of the price of invariance.</p>

<p>Why brightness and not the sun? The detector reads bars and steps in both polarities, so a pedestrian against a road is an edge whichever side is lit; a sun in another direction only moves light and shade about. Brightness changes what the filters cannot read around, the noise. A pixel of radiance <span class="math">L</span> collects <span class="math">ev·L</span> electrons and its relative noise is <span class="math">√(ev·L + r<sup>2</sup>) / (ev·L)</span>, with <span class="math">ev</span> = 600 electrons per unit radiance and read noise <span class="math">r</span> = 3 electrons (Lesson 3): %(rel_bright)s%% at <span class="math">L</span> = 0.30 and %(rel_dim)s%% at 0.045, the same road at brightness 0.15, %(rel_ratio)s times as much, and auto-exposure lifts the picture back to the same average level with the noise in it. Light reaches the picture by two doors, <em>pattern</em>, which this detector ignores, and <em>noise</em>, which it does not.</p>

<h2>3 · Where a nuisance stops being one</h2>

<p>Why not show every nuisance as widely as it goes? Because at some brightness the pedestrian is no longer in the picture. His <strong>signal</strong> is the picture with him minus the same picture without him, as the camera records it, blur included: <span class="math">s<sub>i</sub></span> at each pixel and channel. The camera adds independent noise of variance <span class="math">σ<sub>i</sub><sup>2</sup> = (ev·L<sub>i</sub> + r<sup>2</sup>) / ev<sup>2</sup></span> there, <span class="math">L<sub>i</sub></span> the radiance behind the pixel. The signal's length in units of noise is the <strong>contrast-to-noise ratio</strong>:</p>

<p class="math block">CNR = √( Σ<sub>i</sub> s<sub>i</sub><sup>2</sup> / σ<sub>i</sub><sup>2</sup> )</p>

<p>It is the detectability <span class="math">d′</span> of an observer who knows the signal exactly, and no detector does better: a matched filter run on %(cnr_mf_n)s scenes of the lab's own noisy frames, at brightnesses from 0.02 to 0.5, measures a <span class="math">d′</span> within about %(cnr_mf_err)s%% of it. A frame has <span class="math">K</span> = %(cells)s cells that can alarm and one empty frame in ten may, so each cell may alarm with probability <span class="math">1 − 0.9<sup>1/K</sup></span>: a threshold of <span class="math">z</span> = %(z_alarm)s noise sd, confirmed by simulating the largest of %(cells)s normals. The ideal observer finds a pedestrian of CNR <span class="math">c</span> with probability <span class="math">Φ(c − z)</span>: half at %(z_alarm)s, nearly all at 8.</p>

<p>The detector is not ideal. Grade the detector of the street's own look on its own frames and bin its pedestrians by CNR:</p>

<table>
<thead><tr><th>CNR of the pedestrian</th><th>below 8</th><th>8–12</th><th>12–20</th><th>20–35</th><th>above 35</th></tr></thead>
<tbody>
<tr><td>pedestrians</td><td>%(n_b1)s</td><td>%(n_b2)s</td><td>%(n_b3)s</td><td>%(n_b4)s</td><td>%(n_b5)s</td></tr>
<tr><td>found</td><td>%(hit_b1)s%%</td><td>%(hit_b2)s%%</td><td>%(hit_b3)s%%</td><td>%(hit_b4)s%%</td><td>%(hit_b5)s%%</td></tr>
</tbody>
</table>

<p>A logistic fit of hits against log CNR crosses one half at <span class="math">c<sub>0</sub></span> = %(c0)s (90%% of 200 bootstrap fits lie between %(c0_lo)s and %(c0_hi)s; only %(n_below12)s pedestrians are under 12, so the line is a soft gauge). Widen every numeric range of the street's look 1.5 times about its centre, brightness down to 0.01: at the street's own width %(shareall_1)s%% of the program's pedestrians fall below the line, at 1.5 times %(shareall_15)s%%, positives with little evidence behind them that free labels cannot reveal. The empty dim frames cost as much: %(dimshare_15)s%% of the frames are dim (brightness under 0.2), and at the threshold pooled over all frames an empty one alarms %(fa_dim_15)s%% of the time against %(fa_bright_15)s%% for a bright one, so the threshold sits too high for the bright frames and their miss rate rises from %(missb_own_15)s%% to %(missb_pooled_15)s%%. So a width has a limit the program can measure with no street: the share of pedestrians below the line, and its <em>own miss rate</em>, the exam run on frames it draws.</p>

<h2>4 · The street's range, from pixels whose content is known</h2>

<p>The street's range of brightness is in no label, but it is in pixels whose content is known without one. The top row is sky (the far wall ends below it): the brightness times the sky's colour. The bottom rows are road: the brightness times the ground albedo times the road's light, <span class="math">ambient + (1 − ambient) · sin(elevation)</span>. Read each band through the calibrated camera, <span class="math">DN<sup>γ</sup> / (κ · gain)</span> with the logged gain, which turns the picture back into scene radiance, and take the band's median, so that a tree, a van or a pole over part of it moves nothing.</p>

<p>The sky tells two things. Its <em>colour</em>, the channel ratios with the level divided out, names which of three skies the frame shows (blue, grey, warm; the program is the calibration standard of its own probes and supplies their colours): right in %(sky_acc)s%% of the %(probe_used)s%% of frames it classifies. Its <em>level</em>, divided by the level the program's probe reports for that sky at brightness 1, is the frame's brightness: against the hidden truth (a lab privilege) it is %(probe_ratio_med)s of it, middle 80%% from %(probe_ratio_q10)s to %(probe_ratio_q90)s, a little low because the blur leaks the darker wall into the top row. If the brightness is uniform on <span class="math">[lo, hi]</span>, its <span class="math">p</span>-quantile is <span class="math">lo + p(hi − lo)</span>, so the 5%% and 95%% quantiles give the whole range and a few outliers move neither:</p>

<table>
<thead><tr><th>frames of evidence <span class="math">n</span></th><th>10</th><th>100</th><th>1,000</th></tr></thead>
<tbody>
<tr><td>estimated range</td><td>%(est_lo_n10)s–%(est_hi_n10)s</td><td>%(est_lo_n100)s–%(est_hi_n100)s</td><td>%(est_lo_n1000)s–%(est_hi_n1000)s</td></tr>
<tr><td>sd of its upper end</td><td>%(sd_hi_n10)s</td><td>%(sd_hi_n100)s</td><td>—</td></tr>
</tbody>
</table>

<p>The street's own range, which no project could read, is %(true_lo)s to %(true_hi)s. The sd shrinks like 1/√<span class="math">n</span>; the offset of the upper end does not, for it is the probe's low reading. A hundred logs are enough.</p>

<p>The road tells less. Dividing its level by the brightness leaves <span class="math">G</span> = ground albedo × road light, a product of three things it cannot separate: a road of albedo 0.30 under a 55° sun and ambient light 0.45 and one of albedo 0.45 under a 30° sun and ambient light 0.20 have the same <span class="math">G</span>, %(conf_G_A)s and %(conf_G_B)s. The probe reads them alike (ratio %(conf_road_ratio)s) and the wall behind barely tells them apart (%(conf_wall_ratio)s). The probes <em>constrain</em> these parameters jointly and <em>identify</em> only the brightness and the sky; the sun's bearing and the clothes have no probe. The principle is to match the distribution of what you can observe, only through a cause you can attribute: fitting a simulator's parameter distribution to real observations is the idea of Chebotar et al. (2019, who matched real-robot trajectories), here with pixel statistics as the observation.</p>

<div class="widget" id="w04">
  <div class="title">The width of the brightness range</div>
  <div class="hint">Top: eight frames, one scene re-lit by looks drawn at the chosen width of the estimated range (green: CNR above the line, amber: below; "missed": that width's detector scores him under its own threshold), or the first eight street logs (red where it alarms). Bottom: the sweep, and the sky brightness of the first n logs with the estimated (blue) and drawn (teal) ranges.</div>
  <div class="controls">
    <label class="inline">width of the brightness range <input type="range" id="w04-s" min="0" max="5" value="2"> <span class="val" id="w04-s-v">—</span></label>
    <label class="inline">frames of evidence n <input type="range" id="w04-n" min="0" max="4" value="2"> <span class="val" id="w04-n-v">—</span></label>
    <label class="inline">scene <select id="w04-scene"><option value="0" selected>nearest</option><option value="1">2nd</option><option value="2">3rd</option><option value="3">4th</option><option value="4">5th</option><option value="5">farthest</option></select></label>
    <label class="inline">top row <select id="w04-src"><option value="prog" selected>one scene re-lit</option><option value="logs">street logs</option></select></label>
  </div>
  <canvas id="w04-canvas" style="height:500px"></canvas>
  <div class="readout">
    <div class="metric"><div class="k">exam miss (brightness)</div><div class="v" id="w04-exam">—</div></div>
    <div class="metric"><div class="k">own miss (brightness)</div><div class="v" id="w04-own">—</div></div>
    <div class="metric"><div class="k">alarm rate, 1,000 logs</div><div class="v" id="w04-logs">—</div></div>
    <div class="metric"><div class="k">whole look: exam miss</div><div class="v" id="w04-examall">—</div></div>
    <div class="metric"><div class="k">whole look: own miss</div><div class="v" id="w04-ownall">—</div></div>
    <div class="metric"><div class="k">top row</div><div class="v" id="w04-strip">—</div></div>
    <div class="metric"><div class="k">range from n logs</div><div class="v" id="w04-est">—</div></div>
  </div>
  <details><summary>Show the core JS</summary>
<pre><code>@@CORE@@</code></pre>
  </details>
</div>

<p><strong>What to try.</strong> Open as set: width 1, 100 logs, the 3rd scene (a pedestrian %(try_z)s m away, CNR %(try_cnr_near)s). That width's detector has an exam miss rate of %(sw_exam_1)s%% and an own miss rate of %(sw_own_1)s%%; %(try_below_s1)s of the 8 frames fall below the line, %(try_missed_s1)s missed. Slide the width to 0: the eight frames share one brightness, %(est_centre)s, yet the exam is %(sw_exam_0)s%% against %(sw_exam_1)s%%: the level mattered, not the width. Go to 1.5 and 3: the range reaches 0.01 and %(try_hi_s3)s, the exam is %(sw_exam_15)s%% and %(sw_exam_3)s%% and the own miss rate at or below %(sw_own_max)s%%, while the dashed curves, the whole look widened, climb to an own miss rate of %(wl_own_15)s%% at 1.5. Switch the top row to the logs: width 0 alarms on %(logs_alarm_s0)s of the first eight frames, width 1.5 on %(logs_alarm_s15)s, and over 1,000 logs the alarm rate falls from %(sw_logs_0)s%% to %(sw_logs_15)s%% while the exam does not move. The farthest scene (%(try_zfar)s m) has CNR %(try_cnr_far)s against %(try_cnr_near)s at %(try_z)s m: distance costs CNR as dim light does (§6).</p>

<h2>5 · How wide? The sweeps</h2>

<p>Two sweeps scale the width <span class="math">s</span> of a range about its centre: one for the brightness alone (the street's %(st_lum_lo)s to %(st_lum_hi)s, kept above 0.01), the other for every numeric range of the street's look together (sun elevation and bearing, ambient fraction, brightness, ground albedo, stripes) with the street's clothes, vans and skies, a lab privilege. "Line" is the share of pedestrians below <span class="math">c<sub>0</sub></span>. Cells are per cent, means of three seeds at 1,600 frames; the exam wobbles by about %(sw_sd_max)s points between seeds.</p>

<table>
<thead><tr><th rowspan="2">width <span class="math">s</span></th><th colspan="2">brightness alone</th><th colspan="3">the street's whole look</th></tr><tr><th>exam</th><th>own</th><th>exam</th><th>own</th><th>line</th></tr></thead>
<tbody>
@@ROWS@@
</tbody>
</table>

<p><strong>Brightness alone: level before width.</strong> The exam is flat in the width (the six values lie within %(sw_flat)s points) and the own miss rate stays at or below %(sw_own_max)s%%: at 1,600 frames the width of the brightness range buys nothing. What helps is the <em>level</em>: the program's one brightness, 1, sat at the top of the street's range, and moving it to the centre, with no variation, takes the exam from %(aa_miss)s%% to %(sw_exam_0)s%% (%(level_gain)s points), the whole range then adding %(width_gain)s more. The matrix says why: trained at 1 the detector misses %(xl_noon_dim)s%% at 0.15, and the street's frames lie anywhere in the range, nearly all dimmer than 1; a brightness at the centre is at most %(ratio_centre)s times from any of them, one at the top %(ratio_top)s times from the dimmest.</p>

<p><strong>The whole look: a shallow U and a cliff.</strong> Widened together the look gives %(wl_exam_05)s%% at width 0.5, %(wl_exam_1)s%% at the street's own width and %(wl_exam_15)s to %(wl_exam_2)s%% beyond it, while the program's own miss rate, which needs no street, stays at or below %(wl_own_1)s%% to width 1 and jumps to %(wl_own_15)s%% at 1.5, as the share below the line goes from %(shareall_1)s%% to %(shareall_15)s%% and the dim frames lift the threshold (§3). That is a <strong>stopping rule</strong> that needs no real label: widen until the program's own error jumps. The alarm rate on 1,000 unlabelled frames, a meter, does not give it: it falls from %(sw_logs_0)s%% to %(sw_logs_15)s%% as the brightness alone widens to 1.5 and from %(wl_logs_1)s%% to %(wl_logs_2)s%% as the whole look widens from 1 to 2, while the exam stops improving. It says how alien the frames are, not whether more variety helps the labels.</p>

<p><strong>The price of invariance.</strong> Whole look, width 3 against width 1: exam %(inv_exam3_200)s against %(inv_exam1_200)s%% at 200 frames, %(inv_exam3_400)s against %(inv_exam1_400)s%% at 400, %(inv_exam3_800)s against %(inv_exam1_800)s%% at 800 and %(inv_exam3_1600)s against %(inv_exam1_1600)s%% at 1,600 (one seed below 1,600). The exam gap is a few points at 200 frames and within the seed wobble beyond; the wide program's own miss rate is higher at every size, %(inv_own3_200)s against %(inv_own1_200)s%% at 200 and %(inv_own3_1600)s against %(inv_own1_1600)s%% at 1,600.</p>

<div class="callout road"><div class="label">Road not taken · randomise as widely as it goes</div>Tobin et al. (2017) took this road. They randomised lights, textures, distractors, the camera and the noise widely and trained on rendered images alone (no real image of the task; most runs started from an ImageNet-initialised network); objects in real webcam images were localised to 1.5 cm on average, poorly with fewer than a thousand distinct textures at ten thousand images and better up to about fifty thousand. A wide range covers a world one has not measured and pays when frames are plentiful. Here, at 1,600 frames, the whole look three times wider buys nothing: the exam is %(wl_gap_3)s points above the street's width, inside the seed wobble, and the own miss rate %(wl_own_3)s%%; once the probes have measured the range, width beyond it is data spent on frames no street produces.</div>

<h2>6 · The price, and what the repaired pixels leave</h2>

<p>The program built from the evidence draws the brightness from <span class="math">[%(est_lo)s, %(est_hi)s]</span>, read from the sky of %(est_used)s usable frames of 1,000 unlabelled logs; nothing else changes. Trained on 1,600 frames and graded with the Lesson 1 exam (three seeds), it misses %(est_lum)s%% of the street's pedestrians, against %(aa_miss)s%% for the program before the repair (<code>aaba</code>) and %(ab_miss)s%% for the exact-stage look (<code>abba</code>): %(est_vs_ab_abs)s points from the exact one (a lab comparison: a project cannot build <code>abba</code>), inside the %(sw_sd_max)s-point wobble between seeds.</p>

<div class="callout road"><div class="label">Road not taken · match every probe</div>The probes also see the road, and a program that matches the logs on every probe sounds better than one that matches the sky. Carry the road's light in the ground albedo alone and add the sky's three colours: the road's statistic matches by construction and the exam is %(est_lsg)s%% against %(est_lum)s%% for the brightness alone (%(lsg_vs_lum)s points worse, two seeds), though the meter prefers it (%(est_lsg_logs)s%% alarms against %(est_lum_logs)s%%). The road cannot say which of its three causes varied (§4), and the wrong one draws roads, under high suns and in dark ambient light, that the street never has. Match what the evidence attributes.</div>

<p>What the repaired pixels leave is the scene. With the light right, repairing it is worth more: the scene stage was worth %(sc_bad)s points while the pictures were wrong (<code>baaa</code> against <code>aaaa</code>) and is worth %(sc_good)s now (<code>bbba</code> against <code>abba</code>). And the scene is where the program is silent. It draws every pedestrian %(prog_zlo_cfg)s to %(prog_zhi_cfg)s m from the camera, in the open, none stepping out from behind the van: of %(prog_n)s program pedestrians that count, the nearest is at %(prog_zmin)s m, the farthest at %(prog_zmax)s m, %(prog_emerge)s%% step out. The street's are weaker: the median contrast-to-noise ratio of its exam pedestrians is %(street_cnr_med)s against %(prog_cnr_med)s for the program's, %(cnr_ratio)s times as strong, and the 5%% quantile %(street_cnr_q05)s against %(prog_cnr_q05)s, below the line %(c0)s for the street and above it for the program. A median hides which cases are missing and how many, and a project has no labels of the street's pedestrians to find out.</p>

<div class="callout limit"><div class="label">What this lesson did not do</div>It repaired the light for one learner and one exam: this detector reads around the sun's direction and not around the noise, and a network with other filters would give another matrix (the test carries over, not the verdict). The range came from a sky and a road; the sun's bearing, the clothes and the stripes have no probe in unlabelled frames, and the estimate assumes a uniform spread. It left the scene alone (Lessons 5 and 6), the camera (Lesson 3) and what counts as a pedestrian (Lesson 7), and it never used a real label (Lesson 10).</div>

<h2>Common mistakes / failure modes</h2>
<div class="topic-grid">
@@CARDS@@
</div>

<h2>Checkpoint exercise</h2>
<div class="callout"><div class="label">Try it</div>A pedestrian covers 12 px² and is 0.03 brighter than the road in each channel; the road's radiance is 0.08, <span class="math">ev</span> = 600, <span class="math">r</span> = 3 (blur ignored). What is his CNR, which side of the line <span class="math">c<sub>0</sub></span> is he on, and where is he when the light falls to a quarter? <em>Answer: a road pixel's noise sd is <span class="math">√(600 · 0.08 + 9) / 600</span> = %(ck_sigma_bright)s and the signal is 36 samples (12 px × 3 channels) of 0.03, so the CNR is <span class="math">√36 · 0.03 / %(ck_sigma_bright)s</span> = %(ck_cnr_bright)s, above the line (%(c0)s). At a quarter of the light the signal is 0.0075 on a road of 0.02, the noise sd %(ck_sigma_dim)s and the CNR %(ck_cnr_dim)s: below the line, though the ideal observer would still find him with probability %(ck_ideal)s%%. A fourfold fall of light cost a factor %(ck_ratio)s, not four: the noise fell too (§3).</em></div>

<h2>Where this points next</h2>
<p>The light is repaired as far as this exam can feel it: a program shown the street's range of brightness, read from the sky of unlabelled frames, misses %(est_lum)s%% against %(ab_miss)s%% for the exact-stage look and %(aa_miss)s%% before. With the pixels right, a scene repair worth %(sc_bad)s points while the pictures were wrong is worth %(sc_good)s now, and the scene is where the program is silent about whole kinds of case: every pedestrian it draws stands in the open, %(prog_zmin)s to %(prog_zmax)s m from the camera, %(cnr_ratio)s times as strong as the street's median pedestrian. @@QUESTION@@</p>

<div class="callout ok"><div class="label">Takeaway</div>
A nuisance is a factor the label does not depend on, and all ten parameters of the light are. A learner becomes invariant to one only by being shown it vary; which are worth showing is measured on free labels, by training under one look and grading under another, and for this detector the brightness matters and the sun's direction does not, because the camera turns brightness into noise. A nuisance may be shown only as widely as the pedestrian stays in the pixels, and its range comes from pixels of known content: the sky gives the brightness, the road only a product of three causes. The evidence-built program misses %(est_lum)s%%, within %(est_vs_ab_abs)s points of the exact-stage look, and its gain is mostly level, not width.
</div>

<h2>Interview prompts</h2>
<ul class="prompt-list">
@@PROMPTS@@
</ul>

<footer class="lesson-nav"><a href="03_the_camera_is_a_measurement.html"><span class="dir">Back to</span><span class="ttl">03 · The camera is a measurement</span></a><a class="next" href="05_cover_the_cases.html"><span class="dir">Next</span><span class="ttl">05 · Cover the cases</span></a></footer>

<p style="font-size:13px; color:var(--text-mute); margin-top:18px;">Companion reads: <a href="../computer_graphics/index.html">Computer Graphics, from first principles</a> (the terms of a look) and <a href="../computer_vision/07_training_cv_models.html">Computer Vision · 07 Training CV models</a> (augmentation).</p>

</main>

<script src="street.js"></script>
<script src="streetview.js"></script>
<script src="evidence.js"></script>
<script src="tables.js"></script>
<script src="l04_light.js"></script>
<script src="l04_data.js"></script>
<script>
@@SCRIPT@@
</script>
</body>
</html>
'''

# the cross-look matrix rows
MX = []
for tr, lab in [('noon', 'noon'), ('low', 'low'), ('against', 'against'), ('dim', 'dim'), ('mixed', '200 of each')]:
    cells = ''.join('<td>%s</td>' % (('<strong>%s</strong>' if te == 'dim' else '%s') % n('xl_%s_%s' % (tr, te))) for te in ['noon', 'low', 'against', 'dim'])
    MX.append('<tr><td>%s</td>%s</tr>' % (lab, cells))
keys = dict(MATRIX='\n'.join(MX))

class Map(dict):
    def __getitem__(self, k):
        if k in keys: return keys[k]
        return n(k)
# every percent sign that does not start a %(key)s field is literal
PAGE = re.sub(r'%(?!\([A-Za-z0-9_]+\)s)', '%%', PAGE.replace('%%', '%'))
page = PAGE % Map()
page = page.replace('@@S03-04@@', esc(B['S03-04'])).replace('@@S04-05@@', esc(B['S04-05'])).replace('@@CORE@@', CORE).replace('@@ROWS@@', ROWS).replace('@@CARDS@@', CARDS).replace('@@PROMPTS@@', PROMPTS)
q = re.split(r'(?<=[.!?])\s+', B['S04-05'].strip())[-1]
page = page.replace('@@QUESTION@@', esc(q)).replace('@@SCRIPT@@', (HERE / 'widget.js').read_text().rstrip('\n'))
left = re.findall(r'@@\w+@@', page)
if left: print('UNFILLED', left)
out = LESSON / '04_same_scene_other_pixels.html'
out.write_text(page)
print('wrote', out.name, len(page.encode()), 'bytes')
