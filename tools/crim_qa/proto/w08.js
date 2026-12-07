#!/usr/bin/env node
// w08.js — prototype of the 08_profiling widget (spec_check W08 model) + self-check numbers.
// Change vs spec: "people in the pool who match every statement" = ∏s + (N−1)∏r (expected count, offender included
// with probability ∏s), so that posterior = ∏s / that count exactly; spec wrote 1 + (N−1)∏r. Rounded values agree for all presets.
'use strict';
var ST = [{k:'性格有两面', s:.95, r:.85}, {k:'对外人有防备', s:.95, r:.85}, {k:'近期压力大', s:.95, r:.85}, {k:'住在案发地 2 公里内', s:.6, r:.05}, {k:'有同类前科', s:.6, r:.05}];
function w08(N, on){ var S=1, R=1, felt=0, n=0; on.forEach(function(i){ S*=ST[i].s; R*=ST[i].r; felt+=ST[i].s; n++; });
  var match = S + (N-1)*R; return {n:n, felt: n? felt/n : NaN, LR: S/R, match: match, post: S/match, pOff: S}; }
function show(k, N, on){ var v=w08(N,on); console.log(k.padEnd(14), 'N', N, '| felt', isNaN(v.felt)?'—':(100*v.felt).toFixed(0)+'%', '| LR', v.LR.toFixed(2), '| match', v.match.toFixed(2), '| post', (100*v.post).toFixed(2)+'%', '| offender matches', (100*v.pOff).toFixed(1)+'%'); return v; }
show('巴纳姆三句', 500, [0,1,2]); show('一句有区分力', 500, [3]); show('两句有区分力', 500, [3,4]); show('大池子', 5000, [3,4]);
show('none', 500, []);
console.log('-- self-check');
show('Q1 all five', 500, [0,1,2,3,4]);
show('Q1 two diag', 500, [3,4]);
// Q2: a statement true of 90% of offenders and 45% of the pool
(function(){ var s=.9, r=.45, N=500; console.log('Q2 LR', (s/r).toFixed(2), 'match', (s+(N-1)*r).toFixed(1), 'post', (100*s/(s+(N-1)*r)).toFixed(2)+'%'); })();
// Q3: if police only look at people matching both diagnostic statements, P(offender outside the matched set)
console.log('Q3 offender outside', (100*(1-.36)).toFixed(0)+'%');
module.exports = w08;
