// 03 budget split vs W: member utility p/W + A*sqrt(G) >= U*; leader minimizes cost p+G; keeps R - cost
function solve(W, Amul){
  var U=1, A=0.01*Amul, R=12500;
  var Wt=2*U/(A*A), G,p;
  if (W>=Wt){ G=(U/A)*(U/A); p=0; } else { G=Math.pow(A*W/2,2); p=W*(U-A*A*W/2); }
  var C=G+p, keep=Math.max(0,R-C);
  return {W:W,G:G,p:p,C:C,keep:keep,priv:p/C,pub:G/C,keepShare:keep/R, perMember:p/W, Wt:Wt};
}
[1,10,100,1000,3000,5000,10000,15000,20000,1e5,1e7].forEach(function(W){var s=solve(W,1);console.log(W, 'priv%',(100*s.priv).toFixed(1),'pub%',(100*s.pub).toFixed(1),'keep%',(100*s.keepShare).toFixed(1),'perMember',s.perMember.toFixed(3));});
console.log('A x2:'); [1000,5000,10000].forEach(function(W){var s=solve(W,2);console.log(W,(100*s.priv).toFixed(1),(100*s.keepShare).toFixed(1), 'Wt',s.Wt);});
