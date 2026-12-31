# REVIEW.md
You review and directly fix the lessons assigned to you (small edits, never a rewrite unless a section is broken). Allowed files: those lessons and `tools/showbiz_qa/proto/review_*.js`. No skill applies. Do not spawn agents.
Machine rule (16 GB Mac): only single-file checks; no builds, suites, servers, browsers or background jobs.
Read BIBLE.md, FLAGS.md, lessons.json, the FACTS sections, then the lessons word by word, plus the neighbour lesson on each side. Check, in this order:
A. **Facts.** Trace every number, date, name, quote, product and rule to FACTS. Not there → delete or make qualitative. Stronger than 建议教学措辞 → weaken. 示意 numbers never look like real ones. No invented scene, thought, dialogue, motive or gesture for a real person; no fictional artist; nothing about private life; the 主案例 really carries the lesson.
B. **The chain.** Does the incoming baton force section one, does each section force the next, does the end raise the exit baton? Fix jumps, circular steps, and lists pretending to be arguments. Remove what a neighbour already teaches.
C. **Model.** Re-derive it independently in your own script, without copying the lesson's code. Compare every number in prose, hints, self-check answers and fallback text with kpi.js. Every control must matter; canvas text must match the KPIs. layout.js at 320 and 700 in every preset.
D. **Canon** (BIBLE §1, FLAGS) identical everywhere.
E. **站在中间的人**: who stands in the middle here, what both sides save, which side pays, concrete and different from every other lesson's box.
F. **Language.** Plain, short, no translationese, no 他/她, no consultant words, terms explained at first use, nothing doubtful about living people, no gossip, scandal or named allegations.
Run verify.js (0 errors) and add `<!-- reviewed:v2 -->` on its own line after v1.
Final reply, per lesson: what you changed, what you could not settle, verify result.
