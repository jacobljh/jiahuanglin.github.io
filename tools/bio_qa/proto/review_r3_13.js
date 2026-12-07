// review r3: lesson 13 — self-test Q1 and the k=1 cooperator-founded body fraction
var r=Math.pow(1.1,10), f=r/(1+r); console.log('adv',r.toFixed(3),'f',f.toFixed(4),'W',(1-0.8*f).toFixed(4));
var co=1,ch=0;for(var d=0;d<10;d++){var mu=co*1e-3;co=(co-mu)*2;ch=(ch+mu)*2*1.1;var t=co+ch;co/=t;ch/=t;} console.log('clean-founded f',ch.toFixed(4),'W',(1-0.8*ch).toFixed(4));
