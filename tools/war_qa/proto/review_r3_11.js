// review r3, lesson 11: formula T, gambler's-ruin mean (absorbing at ±8 from 0), Monte Carlo cross-check with the widget's LCG.
var M=8;
function T(n0,gap,c){return Math.max(0,Math.ceil(n0*(gap/c-1)-1e-9));}
console.log('T',T(10,.15,.1),T(10,.4,.1),T(30,.4,.1),T(10,.4,.05),T(20,.2,.1),T(10,.4,.1),'Q1',T(10,.4,.1),T(10,.4,.05));
function mean(p){var q=1-p;if(Math.abs(p-.5)<1e-9)return M*M;var r=q/p;return M/(q-p)-(2*M/(q-p))*(1-Math.pow(r,M))/(1-Math.pow(r,2*M));}
// independent check: solve E_k = 1 + p E_{k+1} + q E_{k-1}, E_{±M}=0 by iteration
function meanIter(p){var E=new Array(2*M+1).fill(0);for(var it=0;it<200000;it++){var N=E.slice();for(var k=1;k<2*M;k++)N[k]=1+p*E[k+1]+(1-p)*E[k-1];E=N;}return E[M];}
[.55,.65,.8,.5].forEach(p=>console.log('p',p,'closed',mean(p).toFixed(2),'iter',meanIter(p).toFixed(2)));
