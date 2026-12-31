// Independent re-derivation for lessons 14 and 15 (closed forms, not the lessons' loops).
const p=(k,v)=>console.log(k.padEnd(34),typeof v==='number'?+v.toFixed(3):v);
// 14: solve ordinary price b from total G, with premium taking half the money from Q seats
const O=19596,C=18064,cut=O-C,Q=Math.round(O*.2),QC=Math.round(C*.2);
p('cut',cut);p('cut %',100*cut/O);p('avg Oracle',3e6/O);p('avg Chase',5e6/C);p('avg Chase + suites',7.5e6/C);
p('same avg, fewer seats 万',C*3e6/O/1e4);
const ord=1.5e6/(O-Q),pre=1.5e6/Q;p('Oracle ordinary',ord);p('Oracle premium',pre);p('ratio',pre/ord);
p('Chase ordinary',2.5e6/(C-QC));p('Chase premium',2.5e6/QC);p('one price low 万',O*ord/1e4);p('one price high 万',Q*pre/1e4);
p('after cut 万',300-cut*ord/1e4);p('after cut, % lost',cut*ord/3e4);p('premium rise needed % (4x)',100*cut*ord/(Q*pre));
p('premium rise needed % (1x)',100*cut/Q);p('$ per premium seat',cut*ord/Q);
const need=5e6-(C-QC)*95.7;p('selfcheck1 premium',need/QC);p('selfcheck1 multiple',need/QC/95.7);p('selfcheck2 万',1000*96*41/1e4);p('Premier %',251500/18997);
// Barclays FY2026 in dollars
const spons=43184293,rev=134696136,ev=46407761,fix=54722184+7698411,int=21226391,n=157;
const c=(rev-spons-ev)/n,F=fix+int;p('net per night',c);p('fixed+int',F);p('BE none',F/c);p('BE with',(F-spons)/c);p('BE no name',(F-spons+1e7)/c);
p('nights: line',spons/c);p('nights: name',1e7/c);p('nights: rest',(spons-1e7)/c);p('left after interest',rev-ev-F);p('left without name',rev-ev-F-1e7);p('line/fixed',spons/F);p('line/rev',spons/rev);
// 15: annuity closed form; default folded into an equivalent rate (1+r)/(1-h)-1
const pv=(V,y,r,h=0)=>{const k=(1+r)/(1-h)-1;return k?V/y*(1-(1+k)**-y)/k:V};
for(const a of [[70000,20,.08],[70000,20,.04],[70000,20,.12],[70000,20,.08,.05],[70000,10,.08],[13500,19,.08],[13500,19,.08,.05],[20000,20,.08,.05],[16000,20,.08]])p('PV '+a,pv(...a));
p('yr1',3500/1.08);p('yr20',3500/1.08**20);p('survive20',.95**20);p('per event',3500/238);p('per head',[3500/450,3500/400].join(' '));p('ratio names',3500/580);p('FTX per yr',13500/19);p('Scotiabank per yr',63900/20);
