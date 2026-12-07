#!/usr/bin/env node
/* verify_track.js — structure + widget gate for a forced-chain track built from a lessons.json.
 *   node tools/consolidate/verify_track.js <series dir under all_lessons> <lessons.json> "<Series title>" [NN ...]
 * Same checks as tools/moe_qa/verify_moe.js, parameterised.
 */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');
const ROOT = path.resolve(__dirname, '../..'), ARGS = process.argv.slice(2);
if (ARGS.length < 3) { console.log('usage: verify_track.js <dir> <lessons.json> <title> [NN ...]'); process.exit(2); }
const DIR = path.join(ROOT, 'all_lessons', ARGS[0]), TITLE = ARGS[2];
const LESSONS = JSON.parse(fs.readFileSync(path.resolve(ARGS[1]), 'utf8'));
const N = LESSONS.length;
const only = ARGS.slice(3);
let errors = 0, warns = 0;
function err(f, m) { errors++; console.log('  ERR  ' + f + ': ' + m); }
function warn(f, m) { warns++; console.log('  warn ' + f + ': ' + m); }
function strip(html) { return html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, ''); }
function count(s, re) { return (s.match(re) || []).length; }

LESSONS.forEach(function (L, idx) {
  const num = String(idx + 1).padStart(2, '0');
  if (only.length && only.indexOf(num) < 0) return;
  const file = path.join(DIR, L.file);
  if (!fs.existsSync(file)) { err(L.file, 'missing'); return; }
  const html = fs.readFileSync(file, 'utf8'), body = strip(html);
  const kb = Buffer.byteLength(html) / 1024;
  if (kb < 18) warn(L.file, 'short: ' + kb.toFixed(1) + ' KB');
  if (kb > 52) warn(L.file, 'long: ' + kb.toFixed(1) + ' KB');
  if (!html.includes('<link rel="stylesheet" href="style.css">')) err(L.file, 'no style.css link');
  const pill = new RegExp('step-pill">lesson ' + (idx + 1) + ' / ' + N + '<');
  if (!pill.test(html)) err(L.file, 'step-pill should read "lesson ' + (idx + 1) + ' / ' + N + '"');
  if (html.indexOf('| ' + TITLE + '</title>') < 0) err(L.file, 'title must end "| ' + TITLE + '"');
  ['class="subtitle"', 'class="chain"', '<div class="label">Linear position</div>', '<div class="label">The plan</div>',
   '<h2>Where this points next</h2>', '<div class="label">Takeaway</div>', '<h2>Interview prompts</h2>', 'class="prompt-list"',
   'footer class="lesson-nav"'].forEach(function (s) { if (!html.includes(s)) err(L.file, 'missing ' + s); });
  if (count(html, /class="widget"/g) !== 1) err(L.file, 'needs exactly one .widget (has ' + count(html, /class="widget"/g) + ')');
  if (count(html, /<canvas/g) < 1) err(L.file, 'widget needs a <canvas>');
  if (!/<details><summary>Show the core JS<\/summary>/.test(html)) err(L.file, 'missing "Show the core JS" details');
  const nPrompts = count(body.split('class="prompt-list"')[1] || '', /<li>/g);
  if (nPrompts < 6 || nPrompts > 8) err(L.file, 'interview prompts: ' + nPrompts + ' (want 6-8)');
  if (count(body, /<h2>\d+ · /g) < 3) err(L.file, 'fewer than 3 numbered "<h2>N · " sections');
  // tag balance
  ['div', 'p', 'ul', 'ol', 'li', 'table', 'tr', 'td', 'th', 'span', 'details', 'summary', 'strong', 'em', 'h2', 'h3', 'code', 'pre'].forEach(function (t) {
    const o = count(body, new RegExp('<' + t + '(\\s[^>]*)?>', 'g')), c = count(body, new RegExp('</' + t + '>', 'g'));
    if (o !== c) err(L.file, '<' + t + '> open ' + o + ' / close ' + c);
  });
  if (/<div class="callout[^"]*">[^\n]*<\/p>\s*$/m.test(body)) warn(L.file, 'callout closed with </p>?');
  if (/\\\(|\\\[|\$\$|\\frac|\\sum/.test(body)) err(L.file, 'LaTeX leak');
  if (/TODO|FIXME|FACTS [A-E]\d|BIBLE/.test(body)) err(L.file, 'leaked working vocabulary (TODO/FACTS/BIBLE)');
  if (/Vera Rubin|\bRubin\b/.test(body)) err(L.file, 'Vera Rubin is out of scope for the library');
  // scripts: no Math.random / Date
  const scripts = (html.match(/<script>[\s\S]*?<\/script>/g) || []).join('\n').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  if (/Math\.random|new Date|Date\.now/.test(scripts)) err(L.file, 'non-deterministic script (Math.random / Date)');
  // links
  (html.match(/href="([^"#]+)"/g) || []).forEach(function (h) {
    const u = h.slice(6, -1);
    if (/^https?:/.test(u)) return;
    if (!fs.existsSync(path.resolve(path.dirname(file), u))) err(L.file, 'broken link ' + u);
  });
  // prev / next
  const prev = idx === 0 ? 'index.html' : LESSONS[idx - 1].file, next = idx === N - 1 ? 'index.html' : LESSONS[idx + 1].file;
  const nav = (html.match(/<footer class="lesson-nav">[\s\S]*?<\/footer>/) || [''])[0];
  if (!nav.includes('href="' + prev + '"')) err(L.file, 'footer prev should link ' + prev);
  if (!nav.includes('href="' + next + '"')) err(L.file, 'footer next should link ' + next);
  // chain seam text must match lessons.json
  const ch = (html.match(/<div class="chain">[\s\S]*?<\/div>/) || [''])[0];
  if (L.forcedBy && !ch.includes(L.forcedBy.slice(0, 40))) warn(L.file, 'chain "forced by" differs from lessons.json');
});
// widget runtime
const files = LESSONS.map(function (L, i) { return { L: L, num: String(i + 1).padStart(2, '0') }; })
  .filter(function (x) { return (!only.length || only.indexOf(x.num) >= 0) && fs.existsSync(path.join(DIR, x.L.file)); })
  .map(function (x) { return path.join(DIR, x.L.file); });
if (files.length) {
  try {
    const out = cp.execFileSync('node', [path.join(ROOT, 'tools/chain/dom_probe.js')].concat(files), { encoding: 'utf8' });
    out.split('\n').filter(function (l) { return /BAD|^\s+-/.test(l); }).forEach(function (l) { errors++; console.log('  ERR  ' + l.trim()); });
    console.log(out.split('\n').filter(function (l) { return /widget pages ran clean/.test(l); })[0] || '');
  } catch (e) { errors++; console.log('  ERR  dom_probe failed:\n' + (e.stdout || '') + (e.stderr || '')); }
}
console.log((errors ? 'FAIL' : 'PASS') + ' — ' + errors + ' errors, ' + warns + ' warnings');
process.exit(errors ? 1 : 0);
