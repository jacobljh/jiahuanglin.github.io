"""One-off: turn film 00-18 from a complete 19-lesson track into the first half of 35. Every replacement must hit exactly the given count."""
import json,re,glob,os
D='all_lessons/film/lessons/'
P=json.load(open('tools/film_qa/lessons.json')); B=P['batons']; H={l['n']:l['h1'] for l in P['lessons']}; S={l['n']:l['slug'] for l in P['lessons']}
def ed(f,reps):
    t=open(D+f).read()
    for a,b,*c in reps:
        n=c[0] if c else 1
        assert t.count(a)==n,(f,a[:60],t.count(a))
        t=t.replace(a,b)
    open(D+f,'w').write(t)
for f in glob.glob(D+'[01]*.html'):
    t=open(f).read()
    if 'consolidated-stub' in t: continue
    t,n=re.subn(r'课 / 共 19 课</span>','课 / 共 35 课</span>',t); assert n==1,f
    open(f,'w').write(t)
OLD='收官：电影与剧集，同一台引擎的两种时间尺度'
ed('00_orientation.html',[
 ('00 → 18','00 → 34',2),
 ('<strong>你自己</strong>？\n','<strong>你自己</strong>？</p>\n'),
 ('后面 14 课会逐步','第 01 到第 18 课会逐步'),
 ('<span class="n">18</span>收官：两种时间尺度。——走完整条链：','<span class="n">18</span>中场小结：两种时间尺度。——'),
 ('电影与剧集只是同一台引擎的两种时间尺度。</em></div>\n','电影与剧集只是同一台引擎的两种时间尺度。可这台引擎每开动一次都要先花一大笔钱，灵不灵却要等观众坐下来才知道——谁敢先付？</em></div>\n'
  '  <div class="step"><span class="n">19–23</span>开机之前 → 谁敢先付这笔钱。——第一份拷贝几乎承担全部成本，结果却事先猜不准；开发、片单、融资，都是在回答「谁先付、谁担风险、谁先拿回」。<em>钱凑齐了，条件是片子必须按时、按预算交出来——怎样才交得出来？</em></div>\n'
  '  <div class="step"><span class="n">24–27</span>现代制作链 → 把决定往前搬。——排期、临时组队的剧组、虚拟拍摄、后期分包：都是为了让最贵的地方少等、少改。<em>母版做好了，再复制一份几乎不花钱；可几乎没有人知道它存在，钱又怎么流回来？</em></div>\n'
  '  <div class="step"><span class="n">28–34</span>从母版到回本 → 钱怎么流回来。——宣发、分账、窗口期、流媒体的账、谁说了算、AI 会改写哪一段；最后从一张票根倒着走回第一行剧本。</div>\n'),
 ('全 19 课分成六个部分','全 35 课分成九个部分'),
 ('18 收官（电影与剧集，两种时间尺度）</span></div>\n','18 中场小结（电影与剧集，两种时间尺度）</span></div>\n'
  '  <div><strong>七 · 开机之前：谁敢先付这笔钱</strong><span>19 第一份拷贝· 20 没人知道· 21 开发与绿灯· 22 片单与 IP· 23 凑钱</span></div>\n'
  '  <div><strong>八 · 现代制作链：把决定往前搬</strong><span>24 从剧本到排期· 25 只存在几个月的公司· 26 把决定往前搬· 27 后期流水线</span></div>\n'
  '  <div><strong>九 · 从母版到回本：钱怎么流回来</strong><span>28 宣发· 29 一张票怎么分· 30 窗口期· 31 流媒体的账· 32 谁说了算· 33 AI· 34 收官</span></div>\n'),
 ('贯穿 19 课的完整推理链与六个部分','贯穿 35 课的完整推理链与九个部分'),
 ('最后，这整套幻觉得被真正<strong>造出来、放出去</strong>。','这整套幻觉得被真正<strong>造出来、放出去</strong>；最后，还得有人<strong>敢先付钱</strong>，并且等得到钱流回来。'),
 ('全 19 课目录','全 35 课目录'),
])
ed('12_production_pipeline.html',[
 ('把素材接成时空（第 02、08 课）','把素材接成时空（第 02、09 课）'),
 ('具体的景别、运镜、光（第 03–05 课）','具体的景别、运镜、光（第 03、05、06 课）'),
 ('布景、道具、色彩基调（第 06、09 课）','布景、道具、色彩基调（第 04、07 课）'),
 ('连贯的时空与节奏（第 02、08 课）','连贯的时空与节奏（第 02、09 课）'),
 ('把<strong>第 02 到第 08 课</strong>逐课「实现」一遍','把<strong>第 02 到第 09 课</strong>逐课「实现」一遍'),
 ('一部能稳定打动千万观众的电影，背后一定站着一台被精确调度过的工业机器。</p>','一部能稳定打动千万观众的电影，背后一定站着一台被精确调度过的工业机器。（这里先看清骨架。钱由谁先付、排期怎样算、片场和后期怎样分工，第 19 到第 34 课会一步步拆开。）</p>'),
])
ed('14_exhibition_future.html',[
 ('（贯穿电影 + 剧集的<strong>完整 00→18 终极总结</strong>，留到新的终章<strong>第 18 课</strong>再走一遍——这里先把电影这半条链收好。）','（贯穿电影 + 剧集的<strong>00→18 小结</strong>，留到第 18 课再走一遍——这里先把电影这半条链收好。）'),
])
ed('16_serialization_hooks.html',[('第 08、10 课见过','第 09、10 课见过')])
ed('17_character_worldbuilding.html',[
 (f'第 18 课《{OLD}》将走完整条 19 课的推理链，把答案收成一句话。',f'第 18 课《{H[18]}》把前面这条推理链走一遍，将答案收成一句话。'),
 ('18_finale.html','18_two_scales.html'),(f'18 · {OLD}',f'18 · {H[18]}')])
t=open(D+'18_two_scales.html').read()
a=t.index('<div class="callout"><div class="label">下一步：回到总览'); b=t.index('</main>')
t=t[:a]+f'''<div class="callout"><div class="label">下一步</div>{B["18-19"]}→ 第 19 课《{H[19]}》开启后半条链：前面十九课讲这台引擎怎样打动你，后面十六课讲它凭什么有机会被造出来。（前半条链的钥匙仍然好用：看任何一部电影或一集剧，都可以问——此刻，是谁在控制我「看到什么、知道什么、感觉到什么」？）</div>

<footer class="lesson-nav"><a href="17_character_worldbuilding.html"><span class="dir">上一课</span><span class="ttl">17 · {H[17]}</span></a><a class="next" href="{S[19]}.html"><span class="dir">下一课</span><span class="ttl">19 · {H[19]}</span></a></footer>
'''+t[b:]
open(D+'18_two_scales.html','w').write(t)
ed('18_two_scales.html',[
 (OLD,H[18],2),
 ('我们走完整条 19 课的链，把答案收成一句话。','我们把前面十九课的链走一遍，将答案收成一句话。'),
 ('走完<strong>全 19 课</strong>的整条推理链，给出本门课唯一的总答案——','走完 <strong>00 到 18</strong> 这条推理链，给出前半门课的总答案——'),
 ('把整条 00→18 链可视化走一遍。 (6) 交给你一把随身的钥匙，回到总览。','把 00→18 这条链可视化走一遍。 (6) 交给你一把随身的钥匙，再带着一个新问题往下走。'),
 ('现在可以把整门课收成一句话了','现在可以把前半门课收成一句话了'),
 ('<h2>第五步：整条链，00 → 18</h2>','<h2>第五步：前半条链，00 → 18</h2>'),
 ('<strong>18 · 收官（本课）</strong>','<strong>18 · 中场小结（本课）</strong>'),
 ('这就是这门课唯一要你带走的东西。','这就是前半门课要你带走的东西。'),
 ('这条主线 19 课从未改变','这条主线从未改变'),
 ('各要动用整门课的哪些工具','各要动用前面的哪些工具'),
 ('用全课的结论回应','用这一课的结论回应'),
])
