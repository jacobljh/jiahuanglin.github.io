// 00: 见面 vs 录音. N fans, d met per day, m minutes each; song 4 min, H hours to make (示意)
const f=(N,d,m,H)=>{const dd=Math.min(d,1440/m);return{years:N/dd/365,hoursPerDay:dd*m/60,heard:N*4/60,perHour:N*4/60/H,reach40:dd*365*40}};
for(const a of [[1e4,100,1,200],[1e6,100,1,200],[1e7,100,1,200],[1e8,100,1,200],[1e7,1440,1,200],[1e7,100,3,200],[1e7,1000,3,200]])console.log(a.join('/'),f(...a));
