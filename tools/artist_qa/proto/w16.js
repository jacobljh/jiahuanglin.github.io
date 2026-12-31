// 16: listens per day (万) = H*2^(-w/hf) + C*2^(-w/hs), total 100 at week 0; C = share of old works in %
const f=(C,hf,hs,w)=>{const H=100-C,h=H*2**(-w/hf),c=C*2**(-w/(hs*52));return{heat:2**(-w/hf),tot:h+c,cat:c/(h+c)}};
const cross=(C,hf,hs)=>{const H=100-C;return H<=C?0:Math.log2(H/C)/(1/hf-1/(hs*52))};
const show=(n,...a)=>{const r=f(...a);console.log(n,a.join('/'),'heat',(r.heat*100).toFixed(1),'total',r.tot.toFixed(1),'cat',(r.cat*100).toFixed(1),'cross',cross(...a).toFixed(1))};
for(const w of [0,27,52,260,520]){show('thick',45,8,8,w);show('one song',5,8,8,w)}
show('slow',45,104,8,346);show('slow',45,104,8,260);show('floor',45,8,20,520);
console.log('venue half big',6000*600/1e4-300,'full small',3000*600/1e4-60,'two nights',6000*600/1e4-120);
