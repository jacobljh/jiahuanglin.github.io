import re,sys
p='all_lessons/synthetic_vision_new/12_proof.html'
s=open(p,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    if old not in s:
        print('MISSING:',old[:90]); sys.exit(1)
    s=s.replace(old,new,count)
# 1 widget hint
a=s.index('<div class="hint">'); b=s.index('</div>',a)+6
s=s[:a]+'<div class="hint">Slide <em>n</em>, the real trials (log scale). Top left: the exact 95% bound after <em>n</em> trials with the chosen number of collisions (teal; the others grey; dashed 3/<em>n</em>) and the claims it supports. Top right and bottom left: 400 simulated real campaigns of <em>n</em> episodes per candidate, drawn from the street\'s stored episodes, against the chosen evaluator\'s ranking: how its agreement (Spearman) grows with <em>n</em>, and its spread at this <em>n</em>. Bottom right: the twelve candidates, the street\'s collision rates (bars) and the evaluator\'s (dots). The bound is computed live, the episodes come from the builder\'s table; campaigns stop at 2,560.</div>'+s[b:]
# 2 section 3 opening
rep("A project's questions are mostly comparisons: which of these systems is better, and where is it weak. An evaluator that orders candidates as the street would is worth having, and that can be measured. Take","A project's questions are mostly comparisons, so an evaluator that orders candidates as the street would is worth having, and that can be measured. Take")
# 4 table 5: drop duplicate natural-share column
rep('<th>Share of step-outs</th><th>Program says</th><th>Street says</th><th>Share of the street\'s collisions</th><th>Trials: natural share</th><th>aimed share</th>','<th>Share of step-outs (natural trials)</th><th>Program says</th><th>Street says</th><th>Share of the street\'s collisions</th><th>Aimed share of trials</th>')
for k,v in [('0','5.9'),('1','20.6'),('2','45.6'),('3','27.9')]:
    old='</span>%</td><td><span data-n="P_'+k+'">'+v+'</span>%</td><td><span data-n="w_'+k+'">'
    new='</span>%</td><td><span data-n="w_'+k+'">'
    rep(old,new)
# 5 what to try: drop (3), renumber
rep(' (3) At 100,000 trials and 100 hours per step-out the proof\'s driving is <span data-n="w_years_1e5_T100">1,142</span> years. (4) With',' (3) With')
rep(' (5) Switch to the naive program',' (4) Switch to the naive program')
rep(' (6) Rank by stopping margin',' (5) Rank by stopping margin')
rep(' (7) The frame exam',' (6) The frame exam')
rep(' (8) Camera repaired:',' (7) Camera repaired:')
# 6 mistakes: drop card 7; prompts: drop #3
a=s.index('  <div class="topic-card"><div class="k">"The program\'s cost is its render budget."'); b=s.index('</div></div>\n',a)+len('</div></div>\n')
s=s[:a]+s[b:]
a=s.index('<li>What changes if one trial in the sample fails?'); b=s.index('</li>\n',a)+len('</li>\n')
s=s[:a]+s[b:]
# 7 core js: drop L.draw
a=s.index('L.draw = function (pool, n, r) {'); b=s.index('};',a)+2
s=s[:a].rstrip('\n')+s[b:]
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s.encode('utf-8')))
