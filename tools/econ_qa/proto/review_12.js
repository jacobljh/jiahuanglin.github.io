// reviewer re-derivation for lesson 12 (independent brute force of agent best response)
function agentBrute(b,s,m){ // maximise b*e1 + m*e2 - 0.5(e1^2+2 s e1 e2 + e2^2), e>=0 ; grid + refine
  var best=-1e9,be1=0,be2=0, N=600, hi=Math.max(2,b/(1-s*s)+1, m/(1-s*s)+1);
  function U(e1,e2){return b*e1+m*e2-0.5*(e1*e1+2*s*e1*e2+e2*e2);}
  var step=hi/N;
  for(var i=0;i<=N;i++)for(var j=0;j<=N;j++){var u=U(i*step,j*step); if(u>best+1e-12){best=u;be1=i*step;be2=j*step;}}
  // refine by local coordinate search
  var h=step;
  for(var it=0;it<60;it++){ var imp=false;
    [[h,0],[-h,0],[0,h],[0,-h],[h,h],[-h,-h],[h,-h],[-h,h]].forEach(function(d){var a=be1+d[0],c=be2+d[1]; if(a>=0&&c>=0&&U(a,c)>best+1e-15){best=U(a,c);be1=a;be2=c;imp=true;}});
    if(!imp)h/=2; }
  return {e1:be1,e2:be2};
}
function closed(b,s,m){var d=1-s*s,e1=(b-s*m)/d,e2=(m-s*b)/d; if(e1<0){e1=0;e2=m;}else if(e2<0){e2=0;e1=b;} return {e1:e1,e2:e2};}
var worst=0,cnt=0;
[0,0.25,0.5,0.8,0.9].forEach(function(s){[0,0.3,0.7,1].forEach(function(m){for(var b=0;b<=1.5001;b+=0.1){
  var a=agentBrute(b,s,m),c=closed(b,s,m); var dd=Math.max(Math.abs(a.e1-c.e1),Math.abs(a.e2-c.e2)); worst=Math.max(worst,dd);cnt++; if(dd>2e-3)console.log('MISMATCH',s,m,b,a,c);}});});
console.log('agent best-response cases',cnt,'max|diff|',worst.toExponential(2));
function net(b,s,m,lam,useBrute){var r=useBrute?agentBrute(b,s,m):closed(b,s,m);var V=r.e1+lam*r.e2;return {V:V,net:V-b*r.e1,e1:r.e1,e2:r.e2};}
function bstar(s,m,lam,brute){var mx=-1e9,arr=[];for(var i=0;i<=300;i++){var b=i*0.005,o=net(b,s,m,lam,brute);arr.push(o.net);if(o.net>mx)mx=o.net;}
  var lo=0;while(arr[lo]<mx-1e-9)lo++;var hi=lo;while(hi<300&&arr[hi+1]>=mx-1e-9)hi++;return {b:lo*0.005,hi:hi*0.005,net:mx};}
[[0,0.3,1],[0.5,0.3,1],[0.8,0.3,1],[0.5,0.3,3]].forEach(function(p){
  var c=bstar(p[0],p[1],p[2],false); var o=net(0.5,p[0],p[1],p[2],true); var o0=net(0,p[0],p[1],p[2],true);
  console.log('s',p[0],'m',p[1],'lam',p[2],'b*',c.b,'(flat to',c.hi.toFixed(3)+')','net*',c.net.toFixed(4),'| at b=.5: e1',o.e1.toFixed(4),'e2',o.e2.toFixed(4),'V',o.V.toFixed(4),'net',o.net.toFixed(4),'| b=0: V',o0.V.toFixed(3),'net',o0.net.toFixed(3));
});
// brute b* with brute-force best response (coarser b grid)
[[0.5,0.3,1],[0.8,0.3,1]].forEach(function(p){var mx=-9,bb=0;for(var i=0;i<=60;i++){var b=i*0.025,o=net(b,p[0],p[1],p[2],true);if(o.net>mx+1e-9){mx=o.net;bb=b;}}console.log('brute-agent b* grid .025',p,bb,mx.toFixed(4));});
// local criterion vs global
console.log('local q=s(lam+m): ',[[0.5,1],[0.8,1],[0.5,3]].map(function(p){return (p[0]*(p[1]+0.3)).toFixed(3)}));
// where local criterion q>=1 but global b*>0
var cnt2=0,ex=[];for(var s=0.05;s<=0.9;s+=0.05)for(var m=0.05;m<=1;m+=0.05)for(var lam=0.5;lam<=3;lam+=0.1){var q=s*(lam+m);var r=bstar(s,m,lam,false);if(q>=1&&r.b>0.0025){cnt2++;if(ex.length<3)ex.push([s.toFixed(2),m.toFixed(2),lam.toFixed(1),r.b]);}}
console.log('cases q>=1 but b*>0:',cnt2,JSON.stringify(ex));
// max b* over param space
var mxb=0;for(var s=0;s<=0.9;s+=0.05)for(var m=0;m<=1;m+=0.05)for(var lam=0.5;lam<=3;lam+=0.1){var r=bstar(s,m,lam,false);if(r.b>mxb)mxb=r.b;}console.log('max b* over sliders',mxb);
// s=0.8 lam=1 m=0.3 net in interior vs 0.30
for(var b=0.24;b<=0.5;b+=0.04)console.log(b.toFixed(2),net(b,0.8,0.3,1,false).net.toFixed(4));
