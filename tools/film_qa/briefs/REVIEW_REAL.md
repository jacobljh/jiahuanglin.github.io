# REVIEW_REAL.md — second review, after the move to real films
Read `REVIEW.md` for the order of checks, then `REAL.md`, `CASES.md` (override BIBLE and FLAGS), `lessons.json`, the FACTS files for your lessons (`FACTS_real_*`, `FACTS_real_extra_NN.md`, older ones). Edit only your lessons (small, direct fixes) and `tools/film_qa/proto/review_real_NN.js`. Always `cd /Users/jacob/Desktop/Interview/jiahuanglin.github.io` first; commit nothing; no server; no agents except `web-fetch`.
Above all check:
1. No invented film, city, market or company is left, and no invented number is presented as a real film's own. Every number is traceable to FACTS and labelled 公开数字 / 推算 / 估计 / 如果 where a reader could mistake it.
2. Fresh facts the writer added (`FACTS_real_extra_NN.md`): open the source yourself for the ones the argument leans on.
3. The surprising claim holds on the real numbers. Rebuild the model in your own script from the prose and compare with `kpi.js`.
4. Causation: a comparison of two films shows a difference, not its cause. Soften any sentence that says more. Selection bias is named where the sample is hand-picked.
5. The film is told as a story a newcomer can follow: who, what happened, what the number means. Cut name-drops the argument does not need.
6. The chain: entry baton → sections → exit baton still force each other after the rewrite.
7. Living people and companies: neutral, attributed, nothing defamatory. No investment advice.
Checks: `node tools/film_qa/verify.js FILE` 0 errors; `kpi.js`; `layout.js` 320 and 700 per preset. Light single-file checks only (16 GB Mac; no full test, lint or build); two or three side by side is fine; scripts under about a minute. Temporary files in `/private/tmp/claude-501/s/372502926390/scratchpad`; never read a task output file picked by glob or newest.
Add `<!-- reviewed:v2 -->` after v1. Reply briefly per lesson: confirmed, changed and why, unsettled.
