import sys
p='all_lessons/synthetic_vision_new/12_proof.html'
s=open(p,encoding='utf-8').read()
def rep(old,new):
    global s
    if s.count(old)!=1:
        print('COUNT',s.count(old),':',old[:100]); sys.exit(1)
    s=s.replace(old,new,1)
# Kendall wording: the 1938 paper is the tau; the tie correction is not that paper's
rep("and by Kendall's τ (1938, the form for ties), the surplus of concordant over discordant pairs; their scales differ for the same two rankings (τ is the smaller here), so both are given.","and by Kendall's τ (1938), the surplus of concordant over discordant pairs, corrected for ties; their scales differ for the same two rankings (τ is the smaller here), so both are given.")
# Dauner: their words are about ego-forecasting
rep('call short-term planning and long-horizon forecasting "fundamentally misaligned"','call short-term planning and long-horizon ego-forecasting "fundamentally misaligned"')
# subtitle
a=s.index('<p class="subtitle">'); b=s.index('</p>',a)+4
s=s[:a]+'<p class="subtitle">Lesson 11 ended on numbers that describe the program, and moving one assumption of it moved a band of collision rates by 19 points. What would count as proof about the street? Only real step-outs, and how many is set by how rare the failure is: one collision in a thousand takes <span data-n="n0_e3">2,995</span> failure-free ones, <span data-n="h_e3_T10">29,950</span> hours at an assumed one per ten, and no program shortens that. A repaired program can rank candidate systems as the street does, though showing so takes about <span data-n="nstar_r">450</span> real step-outs per candidate, and it can aim real tests, though that makes a proof dearer. It cannot say how to spend the bill.</p>'+s[b:]
# what to try: drop the exam item, renumber the last
rep(' (6) The frame exam at 640 shows <span data-n="vx_mean_640">0.95</span> and <span data-n="vx_p90_640">0.95</span>. (7) Camera repaired:',' (6) Camera repaired:')
# widget label
rep('<div class="k">chance a campaign\'s best is within a point of the street\'s best</div>','<div class="k">chance the campaign\'s pick is within a point of the best</div>')
# takeaway
a=s.index('<div class="callout ok"><div class="label">Takeaway</div>'); b=s.index('</div>',a+60)
# find the closing of the callout (second </div> after the label)
b=s.index('</div>',s.index('</div>',a)+6)+6
new='''<div class="callout ok"><div class="label">Takeaway</div>
Proof about the street can only come from real trials, and their number is set by the rarity of the failure: <span class="math">n</span> failure-free trials bound it below about 3/<span class="math">n</span>, so one in a thousand costs <span data-n="n0_e3">2,995</span> and ten times rarer ten times more. A program's estimate cannot shorten that, because using it means assuming it agrees with the street, and testing the assumption costs at least as much as the bound it supports. A repaired program can rank candidates as the street does, but showing so takes about <span data-n="nstar_r">450</span> real episodes per candidate, and its collision rates can be <span data-n="offset_abba">13.3</span> points off while its ranking is right. It can also aim real tests, which finds failures sooner and makes a proof dearer. Added up, the series' ledger is mostly real step-outs, <span data-n="led_share">85</span>% of its real observations and <span data-n="led_share_r">99</span>% for a failure ten times rarer; none of it is a number of renders.
</div>'''
print(repr(s[a:b][-80:]))
s=s[:a]+new+s[b:]
open(p,'w',encoding='utf-8').write(s)
print('ok',len(s.encode('utf-8')))
