// review_11.js -- reviewer's checks for lesson 11 (and a generic text-overlap probe usable on any econ lesson).
// usage: node tools/econ_qa/proto/review_11.js math            -> re-derives Cournot / DWL / natural-monopoly numbers quoted in lesson 11
//        node tools/econ_qa/proto/review_11.js overlap FILE W [actions...]  -> run widget at canvas width W, report text boxes that overlap or leave the canvas
const fs = require('fs'), vm = require('vm');
const mode = process.argv[2];

if (mode === 'math') {
  const a = 100, c = 20, QC = a - c, CAKE = 0.5 * QC * QC;
  const res = n => { const Q = n * QC / (n + 1), P = a - Q, cs = 0.5 * Q * Q, ps = (P - c) * Q, dwl = 0.5 * (P - c) * (QC - Q); return { n, Q, P, cs, ps, dwl, hhi: 10000 / n }; };
  console.log('CAKE', CAKE);
  for (const n of [1, 2, 3, 5, 10, 20]) {
    const r = res(n);
    console.log(`n=${n} Q=${r.Q.toFixed(1)} P=${r.P.toFixed(1)} DWL=${r.dwl.toFixed(1)} (3200/(n+1)^2=${(3200 / ((n + 1) ** 2)).toFixed(1)}) CS=${r.cs.toFixed(0)} PS=${r.ps.toFixed(0)} sum=${(r.cs + r.ps + r.dwl).toFixed(0)} HHI=${r.hhi.toFixed(0)} markup(P-c)/P=${((r.P - c) / r.P * 100).toFixed(0)}%`);
  }
  // brute-force Cournot best response iteration to confirm symmetric solution
  for (const n of [2, 3, 10]) {
    let q = new Array(n).fill(5);
    for (let it = 0; it < 2000; it++) { for (let i = 0; i < n; i++) { const o = q.reduce((s, x, j) => s + (j === i ? 0 : x), 0); q[i] = Math.max(0, (a - c - o) / 2); } }
    console.log(`best-response iteration n=${n}: q_i=${q[0].toFixed(3)} vs 80/(n+1)=${(80 / (n + 1)).toFixed(3)}`);
  }
  // monopoly brute force
  let best = null; for (let Q = 0; Q <= 100; Q += 0.01) { const pi = (a - Q - c) * Q; if (!best || pi > best.pi) best = { Q, pi }; }
  console.log('monopoly brute force', best, 'MR at 40 =', a - 2 * 40, '; sequential check: R(39)=', (a - 39) * 39, 'R(40)=', (a - 40) * 40, 'R(41)=', (a - 41) * 41);
  // first/second duopoly relative drop and 10->20 drop
  console.log('DWL 1->2 drop %', ((800 - 3200 / 9) / 800 * 100).toFixed(1), '; 10->20 drop', (3200 / 121 - 3200 / 441).toFixed(1));
  // fixed costs: n* = max n with (80/(n+1))^2 - F >= 0
  const nstar = F => { let s = 0; for (let k = 1; k <= 20; k++) if ((80 / (k + 1)) ** 2 - F >= -1e-9) s = k; return s; };
  for (const F of [0, 100, 400, 800]) console.log(`F=${F}: n*=${nstar(F)} analytic floor(80/sqrt(F)-1)=${F ? Math.floor(80 / Math.sqrt(F) - 1 + 1e-9) : 'inf'}`);
  // F=800: n=2 per-firm profit, welfare
  const r2 = res(2), r1 = res(1);
  console.log('F=800 n=2: per-firm profit', (r2.ps / 2 - 800).toFixed(1), '(expect -89), welfare', (CAKE - r2.dwl - 2 * 800).toFixed(0), '(expect 1244); n=1 welfare', (CAKE - r1.dwl - 800).toFixed(0), '(expect 1600)');
  console.log('F=800 n=2 markup', ((r2.P - c) / r2.P * 100).toFixed(1) + '%', ' n=3 P', res(3).P, 'P/c', res(3).P / c, ' n=2 P/c', (r2.P / c).toFixed(2));
  // regulated monopoly: break-even price p satisfies (p-20)(100-p) = F  =>  p = 60 - sqrt(1600 - F)
  for (const F of [100, 400, 800]) {
    const p = 60 - Math.sqrt(1600 - F), q = 100 - p, d = 0.5 * (p - c) * (QC - q);
    console.log(`F=${F}: break-even p=${p.toFixed(2)} q=${q.toFixed(2)} profit=${((p - c) * q - F).toFixed(3)} DWL=${d.toFixed(1)} (free monopoly DWL 800; share ${(d / 800 * 100).toFixed(1)}%)`);
  }
  // price discrimination
  console.log('perfect PD: Q=80, revenue = area under demand above c =', 0.5 * 80 * 80, '; uniform monopoly profit 1600 -> ratio', 3200 / 1600);
  // collusion
  const q2c = 80 / 3, pi_c = (100 - 2 * q2c - 20) * q2c;
  console.log('duopoly Cournot per-firm profit', pi_c.toFixed(1), '(711); collusive 20+20: P', 100 - 40, 'profit each', (60 - 20) * 20, '; deviation to 30 vs 20: Q', 50, 'P', 50, 'profit', (50 - 20) * 30);
  // best response to 20 is (80-20)/2 = 30 ?
  console.log('best response to rival 20 =', (80 - 20) / 2);
  // HHI examples from guidelines
  console.log('HHI examples: 5x20^2=', 5 * 400, ' 6 equal ~', (10000 / 6).toFixed(0), ' merger 20%+5% delta=2ab=', 2 * 20 * 5, ' single 50% share contributes', 50 * 50, ' five 10% =', 5 * 100);
  console.log('n with HHI>1800 (n<=5):', [1, 2, 3, 5, 10, 20].map(n => n + ':' + (10000 / n > 1800)).join(' '));
  // CS share etc for n=1
  console.log('n=1 shares: CS', 800 / 3200, 'PS', 1600 / 3200, 'DWL', 800 / 3200);
  process.exit(0);
}

if (mode === 'overlap') {
  const [file, widthArg, ...acts] = process.argv.slice(3);
  const WIDTH = parseInt(widthArg || '224', 10);
  const html = fs.readFileSync(file, 'utf8');
  const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
  const attrsById = {};
  for (const m of html.matchAll(/<(\w+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*\/?>/g)) { const a = {}; for (const x of m[2].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)) a[x[1]] = x[2] === undefined ? '' : x[2]; if (a.id) attrsById[a.id] = { tag: m[1], a }; }
  let calls = [];
  const estW = (s, px) => { let w = 0; for (const ch of String(s)) w += /[\u0000-ÿ]/.test(ch) ? px * 0.58 : px; return w; };
  function ctx2d() {
    const st = { font: '10px sans-serif', textAlign: 'left', textBaseline: 'alphabetic' };
    return new Proxy(st, {
      get(o, k) {
        if (k === 'fillText') return (s, x, y) => { const px = parseFloat((o.font.match(/(\d+(?:\.\d+)?)px/) || [0, 10])[1]); calls.push({ s: String(s), x, y, px, align: o.textAlign, base: o.textBaseline }); };
        if (k === 'measureText') return s => ({ width: estW(s, parseFloat((o.font.match(/(\d+(?:\.\d+)?)px/) || [0, 10])[1])) });
        if (k in o) return o[k];
        if (/Gradient|Pattern/.test(k)) return () => ({ addColorStop() {} });
        if (typeof k === 'symbol') return undefined;
        return () => {};
      }, set(o, k, v) { o[k] = v; return true; }
    });
  }
  const H = [], els = {};
  function mk(id) {
    const info = attrsById[id] || { tag: 'div', a: {} }; const a = info.a; const cls = new Set((a.class || '').split(/\s+/).filter(Boolean)); let _c = null, _t = '';
    const el = { id, tagName: info.tag.toUpperCase(), value: a.value || '', min: a.min, max: a.max, step: a.step, checked: 'checked' in a, style: {}, dataset: {}, clientWidth: info.tag === 'canvas' ? WIDTH : 680, clientHeight: 330, width: 0, height: 0,
      classList: { add: c => cls.add(c), remove: c => cls.delete(c), toggle: (c, f) => { const on = f === undefined ? !cls.has(c) : !!f; on ? cls.add(c) : cls.delete(c); return on; }, contains: c => cls.has(c) },
      getAttribute: k => a[k] ?? null, setAttribute() {}, addEventListener: (e, fn) => H.push({ el, e, fn }), getContext: () => _c || (_c = ctx2d()), getBoundingClientRect: () => ({ left: 0, top: 0, width: WIDTH, height: 330 }), appendChild: c => c, querySelectorAll: () => [], children: [] };
    Object.defineProperty(el, 'textContent', { get: () => _t, set: v => { _t = String(v); } });
    Object.defineProperty(el, 'innerHTML', { get: () => _t, set: v => { _t = String(v).replace(/<[^>]+>/g, ''); } });
    return el;
  }
  const document = { getElementById: id => els[id] || (els[id] = mk(id)), querySelectorAll: () => [], createElement: () => mk('x'), addEventListener() {} };
  const win = { devicePixelRatio: 2, addEventListener() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, setTimeout: () => 0, setInterval: () => 0, clearInterval() {}, getComputedStyle: () => ({ getPropertyValue: () => '' }), Math, console, document };
  win.window = win; const c = vm.createContext(win);
  function box(k) {
    const w = estW(k.s, k.px); let x0 = k.x; if (k.align === 'center') x0 = k.x - w / 2; else if (k.align === 'right' || k.align === 'end') x0 = k.x - w;
    const y0 = k.base === 'middle' ? k.y - k.px / 2 : (k.base === 'top' ? k.y : k.y - k.px);
    return { x0, x1: x0 + w, y0, y1: y0 + k.px, s: k.s };
  }
  function check(label) {
    const cv = Object.values(els).find(e => e.tagName === 'CANVAS'); const h = cv ? parseFloat(cv.style.height) || cv.height / 2 : 0;
    const bs = calls.map(box); let oob = 0, ov = 0;
    bs.forEach(b => { if (b.x0 < -1 || b.x1 > WIDTH + 1 || b.y0 < -2 || b.y1 > h + 2) { oob++; console.log(`  [${label}] OUT "${b.s}" x ${b.x0.toFixed(0)}..${b.x1.toFixed(0)} y ${b.y0.toFixed(0)}..${b.y1.toFixed(0)} (W=${WIDTH},H=${h})`); } });
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const A = bs[i], B = bs[j]; const ix = Math.min(A.x1, B.x1) - Math.max(A.x0, B.x0), iy = Math.min(A.y1, B.y1) - Math.max(A.y0, B.y0);
      if (ix > 1.5 && iy > 2.5) { ov++; console.log(`  [${label}] OVERLAP "${A.s}" x ${A.x0.toFixed(0)}..${A.x1.toFixed(0)} y ${A.y0.toFixed(0)}..${A.y1.toFixed(0)}  <>  "${B.s}" x ${B.x0.toFixed(0)}..${B.x1.toFixed(0)} y ${B.y0.toFixed(0)}..${B.y1.toFixed(0)}`); }
    }
    console.log(`[${label}] W=${WIDTH} H=${h} texts=${calls.length} out-of-bounds=${oob} overlaps=${ov}`); calls = [];
  }
  for (const s of scripts) vm.runInContext(s, c, { timeout: 20000 });
  check('init');
  for (const a of acts) {
    if (a.startsWith('click:')) { const id = a.slice(6); H.filter(h => h.el.id === id && h.e === 'click').forEach(h => h.fn({ target: h.el })); }
    else if (a.startsWith('set:')) { const [id, v] = a.slice(4).split('='); const el = document.getElementById(id); el.value = v; H.filter(h => h.el.id === id && (h.e === 'input' || h.e === 'change')).forEach(h => h.fn({ target: el })); }
    else if (a.startsWith('chk:')) { const id = a.slice(4); const el = document.getElementById(id); el.checked = !el.checked; H.filter(h => h.el.id === id && (h.e === 'change' || h.e === 'input' || h.e === 'click')).forEach(h => h.fn({ target: el })); }
    check(a);
  }
  process.exit(0);
}
console.log('usage: review_11.js math | overlap FILE W [actions]');
