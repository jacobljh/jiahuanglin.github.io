// w04.js — prototype of the lesson-04 codon reader (standard genetic code) + self-check arithmetic.
'use strict';
const bases = 'TCAG', aa = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
const code = {}; let idx = 0; for (const a of bases) for (const b of bases) for (const c of bases) code[a + b + c] = aa[idx++];
// full table
let syn = 0, mis = 0, non = 0, tot = 0, th = 0, thS = 0;
for (const cod in code) { if (code[cod] === '*') continue; for (let p = 0; p < 3; p++) for (const b of bases) { if (b === cod[p]) continue; const m = cod.slice(0, p) + b + cod.slice(p + 1); tot++; if (code[m] === code[cod]) { syn++; if (p === 2) thS++; } else if (code[m] === '*') non++; else mis++; if (p === 2) th++; } }
console.log(`table: ${tot} subs: syn ${syn} (${(syn/tot*100).toFixed(1)}%) mis ${mis} (${(mis/tot*100).toFixed(1)}%) non ${non} (${(non/tot*100).toFixed(1)}%); third-pos syn ${thS}/${th}=${(thS/th*100).toFixed(1)}%`);
const SEQ = process.argv[2] || 'ATGTGGGTAGCAGTAGGTGAGCGGCTTCGCCAGGTAAGTCGG';
console.log('seq', SEQ, SEQ.length);
const tr = s => { const out = []; for (let i = 0; i + 3 <= s.length; i += 3) { const a = code[s.slice(i, i + 3)]; out.push(a); if (a === '*') break; } return out; };
console.log('protein', tr(SEQ).join(''));
let c = { syn: [0,0,0], mis: [0,0,0], non: [0,0,0] };
for (let i = 0; i < SEQ.length; i++) for (const b of bases) { if (b === SEQ[i]) continue; const m = SEQ.slice(0, i) + b + SEQ.slice(i + 1); const ci = Math.floor(i / 3) * 3; const o = code[SEQ.slice(ci, ci + 3)], n = code[m.slice(ci, ci + 3)]; const k = n === o ? 'syn' : n === '*' ? 'non' : 'mis'; c[k][i % 3]++; }
const S = c.syn.reduce((a,b)=>a+b), M = c.mis.reduce((a,b)=>a+b), N = c.non.reduce((a,b)=>a+b), T = S+M+N;
console.log(`seq subs ${T}: syn ${S} (${(S/T*100).toFixed(1)}%) mis ${M} non ${N}; by pos syn ${c.syn} mis ${c.mis} non ${c.non}; third syn ${(c.syn[2]/14/3*100).toFixed(1)}%`);
// frameshifts: insert each base after each position; deletion of each position: where does the first stop appear?
function firstStop(s) { for (let i = 0; i + 3 <= s.length; i += 3) if (code[s.slice(i, i + 3)] === '*') return i / 3 + 1; return -1; }
for (let i = 1; i <= 42; i++) { const r = []; for (const b of 'ACGT') r.push(b + ':' + firstStop(SEQ.slice(0, i) + b + SEQ.slice(i))); r.push('del:' + firstStop(SEQ.slice(0, i - 1) + SEQ.slice(i))); if (i <= 12) console.log('after', i, r.join(' ')); }
// self-check arithmetic
console.log('Q: 2-letter words 4^2 =', 4**2, '; 3-letter 4^3 =', 4**3, '; 64-3 =', 61);
console.log('Q: coding share 1–2% of 3.055e9 →', (0.01*3.055e9/1e6).toFixed(0), '–', (0.02*3.055e9/1e6).toFixed(0), 'million letters; 20000 genes × ~? ');
// self-check (page) — Q1 binary alphabet, Q2 GCx / position-11 substitutions, Q3 100 random substitutions
console.log('Q1: need ≥21 words; 2^4 =', 2**4, ', 2^5 =', 2**5);
console.log('Q2: GC* →', ['T','C','A','G'].map(b => 'GC' + b + '=' + code['GC' + b]).join(' '), '| G*A →', ['A','G','T'].map(b => 'G' + b + 'A=' + code['G' + b + 'A']).join(' '));
console.log('Q3: per 100 subs: syn', (134/549*100).toFixed(1), 'non', (23/549*100).toFixed(1), 'mis', (392/549*100).toFixed(1));
console.log('coding 1–2% of 3.1e9:', 0.01*3.1e9/1e4, '–', 0.02*3.1e9/1e4, '万 letters');
