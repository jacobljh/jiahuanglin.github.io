// r27 — 课 27 Rhythm & Hues：年收入 1 亿美元、EBITDA 6%；延期每月 120–160 万（创始人的说法）。万美元。node tools/film_qa/proto/r27.js
const E=600,C=9400;
const f=(x,d,s)=>({x,d,s,多做自付:Math.round(C*x*(1-s)),剩:Math.round(E-C*x*(1-s)),延期自付:[120,160].map(m=>m*d*(1-s)),几年:[120,160].map(m=>(m*d*(1-s)/E).toFixed(1)),片方多付:[120,160].map(m=>Math.round(s*(C*x+m*d)))});
for(const a of [[0,0,0],[.064,0,0],[.0625,0,0],[0,4,0],[0,5,0],[0,20,0],[0,20,.5],[.2,0,0],[.2,0,.7]])console.log(JSON.stringify(f(...a)));
console.log('归零点',(6/94*100).toFixed(2)+'%','延期归零(月)',E/160,E/120,'原话 2400–3000 =',2400/E,3000/E,'年');
console.log('泰坦尼克 138 天→',138/2,'剪辑日 =',138/2/5,'周；ILM 英国归零',(900/8530*100).toFixed(1)+'%');
