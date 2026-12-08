// Reviewer: run the inline widget scripts of lessons 14-16 against a minimal DOM stub; print readouts and timings.
const fs = require('fs'), path = require('path'), vm = require('vm');
const dir = path.join(__dirname, '../../../all_lessons/networking');
function ctx2d() { return new Proxy({}, { get: (t, k) => k in t ? t[k] : (typeof k === 'string' ? () => {} : undefined), set: (t, k, v) => { t[k] = v; return true; } }); }
function run(file, settings) {
  const html = fs.readFileSync(path.join(dir, file), 'utf8');
  const els = {};
  const re = /<(input|select|span|div|canvas)[^>]*id="([^"]+)"[^>]*>/g; let m;
  while ((m = re.exec(html))) {
    const tag = m[1], id = m[2], el = { id, tag, textContent: '', listeners: {}, clientWidth: 640, clientHeight: 330, addEventListener(e, f) { (this.listeners[e] = this.listeners[e] || []).push(f); }, getContext: () => ctx2d() };
    const v = m[0].match(/value="([^"]*)"/); if (v) el.value = v[1];
    if (tag === 'select') { const sel = html.slice(m.index).split('</select>')[0]; const s = sel.match(/<option value="([^"]*)" selected/) || sel.match(/<option value="([^"]*)"/); el.value = s[1]; }
    els[id] = el;
  }
  const window = { devicePixelRatio: 1, addEventListener() {}, getComputedStyle: () => ({ getPropertyValue: () => '' }) };
  const sandbox = { window, document: { getElementById: id => els[id] || null, documentElement: {} }, getComputedStyle: window.getComputedStyle, console, Math, module: undefined };
  sandbox.window.document = sandbox.document;
  vm.createContext(sandbox);
  if (html.includes('<script src="netsim.js">')) { vm.runInContext(fs.readFileSync(path.join(dir, 'netsim.js'), 'utf8'), sandbox); sandbox.window.NET = sandbox.NET || sandbox.window.NET; sandbox.NET = sandbox.window.NET; }
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x => x[1]);
  let t = Date.now(); scripts.forEach(s => vm.runInContext(s, sandbox));
  const out = () => Object.values(els).filter(e => e.tag === 'div' && e.textContent).map(e => e.id + '=' + e.textContent).join(' | ');
  console.log(file, 'init', (Date.now() - t) + ' ms:', out());
  for (const s of settings) {
    Object.entries(s).forEach(([k, v]) => els[k].value = String(v));
    const k0 = Object.keys(s)[0]; t = Date.now();
    (els[k0].listeners.change || els[k0].listeners.input).forEach(f => f());
    console.log('  ', JSON.stringify(s), (Date.now() - t) + ' ms:', out());
  }
}
if (!process.argv[2] || process.argv[2] === '14') run('14_http.html', [{ 'w14-n': 10 }, { 'w14-n': 150 }, { 'w14-n': 74, 'w14-r': 40 }, { 'w14-r': 100, 'w14-s': 4 }, { 'w14-s': 20, 'w14-p': 'h1:1' }, { 'w14-p': 'h2:1' }]);
if (!process.argv[2] || process.argv[2] === '15') run('15_quic_and_http3.html', [{ 'w15-l': 0 }, { 'w15-l': 6 }, { 'w15-l': 3, 'w15-k': 1 }, { 'w15-k': 16 }, { 'w15-k': 8, 'w15-y': 'seq' }]);
if (!process.argv[2] || process.argv[2] === '16') run('16_latency_at_scale.html', [{ 'w16-d': 1000, 'w16-c': 'warm' }, { 'w16-d': 10000 }, { 'w16-c': 'tcp', 'w16-h': 0 }, { 'w16-n': 1000 }, { 'w16-d': 100 }]);
