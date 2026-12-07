// checks/10.js — every number lesson 10 quotes (analytic + the widget's toy pool, read back from the page).
'use strict';
const path = require('path');
const { loadPage } = require('../../chain/dom_probe.js');
const f3 = x => x.toFixed(3);
const deg = (p, G) => Math.pow(p, G) + Math.pow(1 - p, G);
console.log('§2 no-signal probability p^G+(1-p)^G:');
for (const [G, p] of [[4, 0.9], [16, 0.9], [16, 0.02], [16, 0.5]]) console.log(`  G ${G}, p ${p}: ${deg(p, G).toPrecision(3)}`);
console.log('§3 probe K=8 at p=0.05, P(0 of 8) =', f3(Math.pow(0.95, 8)));
function C(n, k) { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
const ub = (n, c, k) => (n - c < k ? 1 : 1 - C(n - c, k) / C(n, k));
const plug = (n, c, k) => 1 - Math.pow(1 - c / n, k);
console.log('§5 n=16 c=2: C(14,8) =', C(14, 8), ' C(16,8) =', C(16, 8));
for (const k of [1, 8, 16]) console.log(`  k ${k}: unbiased ${f3(ub(16, 2, k))}  plug-in ${f3(plug(16, 2, k))}`);
// numerically stable form used in the widget's core JS gives the same
const stable = (n, c, k) => { if (n - c < k) return 1; let pr = 1; for (let i = n - c + 1; i <= n; i++) pr *= 1 - k / i; return 1 - pr; };
console.log('  stable form k=8:', f3(stable(16, 2, 8)));
console.log('§1 Tülu 3 SFT/RLVR ratio 939,344 / 29,946 =', (939344 / 29946).toFixed(1));

const page = loadPage(path.join(__dirname, '../../../all_lessons/rl_for_llms/10_the_prompt_set.html'), { console: { log() {}, warn() {}, error() {} } });
const rd = () => ['w10-p1', 'w10-p256', 'w10-x', 'w10-kept', 'w10-deg', 'w10-sig'].map(id => page.text(id)).join(' | ');
const set = (s, g, f) => { page.set('w10-g', g); page.set('w10-f', f); page.set('w10-s', s); return rd(); };
console.log('widget s=100 G=16 f=0   :', set(100, 3, 0));
console.log('widget s=0   G=16 f=0   :', set(0, 3, 0));
console.log('widget s=0   G=16 f=0.05:', set(0, 3, 5));
console.log('widget s=100 G=16 f=0.05:', set(100, 3, 5));
// recompute independently from the same generator (copied constants) to count prompts that got harder
function qn(p){var a=[-39.69683028665376,220.9460984245205,-275.9285104469687,138.357751867269,-30.66479806614716,2.506628277459239],b=[-54.47609879822406,161.5858368580409,-155.6989798598866,66.80131188771972,-13.28068155288572],c=[-0.007784894002430293,-0.3223964580411365,-2.400758277161838,-2.549732539343734,4.374664141464968,2.938163982698783],d=[0.007784695709041462,0.3224671290700398,2.445134137142996,3.754408661907416],q,r;
if(p<0.02425){q=Math.sqrt(-2*Math.log(p));return(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
if(p>1-0.02425){q=Math.sqrt(-2*Math.log(1-p));return-(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);}
q=p-0.5;r=q*q;return(((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);}
const sgm = x => 1 / (1 + Math.exp(-x));
const Z0 = []; for (let i = 0; i < 1000; i++) { const u = (i + 0.5) / 1000; Z0.push(u < 0.12 ? null : -1.2 + 2.2 * qn((u - 0.12) / 0.88)); }
const pn = (z, s) => (z === null ? 0 : sgm(z + 4 * s * Math.tanh(z + 3.5)));
let h = 0, h1 = 0; const lo = sgm(Z0[120]), hi = sgm(Z0[999]);
Z0.forEach(z => { const a = pn(z, 0), b = pn(z, 1); if (b < a) { h++; if (a > 0.01) h1++; } });
console.log('toy: prompts harder after training', h, ', of which base p > 1%:', h1, ' base pass-rate range', lo.toFixed(4), '…', hi.toFixed(3));
if (page.problems.length) { console.log('PAGE PROBLEMS', page.problems); process.exit(1); }
