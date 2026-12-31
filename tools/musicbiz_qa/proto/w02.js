// 02: w works, u shops, T yuan per shop per year for all works, c yuan per contract, k societies
const f=(w,u,c,k,T=365)=>{const gross=u*T,cost=(w+k*u)*c;return{pair:w*u,soc:w+k*u,owed分:(T/w*100).toFixed(2),pairNet:Math.max(0,T/w-c)*w*u,gross,cost,net:gross-cost,cut:(cost/gross*100).toFixed(1),be:T>k*c?Math.max(1,Math.ceil(w*c/(T-k*c))):null}};
for(const a of [[10000,5000,20,1],[10000,500,20,1],[10000,5000,20,2],[10000,5000,20,5],[10000,5000,0,1],[10000,5000,50,1],[10000,5000,100,1]])console.log(a.join(' '),JSON.stringify(f(...a)));
