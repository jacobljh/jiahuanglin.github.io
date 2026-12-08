// checks/09.js — every number lesson 09 (flow control) quotes. Run: node tools/net_qa/checks/09.js
// The widget runs a flow-control model written for the page (no congestion window; window updates on reads).
// This script extracts that exact function from the page, between the <flowsim> markers, and runs it.
'use strict';
const fs = require('fs'), path = require('path');
const html = fs.readFileSync(path.join(__dirname, '../../../all_lessons/networking/09_flow_control.html'), 'utf8');
const src = html.slice(html.indexOf('// <flowsim>'), html.indexOf('// </flowsim>'));
const flowSim = new Function(src + '; return flowSim;')();
const PATHS = { lab: { rate: 20, delay: 20, queue: 67 }, far: { rate: 100, delay: 50, queue: 833 } };
const APPS = [1, 2, 5, 10, 15, 20, 25, Infinity];
const rtt = p => 2 * PATHS[p].delay + 12000 / (PATHS[p].rate * 1000);
const bdp = p => PATHS[p].rate * 1000 * rtt(p) / 12000;
// widget scenario — identical to the page's run()
function run(appMbps, rbuf, p, stall) {
  return flowSim(Object.assign({ rbuf: rbuf, app: appMbps === Infinity ? Infinity : appMbps / 12, dur: 10000, sampleMs: 20, mark: 2000,
    stall: stall ? [4000, 6000] : null }, PATHS[p]));
}
const mean = a => a.slice(100).reduce((x, y) => x + y, 0) / (a.length - 100);   // after 2 s
const bound = (a, rb, p) => Math.min(PATHS[p].rate, rb * 12000 / rtt(p) / 1000, a);
const s = (r, a, rb, p) => `goodput ${r.goodput.toFixed(2)} Mbit/s (bound ${bound(a, rb, p).toFixed(2)}), drops ${r.drops}, resent ${r.rtx}, zero-window episodes ${r.zero}, mean window ${mean(r.S.adv).toFixed(1)}, mean in flight ${mean(r.S.fl).toFixed(1)}, mean buffer ${mean(r.S.buf).toFixed(1)}`;
['lab', 'far'].forEach(p => console.log(`path ${p}: RTT ${rtt(p).toFixed(2)} ms, pipe ${bdp(p).toFixed(1)} packets, queue ${PATHS[p].queue}, pipe + queue ${(bdp(p) + PATHS[p].queue).toFixed(1)}`));

// §2 a slow reader
const a5 = 5 / 12;
console.log(`§2 app 5 Mbit/s = ${a5.toFixed(4)} packets/ms; window at equilibrium = rate x RTT = ${(a5 * rtt('lab')).toFixed(1)} packets on the lab path`);
console.log(`§2 lab, buffer 100, app 5: ${s(run(5, 100, 'lab'), 5, 100, 'lab')}`);
console.log(`§2 first window 100 into a queue that holds 67 + 1: ${100 - 68} dropped`);
console.log(`§2 same, app stalls 4-6 s: ${s(run(5, 100, 'lab', true), 5, 100, 'lab')}; expected goodput 5 x 6/8 = ${(5 * 6 / 8).toFixed(2)}`);

{ const r = run(5, 100, 'lab'); const j = r.S.adv.findIndex(v => v <= 18); console.log(`§2 window first <= 18 packets at ${(j * 20)} ms`); }
console.log(`§6 far, buffer 1000: opening burst 1000 - (833 + 1) = ${1000 - 834} dropped; slow reader run drops ${run(5, 1000, 'far').drops}`);
// §3 the window caps throughput
console.log(`§3 65,535 B field: 65,535 x 8 / RTT: lab ${(65535 * 8 / rtt('lab') / 1000).toFixed(1)} Mbit/s, far ${(65535 * 8 / rtt('far') / 1000).toFixed(2)} Mbit/s (at exactly 40 / 100 ms: ${(65535 * 8 / 40 / 1000).toFixed(1)} / ${(65535 * 8 / 100 / 1000).toFixed(2)})`);
console.log(`§3 43 whole packets = ${43 * 1500} B: lab bound ${(43 * 12000 / rtt('lab') / 1000).toFixed(2)}, far bound ${(43 * 12000 / rtt('far') / 1000).toFixed(2)} Mbit/s`);
['lab', 'far'].forEach(p => { const r = run(Infinity, 43, p); console.log(`§3 buffer 43, instant app, ${p}: ${s(r, Infinity, 43, p)}; link used ${(100 * r.goodput / PATHS[p].rate).toFixed(0)}%`); });
console.log(`§3 window to fill: lab ${bdp('lab').toFixed(1)} packets = ${(bdp('lab') * 1500 / 1000).toFixed(1)} KB; far ${bdp('far').toFixed(0)} packets = ${(bdp('far') * 1500 / 1e6).toFixed(2)} MB`);

// §4 window scaling
console.log(`§4 max scaled window 65,535 x 2^14 = ${65535 * 2 ** 14} B ~ 2^30 = ${2 ** 30} B (1 GiB); over 100 ms that is ${(2 ** 30 * 8 / 0.1 / 1e9).toFixed(1)} Gbit/s`);
const need = 10e9 * 0.1 / 8; let k = 0; while (65535 * 2 ** k < need) k++;
console.log(`§4 10 Gbit/s x 100 ms = ${(need / 1e6).toFixed(0)} MB of window -> shift ${k} (65,535 x 2^${k} = ${(65535 * 2 ** k / 1e6).toFixed(0)} MB)`);
{ let kf = 0; const nf = bdp('far') * 1500; while (65535 * 2 ** kf < nf) kf++; console.log(`§4 far path pipe ${(nf / 1e6).toFixed(2)} MB -> shift ${kf}`); }

// §5 BBR paper example
console.log(`§5 8 MB / 200 ms = ${(8 * 2 ** 20 * 8 / 0.2 / 1e6).toFixed(1)} Mbit/s with MB = 2^20 B (${(8e6 * 8 / 0.2 / 1e6).toFixed(0)} with 10^6); the paper says 335`);

// §6 the network is not protected
['lab', 'far'].forEach(p => [43, 100, 1000].forEach(rb => console.log(`§6 ${p}, buffer ${rb}, instant app: ${s(run(Infinity, rb, p), Infinity, rb, p)}`)));
console.log(`§6 1,000-packet window = ${(1000 / bdp('lab')).toFixed(1)} lab pipes; buffer 43 leaves the lab link ${(100 - 100 * 43 * 12000 / rtt('lab') / 1000 / 20).toFixed(0)}% idle`);
console.log(`§6 two flows with windows of 100 on the lab path: ${2 * 100} > pipe + queue ${(bdp('lab') + 67).toFixed(0)}`);
console.log(`§6 lab, buffer 100: standing excess over the pipe ${(100 - bdp('lab')).toFixed(0)} packets = ${((100 - bdp('lab')) * 0.6).toFixed(1)} ms`);

// reviewer: a window of exactly one lab pipe vs one more packet (instant reader); 80 whole windows in the far 8 s average
[68, 69].forEach(rb => console.log(`§6 lab, buffer ${rb}, instant app: ${s(run(Infinity, rb, 'lab'), Infinity, rb, 'lab')}`));
console.log(`§3 far, buffer 43: 8 s / RTT = ${(8000 / rtt('far')).toFixed(1)} windows; 80 x 43 packets over 8 s = ${(80 * 43 * 12000 / 8000 / 1000).toFixed(2)} Mbit/s`);

// widget grid and timing
console.log('widget grid (steady reader): goodput / drops / zero-window');
['lab', 'far'].forEach(p => [43, 100, 1000].forEach(rb => console.log(`  ${p} ${rb}: ` + APPS.map(a => { const r = run(a, rb, p); return `${a === Infinity ? 'inst' : a}:${r.goodput.toFixed(1)}/${r.drops}/${r.zero}`; }).join('  '))));
let worst = 0; ['lab', 'far'].forEach(p => [43, 100, 1000].forEach(rb => [false, true].forEach(st => { const t0 = process.hrtime.bigint(); run(Infinity, rb, p, st); worst = Math.max(worst, Number(process.hrtime.bigint() - t0) / 1e6); })));
console.log(`widget: slowest single run ${worst.toFixed(0)} ms in node`);
