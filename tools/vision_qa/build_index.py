#!/usr/bin/env python3
"""build_index.py — write the bilingual index.html of a rewritten vision track from lessons_<series>.json
and the lessons' own chain boxes ("This lesson" rows).

  python3 tools/vision_qa/build_index.py cv  [--dir computer_vision]
  python3 tools/vision_qa/build_index.py 3d  [--dir computer_vision_3d]
"""
import html, json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
KIT = ROOT / "tools/vision_qa"

TRACKS = {
  "cv": dict(
    json="lessons_cv.json", dir="computer_vision", crumb="Computer Vision",
    title="Computer Vision, from the packing line up", title_zh="计算机视觉：从一条包装线讲起",
    hours="~9h", banner_track="track 1 of 6", banner_zh="第 1 条，共 6 条", before=None, after=("../computer_vision_3d/index.html", "3D Vision", "三维视觉"),
    subtitle=("A camera over a warehouse packing line has to answer simple questions: is a parcel there, is it damaged, how many items are in the tote, which product is this. "
              "Each lesson starts from the way the previous answer broke on the floor, adds the one idea that fixes it, and ends on the next failure. "
              "Along the way you meet everything a working vision engineer uses, from pixels and lighting to CNNs, detection, tracking, embeddings, foundation models, deployment and monitoring, in the order a real project forces it."),
    subtitle_zh=("仓库包装线上方的一台摄像头，要回答几个朴素的问题：有没有包裹？坏没坏？周转箱里有几件货？这是哪种商品？"
                 "每一课都从上一个方案在现场怎么失灵讲起，补上解决它的那一个想法，再以下一个失灵收尾。"
                 "一路上你会遇到一名视觉工程师日常用到的全部工具：从像素与光照，到卷积网络、检测、跟踪、嵌入、基础模型、部署与监控，顺序完全由一个真实项目逼出来。"),
    seed=("Make a camera answer one question reliably, every day, on a real line. What has to be true of the light, the pixels, the data, the model, the threshold, the hardware and the monitoring?",
          "让一台摄像头在真实的流水线上，天天可靠地回答一个问题。光、像素、数据、模型、阈值、硬件和监控，各自得满足什么？"),
    who=("Anyone who can read a little code and remembers high-school algebra: software engineers moving into vision, students, product people who want to reason about vision systems, and interview candidates who want the ideas joined up instead of memorised. No machine learning, linear algebra or optics is assumed; each is introduced at the moment a failure needs it, with a picture and small numbers.",
         "会读一点代码、还记得高中代数的人都可以读：转做视觉的软件工程师、学生、想看懂视觉系统的产品人员，以及想把知识串起来而不是死记硬背的面试者。不预设任何机器学习、线性代数或光学基础；每样东西都在某次失灵需要它的那一刻才登场，配图、配小数字。"),
    parts=[(1, "Part I · Is the answer in the pixels?", "第一部分 · 答案在像素里吗？", "Numbers, light, neighbourhoods and features: everything you can do before any learning, and where it stops.", "数字、光、邻域与特征：不用任何学习能做到的一切，以及它止步的地方。"),
           (2, "Part II · When you cannot write the rule", "第二部分 · 规则写不出来的时候", "Learning from examples, the network shape that suits images, the data that decides everything, and the numbers that say whether it works.", "从例子中学习、适合图像的网络结构、决定一切的数据，以及判断它是否管用的数字。"),
           (3, "Part III · Where, how many, which one", "第三部分 · 在哪儿、有几个、是哪个", "Boxes, masks, tracks over time, and recognising one product among ten thousand.", "框、掩码、跨时间的轨迹，以及从一万种商品里认出一种。"),
           (4, "Part IV · Fewer labels, bigger models", "第四部分 · 更少的标签，更大的模型", "Pretrained backbones, learning from unlabelled footage, asking in words, and making or repairing pictures.", "预训练骨干网络、从无标签录像里学习、用语言提问，以及生成和修复图像。"),
           (5, "Part V · Shipping it", "第五部分 · 交付上线", "Fitting the latency budget on a small box, and keeping the system right as the world drifts.", "在小盒子上装进延迟预算，并在世界漂移时让系统保持正确。")]),
  "3d": dict(
    json="lessons_3d.json", dir="computer_vision_3d", crumb="3D Vision",
    title="3D Vision, from the warehouse floor", title_zh="三维视觉：从仓库地面讲起",
    hours="~7h", banner_track="track 2 of 6", banner_zh="第 2 条，共 6 条", before=("../computer_vision/index.html", "Computer Vision", "计算机视觉"), after=("../world_models/index.html", "World Models", "世界模型"),
    subtitle=("A small robot drives the same warehouse. It has to know how far things are, where it is, what space is free, what the shelves look like, and where the forklift will be in two seconds. "
              "Each lesson starts from the way the previous answer broke on the floor, adds the one idea that fixes it, and ends on the next failure: from a single photo with no distance, through calibration, stereo, depth sensors, poses, ICP, visual odometry and SLAM, to maps, photoreal capture, learned depth, point-cloud networks, generative 3D and a world that moves."),
    subtitle_zh=("一台小机器人在同一座仓库里穿行。它得知道东西有多远、自己在哪儿、哪里能走、货架长什么样，以及两秒后叉车会在哪儿。"
                 "每一课都从上一个方案在现场怎么失灵讲起，补上解决它的那一个想法，再以下一个失灵收尾：从一张没有距离的照片出发，经过标定、双目、测距传感器、位姿、ICP、视觉里程计和 SLAM，走到地图、照片级还原、学来的深度、点云网络、生成式三维，以及一个会动的世界。"),
    seed=("A robot with cameras and a few sensors must drive to a shelf, pick up a parcel and not hit anyone. What does it have to measure, estimate and assume about the 3D world, and how does each of those go wrong?",
          "一台装着相机和几个传感器的机器人，要开到货架前取一个包裹，还不能撞到人。关于三维世界，它得测出什么、估计什么、假设什么？这些又各自会怎么出错？"),
    who=("Anyone who has read the Computer Vision track or knows that an image is a grid of numbers, can read a little code and remembers high-school algebra and trigonometry. No linear algebra, calculus or robotics is assumed: vectors, rotations and optimisation are introduced when a failure needs them, with pictures and small numbers.",
         "读过《计算机视觉》这门课，或者知道图像就是一张数字表、会读一点代码、还记得高中代数和三角函数的人都可以读。不预设线性代数、微积分或机器人学基础：向量、旋转和优化，都在某次失灵需要它们的时候才登场，配图、配小数字。"),
    parts=[(1, "Part I · Distance", "第一部分 · 距离", "What a camera throws away, how to measure the camera itself, and the ways to get distance back.", "相机丢掉了什么、怎样测量相机本身，以及把距离找回来的几种办法。"),
           (2, "Part II · Where am I?", "第二部分 · 我在哪儿？", "Frames and poses, aligning scans, pose from pictures, and stopping drift.", "坐标系与位姿、对齐扫描、从图像求位姿，以及制止漂移。"),
           (3, "Part III · A map you can use", "第三部分 · 能用的地图", "Maps that answer questions, and capturing how a place looks from any viewpoint.", "能回答问题的地图，以及把一个地方从任意视角看上去的样子记录下来。"),
           (4, "Part IV · Learning to fill the gaps", "第四部分 · 学着补上空白", "Learned depth, networks that read point clouds, and imagining what nobody saw.", "学来的深度、读懂点云的网络，以及想象没人看到的部分。"),
           (5, "Part V · A world that moves", "第五部分 · 会动的世界", "Moving things, tracking in 3D, and the hand-off to World Models.", "运动的物体、三维跟踪，以及交给世界模型的接力。")]),
}

TOGGLE = """<script>
(function(){var K='cvLang';function set(l){var b=document.body;b.classList.remove('lang-en','lang-zh');b.classList.add('lang-'+l);try{localStorage.setItem(K,l);}catch(e){}var t=document.querySelectorAll('.lang-toggle button');for(var i=0;i<t.length;i++)t[i].classList.toggle('active',t[i].getAttribute('data-lang')===l);}var s='en';try{s=localStorage.getItem(K)||'en';}catch(e){}set(s);var tg=document.querySelector('.lang-toggle');if(tg)tg.addEventListener('click',function(e){var d=e.target.getAttribute('data-lang');if(d)set(d);});})();
</script>"""

e = html.escape


def this_lesson(page, lang):
    box = re.search(r'<div class="callout chain">(.*?)\n</div>', page, re.S)
    if not box:
        return ""
    label = "This lesson" if lang == "en" else "这一课"
    m = re.search(r'<div class="row %s"><b>%s</b>\s*(.*?)</div>' % (lang, label), box.group(1), re.S)
    return m.group(1).strip() if m else ""


def main():
    key = sys.argv[1]
    T = TRACKS[key]
    d = T["dir"]
    if "--dir" in sys.argv:
        d = sys.argv[sys.argv.index("--dir") + 1]
    DIR = ROOT / "all_lessons" / d
    L = json.loads((KIT / T["json"]).read_text(encoding="utf-8"))
    N = len(L)
    out = []
    w = out.append
    w('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1">')
    w('<title>%s</title>' % e(T["title"]))
    w('<link rel="stylesheet" href="style.css">\n<link rel="stylesheet" href="../../assets/theme.css" data-site-theme>\n<script src="../../assets/theme.js" data-site-theme></script>\n</head>\n<body>')
    w('<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span><span class="crumb">%s</span><span class="crumb">/</span><span class="crumb">index</span><span class="step-pill">%d lessons · %s</span><div class="lang-toggle" role="group" aria-label="language"><button type="button" data-lang="en" class="active">EN</button><button type="button" data-lang="zh">中文</button></div></div></header>' % (e(T["crumb"]), N, T["hours"]))
    w('<main>\n')
    w('<h1 class="en">%s</h1>\n<h1 class="zh">%s</h1>' % (e(T["title"]), e(T["title_zh"])))
    w('<p class="subtitle en">%s</p>\n<p class="subtitle zh">%s</p>' % (e(T["subtitle"]), e(T["subtitle_zh"])))
    # path banner (same shape as tools/consolidate/path_banners.py writes; bilingual)
    bef = ' Before this: <a href="%s">%s</a>.' % (T["before"][0], T["before"][1]) if T["before"] else ''
    befz = ' 之前：<a href="%s">%s</a>。' % (T["before"][0], T["before"][2]) if T["before"] else ''
    w('<!-- path-banner --><div class="path-banner">'
      '<span class="en"><strong>Path 7 · See and act in the world</strong>, %s.%s After this: <a href="%s">%s</a>. <a href="../index.html#grp-path-world">All paths</a></span>'
      '<span class="zh"><strong>路径 7 · 看懂并作用于世界</strong>，%s。%s之后：<a href="%s">%s</a>。<a href="../index.html#grp-path-world">全部路径</a></span></div>'
      % (T["banner_track"], bef, T["after"][0], T["after"][1], T["banner_zh"], befz, T["after"][0], T["after"][2]))
    w('<div class="callout"><div class="label"><span class="en">The seed question</span><span class="zh">种子问题</span></div><p class="en">%s</p><p class="zh">%s</p></div>' % (e(T["seed"][0]), e(T["seed"][1])))
    w('<div class="callout"><div class="label"><span class="en">Who this is for</span><span class="zh">适合谁读</span></div><p class="en">%s</p><p class="zh">%s</p></div>' % (e(T["who"][0]), e(T["who"][1])))
    w('<div class="callout source-note"><div class="label"><span class="en">How this track is built</span><span class="zh">这门课怎么搭起来的</span></div>'
      '<p class="en"><strong>One project, one chain.</strong> Every lesson opens on the problem the previous one left on the warehouse floor and closes on the next one; that hand-off sentence (the baton) appears word for word at the end of one lesson, the start of the next and in the table below. '
      '<strong>Practice first.</strong> Each lesson has a working widget that runs the real mechanism, an "In the field" table of symptoms, causes, checks and fixes, rules of thumb with their costs, and practical interview prompts. '
      '<strong>Checked.</strong> Every computed number is recomputed by a script, and every claim about a real system comes from a verified list, cited by name and year. '
      '<strong>Bilingual.</strong> Switch EN / 中文 at the top; the choice carries across lessons.</p>'
      '<p class="zh"><strong>一个项目，一条链。</strong>每一课都从上一课留在仓库现场的问题开始，以下一个问题收尾；这句交接的话（接力棒）一字不差地出现在上一课结尾、下一课开头和下面的表格里。'
      '<strong>实践优先。</strong>每课都有一个运行真实机制的交互小部件、一张“现场排障”表（现象、原因、怎么查、怎么修）、带成本的经验法则，以及实战型面试题。'
      '<strong>可核对。</strong>每个计算出来的数字都由脚本重算；关于真实系统的每个说法都来自核实过的清单，并注明名称与年份。'
      '<strong>双语。</strong>页面顶部切换 EN / 中文，选择会在各课之间保持。</p></div>')
    w('<h2><span class="en">The lessons</span><span class="zh">课程列表</span></h2>')
    for (pn, pen, pzh, sen, szh) in T["parts"]:
        idx = [i for i, x in enumerate(L) if x["part"] == pn]
        if not idx:
            continue
        rng = "%02d–%02d" % (idx[0] + 1, idx[-1] + 1) if len(idx) > 1 else "%02d" % (idx[0] + 1)
        w('<h3><span class="en">%s</span><span class="zh">%s</span> <span style="color:var(--text-mute);font-weight:400;font-size:14px;">(%s)</span></h3>' % (e(pen), e(pzh), rng))
        w('<p class="en" style="color:var(--text-mute);margin:-2px 0 12px;">%s</p><p class="zh" style="color:var(--text-mute);margin:-2px 0 12px;">%s</p>' % (e(sen), e(szh)))
        w('<div class="toc-grid">')
        for i in idx:
            x = L[i]
            f = DIR / x["file"]
            page = f.read_text(encoding="utf-8") if f.exists() else ""
            ten, tzh = this_lesson(page, "en") or e(x["thisStep"]), this_lesson(page, "zh") or ""
            w('  <a class="toc-card" href="%s"><div class="num">%02d</div><div><div class="ttl"><span class="en">%s</span><span class="zh">%s</span></div><div class="sum"><span class="en">%s</span><span class="zh">%s</span></div></div></a>'
              % (x["file"], i + 1, e(x["title"]), e(x["title_zh"]), ten, tzh))
        w('</div>')
    # derive table
    w('<h2><span class="en">The whole chain on one page</span><span class="zh">整条链，一页看完</span></h2>')
    w('<p class="en">Read the last column of any row and the first column of the next: they are the same sentence. Each lesson inherits exactly the problem the previous one created.</p>')
    w('<p class="zh">任意一行的最后一列，和下一行的第一列，是同一句话。每一课继承的，恰好是上一课制造的问题。</p>')
    for lang in ("en", "zh"):
        hdr = ("#", "The problem it inherits", "This lesson", "The problem it creates") if lang == "en" else ("#", "继承的问题", "这一课", "制造的问题")
        w('<table class="derive %s"><thead><tr>%s</tr></thead><tbody>' % (lang, "".join("<th>%s</th>" % h for h in hdr)))
        lastpart = None
        for i, x in enumerate(L):
            if x["part"] != lastpart:
                lastpart = x["part"]
                p = [t for t in T["parts"] if t[0] == lastpart][0]
                w('<tr class="part"><td colspan="4">%s</td></tr>' % e(p[1] if lang == "en" else p[2]))
            inh = (x.get("forcedBy") if i == 0 else L[i - 1]["forces"]) if lang == "en" else (x.get("forcedBy_zh") if i == 0 else L[i - 1]["forces_zh"])
            f = DIR / x["file"]
            page = f.read_text(encoding="utf-8") if f.exists() else ""
            mid = this_lesson(page, lang) or (e(x["thisStep"]) if lang == "en" else "")
            cre = x["forces"] if lang == "en" else x["forces_zh"]
            w('<tr data-lesson="%02d"><td>%02d</td><td>%s</td><td><a href="%s">%s</a>: %s</td><td>%s</td></tr>'
              % (i + 1, i + 1, e(inh), x["file"], e(x["title"] if lang == "en" else x["title_zh"]), mid, e(cre)))
        w('</tbody></table>')
    w('<div class="callout"><div class="label"><span class="en">How to read this</span><span class="zh">怎么读</span></div>'
      '<p class="en">Straight through, in order: the track is one argument. In each lesson, move the widget\'s first control before reading its "What to try" paragraph, then read the In the field table as if you were on call for this system. To re-check the numbers, run <code>node tools/vision_qa/checks_%s/NN.js</code> from the repository root.</p>'
      '<p class="zh">按顺序从头读到尾：整门课是一条论证。每一课先动一动小部件的第一个控件，再读“动手试试”那一段；读“现场排障”表时，就当这套系统归你值班。想自己复核数字，在仓库根目录运行 <code>node tools/vision_qa/checks_%s/NN.js</code>。</p></div>' % (key, key))
    w('\n</main>\n' + TOGGLE + '\n</body>\n</html>\n')
    (DIR / "index.html").write_text("\n".join(out), encoding="utf-8")
    print("wrote", DIR / "index.html")


if __name__ == "__main__":
    main()
