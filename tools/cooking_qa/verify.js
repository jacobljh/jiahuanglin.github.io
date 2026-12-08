#!/usr/bin/env node
// verify.js — structural + headless-widget verifier for the cooking lesson series
// usage: node tools/cooking_qa/verify.js [--structure-only] [--staged] [--dir DIR] [files...]
//   default dir = all_lessons/cooking/lessons (《烹饪的逻辑》); pass --dir all_lessons/cooking_play/lessons for 《从零学会做饭》
//   default files = all NN_*.html in DIR
// Each widget runs in its OWN child process (isolates OOM / infinite loops).
'use strict';
const fs = require('fs');
const path = require('path');
const cp = require('child_process');

const args = process.argv.slice(2);
if (args[0] === '--child') { runChild(args[1]); return; }

const ALL = path.resolve(__dirname, '../../all_lessons');
let DIR = path.join(ALL, 'cooking/lessons');
let structureOnly = false, staged = false;
const only = [];
// sibling series: refs like 《烹饪的逻辑》第 06 课《…》 are checked against the sibling's own titles
const SIBS = [
  { name: '烹饪的逻辑', dir: path.join(ALL, 'cooking/lessons') },
  { name: '从零学会做饭', dir: path.join(ALL, 'cooking_play/lessons') },
  { name: '酒的逻辑', dir: path.join(ALL, 'drinks/lessons') },
  { name: '金融的逻辑', dir: path.join(ALL, 'finance/lessons') },
  { name: '品味的逻辑', dir: path.join(ALL, 'taste/lessons') },
];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--structure-only') structureOnly = true;
  else if (args[i] === '--staged') staged = true;
  else if (args[i] === '--dir') DIR = args[++i];
  else only.push(path.basename(args[i]));
}

const all = fs.readdirSync(DIR).filter(f => /^\d\d_.*\.html$/.test(f)).sort();
const files = only.length ? all.filter(f => only.includes(f)) : all;
const TOTAL = all.length;
let errors = 0, warns = 0;
const E = (f, m) => { errors++; console.log(`  ✗ ${f}: ${m}`); };
const W = (f, m) => { warns++; console.log(`  ! ${f}: ${m}`); };

function stripScripts(t) { return t.replace(/<script[\s\S]*?<\/script>/g, ''); }
function stripComments(t) { return t.replace(/<!--[\s\S]*?-->/g, ''); }
function textOnly(t) { return stripComments(stripScripts(t)).replace(/<[^>]+>/g, ''); }
function h1Of(t) { const m = t.match(/<h1[^>]*>([\s\S]*?)<\/h1>/); return m ? m[1].replace(/<[^>]+>/g, '').trim() : ''; }
function head(s) { return s.split(/[：:]/)[0].replace(/[「」《》"“”\s]/g, ''); }

// title map for xref
const titles = {};
for (const f of all) titles[f.slice(0, 2)] = h1Of(fs.readFileSync(path.join(DIR, f), 'utf8'));
const sibTitles = {};
for (const s of SIBS) {
  if (path.resolve(s.dir) === path.resolve(DIR) || !fs.existsSync(s.dir)) continue;
  // skip redirect stubs left by tools/consolidate/apply_moves.py, so a moved lesson's number maps to the live file
  const m = {}; for (const f of fs.readdirSync(s.dir).filter(f => /^\d\d_.*\.html$/.test(f))) { const h = fs.readFileSync(path.join(s.dir, f), 'utf8'); if (h.includes('<!-- consolidated-stub -->')) continue; m[f.slice(0, 2)] = h1Of(h); }
  sibTitles[s.name] = m;
}
function sibOf(pre) { for (const k of Object.keys(sibTitles)) if (pre.includes(k)) return k; return null; }

console.log(`verify: ${files.length} file(s) of ${TOTAL} in ${DIR}${structureOnly ? ' [structure-only]' : ''}`);

for (const f of files) {
  const t = fs.readFileSync(path.join(DIR, f), 'utf8');
  const n = parseInt(f.slice(0, 2), 10);
  const body = stripComments(stripScripts(t));

  // 1. tag balance
  for (const tag of ['div', 'p', 'strong', 'em', 'span', 'a', 'table', 'tr', 'td', 'th', 'ul', 'ol', 'li', 'section', 'details', 'summary', 'main', 'footer', 'header', 'h2', 'h3', 'b', 'code', 'label', 'button', 'select']) {
    const open = (body.match(new RegExp(`<${tag}(\\s[^>]*)?>`, 'g')) || []).length;
    const close = (body.match(new RegExp(`</${tag}\\s*>`, 'g')) || []).length;
    if (open !== close) E(f, `<${tag}> open ${open} vs close ${close}`);
  }
  if (/<\/\w+\s+>/.test(body)) E(f, 'closing tag with trailing space (e.g. </strong >)');
  // 2. exactly one widget
  const widgets = (body.match(/class="widget[\s"]/g) || []).length;
  if (widgets !== 1) E(f, `widget count ${widgets} (want 1)`);
  // 3. step pill
  const pill = t.match(/<span class="step-pill">([^<]*)<\/span>/);
  if (!staged) {
  const want = `第 ${n + 1} 课 / 共 ${TOTAL} 课`;
  if (!pill) E(f, 'no step-pill'); else if (pill[1].trim() !== want) E(f, `step-pill "${pill[1]}" want "${want}"`);
  // 4. <title> & crumb
  const tt = t.match(/<title>([^<]*)<\/title>/);
  if (!tt || !tt[1].startsWith(f.slice(0, 2) + ' · ')) E(f, `<title> "${tt && tt[1]}" should start "${f.slice(0, 2)} · "`);
  if (!t.includes(`<span class="crumb">${f.slice(0, 2)}</span>`)) W(f, 'crumb number missing/mismatch');
  }
  // 5. sections
  if (!/常见误解/.test(body)) E(f, 'missing 常见误解');
  if (!/class="label">下一步/.test(body) && n !== TOTAL - 1) E(f, 'missing 下一步 callout');
  if (!/class="subtitle"/.test(body)) E(f, 'missing subtitle');
  if (!t.includes('<!-- reviewed:v1 -->')) W(f, 'missing reviewed:v1 marker');
  // 6. footer nav
  const foot = t.match(/<footer class="lesson-nav">([\s\S]*?)<\/footer>/);
  if (!foot) E(f, 'no footer.lesson-nav');
  else if (!staged) {
    const hrefs = [...foot[1].matchAll(/href="([^"]+)"/g)].map(m => m[1]);
    const prev = n === 0 ? 'index.html' : all[n - 1];
    const next = n === TOTAL - 1 ? 'index.html' : all[n + 1];
    if (hrefs[0] !== prev) E(f, `footer prev ${hrefs[0]} want ${prev}`);
    if (hrefs[1] !== next) E(f, `footer next ${hrefs[1]} want ${next}`);
    const ttls = [...foot[1].matchAll(/class="ttl">([^<]*)</g)].map(m => m[1]);
    ttls.forEach((x, i) => {
      const m = x.match(/^(\d\d) · (.*)$/);
      const target = i === 0 ? prev : next;
      if (m && !target) { E(f, `footer label "${x}" but the neighbouring file does not exist yet`); return; }
      if (m && target !== 'index.html') {
        if (m[1] !== target.slice(0, 2)) E(f, `footer label number ${m[1]} ≠ ${target}`);
        if (head(m[2]) !== head(titles[target.slice(0, 2)])) W(f, `footer label "${x}" vs h1 "${titles[target.slice(0, 2)]}"`);
      }
    });
  }
  // 7. local hrefs resolve
  if (!staged) for (const m of t.matchAll(/href="([^"#:]+)(#[^"]*)?"/g)) {
    const p = path.resolve(DIR, m[1]);
    if (!fs.existsSync(p)) E(f, `dangling href ${m[1]}`);
  }
  // 8. LaTeX leaks
  const txt = textOnly(t);
  if (/\\(text|texttt|frac|sqrt|cdot|times|to)\b|\$\$/.test(txt)) E(f, 'LaTeX-style escape in prose');
  // 9. stale counts
  for (const re of [/(?<!第\s?)\b29 课/, /29 篇/, /00 ?→ ?28\b/, /全 29/, /共 29/, /二十九课/, /三段旅程/, /八个部分/]) { const m = txt.match(re); if (m) E(f, `stale count "${m[0]}"`); }
  // 10. xref: 第 NN 课《title》
  if (!staged) for (const m of txt.matchAll(/第\s*(\d{1,2})\s*课\s*《([^》]+)》/g)) {
    const num = m[1].padStart(2, '0'), ttl = m[2];
    const pre = txt.slice(Math.max(0, m.index - 20), m.index);
    const sib = sibOf(pre);
    if (sib) {
      const st = sibTitles[sib];
      if (!st[num]) E(f, `xref 《${sib}》第${m[1]}课 → no such file`);
      else if (head(ttl) !== head(st[num])) E(f, `xref 《${sib}》第${m[1]}课《${ttl}》 but that file is 《${st[num]}》`);
      continue;
    }
    if (/市场|交易|投资|估值|音乐|电影|地理|化学|宇宙|姊妹|烹饪的逻辑|从零学会|酒的逻辑/.test(pre)) continue;
    if (!titles[num]) { E(f, `xref 第${m[1]}课 → no such file`); continue; }
    if (head(ttl) !== head(titles[num])) {
      const hit = Object.entries(titles).find(([k, v]) => head(v) === head(ttl));
      E(f, `xref 第${m[1]}课《${ttl}》 but file ${num} is 《${titles[num]}》${hit ? ` (title is file ${hit[0]})` : ''}`);
    }
  }
  if (!staged) for (const m of txt.matchAll(/第\s*(\d{1,2})\s*课(?!\s*\/\s*共)/g)) {
    if (parseInt(m[1], 10) > TOTAL - 1) {
      const pre = txt.slice(Math.max(0, m.index - 20), m.index);
      if (!/市场|交易|投资|估值|音乐|电影|地理|化学|宇宙|姊妹|烹饪的逻辑|从零学会|酒的逻辑/.test(pre)) E(f, `bare ref 第${m[1]}课 > max file ${TOTAL - 1}`);
    }
  }
  // 11. random/date in scripts
  for (const s of t.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)) {
    const code = s[1].replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/.*$/gm, '$1');
    if (/Math\.random|new Date|Date\.now/.test(code)) E(f, 'Math.random/Date in widget code');
  }

  // 12. headless widget run (child process)
  if (!structureOnly) {
    const r = cp.spawnSync(process.execPath, ['--max-old-space-size=256', __filename, '--child', path.join(DIR, f)], { encoding: 'utf8', timeout: 20000 });
    if (r.error) E(f, `widget run: ${r.error.code || r.error.message}`);
    else if (r.status !== 0) E(f, `widget run exit ${r.status} ${r.signal || ''}: ${(r.stdout + r.stderr).trim().split('\n').slice(-3).join(' | ')}`);
    else {
      const out = r.stdout.trim();
      for (const line of out.split('\n')) {
        if (line.startsWith('ERR ')) E(f, line.slice(4));
        else if (line.startsWith('WARN ')) W(f, line.slice(5));
        else if (line.startsWith('OK ')) console.log(`  ✓ ${f}: ${line.slice(3)}`);
      }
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
