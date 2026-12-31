# REVIEW.md
You review and directly fix the lessons assigned to you (small edits; rewrite a section only if its logic fails). Allowed files: those lessons and `tools/venue_qa/proto/review_*.js`. No skill applies. Do not spawn agents. No git.
Read `tools/venue_qa/briefs/BIBLE.md`, `FLAGS.md`, `lessons.json`, the FACTS sections, then the lessons word by word. Check, in this order:
A. **Facts.** Trace every number, date, name and claim about a real place to FACTS. Not there → delete or make it plainly general. Stronger than 建议教学措辞 → weaken. Gross / venue revenue / NOI / after interest, capacity by event, contract total vs per year, reported vs audited must never blur. Labels 推算 and 假设 present where due. Every 来源 link matches the claim it carries.
B. **The chain.** Does the incoming baton really force section one, does each section force the next, does the last raise the exit baton? Fix jumps, circular steps, reversed causes, correlation told as cause, and lists pretending to be arguments. No re-teaching of neighbours.
C. **Model.** Re-derive the formula independently in your own script, without copying the lesson's code. Compare every number in prose, hints, self-check answers with kpi.js output. Every control must matter. layout.js at 320 and 700 in every preset. Inputs that nobody publishes are marked 假设.
D. **Running books and house.** Barclays Center and Crypto.com Arena numbers identical to BIBLE §1 / FLAGS.
E. **Language.** Plain, short, natural Chinese; no translationese, no slogans, no 他/她; terms explained at first use; neutral on subsidies, disasters, labour, and living people.
Run `node tools/venue_qa/verify.js FILE.html` (0 errors) and add `<!-- reviewed:v2 -->` on its own line after v1.
Machine rule (16 GB Mac): single-file checks only; no builds, no http.server, no browser, nothing in the background.
Final reply, per lesson: what you changed, what you could not settle, verify result, and every number you changed that another lesson may quote.
