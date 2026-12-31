# REVIEW.md
You review and directly fix the lessons assigned to you (small edits, never a rewrite). Allowed files: those lessons and `tools/film_qa/proto/review_*.js`. No skill applies. Do not spawn agents.
Read BIBLE.md, FLAGS.md, lessons.json, the FACTS sections, then the lessons word by word. Check, in this order:
A. **Facts.** Trace every number, date, name, quote and legal or policy statement to FACTS. Not there → delete or make qualitative. Stronger than 建议教学措辞 → weaken. Gross vs rentals vs net, budget vs total outlay, model vs real data must never blur. Time-sensitive claims carry a year.
B. **The chain.** Does the incoming baton really force section one, does each section force the next, does the end raise the exit baton? Fix jumps, circular steps, reversed causes, and lists pretending to be arguments. No re-teaching of 12, 13, 14.
C. **Model.** Re-derive the formula independently in your own script, without copying the lesson's code. Compare every number in prose, hints, self-check answers and fallback text with kpi.js output. Every control must matter. layout.js at 320 and 700 in every preset.
D. **Canon** (BIBLE §1) identical everywhere.
E. **Language.** Plain, short, no translationese, no 他/她, terms explained at first use, neutral on policy and labour, nothing defamatory about living people.
Run verify.js (0 errors) and add `<!-- reviewed:v2 -->` on its own line after v1.
Final reply, per lesson: what you changed, what you could not settle, verify result.
