#!/usr/bin/env python3
"""One-shot: fix three overclaiming batons and lesson 21's h1 everywhere (lessons.json, lesson pages,
series index, master index, BIBLE/SPECS). Run from the repo root after reviewers are done."""
import json, glob

REPL = [
    # 10-11: "中国人大多是从一杯奶咖开始的" is stronger than FACTS (only: 1+2/三合一 mainstream in 1990s; 生椰拿铁 1亿杯 in a year)
    ("一杯冲得再准的黑咖啡，对第一次喝的人仍然太苦。中国人大多是从一杯奶咖开始的——牛奶和椰浆是怎么把苦「护送」进来的？",
     "一杯冲得再准的黑咖啡，对第一次喝的人仍然太苦。在中国，咖啡先是以去掉了苦的「1+2」和三合一普及开来，后来一年卖出上亿杯的是生椰拿铁——牛奶和椰浆是怎么把苦「护送」进来的？"),
    # 11-12: "一半靠脂肪，一半靠甜" is an unsupported split
    ("奶和椰浆护送苦，一半靠脂肪，一半靠甜。而甜和苦正相反：它根本不需要学。",
     "奶和椰浆护送苦，靠的是脂肪，也靠一点甜。而甜和苦正相反：它根本不需要学。"),
    # 20-21 + h1 21: "每个月都要" has no source
    ("标准化让一杯可以被复制，也让对手可以复制它；同一个味道，喝到第十次也就不香了。于是饮品店每个月都要上新。",
     "标准化让一杯可以被复制，也让对手可以复制它；同一个味道，喝到第十次也就不香了。于是饮品店总要上新。"),
    ("上新：饮品店为什么每个月都要出新品", "上新：饮品店为什么总要出新品"),
]

files = (["tools/beverages_qa/lessons.json", "all_lessons/index.html",
          "tools/beverages_qa/briefs/BIBLE.md", "tools/beverages_qa/briefs/SPECS.md"]
         + sorted(glob.glob("all_lessons/beverages/lessons/*.html")))
for f in files:
    s = open(f, encoding="utf-8").read(); o = s
    for a, b in REPL:
        s = s.replace(a, b)
    if s != o:
        open(f, "w", encoding="utf-8").write(s)
        print("updated", f)
json.load(open("tools/beverages_qa/lessons.json"))
print("lessons.json still valid JSON")
