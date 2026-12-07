const path=require('path');const root='/Users/jacob/Desktop/Interview/jiahuanglin.github.io/all_lessons/synthetic_vision_new';
const SV=require(path.join(root,'street.js'));require(path.join(root,'tables.js'));const L=require(path.join(root,'l08_blender.js'));require(path.join(root,'l08_data.js'));
const D=SV.L08;const M=L.measure(D.suite);
const r=(x)=>typeof x==='number'?+x.toPrecision(5):x;
for(const k of Object.keys(M)){const m=M[k];const o={};for(const q of Object.keys(m)){o[q]=Array.isArray(m[q])?m[q].map(r):(m[q]&&typeof m[q]==='object'?JSON.stringify(m[q],(a,b)=>typeof b==='number'?r(b):b):r(m[q]));}console.log(k,JSON.stringify(o));}
console.log('cmp',JSON.stringify(D.cmp,(a,b)=>typeof b==='number'?r(b):b));
console.log('cost',JSON.stringify(D.cost));
console.log('facts',JSON.stringify(D.suite.facts));
console.log('sampler',JSON.stringify(Object.keys(D.suite.sampler)));
// path
const HW=96*24;
for(let s=0;s<2;s++){const R=L.streetRender(D.frames.desc[s],16).rad;const o=[];for(let k=0;k<=12;k++){const fr=L.frameAt(D,s,k);const e=L.errMap(fr,R);const st=L.stats([e]);o.push((100*st.mean).toFixed(3)+'/'+(100*st.p99).toFixed(2));}console.log('scene',s,D.frames.seeds[s],o.join(' '));console.log(' index',JSON.stringify(D.frames.index[s]));}
console.log(JSON.stringify(D.exam.designs[ 'all_s1']));
