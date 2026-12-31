// W09: person in front of an LED wall. Face L=E*rho/pi. One exposure for the whole picture: mean level set to T of white.
const T=.4,P=.1,DK=1;
function model(wall,lux,rho,share){const face=lux*rho/Math.PI,avg=share*wall+P*face+(1-P-share)*DK,g=T/avg;
 return {face,stops:Math.log2(wall/face),f:g*face,w:g*wall,wallMax:4*face,luxMin:wall/4*Math.PI/rho};}
module.exports={model};
if(require.main===module)for(const a of [[1500,1000,.35,.5],[300,1000,.35,.5],[1500,5400,.35,.5],[300,1000,.10,.5],[1500,1000,.10,.5],[1500,1000,.35,.1],[1500,1000,.35,.8],[6000,1000,.35,.5],[300,3500,.10,.5],[120,1000,.10,.5]])
 console.log(a.join('/'),Object.entries(model(...a)).map(([k,v])=>k+'='+v.toFixed(3)).join(' '));
