/* Site-wide dark / night theme switch (2026-12). Pairs with assets/theme.css.

   Loaded synchronously at the end of <head> (tools/theme/inject.py puts it
   there), so <html data-theme> is set before the body paints: no white flash.

   1. Theme: localStorage['site-theme'] ('light' | 'dark') if the reader chose
      one, else the system's prefers-color-scheme, followed live until the
      reader clicks the toggle.
   2. Accents: before switching, read the track's own light-mode --accent /
      --accent-2 / --accent-soft and write lighter dark-mode versions (plus the
      original as --theme-accent-solid, for white-on-accent buttons), so each
      track keeps its colour.
   3. Toggle: a sun/moon button in the page's top nav (.topnav .inner, or the
      root site's .topbar), else fixed top-right.
   4. Canvas / svg: theme.css inverts canvases by default; after load (and
      again later, for widgets that draw late) each canvas's border is sampled
      and one that paints its own dark background gets [data-native-dark].
      Inline svg drawn only in fixed light colours gets [data-theme-svg=invert];
      svg using var(--…) or classes is left to follow the CSS.

   Every browser API is guarded (localStorage, matchMedia, getComputedStyle,
   getImageData can be missing or throw: jsdom, file://, private mode).
   ES5, no dependencies. */
(function () {
  'use strict';
  var KEY = 'site-theme';
  var DARK = 'dark';
  var LIGHT = 'light';
  var doc = document;
  var root = doc.documentElement;
  if (!root || !root.setAttribute) return;

  /* ── preference ─────────────────────────────────────────── */
  function stored() {
    try {
      var v = window.localStorage ? window.localStorage.getItem(KEY) : null;
      return v === DARK || v === LIGHT ? v : null;
    } catch (e) { return null; }
  }
  function store(v) {
    try { if (window.localStorage) window.localStorage.setItem(KEY, v); } catch (e) { /* private mode */ }
  }
  var mq = null;
  try { mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null; } catch (e) { mq = null; }
  function systemTheme() { return mq && mq.matches ? DARK : LIGHT; }
  function current() { return root.getAttribute('data-theme') === DARK ? DARK : LIGHT; }

  /* ── colour helpers ─────────────────────────────────────── */
  function parse(s) {
    if (!s) return null;
    s = String(s).replace(/^\s+|\s+$/g, '').toLowerCase();
    var m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
    if (m) {
      var h = m[1];
      if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
      return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
    }
    m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(s);
    return m ? [+m[1], +m[2], +m[3]] : null;
  }
  function toHsl(c) {
    var r = c[0] / 255, g = c[1] / 255, b = c[2] / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, h = 0, s = 0, d = mx - mn;
    if (d) {
      s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      if (mx === r) h = (g - b) / d + (g < b ? 6 : 0);
      else if (mx === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h /= 6;
    }
    return [h, s, l];
  }
  function hue2rgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }
  function hex(hsl) {
    var h = hsl[0], s = hsl[1], l = hsl[2], r, g, b;
    if (!s) { r = g = b = l; } else {
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
      r = hue2rgb(p, q, h + 1 / 3); g = hue2rgb(p, q, h); b = hue2rgb(p, q, h - 1 / 3);
    }
    function x(v) { var t = Math.round(v * 255).toString(16); return t.length < 2 ? '0' + t : t; }
    return '#' + x(r) + x(g) + x(b);
  }
  function luma(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  /* readable on a dark page */
  function lighten(c) { var t = toHsl(c); return hex([t[0], Math.min(t[1], 0.72), clamp(0.62 + (t[2] - 0.45) * 0.4, 0.62, 0.8)]); }
  /* a dark tint of the same hue, for *-soft backgrounds */
  function tint(c) { var t = toHsl(c); return hex([t[0], Math.min(t[1], 0.55) * 0.8, 0.16]); }
  /* saturated enough for white text */
  function relLum(c) {
    function ch(v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }
    return 0.2126 * ch(c[0]) + 0.7152 * ch(c[1]) + 0.0722 * ch(c[2]);
  }
  function solid(c) { var t = toHsl(c); while (t[2] > 0.25 && relLum(parse(hex(t))) > 0.22) t[2] -= 0.03; return hex(t); }

  /* ── 2. per-track accents (must run while still light) ──── */
  function deriveAccents() {
    var cs;
    try { cs = window.getComputedStyle ? window.getComputedStyle(root) : null; } catch (e) { cs = null; }
    if (!cs || !cs.getPropertyValue || !doc.head) return;
    function get(n) { try { return parse(cs.getPropertyValue(n)); } catch (e) { return null; } }
    var a = get('--accent'), a2 = get('--accent-2'), s = get('--accent-soft'), s2 = get('--accent-2-soft');
    var css = '';
    if (a) {
      css += '--accent:' + lighten(a) + ';--theme-accent-solid:' + solid(a) + ';';
      css += '--accent-soft:' + tint(s && toHsl(s)[1] > 0.15 ? s : a) + ';';
    }
    if (a2) css += '--accent-2:' + lighten(a2) + ';--accent-2-soft:' + tint(s2 && toHsl(s2)[1] > 0.15 ? s2 : a2) + ';';
    if (!css) return;
    try {
      var st = doc.createElement('style');
      st.setAttribute('data-site-theme-accents', '');
      st.appendChild(doc.createTextNode('html[data-theme="dark"]{' + css + '}'));
      doc.head.appendChild(st);
    } catch (e) { /* ignore */ }
  }

  /* ── 3. toggle ──────────────────────────────────────────── */
  var MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.5 13.4A8.5 8.5 0 1 1 10.6 3.5a6.6 6.6 0 0 0 9.9 9.9z"/></svg>';
  var SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6 6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/></svg>';
  var LABEL = '夜间模式 / Dark mode';
  var button = null;

  function paintButton() {
    if (!button) return;
    var dark = current() === DARK;
    button.innerHTML = dark ? SUN : MOON;
    button.setAttribute('aria-pressed', dark ? 'true' : 'false');
  }
  function addToggle() {
    if (button || !doc.body || !doc.querySelector) return;
    if (doc.querySelector('.site-theme-toggle')) return;
    var b = doc.createElement('button');
    b.type = 'button';
    b.className = 'site-theme-toggle';
    b.setAttribute('aria-label', LABEL);
    b.setAttribute('title', LABEL);
    b.onclick = function () {
      var t = current() === DARK ? LIGHT : DARK;
      store(t);
      apply(t);
    };
    var inner = doc.querySelector('.topnav .inner');
    var nav = doc.querySelector('.topbar nav');
    var bar = doc.querySelector('.topbar-inner');
    if (inner) {
      var pill = null, kids = inner.children || [];
      for (var i = 0; i < kids.length; i++) {
        if ((' ' + kids[i].className + ' ').indexOf(' step-pill ') >= 0) { pill = kids[i]; break; }
      }
      if (pill) { b.className += ' stt-has-pill'; inner.insertBefore(b, pill); } else inner.appendChild(b);
    } else if (nav) {
      nav.appendChild(b);
    } else if (bar) {
      bar.appendChild(b);
    } else {
      b.className += ' stt-floating';
      doc.body.appendChild(b);
    }
    button = b;
    paintButton();
  }

  /* ── 4. canvas / svg classification ─────────────────────── */
  var probe = null;
  function nativeDark(cv) {
    var w = cv.width, h = cv.height;
    if (!w || !h) return false;
    try {
      if (!probe) probe = doc.createElement('canvas');
      var W = 64, H = clamp(Math.round(64 * h / w), 8, 64);
      probe.width = W; probe.height = H;
      var ctx = probe.getContext && probe.getContext('2d');
      if (!ctx || !ctx.getImageData) return false;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(cv, 0, 0, W, H);           /* reads the widget's pixels without touching its context */
      var d = ctx.getImageData(0, 0, W, H).data; /* throws if the canvas is tainted */
      var n = 0, dark = 0, x, y;
      function px(xx, yy) {
        var k = (yy * W + xx) * 4;
        n++;
        if (d[k + 3] >= 200 && luma([d[k], d[k + 1], d[k + 2]]) < 0.3) dark++;
      }
      for (x = 1; x < W - 1; x++) { px(x, 1); px(x, H - 2); }
      for (y = 2; y < H - 2; y++) { px(1, y); px(W - 2, y); }
      return n > 0 && dark / n >= 0.6;
    } catch (e) { return false; }
  }
  function scanCanvases() {
    if (!doc.getElementsByTagName) return;
    var list = doc.getElementsByTagName('canvas');
    for (var i = 0; i < list.length; i++) {
      var cv = list[i];
      if (cv === probe || cv.hasAttribute('data-native-dark')) continue;
      if (nativeDark(cv)) cv.setAttribute('data-native-dark', '');
    }
  }
  function svgDarkBackdrop(svg) {
    var bg = parse(svg.style && svg.style.backgroundColor);
    if (bg) return luma(bg) < 0.3;
    var r = svg.querySelector('rect');
    if (!r) return false;
    var w = r.getAttribute('width') || '';
    var vb = svg.viewBox && svg.viewBox.baseVal;
    var full = w === '100%' || (vb && vb.width && parseFloat(w) >= 0.9 * vb.width);
    var f = parse(r.getAttribute('fill'));
    return !!(full && f && luma(f) < 0.3);
  }
  /* Some sheets style svg text from outside (.diagram text { fill: var(--text) }):
     then a text's computed fill differs from its fill attribute. */
  function cssDriven(svg) {
    var ts = svg.getElementsByTagName('text');
    for (var i = 0; i < ts.length && i < 8; i++) {
      var t = ts[i], el = t, attr = t.style && t.style.fill;
      while (!attr && el && el !== svg.parentNode) {
        attr = el.getAttribute ? el.getAttribute('fill') : null;
        el = el.parentNode;
      }
      var want = parse(attr || '#000000'), got = null;
      try { got = parse(window.getComputedStyle(t).fill); } catch (e) { got = null; }
      if (want && got && Math.abs(got[0] - want[0]) + Math.abs(got[1] - want[1]) + Math.abs(got[2] - want[2]) > 12) return true;
    }
    return false;
  }
  function scanSvgs() {
    if (!doc.getElementsByTagName) return;
    var list = doc.getElementsByTagName('svg');
    for (var i = 0; i < list.length; i++) {
      var svg = list[i];
      if (svg.hasAttribute('data-theme-svg') || !svg.firstElementChild) continue;
      if (button && button.contains && button.contains(svg)) continue;
      var rect;
      try { rect = svg.getBoundingClientRect(); } catch (e) { continue; }
      if (!rect || rect.width < 120) continue;  /* icons, or hidden for now */
      var html = svg.outerHTML || '';
      var themed = /var\(--/.test(html) || /\sclass=/.test(html) || cssDriven(svg);
      svg.setAttribute('data-theme-svg', themed || svgDarkBackdrop(svg) ? 'keep' : 'invert');
    }
  }
  function scan() { scanSvgs(); scanCanvases(); }

  /* ── apply ──────────────────────────────────────────────── */
  var applied = false;
  function apply(t) {
    root.setAttribute('data-theme', t);
    paintButton();
    if (t === DARK && doc.readyState !== 'loading') scanSvgs();
    try {
      var ev;
      if (typeof window.CustomEvent === 'function') ev = new window.CustomEvent('site-theme-change', { detail: { theme: t } });
      if (ev && window.dispatchEvent) window.dispatchEvent(ev);
      /* after a live toggle, nudge widgets that redraw on resize */
      if (applied && typeof window.Event === 'function') window.dispatchEvent(new window.Event('resize'));
    } catch (e) { /* ignore */ }
    applied = true;
  }

  /* Tracks whose canvases show images, where brightness and colour are the
     lesson (shading, tone mapping, filters, renders): never invert them. */
  try {
    if (/\/(computer_vision|computer_vision_3d|computer_graphics|synthetic_vision)\//.test(window.location.pathname)) {
      root.setAttribute('data-theme-canvas', 'keep');
    }
  } catch (e) { /* ignore */ }

  deriveAccents();
  apply(stored() || systemTheme());

  function follow() { if (!stored()) apply(systemTheme()); }
  try {
    if (mq && mq.addEventListener) mq.addEventListener('change', follow);
    else if (mq && mq.addListener) mq.addListener(follow);
  } catch (e) { /* ignore */ }
  try {
    window.addEventListener('storage', function (e) { if (e.key === KEY) apply(stored() || systemTheme()); });
  } catch (e) { /* ignore */ }

  /* Widgets that read the page's colour variables when they draw already ink
     themselves for the dark page: inverting them would make dark-on-dark. */
  function themeAwarePage() {
    try {
      var ss = doc.getElementsByTagName('script');
      for (var i = 0; i < ss.length; i++) {
        if (!ss[i].src && /getPropertyValue\(\s*['"]--/.test(ss[i].text || '')) return true;
      }
    } catch (e) { /* ignore */ }
    return false;
  }
  /* A Chinese title breaks where a reader would: after "\uFF1A" (the part after
     it goes on its own line) and otherwise only between clauses (after
     "\uFF0C\u3001\uFF1B"), never inside a word ("结 / 局"). Only for text-only titles. */
  function clauses(text) {
    var f = doc.createDocumentFragment();
    var parts = text.replace(/([\uFF0C\u3001\uFF1B\uFF1A])/g, '$1\u0000').split('\u0000');
    for (var i = 0; i < parts.length; i++) {
      if (!parts[i]) continue;
      var c = doc.createElement('span'); c.className = 'lib-clause';
      c.textContent = parts[i]; f.appendChild(c);
    }
    return f;
  }
  function splitTitle() {
    try {
      var h = doc.querySelector('main h1');
      if (!h || h.children.length) return;
      var t = h.textContent;
      if (!/[一-鿿]/.test(t)) return;
      t = t.replace(/^\s+|\s+$/g, '');
      var i = t.indexOf('\uFF1A');
      h.textContent = '';
      if (i > 0 && i < t.length - 1) {
        h.appendChild(clauses(t.slice(0, i + 1)));
        var sub = doc.createElement('span'); sub.className = 'lib-title-sub';
        sub.appendChild(clauses(t.slice(i + 1)));
        h.appendChild(sub);
      } else {
        h.appendChild(clauses(t));
      }
    } catch (e) { /* ignore */ }
  }
  function ready() {
    if (themeAwarePage()) root.setAttribute('data-theme-canvas', 'keep');
    splitTitle(); addToggle(); scanSvgs();
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', ready);
  else ready();
  function later() {
    scan();
    setTimeout(scan, 700);
    setTimeout(scan, 2500);
  }
  if (doc.readyState === 'complete') later();
  else window.addEventListener('load', later);

  /* Widgets that only draw when used (a player, a "run" button): look again
     shortly after each interaction, while dark. */
  var pending = 0;
  function soon() {
    if (current() !== DARK || pending) return;
    pending = setTimeout(function () { pending = 0; scan(); }, 150);
    setTimeout(scanCanvases, 900);
  }
  try {
    var evs = ['click', 'input', 'change', 'keyup'];
    for (var k = 0; k < evs.length; k++) doc.addEventListener(evs[k], soon, true);
  } catch (e) { /* ignore */ }
})();
