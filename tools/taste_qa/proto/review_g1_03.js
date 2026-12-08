// Independent re-derivation of W03 (reviewer G1): posterior mean by brute-force grid Bayes (prior N(mu,sL) x likelihood N(5,ss)),
// compared with the closed form w = (1/sL^2)/(1/sL^2+1/ss^2).
function postMean(mu,sL,ss,obs){ var num=0,den=0; for(var x=-20;x<=30;x+=0.001){ var p=Math.exp(-(x-mu)*(x-mu)/(2*sL*sL)-(obs-x)*(obs-x)/(2*ss*ss)); num+=x*p; den+=p;} return num/den; }
function closed(ss,sL){ return (1/(sL*sL))/(1/(sL*sL)+1/(ss*ss)); }
var SS={novice:{dense:1,like:3},expert:{dense:1,like:2}}; // RULING: expert intensity sigma_s = novice's (1)
function row(name,who,dim,sL){ var ss=SS[who][dim]; var hi=postMean(7,sL,ss,5), lo=postMean(3,sL,ss,5); var w=(hi-5)/2;
  console.log(name.padEnd(16),'sL',sL,'ss',ss,' w(grid)=',(100*w).toFixed(2)+'%',' w(closed)=',(100*closed(ss,sL)).toFixed(2)+'%',' hi',hi.toFixed(2),' lo',lo.toFixed(2),' gap',(hi-lo).toFixed(2)); }
row('新手·有多浓','novice','dense',1.5); row('新手·好不好喝','novice','like',1.5); row('专家·有多浓','expert','dense',1.5); row('专家·好不好喝','expert','like',1.5);
row('新手·好 sL=3','novice','like',3); row('新手·好 sL=0.5','novice','like',0.5);
// self-check 3: which ss for "like" gives the novice-dense gap? ss=1 by construction
row('ss=1 (sc3)','novice','dense',1.5);
// slider extremes
row('sL=4 like','novice','like',4); row('sL=4 dense','novice','dense',4);
