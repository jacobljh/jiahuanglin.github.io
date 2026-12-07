function run(i,D,j){var stock=i*D/30,outM=null,maxGap=0,A=[],B=[],base=100,gap36;
 for(var m=0;m<=36;m++){var del=100;
  if(m>=3){var subs=Math.min(i,(m-3)*1);var need=i-subs;
   if(stock>=need){stock-=need;del=100;}else{del=100-need+stock;stock=0;if(outM===null)outM=m;}}
  A.push(del);maxGap=Math.max(maxGap,100-del);
  if(m>0){var add=m<=3?1:(1-j/100)*1;base=base*(m>3?(1-0.0005):1)+add;}
  var plan=100+m;B.push(100*base/plan);}
 return {outM:outM,maxGap:maxGap,A36:A[36],B36:B[36],B6:B[6],A:A.filter(function(_,k){return k%3==0}).map(Math.round).join(',')};}
[[72,90,80],[97,90,80],[43,90,80],[72,0,80],[72,180,80],[72,90,0],[0,90,100]].forEach(function(c){console.log(c.join('/'),JSON.stringify(run(c[0],c[1],c[2])));});
