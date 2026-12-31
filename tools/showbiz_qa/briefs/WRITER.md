# WRITER.md
You write the lesson files assigned to you, one after another, nothing else. Allowed files: your lessons and `tools/showbiz_qa/proto/wNN.js`. No skill applies. Do not spawn agents.
Machine rule (16 GB Mac): only single-file checks; no builds, suites, servers, browsers or background jobs.
1. Read `briefs/BIBLE.md` in full, `briefs/FLAGS.md` (rulings, override everything), `lessons.json` (your lessons and neighbours), your FACTS sections plus COULD NOT VERIFY and 时效性, and `all_lessons/music_industry/lessons/08_platform.html` for markup.
2. Prototype the model in node (`proto/wNN.js`). If the spec's model is wrong or its 反直觉 fails, fix it and say so.
3. Think first about the one question the lesson answers and the 5–8 steps that force each other. Then write each step for a reader who only knows this business from its headlines. Lead with the 主案例 from FACTS and carry it through the lesson (BIBLE §1); no fictional artist, song or company.
4. Check: `node tools/showbiz_qa/verify.js FILE` → 0 errors; kpi.js for every widget number quoted; layout.js at 320 and 700 in each preset → out-of-bounds 0.
5. Reread the finished page once as that reader. Cut repeats, consultant phrasing, and any sentence that only announces what comes next.
Final reply, short, per lesson: path, size, verify result, model changes, FACTS conflicts, facts later lessons must agree with (numbers, events), anything a reviewer should look at.
