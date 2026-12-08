// Minimal DOM stub to run a lesson's inline widget script in node and read its readouts (reviewer tool).
// usage: node widget_stub.js NN 'id=value;id=value' ...   (each argument is one interaction; prints readouts after it)
var fs = require('fs'), path = require('path');
var dir = path.join(__dirname, '../../../all_lessons/networking');
var file = fs.readdirSync(dir).filter(function (f) { return f.indexOf(process.argv[2] + '_') === 0; })[0];
var html = fs.readFileSync(path.join(dir, file), 'utf8');
var els = {};
function ctx() { var h = {}; return new Proxy(h, { get: function (t, k) { if (k === 'measureText') return function (s) { return { width: String(s).length * 6 }; }; if (k in t) return t[k]; return function () {}; }, set: function (t, k, v) { t[k] = v; return true; } }); }
function el(id) {
  if (!els[id]) {
    var m = html.match(new RegExp('id="' + id + '"[^>]*>')), mv = m && m[0].match(/value="([^"]*)"/);
    var e = { id: id, value: mv ? mv[1] : '', textContent: '', checked: /checked/.test(m ? m[0] : ''), clientWidth: 640, clientHeight: 340, listeners: {},
      addEventListener: function (t, f) { (this.listeners[t] = this.listeners[t] || []).push(f); }, getContext: function () { return ctx(); }, style: {} };
    var sel = html.match(new RegExp('<select id="' + id + '">([\\s\\S]*?)</select>'));
    if (sel) { var s = sel[1].match(/<option value="([^"]*)" selected/) || sel[1].match(/<option value="([^"]*)"/); e.value = s[1]; }
    els[id] = e;
  }
  return els[id];
}
global.window = global; global.devicePixelRatio = 1;
global.document = { getElementById: el, documentElement: {} };
global.getComputedStyle = function () { return { getPropertyValue: function () { return ''; } }; };
window.addEventListener = function () {};
if (/src="netsim.js"/.test(html)) global.NET = require(path.join(dir, 'netsim.js'));
var scripts = html.match(/<script>([\s\S]*?)<\/script>/g).map(function (s) { return s.replace(/<\/?script>/g, ''); });
var t0 = Date.now(); eval(scripts[scripts.length - 1]);
function dump(label) { var ids = Object.keys(els).filter(function (k) { return els[k].textContent; }); console.log(label + ' [' + (Date.now() - t0) + ' ms]: ' + ids.map(function (k) { return k + '=' + els[k].textContent; }).join(' | ')); }
dump('initial');
process.argv.slice(3).forEach(function (a) {
  t0 = Date.now();
  a.split(';').forEach(function (kv) { var p = kv.split('='); var e = el(p[0]); if (p[1] === 'click') { (e.listeners.click || []).forEach(function (f) { f(); }); return; } if (p[1] === 'true' || p[1] === 'false') e.checked = p[1] === 'true'; else e.value = p[1]; (e.listeners.change || e.listeners.input || []).forEach(function (f) { f(); }); });
  dump(a);
});
