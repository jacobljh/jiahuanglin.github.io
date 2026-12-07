#!/usr/bin/env node
/* verify_vision.js — structure + bilingual + chain + widget gate for the rewritten vision tracks.
 *   node tools/vision_qa/verify_vision.js cv [NN ...]      (all_lessons/computer_vision by default)
 *   node tools/vision_qa/verify_vision.js 3d [NN ...]      (all_lessons/computer_vision_3d by default)
 *   --dir <name>  check another directory under all_lessons (e.g. after the swap: --dir computer_vision)
 *   --quiet       print only errors and the verdict
 * Light check: no lock needed.
 */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..');
let args = process.argv.slice(2);
const SERIES = {
  cv: { json: 'lessons_cv.json', dir: 'computer_vision', title: 'Computer Vision, from the packing line up', checks: 'checks_cv' },
  '3d': { json: 'lessons_3d.json', dir: 'computer_vision_3d', title: '3D Vision, from the warehouse floor', checks: 'checks_3d' }
};
const key = args.shift();
if (!SERIES[key]) { console.log('usage: verify_vision.js cv|3d [--dir name] [--quiet] [NN ...]'); process.exit(2); }
const S = SERIES[key];
let dirName = S.dir, quiet = false;
const di = args.indexOf('--dir'); if (di >= 0) { dirName = args[di + 1]; args.splice(di, 2); }
const qi = args.indexOf('--quiet'); if (qi >= 0) { quiet = true; args.splice(qi, 1); }
const only = args;
const DIR = path.join(ROOT, 'all_lessons', dirName);
const L = JSON.parse(fs.readFileSync(path.join(__dirname, S.json), 'utf8'));
const N = L.length;
let errors = 0, warns = 0;
function err(f, m) { errors++; console.log('  ERR  ' + f + ': ' + m); }
function warn(f, m) { warns++; if (!quiet) console.log('  warn ' + f + ': ' + m); }
function count(s, re) { return (s.match(re) || []).length; }
function strip(html) { return html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''); }
function text(s) { return s.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); }
function norm(s) { return s.replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim(); }
const CJK = /[一-鿿]/;

L.forEach(function (Ls, idx) {
  const num = String(idx + 1).padStart(2, '0');
  if (only.length && only.indexOf(num) < 0) return;
  const f = Ls.file, file = path.join(DIR, f);
  if (!fs.existsSync(file)) { err(f, 'missing'); return; }
  const html = fs.readFileSync(file, 'utf8'), body = strip(html), plain = norm(text(body));
  const kb = Buffer.byteLength(html) / 1024;
  if (kb < 28) warn(f, 'short: ' + kb.toFixed(1) + ' KB (bilingual target 35–75)');
  if (kb > 85) warn(f, 'long: ' + kb.toFixed(1) + ' KB (bilingual target 35–75)');
  if (!html.includes('<link rel="stylesheet" href="style.css">')) err(f, 'no style.css link');
  if (!html.includes('../../assets/theme.css')) err(f, 'no site theme link');
  if (html.indexOf('| ' + S.title + '</title>') < 0) err(f, 'title must end "| ' + S.title + '"');
  if (!new RegExp('step-pill">lesson ' + (idx + 1) + ' / ' + N + '<').test(html)) err(f, 'step-pill should read "lesson ' + (idx + 1) + ' / ' + N + '"');
  if (!/class="lang-toggle"/.test(html)) err(f, 'no .lang-toggle');
  if (!/var K='cvLang'/.test(html)) err(f, 'missing the cvLang toggle script (copy it verbatim from TEMPLATE.html)');
  // required blocks
  [['class="callout chain"', 'chain box'], ['class="subtitle en"', 'subtitle en'], ['class="subtitle zh"', 'subtitle zh'],
   ['table class="field en"', 'In the field table (en)'], ['table class="field zh"', 'In the field table (zh)'],
   ['class="callout rule"', 'rules-of-thumb callout'], ['dl class="glossary en"', 'glossary (en)'], ['dl class="glossary zh"', 'glossary (zh)'],
   ['details class="answer"', 'Check yourself answer'], ['>Where this points next<', 'Where this points next'], ['>Takeaway<', 'Takeaway'],
   ['>Interview prompts<', 'Interview prompts'], ['footer class="lesson-nav"', 'footer nav'], ['>By the end you can<', 'By the end you can']
  ].forEach(function (p) { if (!html.includes(p[0])) err(f, 'missing ' + p[1]); });
  if (count(body, /<h1 class="en">/g) !== 1 || count(body, /<h1 class="zh">/g) !== 1) err(f, 'needs one <h1 class="en"> and one <h1 class="zh">');
  if (count(body, /<h2>\d+ · /g) < 4) err(f, 'fewer than 4 numbered "<h2>N · " sections');
  if (count(html, /class="widget"/g) !== 1) err(f, 'needs exactly one .widget (has ' + count(html, /class="widget"/g) + ')');
  if (count(html, /<canvas/g) < 1) err(f, 'widget needs a <canvas>');
  if (!/<details><summary>Show the core JS<\/summary>/.test(html)) err(f, 'missing "Show the core JS" details');
  if (!/What to try|动手试试/.test(body)) err(f, 'missing "What to try" paragraph');
  ['en', 'zh'].forEach(function (lg) {
    const m = body.match(new RegExp('<ol class="prompt-list ' + lg + '">([\\s\\S]*?)</ol>'));
    if (!m) { err(f, 'missing <ol class="prompt-list ' + lg + '">'); return; }
    const n = count(m[1], /<li>/g); if (n < 6 || n > 8) err(f, 'interview prompts (' + lg + '): ' + n + ' (want 6–8)');
    const g = body.match(new RegExp('<dl class="glossary ' + lg + '">([\\s\\S]*?)</dl>'));
    if (g && count(g[1], /<dt>/g) < 5) warn(f, 'glossary (' + lg + ') has fewer than 5 terms');
    const t = body.match(new RegExp('<table class="field ' + lg + '">([\\s\\S]*?)</table>'));
    if (t && count(t[1], /<tr>/g) < 5) warn(f, 'In the field (' + lg + ') has fewer than 4 rows');
  });
  // batons, verbatim, both languages
  const prevForces = idx === 0 ? Ls.forcedBy : L[idx - 1].forces, prevForcesZh = idx === 0 ? Ls.forcedBy_zh : L[idx - 1].forces_zh;
  const chain = norm(text((html.match(/<div class="callout chain">[\s\S]*?\n<\/div>/) || [''])[0]));
  if (chain.indexOf(norm(prevForces)) < 0) err(f, 'chain box must quote the forced-by baton (EN) verbatim');
  if (chain.indexOf(norm(prevForcesZh)) < 0) err(f, 'chain box must quote the forced-by baton (ZH) verbatim');
  const tailIdx = body.indexOf('>Where this points next<');
  const tail = tailIdx >= 0 ? norm(text(body.slice(tailIdx))) : '';
  if (tail.indexOf(norm(Ls.forces)) < 0) err(f, '"Where this points next" must end on the forces baton (EN) verbatim');
  if (tail.indexOf(norm(Ls.forces_zh)) < 0) err(f, '"Where this points next" must end on the forces baton (ZH) verbatim');
  // en/zh pairing: every element whose class list contains en is immediately followed by one whose class list contains zh
  const toks = [];
  body.replace(/<([a-z0-9]+)\s[^>]*class="([^"]*)"/g, function (m, tag, cls, off) {
    const c = cls.split(/\s+/); if (c.indexOf('en') >= 0) toks.push({ l: 'en', tag: tag, off: off }); else if (c.indexOf('zh') >= 0) toks.push({ l: 'zh', tag: tag, off: off });
  });
  let orphans = 0;
  for (let i = 0; i < toks.length; i++) {
    if (toks[i].l === 'en') { if (!toks[i + 1] || toks[i + 1].l !== 'zh' || toks[i + 1].tag !== toks[i].tag) { orphans++; if (orphans <= 4) err(f, '.en <' + toks[i].tag + '> without a .zh twin right after it, near: ' + text(body.slice(toks[i].off, toks[i].off + 160)).slice(0, 90)); } else i++; }
    else { orphans++; if (orphans <= 4) err(f, '.zh <' + toks[i].tag + '> without a preceding .en twin, near: ' + text(body.slice(toks[i].off, toks[i].off + 160)).slice(0, 90)); }
  }
  // language sanity: CJK in .zh blocks, none in .en blocks
  let enCJK = 0, zhNoCJK = 0;
  body.replace(/<(p|li|td|dd|h1|h2|span|div|ul|ol|table|dl)\s[^>]*class="([^"]*\b(en|zh)\b[^"]*)"[^>]*>([\s\S]*?)<\/\1>/g, function (m, tag, cls, lg, inner) {
    const t = text(inner); if (t.length < 12) return;
    if (lg === 'en' && CJK.test(t)) enCJK++;
    if (lg === 'zh' && !CJK.test(t) && /[a-z]{4,}\s+[a-z]{3,}\s+[a-z]{3,}/i.test(t)) zhNoCJK++;
  });
  if (enCJK) warn(f, enCJK + ' .en block(s) contain Chinese characters');
  if (zhNoCJK) err(f, zhNoCJK + ' .zh block(s) look untranslated (English prose, no Chinese)');
  // tag balance
  ['div', 'p', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th', 'span', 'details', 'summary', 'strong', 'em', 'h2', 'h3', 'code', 'pre', 'dl', 'dt', 'dd', 'label', 'a'].forEach(function (t) {
    const o = count(body, new RegExp('<' + t + '(\\s[^>]*)?>', 'g')), c = count(body, new RegExp('</' + t + '>', 'g'));
    if (o !== c) err(f, '<' + t + '> open ' + o + ' / close ' + c);
  });
  if (/\\\(|\\\[|\$\$|\\frac|\\sum|\\mathbf/.test(body)) err(f, 'LaTeX leak');
  if (/TODO|FIXME|\bFACTS\b|\bBIBLE\b|WRITER_FLAGS|lessons_(cv|3d)\.json/.test(body)) err(f, 'leaked working vocabulary (TODO/FACTS/BIBLE/...)');
  if (/Vera Rubin|\bRubin\b/.test(body)) err(f, 'Vera Rubin is out of scope for the library');
  if (/\b(clearly|obviously|trivially)\b/i.test(plain)) warn(f, 'hand-wave word (clearly/obviously/trivially)');
  if (/\b(he|she|his|her|him)\b/.test(plain.replace(/\bhe(at|ight|ad|lp)\w*/gi, ''))) warn(f, 'gendered pronoun? house rule is they/them');
  // scripts: deterministic
  const scripts = (html.match(/<script>[\s\S]*?<\/script>/g) || []).join('\n').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  if (/Math\.random|new Date|Date\.now|performance\.now/.test(scripts)) err(f, 'non-deterministic script (Math.random / Date / performance.now)');
  // core JS lines must be real lines of the page script or a local engine
  const core = (html.match(/<summary>Show the core JS<\/summary>\s*<pre><code>([\s\S]*?)<\/code><\/pre>/) || [])[1];
  if (core) {
    let src = (html.match(/<script>[\s\S]*?<\/script>/g) || []).join('\n');
    (html.match(/<script src="([^"]+)"/g) || []).forEach(function (s) { const p = path.join(DIR, s.slice(13, -1)); if (fs.existsSync(p)) src += '\n' + fs.readFileSync(p, 'utf8'); });
    const srcN = src.replace(/\s+/g, ' ');
    const lines = core.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').split('\n').map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 14 && !/^\/\/|^\.\.\.|^…/.test(s); });
    const bad = lines.filter(function (s) { return srcN.indexOf(s.replace(/\s+/g, ' ')) < 0; });
    if (lines.length < 6) warn(f, 'core JS shows only ' + lines.length + ' substantive lines');
    if (bad.length > Math.max(1, lines.length * 0.2)) err(f, bad.length + '/' + lines.length + ' "core JS" lines are not in the page script or its engines, e.g. ' + bad[0].slice(0, 80));
  }
  // links
  (html.match(/href="([^"#]+)(#[^"]*)?"/g) || []).forEach(function (h) {
    const u = h.slice(6, -1).split('#')[0];
    if (!u || /^(https?:|mailto:)/.test(u)) return;
    if (!fs.existsSync(path.resolve(path.dirname(file), u))) err(f, 'broken link ' + u);
  });
  (html.match(/<script src="([^"]+)"/g) || []).forEach(function (s) { const u = s.slice(13, -1); if (!/^\.\.\/\.\.\/assets/.test(u) && !fs.existsSync(path.join(DIR, u))) err(f, 'missing script ' + u); });
  // prev / next
  const prev = idx === 0 ? 'index.html' : L[idx - 1].file, next = idx === N - 1 ? 'index.html' : L[idx + 1].file;
  const nav = (html.match(/<footer class="lesson-nav">[\s\S]*?<\/footer>/) || [''])[0];
  if (!nav.includes('href="' + prev + '"')) err(f, 'footer previous should link ' + prev);
  if (!nav.includes('href="' + next + '"')) err(f, 'footer next should link ' + next);
  // check script
  const chk = path.join(__dirname, S.checks, num + '.js');
  if (!fs.existsSync(chk)) err(f, 'no check script ' + path.relative(ROOT, chk));
  else { try { cp.execFileSync('node', [chk], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], cwd: ROOT }); } catch (e) { err(f, 'check script failed: ' + String(e.stderr || e.message).split('\n').slice(0, 3).join(' | ')); } }
});
// widget runtime under the DOM stub
const files = L.map(function (x, i) { return { x: x, num: String(i + 1).padStart(2, '0') }; })
  .filter(function (o) { return (!only.length || only.indexOf(o.num) >= 0) && fs.existsSync(path.join(DIR, o.x.file)); })
  .map(function (o) { return path.join(DIR, o.x.file); });
if (files.length) {
  try {
    const out = cp.execFileSync('node', [path.join(ROOT, 'tools/chain/dom_probe.js')].concat(files), { encoding: 'utf8' });
    out.split('\n').filter(function (l) { return /BAD|^\s+-/.test(l); }).forEach(function (l) { errors++; console.log('  ERR  ' + l.trim()); });
    if (!quiet) console.log('  ' + (out.split('\n').filter(function (l) { return /widget pages ran clean/.test(l); })[0] || ''));
  } catch (e) { errors++; console.log('  ERR  dom_probe failed:\n' + String(e.stdout || '').split('\n').slice(-15).join('\n') + (e.stderr || '')); }
}
console.log((errors ? 'FAIL' : 'PASS') + ' — ' + key + ' (' + dirName + '): ' + errors + ' errors, ' + warns + ' warnings');
process.exit(errors ? 1 : 0);
