#!/usr/bin/env node
// tools/design/shot.js — screenshot pages with headless Chrome at a real viewport width (phones included:
// plain --window-size cannot go below 500 px). Light or dark theme, full page or one viewport.
//
//   node tools/design/shot.js OUT.png PAGE [--width 390] [--height 844] [--dark] [--full] [--scroll Y] [--why] [--eval JS] [--scale 1]
//   node tools/design/shot.js --batch LIST.tsv     (lines: OUT.png<TAB>PAGE<TAB>flags…; one Chrome for all)
//
// PAGE is a path under the repo root (all_lessons/war/lessons/index.html) or a file:// / http URL.
// Reports horizontal overflow (document wider than the viewport) on stderr: "OVERFLOW <px> PAGE".
// Light on the machine: one Chrome, one tab, sequential. No server needed (file://).
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.resolve(__dirname, '..', '..');

function parse(argv) {
  const o = { width: 1280, height: 900, dark: false, full: false, scroll: 0, pos: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--width') o.width = +argv[++i];
    else if (a === '--height') o.height = +argv[++i];
    else if (a === '--dark') o.dark = true;
    else if (a === '--full') o.full = true;
    else if (a === '--scroll') o.scroll = +argv[++i];
    else if (a === '--why') o.why = true;
    else if (a === '--eval') o.eval = argv[++i];
    else if (a === '--scale') o.scale = +argv[++i];
    else o.pos.push(a);
  }
  return o;
}
const toUrl = p => /^(file|https?):/.test(p) ? p : 'file://' + path.resolve(ROOT, p);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function main() {
  const argv = process.argv.slice(2);
  let jobs = [];
  if (argv[0] === '--batch') {
    for (const line of fs.readFileSync(argv[1], 'utf8').split('\n')) {
      if (!line.trim() || line.startsWith('#')) continue;
      const parts = line.split('\t'); const o = parse(parts.slice(2).join(' ').split(/\s+/).filter(Boolean));
      o.pos = [parts[0], parts[1]]; jobs.push(o);
    }
  } else jobs = [parse(argv)];
  if (!jobs.length || jobs.some(j => j.pos.length < 2)) { console.error('usage: shot.js OUT.png PAGE [flags] | --batch LIST'); process.exit(2); }

  const port = 9300 + Math.floor(Math.random() * 500);
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'shot-'));
  const chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run',
    '--no-default-browser-check', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, 'about:blank'],
    { stdio: 'ignore' });
  const cleanup = () => { try { chrome.kill('SIGKILL'); } catch (e) {} try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} };
  process.on('exit', cleanup);

  let target;
  for (let i = 0; i < 300 && !target; i++) {
    await sleep(100);
    try { const r = await fetch(`http://127.0.0.1:${port}/json/list`); target = (await r.json()).find(t => t.type === 'page'); } catch (e) {}
  }
  if (!target) { console.error('chrome did not start'); process.exit(1); }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const waiters = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const { res, rej } = pending.get(m.id); pending.delete(m.id); m.error ? rej(new Error(m.error.message)) : res(m.result); }
    else if (m.method) for (const w of waiters.splice(0)) w(m);
  };
  const send = (method, params = {}) => new Promise((res, rej) => { const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params })); });
  const evaluate = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result.value;
  await send('Page.enable'); await send('Runtime.enable');

  for (const j of jobs) {
    const [out, page] = j.pos;
    const mobile = j.width < 700;
    await send('Emulation.setDeviceMetricsOverride', { width: j.width, height: j.height, deviceScaleFactor: j.scale || 2, mobile });
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: j.dark ? 'dark' : 'light' }] });
    // theme.js honours a stored choice first: set it for this origin, then load
    const load = async () => {
      const loaded = new Promise(res => { const f = m => { if (m.method === 'Page.loadEventFired') res(); else waiters.push(f); }; waiters.push(f); });
      await send('Page.navigate', { url: toUrl(page) });
      await Promise.race([loaded, sleep(8000)]);
    };
    await load();
    const want = j.dark ? 'dark' : 'light';
    const had = await evaluate(`(function(){try{var v=localStorage.getItem('site-theme');localStorage.setItem('site-theme','${want}');return v}catch(e){return '${want}'}})()`);
    if (had !== want) await load();   // reload so theme.js starts in the wanted theme
    await sleep(700);   // widgets draw on load / rAF
    if (j.scroll) { await evaluate(`window.scrollTo(0, ${j.scroll}); 1`); await sleep(200); }
    const dims = await evaluate(`({w: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight})`);
    if (dims.w > j.width + 1) {
      console.error(`OVERFLOW ${dims.w - j.width}px ${page} @${j.width}`);
      if (j.why) console.error(await evaluate(`[...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > ${j.width} + 1 && r.width > 0; })
        .filter(e => ![...e.children].some(c => c.getBoundingClientRect().right > ${j.width} + 1)).slice(0, 12)
        .map(e => '  ' + e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\\s+/).join('.') : '') + ' right=' + Math.round(e.getBoundingClientRect().right)).join('\\n')`));
    }
    if (j.eval) console.log(JSON.stringify(await evaluate(j.eval), null, 1));
    const params = { format: 'png', captureBeyondViewport: !!j.full };
    if (j.full) params.clip = { x: 0, y: 0, width: j.width, height: Math.min(dims.h, 16000), scale: 1 };
    const shot = await send('Page.captureScreenshot', params);
    fs.writeFileSync(out, Buffer.from(shot.data, 'base64'));
    console.log(out);
  }
  ws.close(); cleanup(); process.exit(0);
}
main().catch(e => { console.error(e.message); process.exit(1); });
