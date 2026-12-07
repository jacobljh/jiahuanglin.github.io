import re,sys
p='all_lessons/synthetic_vision_new/12_proof.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    if old not in s:
        print('MISSING:',old[:80]); sys.exit(1)
    s=s.replace(old,new,count)
# facts
rep('<span data-n="w_bound_320_f3">2.40</span>','<span data-n="w_bound_320_f3">2.41</span>')
# section 1
rep('If <span class="math">p</span> were as large as <span class="math">ε</span>, seeing none would have probability (1 − <span class="math">ε</span>)<sup><span class="math">n</span></sup>, and the claim stands at 95% confidence once that falls to 0.05:',
    'If <span class="math">p</span> were <span class="math">ε</span> or more, seeing none would have probability at most (1 − <span class="math">ε</span>)<sup><span class="math">n</span></sup>, and the claim stands at 95% confidence once that falls to 0.05:')
rep('Ten times rarer is ten times more (the table\'s rows, and the widget\'s third control). Road vehicles face the same arithmetic.','Ten times rarer is ten times more (the table\'s rows). Road vehicles face the same arithmetic.')
rep('They report about 5 billion miles to show a rate 20% lower (more than 11 billion with the usual 80% power);','They report about 5 billion miles to show a rate 20% lower at 95% confidence (more than 11 billion with the usual 80% power);')
# section 2
rep('averaged over 400 simulated campaigns, and by the formula:','averaged over 400 simulated campaigns (each draws <span class="math">n</span> of the street\'s stored episodes), and by the formula:')
rep('no number of program episodes tests a zero that its single walking speed produces.','more program episodes only repeat a zero that its single walking speed produces.')
# section 3
rep('for the same two rankings τ is the smaller, so both are given.','their scales differ for the same two rankings (τ is the smaller here), so both are given.')
rep('<th>Mean gap in collision rate, points</th>','<th>Mean absolute gap in collision rate, points</th>')
rep('because its pedestrians stand nearer; the scene-repaired','because its pedestrians stand nearer (Lesson 5); the scene-repaired')
# section 4
rep('(4,000 campaigns per setting locate the crossing)','(a scan of 4,000 campaigns per setting)')
rep('a direct real campaign reaches the repaired program\'s agreement only near 1,280 per candidate (<span data-n="direct_mean_1280">0.97</span>).','real episodes alone order the twelve at a mean agreement of <span data-n="direct_mean_160">0.88</span> with 160 per candidate and <span data-n="direct_mean_1280">0.97</span> with 1,280.')
# what to try (8)
rep('(8) Camera repaired at 640: the chance is <span data-n="vc_p90_640">0.03</span>, whatever <em>n</em>.','(8) Camera repaired: the chance never exceeds <span data-n="camera_max_p90">0.03</span>, at any <em>n</em>.')
# section 6
rep('13</span> times as many, <span data-n="led_val_r">72,000</span> in all, because rates that small are further from the normal approximation\'s comfort.','13</span> times as many, <span data-n="led_val_r">72,000</span> in all: the gaps between candidates shrink tenfold, so their squares a hundredfold, while the variance of each rate falls by less than ten.')
rep('The programme\'s cost is its render budget.','The program\'s cost is its render budget.')
rep('What dominates the budget of a simulator-based programme?','What dominates the budget of a simulator-based program?')
rep('but checking that takes about <span data-n="nstar_r">450</span> real episodes per candidate, and its collision rates can be wrong by 13 points while its ranking is right.','but checking that takes about <span data-n="nstar_r">450</span> real episodes per candidate, and its collision rates can be wrong by <span data-n="offset_abba">13.3</span> points while its ranking is right.')
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s.encode('utf-8')))
