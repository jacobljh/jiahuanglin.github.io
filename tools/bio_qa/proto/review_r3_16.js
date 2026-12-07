// review r3: lesson 16 — binomial tail, self-test arithmetic, and the seed spread claim (start 28–32, full match 10–13)
const fs=require('fs');const html=fs.readFileSync('all_lessons/biology/lessons/16_immunity.html','utf8');
const src=html.match(/function lcg[\s\S]*?\n  function compute/)[0].replace(/\n  function compute$/,'');
const L=40;const immune=new Function('L',src+'; return immune;')(L);
let tail=0,c=1;for(let k=0;k<=40;k++){if(k>0)c=c*(41-k)/k;if(k>=30)tail+=c;}tail/=Math.pow(2,40);
console.log('P(>=30)',tail.toExponential(3),'1000p',(1000*tail).toFixed(2),'50p',(50*tail).toFixed(3),'P(none in 50)',Math.pow(1-tail,50).toFixed(3));
const starts={},fulls={};for(let s=1;s<=97;s++){const r=immune(1000,30,0.02,s,null,0,30);starts[r.best[0]]=(starts[r.best[0]]||0)+1;fulls[r.reached]=(fulls[r.reached]||0)+1;}
console.log('start distribution over seeds 1..97',starts);console.log('full-match round distribution',fulls);
