#!/usr/bin/env node
// verify.js — structural + chain + headless-widget verifier for 《品味的逻辑》, driven by lessons.json in this folder
// (adapted from tools/war_qa/verify.js ← rel_qa ← law_qa, 2026-12-07). Checks: 自测 self-check section,
// exactly one 「描述，不是规定」 callout (class lens), evidence badges (.ev) syntax, the taste red lines as word lists
// (snobbery = error in narrator voice for slurs, warning otherwise; relativism, 'preference is wrong', telling the reader what to like,
// shopping advice, alcohol encouragement, researchers' 'bad art' labels without attribution — all warnings for the reviewer), no <img>.
// Sibling folders: files containing <!-- consolidated-stub --> or retired by tools/consolidate/moves/*.json are skipped.
// usage: node tools/taste_qa/verify.js [--structure-only] [files...]
// The planned lesson table (slugs, h1s, parts, verbatim batons) lives in lessons.json, so every check
// works while only some lessons exist: footers, step-pills and cross-refs are checked against the plan.
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const args = process.argv.slice(2);
if (args[0] === '--child') { runChild(args[1]); return; }

const ROOT = path.resolve(__dirname, '../..');
const PLAN = JSON.parse(fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8'));
const DIR = path.join(ROOT, PLAN.dir);
const ALL = path.join(ROOT, 'all_lessons');
const TOTAL = PLAN.lessons.length;
const FILE = n => PLAN.lessons[n].slug + '.html';
const H1 = n => PLAN.lessons[n].h1;
const partOf = n => PLAN.parts.find(p => n >= p.from && n <= p.to).name;
const B = PLAN.batons;
const pad = n => String(n).padStart(2, '0');
// n = reading position (step-pill n+1); NUM(n) = file number as written in slug/title/crumb/prose ('05b' for an insertion).
const NUM = n => PLAN.lessons[n].num || pad(PLAN.lessons[n].n);
const numKey = s => /^\d+$/.test(s) ? s.padStart(2, '0') : s.padStart(3, '0');
const batonIn = n => n === 0 ? B.in00 : B[`${NUM(n - 1)}-${NUM(n)}`];
const batonOut = n => n === TOTAL - 1 ? B[`out${NUM(TOTAL - 1)}`] : B[`${NUM(n)}-${NUM(n + 1)}`];

let structureOnly = false; const only = [];
for (const a of args) { if (a === '--structure-only') structureOnly = true; else only.push(path.basename(a)); }
const present = fs.readdirSync(DIR).filter(f => /^\d\d[a-z]?_.*\.html$/.test(f)).sort();
const files = only.length ? present.filter(f => only.includes(f)) : present;
let errors = 0, warns = 0;
const E = (f, m) => { errors++; console.log(`  ✗ ${f}: ${m}`); };
const W = (f, m) => { warns++; console.log(`  ! ${f}: ${m}`); };

function stripScripts(t) { return t.replace(/<script[\s\S]*?<\/script>/g, ''); }
function stripComments(t) { return t.replace(/<!--[\s\S]*?-->/g, ''); }
function textOnly(t) { return stripComments(stripScripts(t)).replace(/<[^>]+>/g, ''); }
function plain(s) { return s.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim(); }
function h1Of(t) { const m = t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return m ? plain(m[1]) : ''; }
function head(s) { return s.split(/[：:]/)[0].replace(/[「」《》"“”\s]/g, ''); }

const titles = {}; PLAN.lessons.forEach((l, i) => { titles[NUM(i)] = l.h1; });
const SIBS = (PLAN.siblings || []).map(s => ({ name: s.name, dir: path.join(ALL, s.dir) })).filter(s => fs.existsSync(s.dir));
const sibTitles = {};
// Files that a consolidation move retires (tools/consolidate/moves/*.json "from") and redirect stubs are not real siblings:
// after a reorder they share a number with the new file, so they must not shadow it.
const MOVED_FROM = (() => { const out = new Set(); const md = path.join(__dirname, '..', 'consolidate', 'moves');
  try { for (const j of fs.readdirSync(md).filter(x => x.endsWith('.json'))) for (const mv of JSON.parse(fs.readFileSync(path.join(md, j), 'utf8'))) if (mv && mv.from) out.add(path.join(ALL, mv.from)); } catch (e) {}
  return out; })();
for (const s of SIBS) { const m = {}; for (const f of fs.readdirSync(s.dir).filter(f => /^\d\d[a-z]?_.*\.html$/.test(f)).sort()) {
  const p = path.join(s.dir, f); if (MOVED_FROM.has(p)) continue; const src = fs.readFileSync(p, 'utf8'); if (src.includes('consolidated-stub')) continue;
  m[f.split('_')[0]] = h1Of(src); } sibTitles[s.name] = m; }
const SIB_RE = new RegExp((PLAN.siblings || []).map(s => s.name + '|' + s.dir.split('/')[0]).join('|') || '^$');
function sibOf(pre) { for (const k of Object.keys(sibTitles).sort((a, b) => b.length - a.length)) if (pre.includes(k)) return k; return null; }

console.log(`verify: ${files.length} file(s) present of ${TOTAL} planned in ${PLAN.dir}${structureOnly ? ' [structure-only]' : ''}`);

for (const f of files) {
  const t = fs.readFileSync(path.join(DIR, f), 'utf8');
  const n = PLAN.lessons.findIndex(l => l.slug + '.html' === f);
  if (n < 0) { E(f, 'not in plan (no lessons.json entry with this slug)'); continue; }
  const body = stripComments(stripScripts(t));
  const size = Buffer.byteLength(t);
  if (size < 18000 || size > 56000) W(f, `size ${Math.round(size / 1024)} KB (aim 22–48 KB)`);

  // 1. tag balance
  for (const tag of ['div', 'p', 'strong', 'em', 'span', 'a', 'table', 'thead', 'tbody', 'tr', 'td', 'th', 'ul', 'ol', 'li', 'section', 'details', 'summary', 'main', 'footer', 'header', 'h2', 'h3', 'b', 'code', 'label', 'button', 'select', 'sub', 'sup']) {
    const open = (body.match(new RegExp(`<${tag}(\\s[^>]*)?>`, 'g')) || []).length;
    const close = (body.match(new RegExp(`</${tag}\\s*>`, 'g')) || []).length;
    if (open !== close) E(f, `<${tag}> open ${open} vs close ${close}`);
  }
  if (/<\/\w+\s+>/.test(body)) E(f, 'closing tag with trailing space (e.g. </strong >)');
  for (const m of body.matchAll(/<div class="callout[^"]*">([\s\S]*?)<\/div>\s*$/gm)) { /* noop: balance check above is authoritative */ }
  if (/class=“|“>/.test(body)) E(f, 'curly quote inside an HTML attribute');
  // 2. exactly one widget / canvas
  const widgets = (body.match(/class="widget[\s"]/g) || []).length;
  if (widgets !== 1) E(f, `widget count ${widgets} (want 1)`);
  const canv = (body.match(/<canvas\b/g) || []).length;
  if (canv !== 1) E(f, `canvas count ${canv} (want 1)`);
  // 3. chrome
  const pill = t.match(/<span class="step-pill">([^<]*)<\/span>/);
  const want = `第 ${n + 1} 课 / 共 ${TOTAL} 课`;
  if (!pill) E(f, 'no step-pill'); else if (pill[1].trim() !== want) E(f, `step-pill "${pill[1]}" want "${want}"`);
  const tt = t.match(/<title>([^<]*)<\/title>/);
  const wantTitle = `${NUM(n)} · ${H1(n)} | ${PLAN.series}`;
  if (!tt || tt[1] !== wantTitle) E(f, `<title> "${tt && tt[1]}" want "${wantTitle}"`);
  if (!t.includes(`<span class="crumb">${NUM(n)}</span>`)) E(f, 'crumb number missing/mismatch');
  if (h1Of(t) !== H1(n)) E(f, `h1 "${h1Of(t)}" want "${H1(n)}"`);
  const kick = t.match(/<p class="kicker">([^<]*)<\/p>/);
  if (!kick || kick[1] !== partOf(n)) E(f, `kicker "${kick && kick[1]}" want "${partOf(n)}"`);
  // 4. chain strip
  const ch = body.match(/<div class="chain">([\s\S]*?)<\/div>/g) || [];
  if (ch.length !== 1) E(f, `chain count ${ch.length} (want 1)`);
  else {
    const spans = [...ch[0].matchAll(/<span( class="this")?><b>([^<]*)<\/b>([\s\S]*?)<\/span>/g)];
    if (spans.length !== 3) E(f, `chain has ${spans.length} cells (want 3)`);
    else {
      const [L, M, R] = spans;
      if (L[2] !== '被什么逼出' || M[2] !== '本课' || R[2] !== '逼出下一课' || !M[1]) E(f, 'chain labels must be 被什么逼出 / 本课 (class="this") / 逼出下一课');
      if (plain(L[3]) !== batonIn(n)) E(f, `chain left ≠ baton in\n      got:  ${plain(L[3])}\n      want: ${batonIn(n)}`);
      const r = plain(R[3]);
      const wantR = n === TOTAL - 1 ? batonOut(n) : `${batonOut(n)} → ${NUM(n + 1)}`;
      if (r !== wantR) E(f, `chain right ≠ baton out\n      got:  ${r}\n      want: ${wantR}`);
    }
  }
  // 5. sections
  const txt = textOnly(t);
  const misc = body.match(/<h2>常见误解<\/h2>\s*<ul class="prompt-list">([\s\S]*?)<\/ul>/);
  if (!misc) E(f, 'missing <h2>常见误解</h2> + ul.prompt-list'); else { const k = (misc[1].match(/<li>/g) || []).length; if (k < 4 || k > 6) E(f, `常见误解 has ${k} items (want 4–6)`); }
  if (!/class="label">一句话带走/.test(body)) E(f, 'missing 一句话带走 callout');
  if (!/class="label">本课路线/.test(body)) E(f, 'missing 本课路线 callout');
  if (!/class="subtitle"/.test(body)) E(f, 'missing subtitle');
  if (!/class="label">回到主线/.test(body)) E(f, 'missing 回到主线 callout');
  if (!/<div class="callout warn"><div class="label">模型的边界<\/div>/.test(body)) E(f, 'missing callout warn 模型的边界 (BIBLE §0.B4)');
  if (!/<div class="callout source-note"><div class="label">出处小注<\/div>/.test(body)) E(f, 'missing callout source-note 出处小注');
  // 5b. taste-specific: 描述，不是规定 callout, self-check, order, evidence badges, red-line word lists, no images
  { const lens = (body.match(/<div class="callout lens"><div class="label">描述，不是规定<\/div>/g) || []).length;
    if (lens !== 1) E(f, `描述，不是规定 callout count ${lens} (want exactly 1: <div class="callout lens"><div class="label">描述，不是规定</div>…</div>)`);
    const iL = body.indexOf('<div class="callout lens">'), iR = body.indexOf('class="label">本课路线'), iB = body.indexOf('<div class="callout warn"><div class="label">模型的边界');
    if (lens === 1 && ((iR >= 0 && iL < iR) || (iB >= 0 && iL > iB))) E(f, '描述，不是规定 callout must sit after 本课路线 and before 模型的边界'); }
  { const sc = [...body.matchAll(/<section class="self-check">([\s\S]*?)<\/section>/g)];
    if (sc.length !== 1) E(f, `self-check section count ${sc.length} (want exactly 1 <section class="self-check">)`);
    else {
      const inner = sc[0][1];
      if (!/^\s*<h2>自测<\/h2>/.test(inner)) E(f, 'self-check must open with <h2>自测</h2>');
      const det = [...inner.matchAll(/<details>\s*<summary>([\s\S]*?)<\/summary>([\s\S]*?)<\/details>/g)];
      const dcount = (inner.match(/<details\b/g) || []).length;
      if (dcount < 2 || dcount > 3) E(f, `self-check has ${dcount} <details> (want 2–3)`);
      if (det.length !== dcount) E(f, 'every self-check <details> must be <details><summary>question</summary><p>answer</p></details>');
      for (const d of det) { if (!plain(d[1])) E(f, 'self-check: empty <summary>'); if (!/<p>[\s\S]*?\S[\s\S]*?<\/p>/.test(d[2])) E(f, 'self-check: answer must be in a <p>'); }
      const iSC = body.indexOf('<section class="self-check">');
      const iTake = body.indexOf('class="label">一句话带走');
      const iNext = body.indexOf('<div class="callout"><div class="label">下一步</div>');
      const iFoot = body.indexOf('<footer class="lesson-nav">');
      const iMisc = body.indexOf('<h2>常见误解</h2>');
      if (iMisc >= 0 && iSC < iMisc) E(f, 'self-check must come after 常见误解');
      if (iTake >= 0 && iSC < iTake) E(f, 'self-check must come after 一句话带走');
      if (n !== TOTAL - 1) { if (iNext >= 0 && iSC > iNext) E(f, 'self-check must come before the 下一步 callout'); }
      else if (iFoot >= 0 && iSC > iFoot) E(f, 'self-check must come before the footer');
      if (n !== TOTAL - 1 && iNext >= 0 && body.slice(iSC, iNext).replace(/<section class="self-check">[\s\S]*?<\/section>/, '').trim()) W(f, 'something sits between 自测 and 下一步 (want them adjacent)');
    } }
  { const ev = [...body.matchAll(/<span class="ev ev-([a-z])"([^>]*)>([^<]*)<\/span>/g)];
    for (const m of ev) {
      if (!/^[abcd]$/.test(m[1])) E(f, `evidence badge grade ev-${m[1]} (want a|b|c|d)`);
      if (!/data-k="[^"]+"/.test(m[2])) E(f, 'evidence badge without data-k');
      if (m[3].trim() !== m[1].toUpperCase()) E(f, `evidence badge text "${m[3]}" ≠ grade ${m[1].toUpperCase()}`);
    }
    const loose = (body.match(/class="ev[ "]/g) || []).length;
    if (loose !== ev.length) E(f, `malformed evidence badge(s): ${loose - ev.length}`);
    if (PLAN.evidence_lessons && PLAN.evidence_lessons.includes(n) && ev.length === 0) W(f, 'evidence lesson with no evidence badge (every named study needs <span class="ev ev-x" data-k="…">X</span>)');
  }
  if (/<img\b|<image\b|<svg\b/i.test(body)) E(f, 'no images/SVG (house rule: one <canvas> only; abstract marks, no faces, products, logos or artworks)');
  { // narrator voice = text outside 「」《》“” quotes and outside the .chain strip (batons may voice a view the lesson then examines)
    const narr = textOnly(t.replace(/<div class="chain">[\s\S]*?<\/div>/, '')).replace(/「[^」]*」/g, '').replace(/《[^》]*》/g, '').replace(/“[^”]*”/g, '');
    const near = (w, re) => { let i = -1; while ((i = narr.indexOf(w, i + 1)) >= 0) { const c = narr.slice(Math.max(0, i - 60), i + w.length + 60); if (!re.test(c)) return true; } return false; };
    // §0.A1 snobbery: slurs about people's taste, class or region — never in the narrator voice
    for (const w of ['土包子', '乡巴佬', '暴发户', '屌丝', '没文化', '没品位', '没品味', '低级趣味', '下里巴人', '土鳖', '俗不可耐', '品味低下', '品位低下'])
      if (narr.includes(w)) E(f, `red line (snobbery): 「${w}」 in narrator voice (BIBLE §0.A1)`);
    // judgement words about a taste or the people who hold it: the reviewer decides (fine about a STUDY's label only if attributed)
    for (const w of ['低俗', '庸俗', '俗气', '土气', '高级感', '品味差', '品位差', '没眼光', '不懂行', '外行才', '真正懂的人', '鄙视链', '高雅', '粗俗', '格调'])
      if (narr.includes(w)) W(f, `snobbery check: 「${w}」 in narrator voice — describe, never rank people or tastes (BIBLE §0.A1)`);
    // §0.A2 relativism as the narrator's conclusion
    for (const w of ['全是主观', '都是主观', '纯属主观', '完全主观', '全凭主观', '没有高下', '没有好坏之分', '无所谓好坏', '谈不上好坏', '萝卜青菜各有所爱'])
      if (narr.includes(w)) W(f, `relativism check: 「${w}」 in narrator voice — the track separates layers; it never ends at 'it is all subjective' (BIBLE §0.A2)`);
    // §0.A3 preference is never called wrong
    for (const w of ['喜欢错了', '错误的喜好', '错误的口味', '品味不对', '品位不对', '口味有问题', '不配喜欢'])
      if (narr.includes(w)) W(f, `red line check: 「${w}」 — a preference is never wrong; only claims at the 能分辨 / 好 layers can be (BIBLE §0.A3)`);
    // §0.A4 实然 vs 应然: never tell the reader what to like
    for (const w of ['你应该喜欢', '应该更喜欢', '你该喜欢', '值得一喝', '值得一尝', '必须尝尝', '一定要试试', '才是真正的好', '才配叫'])
      if (narr.includes(w)) W(f, `应然 check: 「${w}」 — the track describes how judgement works, never what to like (BIBLE §0.A4)`);
    // §0.A5 no brand promotion, no shopping advice
    for (const w of ['推荐购买', '值得买', '值得入手', '性价比', '种草', '闭眼买', '买这款', '选购', '购买建议', '哪家好', '®', '™'])
      if (narr.includes(w)) W(f, `shopping/brand check: 「${w}」 — no product advice; brands only where a FACTS study used them (BIBLE §0.A5)`);
    // §0.A6 alcohol: perception material only, never encouragement
    for (const w of ['干杯', '多喝点', '喝一杯', '来一杯', '微醺', '劝酒', '酒量', '小酌', '畅饮', '一醉'])
      if (narr.includes(w)) W(f, `alcohol check: 「${w}」 — wine appears only as study material; prefer non-alcoholic examples (BIBLE §0.A6)`);
    // researchers' value labels ('bad art', 'kitsch') must be attributed to the researchers
    for (const w of ['坏艺术', '坏画', '烂画', '媚俗'])
      if (near(w, /研究者|作者|评论|所谓|称为|标签|选了/)) W(f, `attribution check: 「${w}」 without 研究者/评论界 nearby — it is the researchers' label, not a fact (BIBLE §0.A1)`);
    // a COULD NOT VERIFY trap list (banned facts that writers reach for from memory)
    for (const [w, why] of [['一万小时', 'ten-thousand-hours (psychology 12 owns it, D)'], ['10000 小时', 'ten-thousand-hours'], ['10,000 小时', 'ten-thousand-hours'], ['九成研究', 'Chmiel & Schubert: never "nearly 90% confirmed"'], ['近九成', 'Chmiel & Schubert: never "nearly 90% confirmed"'], ['84% 的金奖', 'Hodgson 2009 84% is media-only (COULD NOT VERIFY)'], ['八成四', 'Hodgson 2009 84% is media-only'], ['1.618', 'golden-ratio decimals: only as the myth being examined'], ['57 名', 'Brochet label-swap headcount is unverified'], ['388 名', 'Lee et al. 388 is newspaper-only'], ['388 人', 'Lee et al. 388 is newspaper-only'], ['r = 0.26', 'Bornstein r is Wikipedia-only'], ['208 个', 'Bornstein 208 is Wikipedia-only']])
      if (narr.includes(w)) W(f, `FACTS trap: 「${w}」 — ${why}; check FACTS before keeping it (BIBLE §0.B1)`);
    // real faces / groups: no ranking of groups
    for (const w of ['哪个民族最美', '哪个种族', '人种', '最美的民族', '更漂亮的人种'])
      if (narr.includes(w)) E(f, `red line: 「${w}」 — never rank groups of people (BIBLE §0.A8)`);
  }
  { const pr = txt.replace(/其他|他人|他国|他乡|他者|利他|他方|他律|他用|吉他|他山|他杀|排他|他处|他法|他物|他日|他途|自他|他信/g, '');
    const hits = (pr.match(/[他她]/g) || []).length;
    if (hits) { const i = pr.search(/[他她]/); E(f, `gendered pronoun 他/她 ×${hits} (house rule: pronoun-neutral) near「${pr.slice(Math.max(0, i - 12), i + 8).replace(/\s+/g, ' ')}」`); } }
  if (n !== TOTAL - 1) {
    const nx = body.match(/<div class="callout"><div class="label">下一步<\/div>([\s\S]*?)<\/div>/);
    if (!nx) E(f, 'missing 下一步 callout');
    else {
      const p = plain(nx[1]);
      if (!p.startsWith(batonOut(n))) E(f, '下一步 must start with the exit baton verbatim');
      if (!p.includes(`第 ${NUM(n + 1)} 课《${H1(n + 1)}》`)) E(f, `下一步 must name 第 ${NUM(n + 1)} 课《${H1(n + 1)}》`);
    }
  }
  if (!t.includes('<!-- reviewed:v1 -->')) W(f, 'missing reviewed:v1 marker');
  // 6. footer nav
  const foot = t.match(/<footer class="lesson-nav">([\s\S]*?)<\/footer>/);
  if (!foot) E(f, 'no footer.lesson-nav');
  else {
    const hrefs = [...foot[1].matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    const ttls = [...foot[1].matchAll(/class="ttl">([^<]*)</g)].map(m => m[1]);
    const prev = n === 0 ? 'index.html' : FILE(n - 1), next = n === TOTAL - 1 ? 'index.html' : FILE(n + 1);
    if (hrefs[0] !== prev) E(f, `footer prev ${hrefs[0]} want ${prev}`);
    if (hrefs[1] !== next) E(f, `footer next ${hrefs[1]} want ${next}`);
    const wantPrevT = n === 0 ? '← 课程总览' : `${NUM(n - 1)} · ${H1(n - 1)}`;
    const wantNextT = n === TOTAL - 1 ? '回到课程总览 →' : `${NUM(n + 1)} · ${H1(n + 1)}`;
    if (ttls[0] !== wantPrevT) E(f, `footer prev label "${ttls[0]}" want "${wantPrevT}"`);
    if (ttls[1] !== wantNextT) E(f, `footer next label "${ttls[1]}" want "${wantNextT}"`);
  }
  // 7. local hrefs resolve (planned-but-missing lesson files are a warning)
  const plannedFiles = new Set(PLAN.lessons.map(l => l.slug + '.html'));
  for (const m of t.matchAll(/href="([^"#:]+)(#[^"]*)?"/g)) {
    const p = path.resolve(DIR, m[1]);
    if (fs.existsSync(p)) continue;
    if (plannedFiles.has(m[1])) W(f, `href ${m[1]} planned but not written yet`); else E(f, `dangling href ${m[1]}`);
  }
  // 8. LaTeX leaks, ASCII quotes in prose, gendered pronouns
  if (/\\(text|texttt|frac|sqrt|cdot|times|to)\b|\$\$/.test(txt)) E(f, 'LaTeX-style escape in prose');
  if (/[他她]们?的?(?:认为|说|发现)/.test(txt) && false) W(f, 'pronoun');
  // 9. xref: 第 NN 课《title》
  for (const m of txt.matchAll(/第\s*(\d{1,2}b?)\s*课\s*《([^》]+)》/g)) {
    const num = numKey(m[1]), ttl = m[2];
    const pre = txt.slice(Math.max(0, m.index - 24), m.index);
    const sib = sibOf(pre);
    if (sib) {
      const st = sibTitles[sib];
      if (!st[num]) E(f, `xref 《${sib}》第${m[1]}课 → no such file`);
      else if (head(ttl) !== head(st[num])) E(f, `xref 《${sib}》第${m[1]}课《${ttl}》 but that file is 《${st[num]}》`);
      continue;
    }
    if (!titles[num]) { E(f, `xref 第${m[1]}课 → no such lesson`); continue; }
    if (ttl !== titles[num]) {
      const hit = Object.entries(titles).find(([k, v]) => head(v) === head(ttl));
      E(f, `xref 第${m[1]}课《${ttl}》 but lesson ${num} is 《${titles[num]}》${hit ? ` (title is lesson ${hit[0]})` : ''}`);
    }
  }
  for (const m of txt.matchAll(/第\s*(\d{1,2}b?)\s*课(?!\s*\/\s*共)/g)) {
    const pre = txt.slice(Math.max(0, m.index - 24), m.index);
    if (SIB_RE.test(pre)) continue;
    if (!titles[numKey(m[1])]) E(f, `bare ref 第${m[1]}课 is not a lesson number of this series`);
    if (m[1].length === 1) W(f, `ref 第${m[1]}课 should be two digits (第 0${m[1]} 课)`);
  }
  // 10. random/date in scripts; widget ids prefixed
  for (const s of t.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
    const code = s[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
    if (/Math\.random|new Date|Date\.now/.test(code)) E(f, 'Math.random/Date in widget code');
  }
  const pre = `w${NUM(n)}-`;
  for (const m of body.matchAll(/\bid="([^"]+)"/g)) if (!m[1].startsWith(pre)) E(f, `id "${m[1]}" lacks prefix ${pre}`);

  // 11. headless widget run (child process)
  if (!structureOnly) {
    const r = cp.spawnSync(process.execPath, ['--max-old-space-size=256', __filename, '--child', path.join(DIR, f)], { encoding: 'utf8', timeout: 30000 });
    if (r.error) E(f, `widget run: ${r.error.code || r.error.message}`);
    else if (r.status !== 0) E(f, `widget run exit ${r.status} ${r.signal || ''}: ${(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' | ')}`);
    else for (const line of r.stdout.trim().split('\n')) {
      if (line.startsWith('ERR ')) E(f, line.slice(4));
      else if (line.startsWith('WARN ')) W(f, line.slice(5));
      else if (line.startsWith('OK ')) console.log(`  ✓ ${f}: ${line.slice(3)}`);
    }
  }
}
console.log(`\nverify done: files=${files.length} errors=${errors} warnings=${warns}`);
process.exitCode = errors ? 1 : 0;

// ───────────────────────── child: run one file's widget headless ─────────────────────────
function runChild(file) {
  const vm = require('vm');
  const html = fs.readFileSync(file, 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  // parse elements with ids / classes
  const elems = [];
  for (const m of html.matchAll(/<(\w+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>/g)) {
    const tag = m[1].toLowerCase(); const attrs = {};
    for (const a of m[2].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = a[2] === undefined ? '' : a[2];
    elems.push({ tag, attrs });
  }
  const writes = [];
  const handlers = [];
  let rafQ = [], timerQ = [];
  function ctx2d() {
    const noop = () => {};
    const grad = { addColorStop: noop };
    const c = new Proxy({}, {
      get(o, k) {
        if (k in o) return o[k];
        if (k === 'measureText') return s => ({ width: String(s).length * 7, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
        if (k === 'createLinearGradient' || k === 'createRadialGradient' || k === 'createConicGradient' || k === 'createPattern') return () => grad;
        if (k === 'createImageData') return (w, h) => { w = Math.max(1, Math.min(4096, w | 0)); h = Math.max(1, Math.min(4096, h | 0)); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; };
        if (k === 'getImageData') return (x, y, w, h) => { w = Math.max(1, Math.min(4096, w | 0)); h = Math.max(1, Math.min(4096, h | 0)); return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; };
        if (k === 'getLineDash') return () => [];
        if (k === 'isPointInPath' || k === 'isPointInStroke') return () => false;
        if (k === 'getTransform') return () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 });
        if (k === 'canvas') return undefined;
        if (typeof k === 'symbol') return undefined;
        return noop;
      },
      set(o, k, v) { o[k] = v; return true; }
    });
    return c;
  }
  const byId = {};
  function mkEl(info) {
    const a = Object.assign({}, info ? info.attrs : {});
    const tag = info ? info.tag : 'div';
    const style = new Proxy({ setProperty() {}, removeProperty() {}, getPropertyValue() { return ''; } }, { get(o, k) { return k in o ? o[k] : ''; }, set(o, k, v) { o[k] = v; return true; } });
    const cls = new Set((a.class || '').split(/\s+/).filter(Boolean));
    const ds = {};
    for (const k in a) if (k.startsWith('data-')) ds[k.slice(5).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = a[k];
    let _ctx = null;
    const el = {
      tagName: tag.toUpperCase(), nodeName: tag.toUpperCase(), id: a.id || '', style, dataset: ds,
      value: a.value !== undefined ? a.value : (tag === 'select' ? (info && info.firstOption) || '' : ''),
      min: a.min || '0', max: a.max || '100', step: a.step || '1', type: a.type || '',
      checked: 'checked' in a, disabled: 'disabled' in a,
      width: 300, height: 150, clientWidth: 680, clientHeight: 340, offsetWidth: 680, offsetHeight: 340,
      children: [], childNodes: [], options: [], selectedIndex: 0,
      classList: { add: (...c) => c.forEach(x => cls.add(x)), remove: (...c) => c.forEach(x => cls.delete(x)), toggle: (c, f) => { const on = f === undefined ? !cls.has(c) : !!f; on ? cls.add(c) : cls.delete(c); return on; }, contains: c => cls.has(c), forEach: fn => cls.forEach(fn) },
      get className() { return [...cls].join(' '); }, set className(v) { cls.clear(); String(v).split(/\s+/).filter(Boolean).forEach(x => cls.add(x)); },
      getAttribute: k => (k in a ? a[k] : null), setAttribute: (k, v) => { a[k] = String(v); }, hasAttribute: k => k in a, removeAttribute: k => { delete a[k]; },
      addEventListener: (ev, fn) => handlers.push({ el, ev, fn }), removeEventListener() {},
      getContext: () => (_ctx || (_ctx = ctx2d())),
      getBoundingClientRect: () => ({ left: 0, top: 0, right: 680, bottom: 340, width: 680, height: 340, x: 0, y: 0 }),
      appendChild: c => { el.children.push(c); return c; }, insertBefore: c => c, removeChild: c => c, remove() {}, replaceChildren() {}, append() {}, prepend() {},
      insertAdjacentHTML() {}, focus() {}, blur() {}, click() { handlers.filter(h => h.el === el && h.ev === 'click').forEach(h => h.fn({ target: el, currentTarget: el, preventDefault() {}, stopPropagation() {} })); },
      querySelector: () => mkEl(null), querySelectorAll: () => [], closest: () => mkEl(null), contains: () => false,
      setPointerCapture() {}, releasePointerCapture() {},
      parentNode: null, parentElement: null,
      toDataURL: () => 'data:,',
      [Symbol.toPrimitive]: h => (h === 'number' ? 0 : '[el]'),
    };
    el.parentNode = el.parentElement = { clientWidth: 680, clientHeight: 340, offsetWidth: 680, getBoundingClientRect: el.getBoundingClientRect, appendChild: c => c, insertBefore: c => c, removeChild: c => c, style, classList: el.classList, querySelector: () => mkEl(null), querySelectorAll: () => [] };
    let _t = '', _h = '';
    Object.defineProperty(el, 'textContent', { get: () => _t, set: v => { _t = String(v); writes.push({ id: el.id, v: _t }); } });
    Object.defineProperty(el, 'innerText', { get: () => _t, set: v => { _t = String(v); writes.push({ id: el.id, v: _t }); } });
    Object.defineProperty(el, 'innerHTML', { get: () => _h, set: v => { _h = String(v); writes.push({ id: el.id, v: _h.replace(/<[^>]+>/g, '') }); } });
    return el;
  }
  // select default = first option value
  for (let i = 0; i < elems.length; i++) if (elems[i].tag === 'select') {
    for (let j = i + 1; j < elems.length && elems[j].tag !== 'select'; j++) if (elems[j].tag === 'option') { const sel = elems[j].attrs; if (elems[i].firstOption === undefined || 'selected' in sel) elems[i].firstOption = sel.value !== undefined ? sel.value : ''; }
  }
  for (const e of elems) if (e.attrs.id) byId[e.attrs.id] = mkEl(e);
  const missing = new Set();
  const document = {
    getElementById: id => { if (!byId[id]) { missing.add(id); byId[id] = mkEl(null); } return byId[id]; },
    querySelector: sel => { const m = sel.match(/#([\w-]+)/); if (m && byId[m[1]]) return byId[m[1]]; return mkEl(null); },
    querySelectorAll: sel => {
      const last = sel.trim().split(/\s+/).pop();
      const m = last.match(/^(\w+)?(?:\.([\w-]+))?(?:\[([\w-]+)(?:="?([^"\]]*)"?)?\])?$/);
      if (!m) return [];
      const out = [];
      for (const e of elems) {
        if (m[1] && e.tag !== m[1].toLowerCase()) continue;
        if (m[2] && !(e.attrs.class || '').split(/\s+/).includes(m[2])) continue;
        if (m[3] && !(m[3] in e.attrs)) continue;
        if (m[4] && e.attrs[m[3]] !== m[4]) continue;
        out.push(e.attrs.id && byId[e.attrs.id] ? byId[e.attrs.id] : (e._el || (e._el = mkEl(e))));
      }
      return out;
    },
    createElement: tag => mkEl({ tag, attrs: {} }), createTextNode: s => ({ textContent: s }),
    addEventListener: (ev, fn) => handlers.push({ el: document, ev, fn }), readyState: 'complete',
    documentElement: mkEl(null), body: mkEl(null), fonts: { ready: Promise.resolve() },
  };
  const win = {
    devicePixelRatio: 2, innerWidth: 1024, innerHeight: 768,
    addEventListener: (ev, fn) => handlers.push({ el: win, ev, fn }), removeEventListener() {},
    requestAnimationFrame: fn => { rafQ.push(fn); return rafQ.length; }, cancelAnimationFrame() {},
    setTimeout: (fn, ms) => { if (typeof fn === 'function') timerQ.push(fn); return timerQ.length; }, clearTimeout() {},
    setInterval: (fn, ms) => { if (typeof fn === 'function') timerQ.push(fn); return timerQ.length; }, clearInterval() {},
    getComputedStyle: () => ({ getPropertyValue: () => '#888888', color: '#888888' }),
    matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }),
    ResizeObserver: class { observe() {} unobserve() {} disconnect() {} },
    IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} },
    performance: { now: () => 0 }, console, Math, JSON, Number, String, Array, Object, Promise, Set, Map, isFinite, isNaN, parseFloat, parseInt,
    Float32Array, Float64Array, Uint8ClampedArray, Int32Array, Uint8Array, Symbol, Error, RegExp, Boolean,
    navigator: { userAgent: 'node' }, location: { href: 'file:///x', hash: '' },
  };
  win.window = win; win.self = win; win.document = document; win.globalThis = win;
  const context = vm.createContext(win);
  function fire(el, ev, extra) {
    for (const h of handlers.filter(h => h.el === el && h.ev === ev)) h.fn(Object.assign({ target: el, currentTarget: el, preventDefault() {}, stopPropagation() {}, clientX: 200, clientY: 100, offsetX: 200, offsetY: 100, touches: [{ clientX: 200, clientY: 100 }], key: 'ArrowRight' }, extra || {}));
  }
  function drain() {
    for (let i = 0; i < 60 && rafQ.length; i++) { const q = rafQ; rafQ = []; q.forEach(fn => fn(i * 16)); }
    rafQ = [];
    for (let i = 0; i < 30 && timerQ.length; i++) { const q = timerQ; timerQ = []; q.forEach(fn => fn()); }
    timerQ = [];
  }
  let step = 'load';
  try {
    for (const s of scripts) vm.runInContext(s, context, { timeout: 5000 });
    step = 'DOMContentLoaded/load';
    fire(document, 'DOMContentLoaded'); fire(win, 'load'); fire(win, 'resize');
    drain();
    // exercise every control
    const ctrls = Object.values(byId);
    let exercised = 0;
    for (const el of ctrls) {
      const tag = el.tagName.toLowerCase();
      if (tag === 'input' && (el.type === 'range' || el.type === 'number')) {
        const def = el.value;
        for (const v of [el.min, el.max, def]) { step = `#${el.id}=${v}`; el.value = String(v); fire(el, 'input'); fire(el, 'change'); drain(); }
        exercised++;
      } else if (tag === 'input' && (el.type === 'checkbox' || el.type === 'radio')) {
        for (const c of [!el.checked, el.checked]) { step = `#${el.id} checked=${c}`; el.checked = c; fire(el, 'change'); fire(el, 'input'); fire(el, 'click'); drain(); }
        exercised++;
      } else if (tag === 'button') {
        step = `click #${el.id}`; fire(el, 'click'); drain(); fire(el, 'click'); drain(); exercised++;
      } else if (tag === 'select') {
        step = `select #${el.id}`; fire(el, 'change'); drain(); exercised++;
      } else if (tag === 'canvas') {
        for (const ev of ['pointerdown', 'mousedown', 'click', 'pointermove', 'mousemove', 'pointerup', 'mouseup', 'touchstart']) { step = `${ev} #${el.id}`; fire(el, ev); }
        drain();
      }
    }
    // class-selected buttons without ids
    for (const h of handlers.filter(h => h.el && h.el.tagName === 'BUTTON' && !h.el.id)) { step = 'click anon button'; h.fn({ target: h.el, currentTarget: h.el, preventDefault() {}, stopPropagation() {} }); drain(); exercised++; }
    const bad = writes.filter(w => /NaN|Infinity|undefined|\[object/.test(w.v));
    if (bad.length) console.log(`ERR bad KPI text: ${[...new Set(bad.map(b => `#${b.id}="${b.v.slice(0, 40)}"`))].slice(0, 4).join(', ')}`);
    if (missing.size) console.log(`WARN getElementById for ids not in HTML: ${[...missing].slice(0, 6).join(', ')}`);
    console.log(`OK widget ran (${scripts.length} script, ${handlers.length} handlers, ${exercised} controls exercised, ${writes.length} text writes)`);
  } catch (e) {
    console.log(`ERR widget threw during ${step}: ${e && e.message ? e.message : e}`);
  }
  process.exit(0);
}
