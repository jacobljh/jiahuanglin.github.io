import re
p = 'assemble.py'
s = open(p).read()
before = len(s.encode())
def sub(start, new, end='</p>'):
    global s
    i = s.index(start)
    j = s.index(end, i + len(start)) + len(end)
    s = s[:i] + new + s[j:]

sub('<div class="callout source-note">', '''<div class="callout source-note"><div class="label">The thesis, here</div>A nuisance is a factor the label does not depend on, and a learner becomes invariant to it only by being shown it vary. Which nuisances to show is measured on the program's own free labels; how far, by the range the world has, read from pixels of known content, and no wider: past a point the pedestrian leaves the pixels and the empty frames raise the alarm threshold for everyone.</div>''', end='</div>')

sub('<p><strong>What to try.</strong>', '''<p><strong>What to try.</strong> Open as set: width 1, 100 logs, the 3rd scene (a pedestrian %(try_z)s m away, CNR %(try_cnr_near)s). That width's detector has an exam miss rate of %(sw_exam_1)s%% and an own miss rate of %(sw_own_1)s%%; %(try_below_s1)s of the 8 frames fall below the line, %(try_missed_s1)s missed. Slide the width to 0: the eight frames share one brightness, %(est_centre)s, yet the exam is %(sw_exam_0)s%% against %(sw_exam_1)s%%: the level mattered, not the width. Go to 1.5 and 3: the range reaches 0.01 and %(try_hi_s3)s, the exam stays at %(sw_exam_15)s and %(sw_exam_3)s%% and the own miss rate at or below %(sw_own_max)s%%, while the dashed curves, the whole look widened, climb to an own miss rate of %(wl_own_15)s%% at 1.5. Switch the top row to the logs: width 0 alarms on %(logs_alarm_s0)s of the first eight frames, width 1.5 on %(logs_alarm_s15)s, and over 1,000 logs the alarm rate falls from %(sw_logs_0)s%% to %(sw_logs_15)s%% while the exam does not move. The farthest scene (%(try_zfar)s m) has CNR %(try_cnr_far)s: distance costs what dim light does. The second slider replays the estimate of §4 from 10 to 1,000 logs.</p>''')

sub('<p>The program built from the evidence', '''<p>The program built from the evidence draws the brightness from <span class="math">[%(est_lo)s, %(est_hi)s]</span>, read from the sky of %(est_used)s usable frames of 1,000 unlabelled logs; nothing else changes. Trained on 1,600 frames and graded with the Lesson 1 exam (three seeds), it misses %(est_lum)s%% of the street's pedestrians, against %(aa_miss)s%% for the program before the repair (<code>aaba</code>) and %(ab_miss)s%% for the exact-stage look (<code>abba</code>): %(est_vs_ab_abs)s points from the exact one (a lab comparison: a project cannot build <code>abba</code>), inside the %(sw_sd_max)s-point wobble between seeds. Its own miss rate is %(est_lum_own)s%%, and the meter reads %(est_lum_logs)s%% of unlabelled frames as alarms against %(ab_logs)s%% for <code>abba</code>.</p>''')

sub('<p>The light is repaired as far as this exam can feel it', '''<p>The light is repaired as far as this exam can feel it: a program shown the street's range of brightness, read from the sky of unlabelled frames, misses %(est_lum)s%% against %(ab_miss)s%% for the exact-stage look and %(aa_miss)s%% before, and widening the whole look past that range lifts its own miss rate from %(wl_own_1)s%% to %(wl_own_15)s%% without helping the exam. With the pixels right, a scene repair worth %(sc_bad)s points while the pictures were wrong is worth %(sc_good)s now, and the scene is where the program is silent about whole kinds of case: every pedestrian it draws stands in the open, %(prog_zmin)s to %(prog_zmax)s m from the camera, %(cnr_ratio)s times as strong as the street's median pedestrian. @@QUESTION@@</p>''')

sub('<div class="callout ok"><div class="label">Takeaway</div>', '''<div class="callout ok"><div class="label">Takeaway</div>
A nuisance is a factor the label does not depend on, and all ten parameters of the light are: re-drawing a scene under another light leaves its mask, label and area bit for bit the same. A learner becomes invariant to one only by being shown it vary; which are worth showing is measured on free labels, by training under one look and grading under another, and for this detector the brightness matters and the sun's direction does not, because the camera turns brightness into noise. A nuisance may be shown only as widely as the pedestrian stays in the pixels (the contrast-to-noise ratio says when he leaves), and its range comes from pixels of known content: the sky gives the brightness, the road only a product of three causes. The evidence-built program misses %(est_lum)s%%, within %(est_vs_ab_abs)s points of the exact-stage look, and its gain is mostly level, not width.
</div>''', end='</div>')

# the sky paragraph: drop the shares
s = s.replace(", at shares %(sky_blue)s, %(sky_grey)s and %(sky_warm)s%%", "")
# the bins/est table: keep n = 10, 100, 1,000
a = s.index('<table>\n<thead><tr><th>frames of evidence')
b = s.index('</table>', a) + len('</table>')
s = s[:a] + '''<table>
<thead><tr><th>frames of evidence <span class="math">n</span></th><th>10</th><th>100</th><th>1,000</th></tr></thead>
<tbody>
<tr><td>estimated range</td><td>%(est_lo_n10)s–%(est_hi_n10)s</td><td>%(est_lo_n100)s–%(est_hi_n100)s</td><td>%(est_lo_n1000)s–%(est_hi_n1000)s</td></tr>
<tr><td>sd of its upper end</td><td>%(sd_hi_n10)s</td><td>%(sd_hi_n100)s</td><td>—</td></tr>
</tbody>
</table>''' + s[b:]
# metric labels
for old, new in [('exam miss, brightness alone', 'exam miss (brightness)'), ('own miss, brightness alone', 'own miss (brightness)'), ('alarm rate on 1,000 logs', 'alarm rate, 1,000 logs'), ('pedestrians below the line', 'below the line')]:
    s = s.replace('<div class="k">' + old + '</div>', '<div class="k">' + new + '</div>')
# companion reads
sub('<p style="font-size:13px;', '''<p style="font-size:13px; color:var(--text-mute); margin-top:18px;">Companion reads: <a href="../computer_graphics/index.html">Computer Graphics, from first principles</a> (the ambient and direct terms of a look) and <a href="../computer_vision/07_training_cv_models.html">Computer Vision · 07 Training CV models</a> (augmentation).</p>''')
# five mistakes: drop the weakest duplicate (the 'meter' card repeats the §5 text)
i = s.index(" ('The meter says the program is not the street yet, so keep widening'")
j = s.index('\n', i) + 1
s = s[:i] + s[j:]
open(p, 'w').write(s)
print(before, '->', len(s.encode()))
