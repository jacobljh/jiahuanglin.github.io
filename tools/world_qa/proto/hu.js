var W=40,H=30;
var A=[W-1,0],B=[6,H-1];
function side(x,y){var dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);return ((x-A[0])*dy-(y-A[1])*dx)/L;}
function plateau(x,y){return side(x,y)<-3&&y>9&&x<22;}
function river(x,y){var ry=Math.round(10+3*Math.sin(x/5));if(y===ry&&x>3)return true;return (y===5||y===8)&&x>=2&&x<=15&&x%3!==0;}
function rain(x,y){return 400*Math.exp(side(x,y)/6);}
function model(T,irr,PAST){
  var popSE=0,pop=0,aSE=0,a=0,farm=0;
  for(var y=0;y<H;y++)for(var x=0;x<W;x++){
    var s=side(x,y),P=rain(x,y),hi=plateau(x,y);
    var f=hi?0:Math.max(0,Math.min(1,(P-T)/600));
    if(!hi&&river(x,y))f=Math.max(f,0.7*irr);
    var d=f>0?(0.5+4*f)*(P>1000?1.4:1):(hi?0.04:(P>120?PAST:0.01));
    pop+=d;a++;if(s>0){popSE+=d;aSE++;}if(f>0)farm++;
  }
  return {pop:popSE/pop,area:aSE/a,farm:farm/a};
}
[0.1,0.15,0.2].forEach(function(PA){[[400,0.6],[300,0.6],[500,0.6],[400,0],[400,1]].forEach(function(p){var r=model(p[0],p[1],PA);console.log('past='+PA+' T='+p[0]+' irr='+p[1]+'  popSE '+(r.pop*100).toFixed(1)+'%  areaSE '+(r.area*100).toFixed(1)+'%  farm '+(r.farm*100).toFixed(1)+'%');});});
