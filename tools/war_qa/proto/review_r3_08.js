// review r3, lesson 08: re-derive first-strike logic from the payoff, not from the spec's prose.
// A waits: expected damage pi*D; A strikes: s_B*D. A strikes iff pi > s_B. Once A wants to strike, B's alarm -> 1,
// so B strikes iff 1 > s_A (i.e. unless A's force is fully survivable). Symmetric for B.
function crisis(sA,sB,pi){var aF=pi>sB+1e-12,bF=pi>sA+1e-12;var aA=aF||(bF&&1>sB+1e-12),bA=bF||(aF&&1>sA+1e-12);
 return {aF:aF,bF:bF,aA:aA,bA:bA,stable:!aF&&!bF,margin:+(Math.min(sA,sB)-pi).toFixed(4)};}
var cases=[[.9,.9,.3],[.2,.2,.3],[.9,.2,.3],[.9,.9,.95],[1,.2,.3],[.5,1,.6],[.8,.8,.5],[.8,.4,.5]];
cases.forEach(c=>console.log(c.join(','),JSON.stringify(crisis(c[0],c[1],c[2]))));
function prov(e){return Math.max(0,Math.min(1,1-5*e));}
[0.3,0.1,0.05,0.01,0.08,0.02].forEach(e=>console.log('e',e,(prov(e)*100).toFixed(1)+'%'));
