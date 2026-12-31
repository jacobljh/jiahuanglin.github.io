"""python3 tools/venue_qa/scaffold.py NN  -> writes the lesson skeleton (all fixed chrome, verbatim batons) if the file does not exist."""
import json,sys,os
R=os.path.join(os.path.dirname(__file__),'..','..'); P=json.load(open(os.path.join(os.path.dirname(__file__),'lessons.json')))
n=int(sys.argv[1]); L=P['lessons']; T=len(L); l=L[n]; B=P['batons']; p=f'{n:02d}'
part=next(x['name'] for x in P['parts'] if x['from']<=n<=x['to'])
bi=B['in00'] if n==0 else B[f'{n-1:02d}-{p}']; last=n==T-1; bo=B[f'out{p}'] if last else B[f'{p}-{n+1:02d}']
f=os.path.join(R,P['dir'],l['slug']+'.html')
if os.path.exists(f): sys.exit('exists: '+f)
prev=('index.html','← 课程总览') if n==0 else (L[n-1]['slug']+'.html',f"{n-1:02d} · {L[n-1]['h1']}")
nxt=('index.html','回到课程总览 →') if last else (L[n+1]['slug']+'.html',f"{n+1:02d} · {L[n+1]['h1']}")
right=bo if last else f'{bo} → {n+1:02d}'
nextbox='' if last else f'<div class="callout"><div class="label">下一步</div>{bo} → 第 {n+1:02d} 课《{L[n+1]["h1"]}》TODO 一句话。</div>\n\n'
h=f'''<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{p} · {l['h1']} | {P['series']}</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../../assets/theme.css" data-site-theme>
<script src="../../../assets/theme.js" data-site-theme></script>
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../../index.html">Fundamentals</a><span class="crumb">/</span><a class="crumb-link" href="index.html">{P['series']}</a><span class="crumb">/</span><span class="crumb">{p}</span><span class="step-pill">第 {n+1} 课 / 共 {T} 课</span></div></header>

<main>

<p class="kicker">{part}</p>
<h1>{l['h1']}</h1>
<p class="subtitle">TODO</p>

<div class="chain">
  <span><b>被什么逼出</b>{bi}</span>
  <span class="this"><b>本课</b>TODO</span>
  <span><b>逼出下一课</b>{right}</span>
</div>

<div class="callout source-note"><div class="label">出处小注</div>TODO</div>

<div class="callout"><div class="label">本课路线</div>TODO</div>

<h2>一、TODO</h2>

<div class="widget">
<div class="title">TODO</div>
<div class="hint">TODO</div>
<div class="controls">
<button id="w{p}-p0" class="primary" type="button">TODO</button>
</div>
<div class="controls">
<label class="inline">TODO <input id="w{p}-a" type="range" min="0" max="1" step="0.1" value="0.5"> <span class="val" id="w{p}-aval">—</span></label>
</div>
<div class="kpi-grid">
<div class="kpi"><div class="k">TODO</div><div class="v" id="w{p}-k1">—</div></div>
</div>
<canvas id="w{p}-canvas" class="dist-canvas"></canvas>
<div class="hint" id="w{p}-note" style="margin-top:8px">—</div>
</div>

<div class="callout warn"><div class="label">模型的边界</div>TODO</div>

<div class="callout"><div class="label">回到主线</div>TODO</div>

<h2>常见误解</h2>
<ul class="prompt-list">
<li>误解：TODO <em>（澄清：TODO）</em></li>
</ul>

<div class="callout takeaway"><div class="label">一句话带走</div>TODO</div>

<section class="self-check"><h2>自测</h2>
<details><summary>TODO</summary><p>TODO</p></details>
<details><summary>TODO</summary><p>TODO</p></details>
</section>

{nextbox}<div class="callout source-note"><div class="label">来源</div>TODO（数据截至 …）</div>

<footer class="lesson-nav"><a href="{prev[0]}"><span class="dir">上一课</span><span class="ttl">{prev[1]}</span></a><a class="next" href="{nxt[0]}"><span class="dir">下一课</span><span class="ttl">{nxt[1]}</span></a></footer>
</main>
<script>
(function(){{
/* TODO: w{p}- widget */
}})();
</script>
<!-- reviewed:v1 -->
</body>
</html>
'''
open(f,'w').write(h); print(f)
