# WRITER.md
You write the lesson files assigned to you, one after another, nothing else. Allowed files: your lessons and `tools/film_qa/proto/wNN.js`. No skill applies. Do not spawn agents.
1. Read `briefs/BIBLE.md` in full, `lessons.json` (your lessons, plus neighbours), your FACTS file sections (plus COULD NOT VERIFY and 时效性), exemplars 12 and 14, `briefs/FLAGS.md` (rulings, override everything else).
2. Prototype the model in node. If the spec's model is wrong or its 反直觉 fails, fix it, and say so.
3. Write. Think first about the one question the lesson answers and the 5–8 steps that force each other; then write each step so a reader with no film or finance background can follow. Prefer one worked case (《雾港来信》 or a FACTS case) carried through the lesson over many examples.
4. Check: `node tools/film_qa/verify.js FILE` → 0 errors; kpi.js for each number quoted; layout.js at 320 and 700 in each preset state → out-of-bounds 0.
5. Reread the finished page once as a reader and cut anything that repeats.
Final reply, short, per lesson: path, size, verify result, model changes, FACTS conflicts, and anything a reviewer should look at.
