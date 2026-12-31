// w04 垫款怎么扣. A 垫付(万), s 艺人比例, g 每年收入(万), T 看到第几年, mode gross|artist
function at(A,s,G,mode){const art=mode==='gross'?s*Math.max(0,G-A):Math.max(0,s*G-A);return{art,co:G-A-art};}
function need(A,s,mode){return mode==='gross'?A:A/s;}
function firstYear(A,s,g,mode){return Math.floor(need(A,s,mode)/g)+1;} // 第几年里开始分到
if(require.main===module){
for(const [A,s,g,T] of [[800,.3,300,5],[800,.3,300,8],[800,.3,80,8],[800,.3,1200,8],[800,.5,300,8],[800,.9,300,8]])for(const m of ['artist','gross']){const r=at(A,s,g*T,m);console.log(m,{A,s,g,T},'G',g*T,'artist',r.art.toFixed(0),'company',r.co.toFixed(0),'need',need(A,s,m).toFixed(0),'year',firstYear(A,s,g,m));}
}
module.exports={at,need,firstYear};
