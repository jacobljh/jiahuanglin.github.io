#!/usr/bin/env node
'use strict';
/* render_canvas.js — a development tool: run the lesson's widget under the DOM stub of dom_probe.js with a recording 2-D context, rasterise the recorded drawing
 * (rectangles, lines, arcs, text in a 5x7 bitmap font, sprites) into a PNG, and list text boxes that overlap or leave the canvas.  No browser is involved.
 *   node render_canvas.js <out.png> [width=1000] [k=0] [mode=noise] [light=0] [det=ideal]
 * Text is drawn in a coarse bitmap font (non-ASCII glyphs as boxes), so look at positions and overlaps, not at typography. */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const repo = path.resolve(__dirname, '../../../..');
const { loadPage } = require(path.join(repo, 'tools/chain/dom_probe.js'));
const html = path.join(repo, 'all_lessons/synthetic_vision_new/03_the_camera_is_a_measurement.html');
const [out, width = '1000', k = '0', mode = 'noise', light = '0', det = 'ideal'] = process.argv.slice(2);
const WIDTH = +width;

/* 5x7 font: rows of 5 bits, glyphs for the printable ASCII range packed as strings of 7 hex digits (row = hex digit 0..31 needs 2 hex digits) */
const FONT_SRC = {
  ' ': '0000000', '!': '4444404', '"': 'AA00000', '#': 'AFAFAA0', '$': '4F8E1E4', '%': 'C9248D0', '&': '68A5A68', "'": '4400000', '(': '2488842', ')': '4211124', '*': '0A4E4A0', '+': '044E440', ',': '0000044', '-': '000E000', '.': '0000044', '/': '1248800',
  '0': '6999996', '1': '4C44444', '2': '691248F', '3': '6921196', '4': '2A4AF22', '5': 'F88E116', '6': '3488E96', '7': 'F112488', '8': '6996996', '9': '6997116', ':': '0440440', ';': '0440448', '<': '1248421', '=': '00F0F00', '>': '8421248', '?': '6912404',
  '@': '69BBB86', A: '699F999', B: 'E99E99E', C: '6988896', D: 'E99999E', E: 'F88E88F', F: 'F88E888', G: '698B996', H: '999F999', I: 'E44444E', J: '3111196', K: '9AC8CA9', L: '888888F', M: '9FF9999', N: '9DDB999', O: '6999996', P: 'E99E888', Q: '69999B7', R: 'E99EA99', S: '7861E', T: 'F444444', U: '9999996', V: '99999A4', W: '99999F9', X: '9966699', Y: '9996444', Z: 'F12488F',
  '[': '6444446', '\\': '8842211', ']': '6111116', '^': '4A00000', '_': '000000F', '`': '8400000',
  a: '0067A7A', b: '88E9996', c: '0069896', d: '1179997', e: '0069F86', f: '3484E44', g: '0079716', h: '88E9999', i: '4044444', j: '2022A4', k: '899AC9A', l: 'C444444', m: '00AFF99', n: '00E9999', o: '0069996', p: '0E99E88', q: '0799711', r: '0069888', s: '0078E1E', t: '4E44443', u: '0099997', v: '0099A44', w: '0099F96', x: '0096696', y: '0999711', z: '00F248F',
  '{': '2448442', '|': '4444444', '}': '8442448', '~': '05A0000',
};
const GLYPH = {}; for (const ch of Object.keys(FONT_SRC)) { const src = FONT_SRC[ch]; const rows = []; for (let r = 0; r < 7; r++) rows.push(parseInt(src[r] || '0', 16)); GLYPH[ch] = rows; }
const BOX = [31, 17, 17, 17, 17, 17, 31];                                  // for non-ASCII characters

function color(c) {
  if (!c) return [0, 0, 0, 255];
  if (typeof c !== 'string') return [0, 0, 0, 255];
  let m = /^#([0-9a-f]{6})$/i.exec(c); if (m) return [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16), 255];
  m = /^#([0-9a-f]{3})$/i.exec(c); if (m) return [17 * parseInt(m[1][0], 16), 17 * parseInt(m[1][1], 16), 17 * parseInt(m[1][2], 16), 255];
  m = /^rgb\(\s*(\d+),\s*(\d+),\s*(\d+)\s*\)$/.exec(c); if (m) return [+m[1], +m[2], +m[3], 255];
  return [90, 90, 90, 255];
}

class Raster {
  constructor(w, h) { this.w = w; this.h = h; this.px = new Uint8Array(w * h * 3).fill(255); this.clip = [0, 0, w, h]; this.stack = []; }
  set(x, y, c, a) { x = Math.round(x); y = Math.round(y); const k = this.clip; if (x < k[0] || y < k[1] || x >= k[2] || y >= k[3] || x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = (y * this.w + x) * 3, al = a === undefined ? 1 : a; for (let j = 0; j < 3; j++) this.px[i + j] = Math.round(this.px[i + j] * (1 - al) + c[j] * al); }
  rect(x, y, w, h, c, a) { for (let j = Math.floor(y); j < Math.ceil(y + h); j++) for (let i = Math.floor(x); i < Math.ceil(x + w); i++) this.set(i, j, c, a); }
  line(x1, y1, x2, y2, c, lw, dash) { const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1))), t = Math.max(1, Math.round(lw || 1)); for (let s = 0; s <= n; s++) { if (dash && dash.length) { const pos = s % (dash[0] + (dash[1] || dash[0])); if (pos >= dash[0]) continue; } const x = x1 + (x2 - x1) * s / n, y = y1 + (y2 - y1) * s / n; for (let a = 0; a < t; a++) for (let b = 0; b < t; b++) this.set(x - (t - 1) / 2 + a, y - (t - 1) / 2 + b, c); } }
  text(s, x, y, size, c, align) {                                          // bitmap font scaled to ~size px; (x, y) is the middle of the line as in the canvas code
    const sc = Math.max(1, Math.round(size / 8)), cw = 6 * sc, tw = s.length * cw; let x0 = align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x; const y0 = y - 3.5 * sc;
    for (const ch of s) { const g = GLYPH[ch] || BOX; for (let r = 0; r < 7; r++) for (let q = 0; q < 5; q++) if (g[r] & (16 >> q)) this.rect(x0 + q * sc, y0 + r * sc, sc, sc, c); x0 += cw; }
  }
  png() {
    const raw = Buffer.alloc((this.w * 3 + 1) * this.h); for (let y = 0; y < this.h; y++) { raw[y * (this.w * 3 + 1)] = 0; Buffer.from(this.px.buffer, y * this.w * 3, this.w * 3).copy(raw, y * (this.w * 3 + 1) + 1); }
    const crcT = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; crcT[n] = c >>> 0; }
    const crc = (b) => { let c = 0xffffffff; for (const v of b) c = crcT[(c ^ v) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
    const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]), cr = Buffer.alloc(4); cr.writeUInt32BE(crc(td)); return Buffer.concat([len, td, cr]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(this.w, 0); ihdr.writeUInt32BE(this.h, 4); ihdr[8] = 8; ihdr[9] = 2;
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
  }
}

/* the recording context: draws into a Raster that is created when the canvas height is known */
function makeCtx(canvasEl, sprites) {
  const st = { fillStyle: '#000', strokeStyle: '#000', lineWidth: 1, font: '10px monospace', textAlign: 'left', globalAlpha: 1, canvas: canvasEl };
  let R = null, path_ = [], dash = [], texts = [];
  const ctx = new Proxy(st, {
    get(t, key) {
      if (key in t) return t[key];
      switch (key) {
        case 'measureText': return (s) => { const px = parseFloat((/([\d.]+)px/.exec(t.font) || [0, 10])[1]); return { width: String(s).length * 0.6 * px }; };
        case 'getLineDash': return () => dash;
        case 'setLineDash': return (d) => { dash = d || []; };
        case 'clearRect': return (x, y, w, h) => { texts = []; R = new Raster(Math.round(canvasEl.clientWidth), Math.round(parseFloat(canvasEl.style.height) || 400)); };
        case 'setTransform': return () => {};
        case 'save': return () => { R.stack.push([R.clip.slice(), t.fillStyle, t.strokeStyle, t.lineWidth, dash]); };
        case 'restore': return () => { const s = R.stack.pop(); if (s) { R.clip = s[0]; t.fillStyle = s[1]; t.strokeStyle = s[2]; t.lineWidth = s[3]; dash = s[4]; } };
        case 'beginPath': return () => { path_ = []; };
        case 'moveTo': return (x, y) => { path_.push(['M', x, y]); };
        case 'lineTo': return (x, y) => { path_.push(['L', x, y]); };
        case 'rect': return (x, y, w, h) => { path_.push(['R', x, y, w, h]); };
        case 'arc': return (x, y, r, a0, a1) => { path_.push(['A', x, y, r]); };
        case 'clip': return () => { const r = path_.find((p) => p[0] === 'R'); if (r) R.clip = [Math.max(R.clip[0], r[1]), Math.max(R.clip[1], r[2]), Math.min(R.clip[2], r[1] + r[3]), Math.min(R.clip[3], r[2] + r[4])]; };
        case 'fillRect': return (x, y, w, h) => R.rect(x, y, w, h, color(t.fillStyle), t.globalAlpha);
        case 'strokeRect': return (x, y, w, h) => { const c = color(t.strokeStyle), lw = t.lineWidth; R.line(x, y, x + w, y, c, lw); R.line(x + w, y, x + w, y + h, c, lw); R.line(x + w, y + h, x, y + h, c, lw); R.line(x, y + h, x, y, c, lw); };
        case 'stroke': return () => { const c = color(t.strokeStyle); let cur = null; for (const p of path_) { if (p[0] === 'M') cur = [p[1], p[2]]; else if (p[0] === 'L' && cur) { R.line(cur[0], cur[1], p[1], p[2], c, t.lineWidth, dash.length ? dash : null); cur = [p[1], p[2]]; } else if (p[0] === 'A') { const n = 24; for (let i = 0; i < n; i++) { const a = 2 * Math.PI * i / n, b = 2 * Math.PI * (i + 1) / n; R.line(p[1] + p[3] * Math.cos(a), p[2] + p[3] * Math.sin(a), p[1] + p[3] * Math.cos(b), p[2] + p[3] * Math.sin(b), c, t.lineWidth); } } } };
        case 'fill': return () => { const c = color(t.fillStyle); for (const p of path_) if (p[0] === 'A') { for (let j = -Math.ceil(p[3]); j <= Math.ceil(p[3]); j++) for (let i = -Math.ceil(p[3]); i <= Math.ceil(p[3]); i++) if (i * i + j * j <= p[3] * p[3]) R.set(p[1] + i, p[2] + j, c, t.globalAlpha); } };
        case 'fillText': return (s, x, y) => { const px = parseFloat((/([\d.]+)px/.exec(t.font) || [0, 10])[1]); R.text(String(s), x, y, px, color(t.fillStyle), t.textAlign); const wd = String(s).length * 0.6 * px; const x0 = t.textAlign === 'center' ? x - wd / 2 : t.textAlign === 'right' ? x - wd : x; texts.push({ s: String(s), x0, x1: x0 + wd, y0: y - px * 0.5, y1: y + px * 0.5 }); };
        case 'drawImage': return (img, x, y, w, h) => { const d = img && img.__img; if (!d) return; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const sx = Math.min(d.w - 1, Math.floor(i * d.w / w)), sy = Math.min(d.h - 1, Math.floor(j * d.h / h)), o = (sy * d.w + sx) * 4; R.set(x + i, y + j, [d.data[o], d.data[o + 1], d.data[o + 2]]); } };
        case 'texts': return texts;
        case 'raster': return () => R;
        case 'createImageData': return (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h });
        case 'putImageData': return (id) => { if (t.canvas) t.canvas.__img = { w: id.width, h: id.height, data: id.data }; };
        case 'createLinearGradient': case 'createRadialGradient': return () => ({ addColorStop() {} });
        default: return () => {};
      }
    },
    set(t, key, v) { t[key] = v; return true; },
  });
  return ctx;
}

const page = loadPage(html, { dpr: 1, console: { log() {}, warn() {}, error() {} } });
const cv = page.el('w03-canvas'); cv.clientWidth = WIDTH; cv.width = WIDTH;
cv.__ctx = makeCtx(cv);
// sprites: every stub canvas created by document.createElement gets a context that stores its image data
const origCreate = page.win.document.createElement; page.win.document.createElement = (tag) => { const e = origCreate(tag); const c = makeCtx(e); e.getContext = () => c; return e; };
page.set('w03-det', det); page.set('w03-mode', mode); page.set('w03-light', light); page.set('w03-k', k);
const ctx = cv.__ctx, R = ctx.raster();
if (!R) { console.error('nothing drawn'); process.exit(1); }
fs.writeFileSync(out, R.png());
const T = ctx.texts;
// text boxes that overlap (as qa_layout.html judges: more than 3 px in both directions) or leave the canvas
let n = 0;
for (let i = 0; i < T.length; i++) {
  const a = T[i]; if (a.x0 < -1 || a.x1 > WIDTH + 1) { console.log('OFF canvas: "' + a.s + '" [' + a.x0.toFixed(0) + ', ' + a.x1.toFixed(0) + '] of ' + WIDTH); n++; }
  for (let j = i + 1; j < T.length; j++) { const b = T[j]; if (a.s === b.s && Math.abs(a.x0 - b.x0) < 0.5 && Math.abs(a.y0 - b.y0) < 0.5) continue; const ox = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), oy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (ox > 3 && oy > 3) { console.log('OVERLAP: "' + a.s + '" and "' + b.s + '" (' + ox.toFixed(0) + ' x ' + oy.toFixed(0) + ')'); n++; } }
}
console.log(out + ': ' + R.w + ' x ' + R.h + ', ' + T.length + ' strings, ' + n + ' layout problem(s), page problems: ' + page.problems.length + (page.problems.length ? ' ' + page.problems[0] : ''));
