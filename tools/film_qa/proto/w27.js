// w27 fixed bid; 万元/镜头, 示意. canon 后期 = 2500 万, so 600 shots x 6 万 = 3600 万 is impossible -> halve every number (margins unchanged)
const f=(r,s=0,bid=3)=>{const cost=1.2+.8*r,rev=bid+s*.8*Math.max(0,r-2);return {r,s,cost:+cost.toFixed(2),rev:+rev.toFixed(2),margin:(100*(rev-cost)/rev).toFixed(1)+'%',profitWan:Math.round(600*(rev-cost)),clientPays:Math.round(600*rev)}};
for(const r of [1,2,3,4,5,6])console.log(f(r));console.log(f(4,.5),f(4,1),f(3,.75),f(4,.875),f(4,0,4.4));
