// check incoming/outgoing batons of lessons 08–11 verbatim in .chain and 下一步
const fs=require('fs');const j=require('../lessons.json');const B=j.batons;
const pad=n=>String(n).padStart(2,'0');
for(const n of [8,9,10,11]){const l=j.lessons.find(x=>+x.n===n);const s=fs.readFileSync(`all_lessons/war/lessons/${l.slug}.html`,'utf8');
 const inB=B[pad(n-1)+'-'+pad(n)], outB=B[pad(n)+'-'+pad(n+1)];
 const chain=(s.match(/<div class="chain">([\s\S]*?)<\/div>/)||[])[1]||'';
 const next=(s.match(/<div class="label">下一步<\/div>([\s\S]*?)<\/div>/)||[])[1]||'';
 console.log(n,'in-chain',chain.includes(inB),'out-chain',chain.includes(outB),'next-starts',next.startsWith(outB),'h1',s.includes('<h1>'+l.h1+'</h1>'));}
