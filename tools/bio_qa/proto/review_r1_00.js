// review r1: lesson 00 weasel model — seed spread and mu sweep (copy of the widget's run())
var TARGET='METHINKS IT IS LIKE A WEASEL',AL='ABCDEFGHIJKLMNOPQRSTUVWXYZ ',L=28,MAXG=1000,TC=[];for(var q=0;q<L;q++)TC.push(TARGET.charCodeAt(q));
function lcg(sd){var s=sd>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function score(a){var k=0;for(var i=0;i<L;i++)if(a[i]===TC[i])k++;return k;}
function run(n,mu,select,sd){var r=lcg(sd),i,g,k,parent=[],kid,best,bestS,sc,pick,hit=-1,top,last;
 for(i=0;i<L;i++)parent.push(AL.charCodeAt(Math.floor(r()*27)));top=score(parent);
 for(g=1;g<=MAXG;g++){best=null;bestS=-1;pick=Math.floor(r()*n);
  for(k=0;k<n;k++){kid=parent.slice();for(i=0;i<L;i++)if(r()<mu)kid[i]=AL.charCodeAt(Math.floor(r()*27));sc=score(kid);if(select?sc>bestS:k===pick){bestS=sc;best=kid;}}
  parent=best;last=bestS;if(bestS>top)top=bestS;if(select&&bestS===L){hit=g;break;}}
 return {hit:hit,top:top,last:last};}
var gs=[],offs=[];for(var s=1;s<=97;s++){var o=run(100,0.05,true,s);gs.push(o.hit);offs.push(run(100,0.05,false,s).top);}
gs.sort(function(a,b){return a-b});console.log('seeds 1-97 @100,5%: min',gs[0],'median',gs[48],'max',gs[96],'fails',gs.filter(x=>x<0).length,'off top max',Math.max.apply(0,offs));
[0.5,1,2,5,10,15,20,25,30].forEach(function(m){var o=run(100,m/100,true,1);console.log('mu',m,'% ->',o.hit>0?o.hit+' gens':'stuck at '+o.last);});
console.log('27^28=',Math.pow(27,28).toExponential(3),' /1e9 s=',(Math.pow(27,28)/1e9).toExponential(2),' yr=',(Math.pow(27,28)/1e9/3.156e7).toExponential(2));
console.log('6200/27^28=',(6200/Math.pow(27,28)).toExponential(2),' 28*0.3=',28*0.3,' changed',(28*0.3*26/27).toFixed(1));
