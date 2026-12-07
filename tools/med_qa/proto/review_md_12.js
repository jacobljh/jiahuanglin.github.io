// reviewer md: W12 self-check and prose numbers
function s(d,m,off,p){ var pred=Math.pow(1-m,d/10), act=pred*off, per=1000*p*(1-act); return [pred.toFixed(4), act.toFixed(4), per.toFixed(2), (1000/Math.abs(per)).toFixed(1)]; }
console.log('A', s(10,.25,1,.1), 'B', s(15,.25,1.3,.1), 'off', s(15,0,1.3,.1), 'Alow', s(10,.25,1,.01));
console.log('SC1', s(20,.25,1.1,.1), s(20,.25,1.1,.02), 'SC3', 1/Math.pow(.75,1.5), s(15,.25,1.5,.1));
console.log('Rose demo: high', 1000*.1, 'low', 9000*.02, 'treat high', 100*.25, 'treat all', 100*.25+180*.25, 'NNT low', 1/(.02*.25));
