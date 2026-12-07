// review_scan.js — reviewer's grid scan: run a lesson's widget headless, sweep every <input type=range> over {min, mid, max}
// (full cross product, capped), after each combination (and after every button click) scan ALL element texts for NaN/undefined/Infinity/[object.
// usage: node tools/econ_qa/proto/review_scan.js FILE [maxcombos]
var fs = require('fs'), vm = require('vm');
var file = process.argv[2], CAP = parseInt(process.argv[3] || '4000', 10);
var html = fs.readFileSync(file, 'utf8');
var scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(function (m) { return m[1]; });
var attrsById = {}, order = [];
for (var m of html.matchAll(/<(\w+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>/g)) {
  var a = {}; for (var x of m[2].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) a[x[1]] = x[2] === undefined ? '' : x[2];
  if (a.id) { attrsById[a.id] = { tag: m[1], a: a }; order.push(a.id); }
}
var H = [], els = {};
function ctx2d() { return new Proxy({}, { get: function (o, k) { if (k in o) return o[k]; if (k === 'measureText') return function (s) { return { width: String(s).length * 7 }; }; if (/Gradient|Pattern/.test(k)) return function () { return { addColorStop: function () {} }; }; if (typeof k === 'symbol') return undefined; return function () {}; }, set: function (o, k, v) { o[k] = v; return true; } }); }
function mk(id) {
  var info = attrsById[id] || { tag: 'div', a: {} }, a = info.a, cls = new Set((a.class || '').split(/\s+/).filter(Boolean)), _c = null, _t = '';
  var el = { id: id, tagName: info.tag.toUpperCase(), value: a.value || '', min: a.min, max: a.max, step: a.step, checked: 'checked' in a, style: {}, dataset: {}, clientWidth: 680, clientHeight: 330, width: 0, height: 0,
    classList: { add: function (c) { cls.add(c); }, remove: function (c) { cls.delete(c); }, toggle: function (c, f) { var on = f === undefined ? !cls.has(c) : !!f; on ? cls.add(c) : cls.delete(c); return on; }, contains: function (c) { return cls.has(c); } },
    getAttribute: function (k) { return a[k] !== undefined ? a[k] : null; }, setAttribute: function () {}, addEventListener: function (e, fn) { H.push({ el: el, e: e, fn: fn }); }, getContext: function () { return _c || (_c = ctx2d()); },
    getBoundingClientRect: function () { return { left: 0, top: 0, width: 680, height: 330 }; }, appendChild: function (c) { return c; }, querySelectorAll: function () { return []; }, children: [] };
  Object.defineProperty(el, 'textContent', { get: function () { return _t; }, set: function (v) { _t = String(v); } });
  Object.defineProperty(el, 'innerHTML', { get: function () { return _t; }, set: function (v) { _t = String(v).replace(/<[^>]+>/g, ''); } });
  return el;
}
var document = { getElementById: function (id) { return els[id] || (els[id] = mk(id)); }, querySelectorAll: function () { return []; }, createElement: function () { return mk('x'); }, addEventListener: function () {} };
var win = { devicePixelRatio: 2, addEventListener: function () {}, requestAnimationFrame: function () { return 0; }, setTimeout: function () { return 0; }, setInterval: function () { return 0; }, clearInterval: function () {}, cancelAnimationFrame: function () {}, getComputedStyle: function () { return { getPropertyValue: function () { return ''; } }; }, Math: Math, console: console, document: document };
win.window = win; var c = vm.createContext(win);
scripts.forEach(function (s) { vm.runInContext(s, c, { timeout: 20000 }); });
var ranges = order.filter(function (id) { return attrsById[id].tag === 'input' && attrsById[id].a.type === 'range'; });
var buttons = order.filter(function (id) { return attrsById[id].tag === 'button'; });
function fire(id, ev) { H.filter(function (h) { return h.el.id === id && h.e === ev; }).forEach(function (h) { h.fn({ target: h.el, currentTarget: h.el, preventDefault: function () {}, stopPropagation: function () {} }); }); }
function setv(id, v) { var el = document.getElementById(id); el.value = String(v); fire(id, 'input'); fire(id, 'change'); }
var bad = {}, nchecks = 0;
function scan(label) { nchecks++; Object.keys(els).forEach(function (k) { var t = els[k].textContent; if (t && /NaN|Infinity|undefined|\[object/.test(t)) { var key = k + ':' + t.slice(0, 60); if (!bad[key]) bad[key] = label; } }); }
scan('init');
buttons.forEach(function (b) { fire(b, 'click'); scan('click ' + b); });
function vals(id) { var a = attrsById[id].a, lo = +a.min, hi = +a.max, st = +a.step || 1, mid = Math.round(((lo + hi) / 2) / st) * st; return [lo, mid, hi]; }
var grid = ranges.map(vals), total = grid.reduce(function (p, g) { return p * g.length; }, 1);
console.log('ranges', ranges.length, 'full grid', total, 'cap', CAP);
var idx = ranges.map(function () { return 0; }), done = 0;
while (done < Math.min(total, CAP)) {
  ranges.forEach(function (id, i) { setv(id, grid[i][idx[i]]); });
  scan('combo ' + idx.join(','));
  done++;
  var j = 0; while (j < idx.length) { idx[j]++; if (idx[j] < grid[j].length) break; idx[j] = 0; j++; } if (j === idx.length) break;
}
// each toggle button after a few combos
buttons.forEach(function (b) { fire(b, 'click'); scan('post click ' + b); fire(b, 'click'); scan('post click2 ' + b); });
var keys = Object.keys(bad);
console.log('checks', nchecks, 'combos', done, 'bad', keys.length);
keys.slice(0, 10).forEach(function (k) { console.log('  BAD', k, '@', bad[k]); });
process.exit(keys.length ? 1 : 0);
