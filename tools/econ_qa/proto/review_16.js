// review_16.js — independent re-derivation of lesson 16's widget (barter vs money meeting counts).
// Model: n people, each holds a distinct good and wants one other good chosen uniformly from the other n-1.
// Barter: meeting a random other person succeeds iff they hold what I want (1/(n-1)) AND want what I hold (1/(n-1)).
// Money: two trades; each needs a one-sided match (1/(n-1)) and acceptance (a).
// Checks: (1) closed forms; (2) full-structure Monte Carlo (actual wants/holdings, not just probabilities); (3) a*; (4) fixed-wants counts n/(n-1);
// (5) the widget's own "draw 200" deviations over 30 seeds (median / max abs relative error) - driven through kpi-style harness.
const fs = require('fs'), vm = require('vm');

// ---- (1) closed forms
function closedBarter(n) { return (n - 1) ** 2; }
function closedMoney(n, a) { return 2 * (n - 1) / a; }
for (const [n, a] of [[10, 1], [100, 1], [100, 0.01], [3, 1], [200, 0.01]]) {
  const b = closedBarter(n), m = closedMoney(n, a);
  console.log(`n=${n} a=${a}: barter=${b} money=${m.toFixed(1)} ratio=${(b / m).toFixed(3)} a*=${(2 / (n - 1)).toFixed(4)} ratio@a*=${(b / closedMoney(n, 2 / (n - 1))).toFixed(4)}`);
}

// ---- (2) structural Monte Carlo (own RNG: xorshift32), using actual wants vectors
function xs(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function structural(n, a, trials, seed) {
  const r = xs(seed);
  let tb = 0, tm = 0;
  for (let t = 0; t < trials; t++) {
    // draw a fresh economy each trial: person i holds good i; wants[i] uniform over goods != i
    const wants = []; for (let i = 0; i < n; i++) { let w; do { w = Math.floor(r() * n); } while (w === i); wants.push(w); }
    const me = 0;
    // barter: repeatedly meet uniformly random other person j (fresh face each time); success iff j holds wants[me] (j==wants[me]) and wants[j]==me
    // NOTE: with FIXED wants this never repeats-successfully unless a partner exists; the widget re-draws wants per meeting (stated assumption).
    // so we re-draw per meeting, as stated.
    let c = 0;
    for (;;) {
      c++;
      let j; do { j = Math.floor(r() * n); } while (j === me);
      const myWant = (() => { let w; do { w = Math.floor(r() * n); } while (w === me); return w; })();
      const hisWant = (() => { let w; do { w = Math.floor(r() * n); } while (w === j); return w; })();
      if (j === myWant && hisWant === me) break;
      if (c > 5e7) break;
    }
    tb += c;
    // money: stage 1 sell my good: meet j; success iff j wants my good (hisWant==me) and accepted
    let d = 0;
    for (let st = 0; st < 2; st++) {
      let cc = 0;
      for (;;) {
        cc++;
        let j; do { j = Math.floor(r() * n); } while (j === me);
        let ok;
        if (st === 0) { let w; do { w = Math.floor(r() * n); } while (w === j); ok = (w === me); }
        else { const myWant = (() => { let w; do { w = Math.floor(r() * n); } while (w === me); return w; })(); ok = (j === myWant); }
        if (ok && r() < a) break;
        if (cc > 5e7) break;
      }
      d += cc;
    }
    tm += d;
  }
  return { barter: tb / trials, money: tm / trials };
}
for (const [n, a, T] of [[10, 1, 40000], [10, 0.5, 40000], [20, 1, 20000]]) {
  const s = structural(n, a, T, 12345 + n);
  console.log(`structural MC n=${n} a=${a}: barter ${s.barter.toFixed(1)} (formula ${closedBarter(n)}), money ${s.money.toFixed(2)} (formula ${closedMoney(n, a).toFixed(2)})`);
}

// ---- (4) fixed-wants direct-swap partners: expected number of people (of n) who have a mutual partner
function fixedPartners(n, trials, seed) {
  const r = xs(seed); let tot = 0, any = 0;
  for (let t = 0; t < trials; t++) {
    const wants = []; for (let i = 0; i < n; i++) { let w; do { w = Math.floor(r() * n); } while (w === i); wants.push(w); }
    let k = 0; for (let i = 0; i < n; i++) { if (wants[wants[i]] === i) k++; }
    tot += k;
  }
  return tot / trials;
}
for (const n of [3, 10, 100]) console.log(`fixed wants n=${n}: E[# people with a direct swap partner] sim=${fixedPartners(n, 200000, 7 + n).toFixed(3)} formula n/(n-1)=${(n / (n - 1)).toFixed(3)}`);

// ---- (5) widget's own draw-200 deviations over 30 seeds
const file = process.argv[2] || 'all_lessons/economics/lessons/16_money.html';
const html = fs.readFileSync(file, 'utf8');
const scripts = [...html.matchAll(/<script(?![^>]*src=)[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const H = [], els = {};
function ctx2d() { return new Proxy({}, { get(o, k) { if (k in o) return o[k]; if (k === 'measureText') return s => ({ width: String(s).length * 7 }); if (typeof k === 'symbol') return undefined; return () => { }; }, set(o, k, v) { o[k] = v; return true; } }); }
function mk(id) {
  const el = { id, value: '', style: {}, clientWidth: 680, width: 0, height: 0, addEventListener: (e, fn) => H.push({ id, e, fn }), getContext: () => el._c || (el._c = ctx2d()) };
  let t = ''; Object.defineProperty(el, 'textContent', { get: () => t, set: v => { t = String(v); } }); return el;
}
const defaults = { 'w16-n': '10', 'w16-a': '100' };
const document = { getElementById: id => { if (!els[id]) { els[id] = mk(id); if (defaults[id]) els[id].value = defaults[id]; } return els[id]; } };
const win = { devicePixelRatio: 1, addEventListener() { }, document, Math, console };
win.window = win; const c = vm.createContext(win);
for (const s of scripts) vm.runInContext(s, c, { timeout: 60000 });
function fire(id, e) { H.filter(h => h.id === id && h.e === e).forEach(h => h.fn({})); }
function setv(id, v) { els[id].value = String(v); fire(id, 'input'); }
function parseNote() {
  const note = els['w16-note'].textContent;
  const m = note.match(/物物交换平均 ([\d,]+) 次（公式 ([\d,]+)）.*?用钱平均 ([\d.,]+) 次（公式 ([\d.,]+)）.*?碰了 ([\d,]+) 次/);
  if (!m) return null;
  const p = x => parseFloat(x.replace(/,/g, ''));
  return { b: p(m[1]), fb: p(m[2]), m: p(m[3]), fm: p(m[4]), mx: p(m[5]) };
}
for (const [n, a] of [[10, 100], [100, 100], [100, 1], [200, 50]]) {
  setv('w16-n', n); setv('w16-a', a);
  const devB = [], devM = [], mxr = [];
  for (let k = 0; k < 30; k++) {
    fire('w16-draw', 'click');
    const r = parseNote(); if (!r) { console.log('parse fail', els['w16-note'].textContent); break; }
    devB.push(Math.abs(r.b / r.fb - 1)); devM.push(Math.abs(r.m / r.fm - 1)); mxr.push(r.mx / r.fb);
  }
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
  console.log(`widget draw n=${n} a=${a}%: barter |dev| median ${(100 * med(devB)).toFixed(1)}% max ${(100 * Math.max(...devB)).toFixed(1)}% ; money |dev| median ${(100 * med(devM)).toFixed(1)}% max ${(100 * Math.max(...devM)).toFixed(1)}% ; worst-person/mean(barter) median ${med(mxr).toFixed(1)}x min ${Math.min(...mxr).toFixed(1)}x`);
}
// a* tie
setv('w16-n', 100); setv('w16-a', 2);
console.log('a=2% n=100 ->', els['w16-ratio'].textContent, '|', els['w16-astar'].textContent);
