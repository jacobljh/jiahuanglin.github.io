"""One-off: film card text on all_lessons/index.html (lesson rows come from tools/consolidate/sync_master_lists.py)."""
f='all_lessons/index.html'; t=open(f).read()
i=t.index('<article class="series" id="film"'); j=t.index('</article>',i); a=t[i:j]
def r(x,y):
    global a
    assert a.count(x)==1,(x[:50],a.count(x)); a=a.replace(x,y)
r('一条从「一格静止照片」走到「让你刷到天亮的一整季剧集」的中文电影与剧集通识推理线。</em>19 课全程用线性思维','一条从「一格静止照片」走到「一张票根的钱流回谁手里」的中文电影、剧集与电影产业通识推理线。</em>35 课全程用线性思维')
r('第二部分（03–06）镜头的语言——景别、运镜与角度、光、色如何在画框内操纵注意力；第三部分（07–09）声音、电影时间（省略·交叉剪辑·希区柯克的悬念）与场面调度；','第二部分（03–07）镜头的语言——景别、场面调度、运镜与角度、光、色如何在画框内操纵注意力；第三部分（08–09）声音与电影时间（省略·交叉剪辑·希区柯克的悬念）；')
r('角色长跑与世界构建，收官于电影与剧集「同一引擎的两种时间尺度」。','角色长跑与世界构建，小结于电影与剧集「同一引擎的两种时间尺度」；第七部分（19–23）开机之前——第一份拷贝、票房为什么猜不准、开发与绿灯、片单与 IP、融资与还钱次序；第八部分（24–27）现代制作链——排期与预备金、临时组队的剧组、虚拟拍摄、后期分包；第九部分（28–34）从母版到回本——宣发、分账、窗口期、流媒体的账、谁说了算、AI，最后从一张票根倒着走回第一行剧本。')
r('剧集只是把它拉长成几十小时的陪伴。','剧集只是把它拉长成几十小时的陪伴；而产业要回答的，是效果没法事先验证时，谁先付钱、谁担风险、谁先拿回。')
r('<span class="topic">角色长跑</span>','<span class="topic">角色长跑</span><span class="topic">票房 / 分账</span><span class="topic">融资 / 片单</span><span class="topic">虚拟拍摄 / 后期</span><span class="topic">流媒体 / 窗口期</span>')
r('~6.5 h','~12 h')
r('character arc world building prestige TV"','character arc world building prestige TV film industry economics budget box office heavy tail nobody knows anything development greenlight option slate financing franchise sequel IP presales tax credit waterfall recoupment completion bond schedule contingency crew guild union strike residuals virtual production LED volume StageCraft previs post-production VFX vendor picture lock marketing P&A opening weekend revenue split exhibition theatrical window PVOD churn Paramount decree China film quota AI film 票房 分账 宣发 档期 窗口期 片单 保底 虚拟拍摄 流媒体 电影产业"')
t=t[:i]+a+t[j:]; open(f,'w').write(t)
