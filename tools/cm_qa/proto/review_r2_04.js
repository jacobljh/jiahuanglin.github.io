// review r2: lesson 04 self-check + prose numbers
// TD(0) with complete serial compound, same convention as the widget
function run(T,TC,TR,a,g,n){var V=new Array(T+1).fill(0),d;for(var k=0;k<n;k++){d=new Array(T).fill(0);d[TC]=g*V[TC];for(var t=TC;t<T-1;t++){var r=(t+1===TR)?1:0,vn=(t+1>=TR)?0:V[t+1],dl=r+g*vn-V[t];d[t+1]=dl;V[t]+=a*dl;}}return {V:V,d:d};}
console.log('sec2 value of reward 6 cells ahead, gamma .95: 0.95^5 =',Math.pow(.95,5).toFixed(4),' (5 cells ahead =',Math.pow(.95,4).toFixed(4),')');
var w=run(12,2,7,0.2,0.95,2000);console.log('widget V(2) =',w.V[2].toFixed(4),' cue delta =',w.d[2].toFixed(4));
var q1=run(12,2,5,0.2,0.9,3000);console.log('Q1 gamma .9, reward 3 after cue: cue delta',q1.d[2].toFixed(4),' reward delta',q1.d[5].toFixed(4),' 0.9^3=',Math.pow(.9,3).toFixed(4));
var q3=run(12,0,7,0.2,0.95,3000);console.log('Q3 bell at 0, reward 7: earliest delta',q3.d[0].toFixed(4),' at light(2)',q3.d[2].toFixed(4),' 0.95^7=',Math.pow(.95,7).toFixed(4));
