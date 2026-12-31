// 第 17 课复核：两条「开门」规则下，各年转身的总收入
// lesson 17, two door rules
const Y=15;const N=(t,h)=>t<4?.2+.2*t:.5**((t-4)/h);
function inc(S,s,h,door,cap=1){let a,tot=0,rows=[];for(let t=0;t<Y;t++){let v=N(t,h);if(t>=S){if(t===S)a=door===null?N(S,h):door;const k=1-(1-s)*Math.exp(-(t-S)/3);v=v/2+k*a/2;a+=.3*k*(1-a)}rows.push(v);tot+=v}return{tot,rows}}
for(const d of[null,.5]){console.log('door',d);console.log(Array.from({length:16},(_,S)=>(S+1)+':'+inc(S,.6,4,d).tot.toFixed(2)).join(' '))}
// does year 11 < year 5 always? and how about 'when old <=half'
for(const d of[null,.1,.2,.3,.5,.7,1]){let bad=[],n=0,badLate=[];for(let s=0;s<=10;s++)for(let h=2;h<=8;h++){n++;const a=inc(4,s/10,h,d).tot,b=inc(10,s/10,h,d).tot;if(b>=a)bad.push(s*10+'%/h'+h);
 for(let S=5;S<15;S++)if(inc(S,s/10,h,d).tot>inc(S-1,s/10,h,d).tot+1e-9){badLate.push(s*10+'/'+h+'/y'+(S+1))}}
 console.log('door',d,'cases',n,'y11>=y5:',bad.join(' ')||'none','| not monotone after 5:',badLate.length,badLate.slice(0,6).join(' '))}
for(const d of[null,.5]){for(const [S,s] of[[4,.6],[4,.1],[10,.6],[4,.6]]){const r=inc(S,s,4,d),n=inc(99,s,4,d);console.log(d,S+1,s,r.tot.toFixed(2),r.rows.map(v=>v.toFixed(2)).join(' '))}console.log('never',inc(99,.6,4,d).tot.toFixed(2),inc(99,.6,4,d).rows.map(v=>v.toFixed(2)).join(' '))}
