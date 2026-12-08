// build_index.js — writes all_lessons/operating_systems/index.html from lessons.json. Run: node tools/os_qa/build_index.js
'use strict';
const fs = require('fs'), path = require('path');
const L = JSON.parse(fs.readFileSync(path.join(__dirname, 'lessons.json'), 'utf8'));
const OUT = path.join(__dirname, '../../all_lessons/operating_systems/index.html');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#x27;');
const PARTS = [
  { from: 1, to: 3, title: 'Part I · A referee for the processor', sub: 'Why the machine needs a referee, the hardware powers that make one possible, and the record it keeps of every program.' },
  { from: 4, to: 6, title: 'Part II · Private memory', sub: 'Every process gets its own addresses, the translation is made small and fast, and memory becomes a cache for the disk.' },
  { from: 7, to: 10, title: 'Part III · Sharing the processor, and each other', sub: 'Who runs next, then threads that share memory on purpose, and the locks and waiting that make sharing safe.' },
  { from: 11, to: 14, title: 'Part IV · Devices and durable files', sub: 'How hardware reports back, how numbered blocks become named files, and how files survive a crash.' },
  { from: 15, to: 18, title: 'Part V · Many programs, many cores, many tenants', sub: 'Programs that cooperate, cores that must agree, machines inside machines, and one command traced end to end.' },
];
let cards = '';
PARTS.forEach(P => {
  cards += `<h2>${P.title}</h2>\n<p>${P.sub}</p>\n<div class="toc-grid">\n`;
  for (let n = P.from; n <= P.to; n++) {
    const x = L[n - 1], num = String(n).padStart(2, '0');
    cards += `  <a class="toc-card" href="${x.file}">\n    <div class="num">${num}</div>\n    <div>\n      <div class="ttl">${esc(x.short)}</div>\n      <div class="sum">${esc(x.thisStep)}</div>\n` +
      (x.forces ? `      <div class="sum"><em>Leaves open:</em> ${esc(x.forces)}</div>\n` : '') + `    </div>\n  </a>\n`;
  }
  cards += '</div>\n';
});
const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="Operating Systems, from first principles: an ${L.length}-lesson forced chain from two programs on bare hardware to virtual machines and containers, with a tiny simulated machine in every page.">
<title>Operating Systems, from first principles</title>
<link rel="stylesheet" href="style.css">
<link rel="stylesheet" href="../../assets/theme.css" data-site-theme>
<script src="../../assets/theme.js" data-site-theme></script>
</head>
<body>
<header class="topnav"><div class="inner"><a class="crumb-link" href="../index.html">Fundamentals</a><span class="crumb">/</span><span class="crumb">Operating Systems</span><span class="crumb">/</span><span class="crumb">index</span><span class="step-pill">${L.length} lessons · ~9h read</span></div></header>
<main>

<h1>Operating Systems, from first principles</h1>
<p class="subtitle">Every program on a computer behaves as if it had the processor, the memory and the disk to itself, and none of them does. This track builds the referee that makes that possible, one forced step at a time: each lesson exists because the previous one left a problem it could not solve.</p>

<div class="callout">
  <div class="label">The seed question</div>
  How do many programs share one machine safely, each acting as if it had the machine to itself?
</div>

<div class="callout">
  <div class="label">The one idea</div>
  An operating system is a referee that hands out illusions: a private processor, a private memory, storage that outlives the program. Each illusion is only as good as the hardware mechanism that makes it cheap and the rule that makes it enforceable: a mode bit and a timer, page tables and a TLB, interrupts and a journal.
</div>

<div class="callout">
  <div class="label">Who this is for</div>
  An engineer who can read a short program and knows what a function call, a pointer and an array are. No assembly or kernel experience is assumed: the track's machine has 18 instructions and lesson 1 introduces the ten it needs. <a href="../cpp/lessons/index.html">C++ from the Machine Up</a> covers the same hardware from the language side.
</div>

<div class="callout source-note">
  <div class="label">How this track is built</div>
  <strong>(1) A chain, not a survey.</strong> Every lesson opens with the problem the previous one could not solve and closes by naming the next. <strong>(2) One machine throughout.</strong> A tiny seeded simulator (<code>os_lab.js</code>: 4 registers, 128 bytes of memory, 8 page frames, a disk) runs in every page, so a race, a page fault or a crash mid-update can be watched rather than asserted. Where the toy is too small to show something honestly, the lesson says so. <strong>(3) Facts from primary sources.</strong> Every number about a real system comes from a man page, kernel documentation, a paper or a textbook worked example, and every computed number is re-derived by a script.
</div>

${cards}
<div class="callout ok"><div class="label">What you can do at the end</div>Explain, step by step and with numbers, what the kernel and the hardware do when you type a command: how the shell creates the process, how its pages arrive, how it shares the processor and the memory with everything else, how its output reaches a file that survives a crash, and what changes inside a virtual machine or a container.</div>

<footer class="lesson-nav"><a href="../index.html"><span class="dir">Back</span><span class="ttl">All lessons</span></a><a class="next" href="${L[0].file}"><span class="dir">Start</span><span class="ttl">01 · ${esc(L[0].short)}</span></a></footer>
</main>
</body>
</html>
`;
fs.writeFileSync(OUT, html);
console.log('wrote', OUT, Buffer.byteLength(html), 'bytes');
