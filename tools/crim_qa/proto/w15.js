#!/usr/bin/env node
// w15.js — prototype of the 15_jury_courtroom widget 「人多，就判得准吗」 (same model as spec_check W15) + self-check numbers.
// accuracy = ρ·p + (1−ρ)·P(Binomial(n,p) ≥ (n+1)/2); n odd. 「相当于几个独立的人」 = smallest odd n′ with ρ=0 accuracy ≥ current.
'use strict';
function maj(n,p){ var s=0,k,j,c; for(k=Math.floor(n/2)+1;k<=n;k++){ c=1; for(j=0;j<k;j++) c=c*(n-j)/(j+1); s+=c*Math.pow(p,k)*Math.pow(1-p,n-k); } return s; }
function acc(n,p,rho){ return rho*p+(1-rho)*maj(n,p); }
function equiv(a,p){ var m; for(m=1;m<=201;m+=2){ if(maj(m,p)>=a-1e-12) return m; } return null; }
function show(k,n,p,rho){ var a=acc(n,p,rho), e=equiv(a,p); console.log(k.padEnd(16),'n',n,'p',p,'rho',rho,'| acc',(100*a).toFixed(1)+'%','| +',(100*(a-p)).toFixed(1),'pts | equiv',e,(Math.abs(maj(e,p)-a)<1e-9?'(=)':'(不到)'),'| wrong',(100*(1-a)).toFixed(1)+'%'); return a; }
show('一位法官',1,.7,0); show('三人合议',3,.7,0); show('七人合议',7,.7,0); show('十三人一个故事',13,.7,.8); show('13 indep',13,.7,0);
console.log('n=3 by hand: p^3+3p^2(1-p) =', (Math.pow(.7,3)+3*.49*.3).toFixed(3));
for (var r of [0,.2,.4,.5,.6,.8,1]) show('13 rho '+r,13,.7,r);
console.log('-- self-check');
show('Q1 facts 7',7,.7,0); show('Q1 law 3',3,.7,0); show('Q1 facts 7 rho.5',7,.7,.5);
show('Q2 A 13 rho.6',13,.7,.6); show('Q2 base 7 rho.6',7,.7,.6); show('Q2 B 7 rho.2',7,.7,.2);
module.exports = acc;
