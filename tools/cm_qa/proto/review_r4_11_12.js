// review r4 — self-check numbers for lessons 11 and 12
// 11 Q1: scalar Gaussian posterior, prior var 1
for (const s of [0.5, 2]) { const pv = 1/(1+1/(s*s)); console.log('11 sigma', s, 'post var', pv.toFixed(3), 'removed', (1-pv).toFixed(3), 'data weight', (1/(1+s*s)).toFixed(3)); }
console.log('11 chance 1/120 =', (100/120).toFixed(3)+'%', ' honest band outside 16*P(|z|>1)=', (16*0.3173).toFixed(2));
// 12 Q1: L after 100 ms, continuous and 1-ms Euler
console.log('12 1-e^-100/30 =', (1-Math.exp(-100/30)).toFixed(4), ' Euler', (1-Math.pow(1-1/30,100)).toFixed(4));
for (const c of [0.41,0.42]) console.log('   L(100) c', c, (c*(1-Math.exp(-100/30))).toFixed(3));
// 12 Q2: fixed points of W = S(gW - 0.7), S slope 8; stability = slope of S(gW-.7) < 1
const S = u => 1/(1+Math.exp(-8*u));
for (const g of [1.0, 1.2]) {
  const f = w => S(g*w-0.7) - w, roots = [];
  for (let i=0;i<20000;i++){ const a=i/20000*1.2-0.1, b=(i+1)/20000*1.2-0.1; if (f(a)*f(b)<=0){ let lo=a,hi=b; for(let k=0;k<60;k++){const m=(lo+hi)/2; if(f(lo)*f(m)<=0) hi=m; else lo=m;} const w=(lo+hi)/2; const sl=8*g*S(g*w-.7)*(1-S(g*w-.7)); roots.push(w.toFixed(5)+(sl<1?'(stable)':'(unstable)')); } }
  console.log('12 g', g, 'fixed points', roots.join(' '));
}
